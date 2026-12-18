// Cập nhật app (electron-updater) và màn "Có gì mới". Logic ở đây không phụ thuộc Electron để test được;
// index.ts nối với autoUpdater thật. Quy ước phát hành: docs/conventions/release-conventions.md
import {
  extractNotes,
  markdownBullets,
  shouldShowWhatsNew,
  updateNotes,
} from '../shared/release-notes'
import type { UpdateState, WhatsNew } from '../shared/types'

export interface UpdaterDeps {
  /** Hỏi GitHub có bản mới không (autoUpdater.checkForUpdates). */
  check(): Promise<unknown>
  /** Tải bản mới (autoUpdater.downloadUpdate). */
  download(): Promise<unknown>
  /** Thoát và cài ngay (autoUpdater.quitAndInstall). */
  quitAndInstall(): void
  publish(state: UpdateState): void
  log(message: string, error?: unknown): void
}

/** Thông tin bản mới mà electron-updater đưa (UpdateInfo). */
export interface AvailableInfo {
  version: string
  releaseNotes?: unknown
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Máy trạng thái cập nhật. Không tự tải: chỉ tải khi người dùng bấm "Cập nhật".
 * Lỗi khi kiểm tra ngầm chỉ ghi log; lỗi khi đang tải thì báo cho người dùng.
 */
export class UpdateController {
  private current: UpdateState = { status: 'idle' }

  constructor(private readonly deps: UpdaterDeps) {}

  state(): UpdateState {
    return this.current
  }

  /** Kiểm tra ngầm (lúc mở app và định kỳ). Không bao giờ ném lỗi. */
  async check(): Promise<void> {
    if (this.current.status === 'downloading' || this.current.status === 'downloaded') return
    try {
      await this.deps.check()
    } catch (error) {
      this.deps.log('update check failed', error)
    }
  }

  async download(): Promise<void> {
    const s = this.current
    if (s.status !== 'available' && s.status !== 'error') return
    this.set({ status: 'downloading', version: s.version, notes: s.notes, percent: 0 })
    try {
      await this.deps.download()
    } catch (error) {
      this.onError(error)
    }
  }

  install(): void {
    if (this.current.status === 'downloaded') this.deps.quitAndInstall()
  }

  onAvailable(info: AvailableInfo): void {
    if (this.current.status === 'downloading' || this.current.status === 'downloaded') return
    this.set({ status: 'available', version: info.version, notes: updateNotes(info.releaseNotes) })
  }

  onProgress(percent: number): void {
    const s = this.current
    if (s.status !== 'downloading') return
    const p = Math.max(0, Math.min(100, Math.round(percent)))
    if (p !== s.percent) this.set({ ...s, percent: p })
  }

  onDownloaded(info: { version: string }): void {
    this.set({ status: 'downloaded', version: info.version })
  }

  onError(error: unknown): void {
    this.deps.log('update error', error)
    const s = this.current
    if (s.status === 'downloading') {
      this.set({ status: 'error', version: s.version, notes: s.notes, message: errorText(error) })
    }
  }

  private set(next: UpdateState): void {
    this.current = next
    this.deps.publish(next)
  }
}

export const WHATS_NEW_KEY = 'whatsNew.lastShown'

export interface WhatsNewDeps {
  current: string
  /** Dữ liệu vừa được tạo lần đầu (cài mới), không phải nâng cấp. */
  freshInstall: boolean
  /** Đọc RELEASE_NOTES.md đi kèm app; null nếu không có file. */
  readNotes(): string | null
  settings: { get(key: string): string | null; set(key: string, value: string): void }
}

/** "Có gì mới": mỗi version hiện một lần; cài mới thì chỉ ghi nhận, không hiện. */
export class WhatsNewStore {
  constructor(private readonly deps: WhatsNewDeps) {
    const { current, freshInstall, settings } = deps
    if (settings.get(WHATS_NEW_KEY) === null && freshInstall) settings.set(WHATS_NEW_KEY, current)
  }

  pending(): WhatsNew | null {
    const { current, freshInstall, settings } = this.deps
    const lastShown = settings.get(WHATS_NEW_KEY)
    if (!shouldShowWhatsNew({ current, lastShown, freshInstall })) return null
    let text: string | null
    try {
      text = this.deps.readNotes()
    } catch {
      text = null
    }
    const body = text === null ? null : extractNotes(text, current)
    const notes = body === null ? [] : markdownBullets(body)
    if (notes.length === 0) {
      // Không có ghi chú cho bản này thì thôi, coi như đã xem.
      this.dismiss()
      return null
    }
    return { version: current, notes }
  }

  dismiss(): void {
    this.deps.settings.set(WHATS_NEW_KEY, this.deps.current)
  }
}
