import { useTranslation } from 'react-i18next'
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
export function TabBar({ snapshot, labelFor, onActivate, onClose }: TabBarProps) {
  const { t } = useTranslation()

  return (
    <div role="tablist" aria-label={t('tabs.label')} className="tabbar">
      {snapshot.tabs.map((tab) => {
        const active = tab.id === snapshot.activeId
        const label = labelFor(tab.id)
        const classes = ['tab', active && 'active', tab.loading && 'loading']
          .filter(Boolean)
          .join(' ')

        return (
          <div key={tab.id} className={classes}>
            <button
              type="button"
              role="tab"
              aria-selected={active}
              title={tab.title}
              className="tab-button"
              onClick={() => onActivate(tab.id)}
            >
              {label}
            </button>
            <button
              type="button"
              className="tab-close"
              aria-label={t('tabs.close', { name: label })}
              onClick={() => onClose(tab.id)}
            >
              ×
            </button>
          </div>
        )
      })}
    </div>
  )
}
