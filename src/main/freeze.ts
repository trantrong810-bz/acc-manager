// Cho trang ngủ: đóng băng bằng Chrome DevTools Protocol (Page.setWebLifecycleState), như Chrome
// làm với tab nền lâu không dùng. Trang đóng băng không chạy script, không hẹn giờ, gần 0 CPU.
import type { WebContents } from 'electron'

type DebuggerLike = Pick<
  WebContents['debugger'],
  'isAttached' | 'attach' | 'detach' | 'sendCommand'
>

export interface FreezeTarget {
  debugger: DebuggerLike
  isDestroyed(): boolean
  setAudioMuted(muted: boolean): void
}

/**
 * Đóng băng hoặc chạy lại trang. Lỗi (trang đang tải, đã bị hủy, debugger bận) chỉ ghi log:
 * trang ẩn vẫn được Chromium giảm tốc, nên tab "ngủ" kém hơn chứ không hỏng.
 */
export async function setFrozen(
  wc: FreezeTarget,
  frozen: boolean,
  log: (message: string, error: unknown) => void = () => undefined,
): Promise<void> {
  if (wc.isDestroyed()) return
  const dbg = wc.debugger
  try {
    if (!dbg.isAttached()) dbg.attach('1.3')
    if (frozen) {
      wc.setAudioMuted(true)
      // Dọn bộ nhớ JS trước khi đóng băng để trả bớt RAM.
      await dbg.sendCommand('HeapProfiler.collectGarbage').catch(() => undefined)
      await dbg.sendCommand('Page.setWebLifecycleState', { state: 'frozen' })
    } else {
      await dbg.sendCommand('Page.setWebLifecycleState', { state: 'active' })
      wc.setAudioMuted(false)
      if (dbg.isAttached()) dbg.detach()
    }
  } catch (error) {
    log(frozen ? 'freeze failed' : 'unfreeze failed', error)
    if (!frozen && !wc.isDestroyed()) wc.setAudioMuted(false)
  }
}

/**
 * setFrozen xếp hàng theo từng trang: lệnh ngủ và lệnh đánh thức gửi sát nhau (bấm vào tab vừa
 * ngủ) vẫn chạy đúng thứ tự, nên trang không bị đóng băng sau khi đã được đánh thức.
 */
export function createFreezer(
  log?: (message: string, error: unknown) => void,
): (wc: FreezeTarget, frozen: boolean) => Promise<void> {
  const queues = new WeakMap<FreezeTarget, Promise<void>>()
  return (wc, frozen) => {
    const next = (queues.get(wc) ?? Promise.resolve()).then(() => setFrozen(wc, frozen, log))
    queues.set(wc, next)
    return next
  }
}
