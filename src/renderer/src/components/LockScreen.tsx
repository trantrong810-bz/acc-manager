import type { VaultStatus } from '../../../shared/types'

export interface LockScreenProps {
  /** `setup` hoặc `locked` (App không hiện màn này khi `unlocked`). */
  status: VaultStatus
  /** Gọi window.api.setupVault; trả trạng thái mới. */
  onSetup: (password: string) => Promise<VaultStatus>
  /** Gọi window.api.unlockVault; trả trạng thái mới (vẫn `locked` nếu sai). */
  onUnlock: (password: string) => Promise<VaultStatus>
}

/**
 * Màn khóa che toàn bộ app (DeepSeek viết thân theo LockScreen.test.tsx).
 * - Bọc ngoài: <main className="lock-screen"><form className="lock-form" …>, tiêu đề <h1>.
 * - `setup`: tiêu đề t('lock.setupTitle'), đoạn t('lock.setupHint') và t('lock.setupWarning'),
 *   hai ô type="password" có nhãn t('lock.password') và t('lock.confirm'), nút submit t('lock.create').
 *   Kiểm tra trước khi gọi onSetup: < 8 ký tự → lỗi t('lock.tooShort'); hai ô khác nhau → t('lock.mismatch').
 * - `locked`: tiêu đề t('lock.unlockTitle'), một ô type="password" nhãn t('lock.password'),
 *   nút submit t('lock.unlock'). onUnlock trả về vẫn `locked` → lỗi t('lock.wrong'), xóa ô, focus lại ô.
 *   `retryAfterMs` > 0 (từ props hoặc kết quả onUnlock) → lỗi t('lock.wait', { seconds: làm tròn lên })
 *   và khóa nút tới khi hết giờ (đếm ngược mỗi giây).
 * - Lỗi hiện trong <p role="alert" className="field-error">. Nút bị khóa trong lúc chờ kết quả.
 * - Ô mật khẩu có autoFocus, autoComplete="off".
 */
export function LockScreen(props: LockScreenProps) {
  void props
  return null
}
