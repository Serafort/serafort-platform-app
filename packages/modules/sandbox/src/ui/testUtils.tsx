import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import i18next from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { SANDBOX_NAMESPACE, registerSandboxI18n } from '../i18n/resources'

/** A real i18next instance carrying the tour's English strings, so tests assert on what a visitor reads. */
export async function createTestI18n(lng: 'en' | 'fr' | 'ar' = 'en') {
  const instance = i18next.createInstance()
  await instance.use(initReactI18next).init({
    lng,
    fallbackLng: 'en',
    defaultNS: SANDBOX_NAMESPACE,
    ns: [SANDBOX_NAMESPACE],
    resources: {},
    // Synchronous init: the banner tests run on fake timers, and a deferred init would wait on one forever.
    initAsync: false,
    interpolation: { escapeValue: false },
  })
  registerSandboxI18n(instance)
  return instance
}

export async function renderWithI18n(ui: ReactElement, lng: 'en' | 'fr' | 'ar' = 'en') {
  const i18n = await createTestI18n(lng)
  return render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)
}

/**
 * A working `localStorage` for the test. Node's own experimental global of that name shadows jsdom's and is
 * undefined without `--localstorage-file`, which would make every stored-tenant test a silent no-op.
 */
export function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  }
}
