import i18next from 'i18next'
import en from './en.json'
import vi from './vi.json'

export const SUPPORTED_LANGUAGES = ['vi', 'en'] as const

export type Language = (typeof SUPPORTED_LANGUAGES)[number]

export const LANGUAGE_STORAGE_KEY = 'acc-manager.language'

let currentI18n: typeof i18next | null = null

function isLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language)
}

export async function initI18n(): Promise<typeof i18next> {
  const instance = i18next.createInstance()
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  const lng = isLanguage(saved) ? saved : 'vi'

  await instance.init({
    lng,
    fallbackLng: 'vi',
    resources: {
      vi: { translation: vi },
      en: { translation: en },
    },
    interpolation: { escapeValue: false },
  })

  currentI18n = instance
  return instance
}

export async function setLanguage(lang: Language): Promise<void> {
  if (currentI18n) {
    await currentI18n.changeLanguage(lang)
  }
  localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
}
