// Hộp duyệt hành động nguy hiểm (xóa) do agent yêu cầu. CHỈ CLAUDE sửa file này.

/** Hiện hộp hỏi người dùng; trả true nếu bấm Cho phép. Phải đóng hộp khi `signal` bị hủy. */
export type AskFn = (message: string, signal: AbortSignal) => Promise<boolean>

export type ApprovalResult = 'allowed' | 'denied' | 'timeout'

export const APPROVAL_TIMEOUT_MS = 60_000

/**
 * Hỏi từng yêu cầu một (không chồng hộp thoại). Hết thời gian thì coi như Từ chối và đóng hộp.
 * Lỗi khi hỏi cũng coi như Từ chối.
 */
export class ApprovalQueue {
  private chain: Promise<unknown> = Promise.resolve()

  constructor(
    private readonly ask: AskFn,
    private readonly timeoutMs = APPROVAL_TIMEOUT_MS,
  ) {}

  request(message: string): Promise<ApprovalResult> {
    const run = async (): Promise<ApprovalResult> => {
      const controller = new AbortController()
      let timedOut = false
      const timer = setTimeout(() => {
        timedOut = true
        controller.abort()
      }, this.timeoutMs)
      try {
        const allowed = await Promise.race([
          this.ask(message, controller.signal),
          new Promise<boolean>((resolve) =>
            controller.signal.addEventListener('abort', () => resolve(false)),
          ),
        ])
        if (timedOut) return 'timeout'
        return allowed ? 'allowed' : 'denied'
      } catch {
        return timedOut ? 'timeout' : 'denied'
      } finally {
        clearTimeout(timer)
      }
    }
    const result = this.chain.then(run, run)
    this.chain = result.catch(() => undefined)
    return result
  }
}
