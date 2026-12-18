// Sao chép bí mật: main ghi clipboard và tự xóa sau 30 giây. CHỈ CLAUDE sửa file này.
// Chỉ xóa nếu clipboard vẫn còn đúng giá trị đã chép (người dùng chép thứ khác thì để yên).

/** Phần clipboard của Electron (API bất đồng bộ từ Electron 45). */
export interface ClipboardLike {
  writeText(text: string): Promise<void>
  readText(): Promise<string>
}

export const CLIPBOARD_CLEAR_MS = 30_000

export class ClipboardGuard {
  private last: string | null = null
  private timer: ReturnType<typeof setTimeout> | null = null

  constructor(
    private readonly clipboard: ClipboardLike,
    private readonly clearMs = CLIPBOARD_CLEAR_MS,
  ) {}

  async copy(text: string): Promise<void> {
    await this.clipboard.writeText(text)
    this.last = text
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.clearNow(), this.clearMs)
    this.timer.unref?.()
  }

  /** Xóa ngay nếu clipboard còn giá trị đã chép (gọi khi hết giờ, khi khóa app, khi thoát). */
  async clearNow(): Promise<void> {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    const last = this.last
    this.last = null
    if (last !== null && (await this.clipboard.readText()) === last)
      await this.clipboard.writeText('')
  }
}
