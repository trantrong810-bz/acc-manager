import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES, setLanguage, type Language } from '../i18n'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    void setLanguage(event.target.value as Language)
  }

  return (
    <div className="language-switcher">
      <label htmlFor="language-select">{t('language.label')}</label>
      <select id="language-select" value={i18n.language} onChange={handleChange}>
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {t(`language.${lang}`)}
          </option>
        ))}
      </select>
    </div>
  )
}
