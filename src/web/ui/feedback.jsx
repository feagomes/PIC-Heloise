import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  SnackbarContent,
} from '@mui/material'
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useInterfaceText } from './language.jsx'
import { useDesktopView } from './layout.jsx'
import { useEffect, useState } from 'react'
export function Notice({ tone = 'info', icon: Icon = AlertCircle, children }) {
  const colors =
    tone === 'info'
      ? {
          bgcolor: 'pink',
          color: 'text.primary',
        }
      : undefined
  return (
    <Alert
      icon={<Icon size={18} aria-hidden="true" />}
      severity={tone}
      role={tone === 'error' ? 'alert' : 'status'}
      sx={{
        my: 1.5,
        ...colors,
      }}
    >
      {children}
    </Alert>
  )
}
const alertColors = {
  red: ['error.main', 'error.light'],
  orange: ['attention.text', 'attention.background'],
  yellow: ['warning.main', 'warning.light'],
  green: ['success.main', 'success.light'],
}
export function AlertLine({ level, label, text }) {
  const t = useInterfaceText()
  const Icon = level === 'green' ? CheckCircle2 : level === 'yellow' ? AlertCircle : AlertTriangle
  const [color, bgcolor] = alertColors[level]
  return (
    <Alert
      icon={<Icon size={19} aria-hidden="true" />}
      sx={{
        color,
        bgcolor,
        my: 0.75,
        '& .MuiAlert-icon': {
          color,
        },
      }}
    >
      <strong>{t(label)}:</strong> {text}
    </Alert>
  )
}
export function ConfirmationDialog({ modal, onClose }) {
  const t = useInterfaceText()
  const desktop = useDesktopView()
  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      slotProps={{
        container: {
          sx: {
            alignItems: desktop ? 'center' : 'flex-end',
          },
        },
        paper: {
          role: 'alertdialog',
          sx: desktop
            ? {}
            : {
                m: 0,
                width: '100%',
                borderRadius: '20px 20px 0 0',
                maxHeight: '85dvh',
              },
        },
      }}
    >
      <DialogTitle id="confirm-title">{t(modal.title)}</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirm-body">{t(modal.body)}</DialogContentText>
      </DialogContent>
      <DialogActions
        sx={{
          px: 3,
          pb: 2.5,
        }}
      >
        <Button autoFocus variant="outlined" onClick={onClose}>
          {t('Cancelar')}
        </Button>
        <Button color="error" variant="contained" onClick={modal.action}>
          {t(modal.confirm)}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
export function Toast({ toast, onClose }) {
  const t = useInterfaceText()
  function undo() {
    toast.undo()
    onClose()
  }
  return (
    <Snackbar
      open
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      sx={{
        bottom: {
          xs: 80,
          sm: 48,
        },
      }}
    >
      <SnackbarContent
        role="status"
        message={t(toast.message)}
        action={
          toast.undo && (
            <Button color="inherit" onClick={undo}>
              {t('Desfazer')}
            </Button>
          )
        }
      />
    </Snackbar>
  )
}
export function useFeedback() {
  const [formError, setFormError] = useState('')
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])
  function flash(message, undo) {
    setToast({
      message,
      undo,
    })
  }
  return {
    formError,
    setFormError,
    modal,
    setModal,
    toast,
    setToast,
    flash,
  }
}
