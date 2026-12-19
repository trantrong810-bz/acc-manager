import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MetricsSample } from '../shared/types'
import { buildSample, csvCell, MetricsRecorder, toCsv } from './metrics'

const now = new Date('2026-12-18T10:00:00.000Z')

describe('buildSample', () => {
  it('maps tab processes to RAM and sums all app processes', () => {
    const s = buildSample({
      now,
      processes: [
        { pid: 1, memory: { workingSetSize: 100_000 } },
        { pid: 20, memory: { workingSetSize: 200_000 } },
        { pid: 30, memory: { workingSetSize: 50_000 } },
      ],
      tabs: [
        { accountId: 7, label: 'A', pid: 20 },
        { accountId: 8, label: 'B', pid: null },
        { accountId: 9, label: 'C', pid: 99 },
      ],
      freeSystemKB: 4_000_000,
      totalSystemKB: 16_000_000,
    })
    expect(s).toEqual({
      time: '2026-12-18T10:00:00.000Z',
      tabCount: 3,
      tabs: [
        { accountId: 7, label: 'A', pid: 20, memoryKB: 200_000 },
        { accountId: 8, label: 'B', pid: null, memoryKB: 0 },
        { accountId: 9, label: 'C', pid: 99, memoryKB: 0 },
      ],
      appMemoryKB: 350_000,
      freeSystemKB: 4_000_000,
      totalSystemKB: 16_000_000,
      ramCapKB: 0,
      rotating: false,
    })
  })
})

describe('csvCell', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('x\ny')).toBe('"x\ny"')
    expect(csvCell(12.5)).toBe('12.5')
  })
  it('neutralises spreadsheet formulas in text', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('+1')).toBe("'+1")
    expect(csvCell('@a')).toBe("'@a")
    expect(csvCell(-3)).toBe('-3')
  })
})

describe('toCsv', () => {
  const sample = (tabs: MetricsSample['tabs']): MetricsSample => ({
    time: now.toISOString(),
    tabCount: tabs.length,
    tabs,
    ramCapKB: 0,
    rotating: false,
    appMemoryKB: 512_000,
    freeSystemKB: 1_048_576,
    totalSystemKB: 8_388_608,
  })

  it('writes one row per tab with MB values, BOM and CRLF', () => {
    const csv = toCsv([
      sample([
        { accountId: 1, label: 'Tài khoản, chính', pid: 5, memoryKB: 153_600 },
        { accountId: 2, label: 'B', pid: 6, memoryKB: 102_400 },
      ]),
    ])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv.slice(1).split('\r\n')).toEqual([
      'time,tab_count,account_id,account_label,tab_memory_mb,app_memory_mb,free_system_mb,total_system_mb',
      '2026-12-18T10:00:00.000Z,2,1,"Tài khoản, chính",150.0,500.0,1024.0,8192.0',
      '2026-12-18T10:00:00.000Z,2,2,B,100.0,500.0,1024.0,8192.0',
      '',
    ])
  })

  it('keeps a row for samples without tabs', () => {
    expect(toCsv([sample([])]).split('\r\n')[1]).toBe(
      '2026-12-18T10:00:00.000Z,0,,,,500.0,1024.0,8192.0',
    )
  })
})

describe('MetricsRecorder', () => {
  afterEach(() => vi.useRealTimers())

  it('samples on start and every interval, publishes and keeps a bounded history', () => {
    vi.useFakeTimers()
    let n = 0
    const publish = vi.fn()
    const rec = new MetricsRecorder({
      collect: () => toSample(n++),
      publish,
      intervalMs: 5000,
      maxSamples: 3,
    })
    expect(rec.latest()).toBeNull()
    rec.start()
    vi.advanceTimersByTime(5000 * 4)
    expect(publish).toHaveBeenCalledTimes(5)
    expect(rec.history().map((s) => s.tabCount)).toEqual([2, 3, 4])
    expect(rec.latest()?.tabCount).toBe(4)
    rec.stop()
    vi.advanceTimersByTime(20_000)
    expect(publish).toHaveBeenCalledTimes(5)
  })
})

function toSample(i: number): MetricsSample {
  return {
    time: now.toISOString(),
    tabCount: i,
    tabs: [],
    ramCapKB: 0,
    rotating: false,
    appMemoryKB: 0,
    freeSystemKB: 0,
    totalSystemKB: 0,
  }
}
