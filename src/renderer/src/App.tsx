import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './components/LanguageSwitcher'

export default function App() {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>{t('app.title')}</h1>
        <p className="sidebar-empty">{t('sidebar.empty')}</p>
        <LanguageSwitcher />
      </aside>
      <main className="main">
        <p>{t('main.placeholder')}</p>
      </main>
    </div>
  )
}
