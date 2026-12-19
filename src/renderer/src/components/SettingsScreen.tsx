import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './LanguageSwitcher'

export type SettingsSection = 'general' | 'security' | 'mcp' | 'metrics'

export interface SettingsScreenProps {
  section: SettingsSection
  onSection: (section: SettingsSection) => void
  /** Nội dung từng mục (trừ "Chung" do màn này tự vẽ). */
  security: ReactNode
  mcp: ReactNode
  metrics: ReactNode
}

/**
 * Trang Cài đặt (UI-4b): menu mục bên trái, nội dung bên phải.
 * Mục: Chung (ngôn ngữ), Bảo mật, MCP cho AI, Đo RAM. Mục đang xem có `aria-current="page"`.
 */
export function SettingsScreen({
  section,
  onSection,
  security,
  mcp,
  metrics,
}: SettingsScreenProps) {
  const { t } = useTranslation()
  const items: { id: SettingsSection; label: string }[] = [
    { id: 'general', label: t('settings.general') },
    { id: 'security', label: t('security.open') },
    { id: 'mcp', label: t('mcp.open') },
    { id: 'metrics', label: t('metrics.open') },
  ]

  return (
    <div className="settings">
      <nav className="settings-nav" aria-label={t('settings.nav')}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="nav-row"
            aria-current={item.id === section ? 'page' : undefined}
            onClick={() => onSection(item.id)}
          >
            <span className="nav-row-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="settings-content">
        {section === 'general' && (
          <section className="settings-general" aria-labelledby="settings-general-title">
            <h2 id="settings-general-title">{t('settings.general')}</h2>
            <LanguageSwitcher />
          </section>
        )}
        {section === 'security' && security}
        {section === 'mcp' && mcp}
        {section === 'metrics' && metrics}
      </div>
    </div>
  )
}
