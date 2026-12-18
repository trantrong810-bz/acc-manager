import type { Account } from '../../../shared/types'

export interface CredentialBarProps {
  /** Tài khoản của tab đang xem. */
  account: Account
}

/**
 * Thanh nhỏ dưới thanh địa chỉ để chép thông tin đăng nhập (DeepSeek viết thân theo CredentialBar.test.tsx).
 * - Không có username, không hasPassword, không hasTotp → trả null.
 * - <div className="credential-bar" role="group" aria-label={t('credentials.label')}>.
 * - Nút t('credentials.copyUsername') (khi có username), t('credentials.copyPassword') (khi hasPassword):
 *   gọi window.api.copyAccountField(account.id, 'username' | 'password'). Mật khẩu không bao giờ hiện.
 * - hasTotp: gọi window.api.getTotpCode(account.id) lúc đầu và mỗi giây (setInterval 1000, dọn khi
 *   unmount hoặc đổi account); hiện mã trong <code className="totp-code"> và
 *   <span>{t('credentials.totpLeft', { seconds })}</span>; nút t('credentials.copyTotp') gọi
 *   copyAccountField(account.id, 'totp'). Lỗi khi lấy mã thì bỏ qua (giữ mã cũ).
 * - Chép xong: hiện <span role="status">{t('credentials.copied')}</span> trong 3 giây.
 */
export function CredentialBar(props: CredentialBarProps) {
  void props
  return null
}
