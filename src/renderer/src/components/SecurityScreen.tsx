import type { VaultStatus } from '../../../shared/types'

export interface SecurityScreenProps {
  status: VaultStatus
  /** Gọi khi lưu số phút tự khóa xong, với trạng thái mới từ main. */
  onStatus: (status: VaultStatus) => void
}

/**
 * Màn "Bảo mật" (DeepSeek viết thân theo SecurityScreen.test.tsx).
 * - <section className="security-screen">, <h2>{t('security.title')}</h2>.
 * - Form 1 (<form aria-label={t('security.changeTitle')}>, <h3> cùng chữ): ba ô type="password"
 *   nhãn t('security.oldPassword'), t('security.newPassword'), t('security.confirmPassword');
 *   nút submit t('security.change'). Mới < 8 ký tự → t('lock.tooShort'); hai ô mới khác nhau →
 *   t('lock.mismatch') (không gọi API). Gọi window.api.changeMasterPassword(cũ, mới): true → xóa
 *   ba ô, hiện t('security.changed') trong <p role="status">; false → t('security.wrongOld') trong
 *   <p role="alert" className="field-error">.
 * - Form 2: ô type="number" nhãn t('security.autoLock'), min 0, max 1440, giá trị đầu
 *   status.autoLockMinutes; nút t('security.autoLockSave'). Không phải số nguyên 0–1440 →
 *   t('security.autoLockInvalid') (role="alert"). Hợp lệ → window.api.setAutoLockMinutes(n),
 *   gọi onStatus(kết quả), hiện t('security.autoLockSaved') (role="status").
 */
export function SecurityScreen(props: SecurityScreenProps) {
  void props
  return null
}
