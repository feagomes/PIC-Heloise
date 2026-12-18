import { useEffect, useState } from 'react'
const patientScreens = ['summary', 'wizard', 'document-view']
export function useNavigation({ user, hasExpired, canOpenPatient, setFormError }) {
  const [screen, setScreen] = useState('login')
  const [viewMode, setViewMode] = useState(() =>
    window.matchMedia('(min-width: 700px)').matches ? 'web' : 'mobile',
  )
  useEffect(() => {
    if (hasExpired && patientScreens.includes(screen)) setScreen('expired')
  }, [hasExpired, screen])
  function go(next, protectedPatient = false) {
    setFormError('')
    const allowed = !protectedPatient || user?.profile === 'patient' || canOpenPatient()
    setScreen(allowed ? next : 'expired')
    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }
  return {
    screen,
    viewMode,
    setViewMode,
    go,
  }
}
