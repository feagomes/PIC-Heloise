import { Box, CssBaseline } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { CurrentScreen } from './screens.jsx'
import { usePrototype } from './use-prototype.js'
import { ConfirmationDialog, Toast } from './ui/feedback.jsx'
import { AppHeader, InterfaceLanguage } from './ui/language.jsx'
import { theme } from './ui/theme.js'
import { ViewMode } from './ui/layout.jsx'
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <InterfaceLanguage>
        <Prototype />
      </InterfaceLanguage>
    </ThemeProvider>
  )
}
function Prototype() {
  const app = usePrototype()
  const { screen, viewMode } = app.navigation
  const { modal, setModal, toast, setToast } = app.feedback
  const web = viewMode === 'web'
  const hasViewSwitch = ['login', 'home', 'patients'].includes(screen)
  const brandInPage = screen === 'home' && web
  return (
    <ViewMode.Provider value={viewMode}>
      <Box
        sx={{
          '--page-gutter': web ? 'clamp(20px, 4vw, 72px)' : '20px',
          '--app-header-height': brandInPage ? { xs: '61px', sm: '0px' } : '61px',
          minHeight: '100dvh',
          mx: 'auto',
          width: '100%',
          maxWidth: web ? 'none' : 400,
          bgcolor: 'background.default',
          boxShadow: web
            ? 'none'
            : {
                xs: 'none',
                sm: 3,
              },
        }}
      >
        <AppHeader
          showLanguage={!hasViewSwitch}
          sx={brandInPage && { display: { xs: 'flex', sm: 'none' } }}
        />
        <CurrentScreen app={app} />
        {modal && <ConfirmationDialog modal={modal} onClose={() => setModal(null)} />}
        {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
      </Box>
    </ViewMode.Provider>
  )
}
