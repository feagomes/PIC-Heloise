import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { InputAdornment, MenuItem, Select, Stack, Typography } from '@mui/material'
import { Globe, HeartPulse } from 'lucide-react'
import { supportedLocales, translateInterface } from '../i18n/translate.js'
const portuguese = { locale: 'pt-BR', catalog: {} }
const Language = createContext({ locale: portuguese.locale, text: translateInterface })
export const useInterfaceText = () => useContext(Language).text
export const useInterfaceLocale = () => useContext(Language).locale
export function InterfaceLanguage({ children }) {
  const [{ locale, catalog }, setLanguage] = useState(portuguese)
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const latest = useRef(0)
  const text = (message, values) => translateInterface(message, values, catalog)

  async function changeLanguage(code) {
    const request = ++latest.current
    setError('')
    if (code === 'pt-BR') {
      setLanguage(portuguese)
      setPending('')
      return
    }

    setPending(code)
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}translations/${code}.json`)
      if (!response.ok) throw new Error('Idioma indisponível.')
      const translations = await response.json()
      if (!translations || typeof translations !== 'object' || Array.isArray(translations)) {
        throw new Error('Idioma indisponível.')
      }
      if (request === latest.current) setLanguage({ locale: code, catalog: translations })
    } catch {
      if (request === latest.current) setError('Idioma indisponível.')
    } finally {
      if (request === latest.current) setPending('')
    }
  }

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  return (
    <Language.Provider
      value={{
        locale,
        text,
        changeLanguage,
        pending,
        error,
      }}
    >
      {children}
    </Language.Provider>
  )
}

export function AppBrand({ large = false }) {
  const text = useInterfaceText()
  return (
    <Stack
      component="span"
      direction="row"
      gap={large ? 1.5 : 1}
      alignItems="center"
      color="primary.dark"
      sx={{ '& svg': { flexShrink: 0 } }}
    >
      <HeartPulse size={large ? 40 : 22} aria-hidden="true" />
      <Typography component="span" fontWeight={700} fontSize={large ? '1.25rem' : '1rem'}>
        {text('Caderneta pré-natal')}
      </Typography>
    </Stack>
  )
}

export function LanguagePicker() {
  const { locale, text, changeLanguage, pending, error } = useContext(Language)
  return (
    <Stack sx={{ minWidth: 0 }}>
      <Select
        value={pending || locale}
        onChange={(event) => changeLanguage(event.target.value)}
        SelectDisplayProps={{ 'aria-label': text('Idioma'), 'aria-busy': Boolean(pending) }}
        startAdornment={
          <InputAdornment position="start" sx={{ color: 'primary.dark', mr: 0.75 }}>
            <Globe size={18} aria-hidden="true" />
          </InputAdornment>
        }
        sx={{
          minHeight: 48,
          borderRadius: 1,
          color: 'primary.dark',
          fontWeight: 700,
          pl: 1.25,
          '& .MuiSelect-select.MuiOutlinedInput-input': { py: 1.25, pr: 3.25, pl: 0 },
          '& .MuiSelect-icon': { color: 'inherit' },
        }}
      >
        {supportedLocales.map(([code, name]) => (
          <MenuItem key={code} value={code} lang={code}>
            {name}
          </MenuItem>
        ))}
      </Select>
      {(pending || error) && (
        <Typography variant="caption" role="status" sx={{ mt: 0.5 }}>
          {text(error || 'Carregando…')}
        </Typography>
      )}
    </Stack>
  )
}

export function AppHeader({ showLanguage, sx }) {
  return (
    <Stack
      component="header"
      direction="row"
      sx={[
        {
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          minHeight: 60,
          px: 'var(--page-gutter)',
          py: 1,
          gap: 1,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        },
        sx,
      ]}
    >
      <AppBrand />
      {showLanguage && <LanguagePicker />}
    </Stack>
  )
}
