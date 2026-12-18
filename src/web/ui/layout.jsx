import { Box, ButtonBase, Paper, Stack, Typography, Button, IconButton } from '@mui/material'
import { styled } from '@mui/material/styles'
import { useEffect, useRef, createContext, useContext } from 'react'
import { ArrowLeft, Monitor, Smartphone } from 'lucide-react'
import { LanguagePicker, useInterfaceText } from './language.jsx'
import useMediaQuery from '@mui/material/useMediaQuery'
export function Page({ actions = false, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        minHeight: 'calc(100dvh - var(--app-header-height, 61px))',
        display: 'flex',
        flexDirection: 'column',
        pb: actions ? 0 : 3,
      }}
    />
  )
}
export function PageBody({ split = false, sx, ...props }) {
  const desktop = useDesktopView()
  return (
    <Box
      component="main"
      {...props}
      sx={[
        {
          flex: 1,
          minWidth: 0,
          px: 'var(--page-gutter)',
          pt: desktop ? 3.5 : 1.5,
          pb: desktop ? 5 : 4,
          ...(desktop && {
            '& > :is(form, fieldset)': {
              maxWidth: '52rem',
            },
          }),
        },
        split && desktop && twoColumns,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
const twoColumns = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
  gap: 'clamp(24px, 4vw, 60px)',
  alignItems: 'start',
}
export function SplitLayout({ columns, minWidth, sx, ...props }) {
  const desktop = useDesktopView(minWidth)
  return (
    <Box
      {...props}
      sx={[
        desktop && {
          ...twoColumns,
          ...(columns && {
            gridTemplateColumns: columns,
          }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
export const PageActions = styled('footer')(({ theme }) => ({
  position: 'sticky',
  bottom: 0,
  zIndex: 2,
  padding: '12px var(--page-gutter) max(12px, env(safe-area-inset-bottom))',
  backgroundColor: theme.palette.background.paper,
  borderTop: '1px solid ' + theme.palette.divider,
}))
export const ButtonRow = styled(Stack)({
  flexDirection: 'row',
  gap: 10,
  '& > *': {
    flex: 1,
    minWidth: 0,
  },
})
export function Panel({ compact = false, sx, ...props }) {
  return (
    <Paper
      variant="outlined"
      {...props}
      sx={[
        {
          p: compact ? 1.5 : 2,
          my: 1.5,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
export function HelpText(props) {
  return <Typography component="p" variant="body2" color="text.secondary" {...props} />
}
export function SectionTitle({ sx, ...props }) {
  return (
    <Typography
      component="h2"
      variant="h2"
      {...props}
      sx={[
        {
          mt: 3,
          mb: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
export const SectionRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  justifyContent: 'space-between',
  paddingBlock: 16,
  borderBottom: '1px solid ' + theme.palette.divider,
  '& h2': {
    fontSize: 17,
  },
  '& p': {
    fontSize: 15,
    color: theme.palette.text.secondary,
    overflowWrap: 'anywhere',
  },
}))
export const MenuButton = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: 76,
  padding: '12px 8px',
  display: 'flex',
  justifyContent: 'flex-start',
  gap: 14,
  textAlign: 'left',
  borderBottom: '1px solid ' + theme.palette.divider,
  '&:hover': {
    backgroundColor: theme.palette.pink,
  },
  '& strong, & small': {
    display: 'block',
  },
  '& small': {
    fontSize: 15,
    color: theme.palette.text.secondary,
    overflowWrap: 'anywhere',
  },
  '& > svg:last-child': {
    marginLeft: 'auto',
    flex: 'none',
    color: theme.palette.text.secondary,
  },
}))
export function IconTile({ emergency = false, large = false, ...props }) {
  return (
    <Box
      component="span"
      {...props}
      sx={{
        width: large ? 56 : 48,
        height: large ? 56 : 48,
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        borderRadius: 1,
        bgcolor: emergency ? 'error.light' : 'pink',
        color: emergency ? 'error.main' : 'primary.dark',
      }}
    />
  )
}
export const EmptyState = styled('div')(({ theme }) => ({
  padding: '32px 12px',
  textAlign: 'center',
  color: theme.palette.text.secondary,
  '& svg': {
    display: 'block',
    margin: '0 auto 10px',
    color: theme.palette.primary.main,
  },
  '& strong': {
    display: 'block',
    color: theme.palette.text.primary,
  },
}))
export function Badge({ risk = false, sx, ...props }) {
  return (
    <Box
      component="span"
      {...props}
      sx={[
        {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.25,
          py: 0.5,
          borderRadius: 0.75,
          fontSize: 15,
          color: risk ? 'text.primary' : 'text.secondary',
          ...(risk
            ? {
                bgcolor: 'pink',
              }
            : {
                border: 1,
                borderColor: 'divider',
              }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
export function ScreenHeader({ title, subtitle, onBack, action, translateTitle = true }) {
  const t = useInterfaceText()
  const desktop = useDesktopView()
  const heading = useRef(null)
  useEffect(
    () =>
      heading.current?.focus({
        preventScroll: true,
      }),
    [title],
  )
  return (
    <Stack
      component="header"
      direction="row"
      spacing={1.5}
      sx={{
        alignItems: 'center',
        minHeight: 68,
        px: 'var(--page-gutter)',
        py: desktop ? 2.5 : 1.5,
        bgcolor: desktop ? 'background.paper' : 'background.default',
        borderBottom: desktop ? 1 : 0,
        borderColor: 'divider',
      }}
    >
      {onBack && (
        <IconButton aria-label={t('Voltar')} onClick={onBack}>
          <ArrowLeft size={23} />
        </IconButton>
      )}
      <Box
        sx={{
          minWidth: 0,
          flex: 1,
        }}
      >
        <Typography
          component="h1"
          variant="h1"
          tabIndex={-1}
          ref={heading}
          sx={{
            width: 'fit-content',
            overflowWrap: 'anywhere',
            fontSize: desktop ? 'clamp(28px, 3vw, 40px)' : undefined,
          }}
        >
          {translateTitle ? t(title) : title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  )
}
export function ViewSwitch({ mode, onToggle }) {
  const t = useInterfaceText()
  const web = mode === 'web'
  const Icon = web ? Smartphone : Monitor
  const desktop = useDesktopView()
  return (
    <Box
      component="footer"
      sx={{
        display: 'grid',
        gridTemplateColumns: desktop ? 'auto auto' : 'minmax(0, 1fr) minmax(0, 1.25fr)',
        alignItems: 'start',
        justifyContent: desktop ? 'end' : 'stretch',
        gap: 1,
        px: 'var(--page-gutter)',
        py: 1.5,
        mt: 'auto',
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <LanguagePicker />
      <Button
        type="button"
        variant="outlined"
        startIcon={<Icon size={19} aria-hidden="true" />}
        onClick={onToggle}
        sx={{ px: desktop ? 2 : 1, borderRadius: 1, borderColor: 'divider', color: 'primary.dark' }}
      >
        {t(web ? 'Ver versão celular' : 'Ver versão web')}
      </Button>
    </Box>
  )
}
export const ViewMode = createContext('mobile')
export function useDesktopView(minWidth = 700) {
  const mode = useContext(ViewMode)
  const wideEnough = useMediaQuery('(min-width: ' + minWidth + 'px)')
  return mode === 'web' && wideEnough
}
