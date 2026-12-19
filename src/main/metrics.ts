// Đo RAM theo tab và toàn app, giữ lịch sử, xuất CSV. CHỈ CLAUDE sửa file này.
import type { MetricsSample, TabMemory } from '../shared/types'

/** Phần của Electron ProcessMetric cần dùng. */
export interface ProcessMetricLike {
  pid: number
  /** KB, theo Electron `memory.workingSetSize`. */
  memory: { workingSetSize: number }
}

export interface SampleInput {
  now: Date
  processes: ProcessMetricLike[]
  /** Tab đang mở theo thứ tự, kèm pid tiến trình trang (null nếu chưa có). */
  tabs: { accountId: number; label: string; pid: number | null }[]
  freeSystemKB: number
  totalSystemKB: number
  ramCapKB?: number
  rotating?: boolean
}

export function buildSample(input: SampleInput): MetricsSample {
  const byPid = new Map(input.processes.map((p) => [p.pid, p.memory.workingSetSize]))
  const tabs: TabMemory[] = input.tabs.map((t) => ({
    ...t,
    memoryKB: t.pid === null ? 0 : (byPid.get(t.pid) ?? 0),
  }))
  return {
    time: input.now.toISOString(),
    tabCount: tabs.length,
    tabs,
    appMemoryKB: input.processes.reduce((sum, p) => sum + p.memory.workingSetSize, 0),
    freeSystemKB: input.freeSystemKB,
    totalSystemKB: input.totalSystemKB,
    ramCapKB: input.ramCapKB ?? 0,
    rotating: input.rotating ?? false,
  }
}

const mb = (kb: number): string => (kb / 1024).toFixed(1)

/**
 * Một ô CSV: bọc nháy kép khi cần, nhân đôi nháy kép bên trong, và chặn công thức
 * (ô bắt đầu bằng = + - @ hoặc tab/CR được thêm dấu ' để Excel không chạy như công thức).
 */
export function csvCell(value: string | number): string {
  let s = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export const CSV_HEADER = [
  'time',
  'tab_count',
  'account_id',
  'account_label',
  'tab_memory_mb',
  'app_memory_mb',
  'free_system_mb',
  'total_system_mb',
]

/** Dạng "dài": mỗi tab một dòng; lần đo không có tab nào vẫn có một dòng (cột tab để trống). */
export function toCsv(samples: MetricsSample[]): string {
  const rows: (string | number)[][] = [CSV_HEADER]
  for (const s of samples) {
    const common = [mb(s.appMemoryKB), mb(s.freeSystemKB), mb(s.totalSystemKB)]
    if (s.tabs.length === 0) rows.push([s.time, 0, '', '', '', ...common])
    for (const t of s.tabs) {
      rows.push([s.time, s.tabCount, t.accountId, t.label, mb(t.memoryKB), ...common])
    }
  }
  // BOM để Excel đọc đúng tiếng Việt; xuống dòng kiểu Windows.
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

export interface RecorderDeps {
  collect(): MetricsSample
  publish(sample: MetricsSample): void
  intervalMs?: number
  /** Số lần đo giữ lại (mặc định 720 = 1 giờ với 5 giây/lần). */
  maxSamples?: number
}

/** Đo định kỳ, giữ lịch sử có giới hạn, báo mỗi lần đo cho giao diện. */
export class MetricsRecorder {
  private readonly samples: MetricsSample[] = []
  private timer: ReturnType<typeof setInterval> | null = null

  constructor(private readonly deps: RecorderDeps) {}

  start(): void {
    if (this.timer) return
    this.tick()
    this.timer = setInterval(() => this.tick(), this.deps.intervalMs ?? 5000)
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  tick(): MetricsSample {
    const sample = this.deps.collect()
    this.samples.push(sample)
    const max = this.deps.maxSamples ?? 720
    if (this.samples.length > max) this.samples.splice(0, this.samples.length - max)
    this.deps.publish(sample)
    return sample
  }

  latest(): MetricsSample | null {
    return this.samples.at(-1) ?? null
  }

  history(): MetricsSample[] {
    return [...this.samples]
  }
}
