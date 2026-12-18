import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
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
export function AddressBar({ tab, onBack, onForward, onReload, onNavigate }: AddressBarProps) {
  const { t } = useTranslation()
  const [value, setValue] = useState(tab.url)
  const [prevUrl, setPrevUrl] = useState(tab.url)

  if (prevUrl !== tab.url) {
    setPrevUrl(tab.url)
    setValue(tab.url)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = value.trim()
    if (next.length > 0) onNavigate(next)
  }

  return (
    <form onSubmit={handleSubmit} className="address-bar">
      <button
        type="button"
        aria-label={t('address.back')}
        title={t('address.back')}
        disabled={!tab.canGoBack}
        onClick={onBack}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label={t('address.forward')}
        title={t('address.forward')}
        disabled={!tab.canGoForward}
        onClick={onForward}
      >
        ›
      </button>
      <button
        type="button"
        aria-label={t('address.reload')}
        title={t('address.reload')}
        onClick={onReload}
      >
        ↻
      </button>
      <input
        type="url"
        aria-label={t('address.label')}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </form>
  )
}
