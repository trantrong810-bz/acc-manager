import type { TabState } from '../../../shared/types'

export interface AddressBarProps {
  tab: TabState
  onBack: () => void
  onForward: () => void
  onReload: () => void
  /** Chuỗi người dùng gõ (đã trim, không rỗng); main tự thêm https:// nếu thiếu. */
  onNavigate: (url: string) => void
}

/**
 * Nút Lùi/Tiến/Tải lại (nhãn t('address.back' | 'address.forward' | 'address.reload'),
 * Lùi/Tiến bị disabled theo canGoBack/canGoForward) và ô địa chỉ `<input type="url">`
 * nhãn t('address.label'), hiện tab.url và cập nhật khi tab.url đổi. Enter → onNavigate.
 */
export function AddressBar(props: AddressBarProps) {
  void props
  return null
}
