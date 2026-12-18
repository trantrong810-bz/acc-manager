import type { TabsSnapshot } from '../../../shared/types'

export interface TabBarProps {
  snapshot: TabsSnapshot
  /** Tên hiển thị của tài khoản theo id tab (= accountId). */
  labelFor: (accountId: number) => string
  onActivate: (accountId: number) => void
  onClose: (accountId: number) => void
}

/**
 * Thanh tab: `role="tablist"` có nhãn t('tabs.label'); mỗi tab là một nút `role="tab"`
 * (tên = labelFor(id), `aria-selected` khi là activeId, `title` = tiêu đề trang) kèm nút đóng
 * có nhãn t('tabs.close', { name }). Bấm tab → onActivate; bấm đóng → onClose (không kích hoạt tab).
 * Tab đang tải có class `loading`.
 */
export function TabBar(props: TabBarProps) {
  void props
  return null
}
