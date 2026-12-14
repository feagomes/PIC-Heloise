import { createContext, useContext, useEffect, useState } from 'react'
import { Globe, HeartPulse } from 'lucide-react'
import { supportedLocales, translateInterface } from './language-texts.js'

const Language = createContext({ locale: 'pt-BR', text: (text, values) => translateInterface('pt-BR', text, values) })
export const useInterfaceText = () => useContext(Language).text
export const useInterfaceLocale = () => useContext(Language).locale

export function InterfaceLanguage({ children }) {
  const [locale, setLocale] = useState('pt-BR')
  const t = (text, values) => translateInterface(locale, text, values)
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  return <Language.Provider value={{ locale, text: t, setLocale }}>{children}</Language.Provider>
}

export function AppHeader() {
  const { locale, text: t, setLocale } = useContext(Language)
  return <header className="app-header">
    <span className="app-brand"><HeartPulse size={22} aria-hidden="true" />{t('Caderneta pré-natal')}</span>
    <div className="language-control">
      <label htmlFor="interface-language"><Globe size={18} aria-hidden="true" /><span className="sr-only">{t('Idioma')}</span></label>
      <select id="interface-language" value={locale} onChange={e => setLocale(e.target.value)}>
        {supportedLocales.map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
    </div>
  </header>
}
