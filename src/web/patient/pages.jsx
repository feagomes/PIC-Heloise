import { Box, Button, LinearProgress, Typography } from '@mui/material'
import {
  Activity,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileText,
  HeartPulse,
  LogOut,
  Users,
} from 'lucide-react'
import {
  ScreenHeader,
  ViewSwitch,
  Badge,
  IconTile,
  MenuButton,
  Page,
  PageBody,
  SplitLayout,
  useDesktopView,
  HelpText,
  Panel,
} from '../ui/layout.jsx'
import { AppBrand, useInterfaceText } from '../ui/language.jsx'
import { EmergencyCard } from '../record/emergency-card.jsx'
import { CareHistory } from '../record/care-history.jsx'
const links = [
  {
    icon: ClipboardList,
    title: 'Minha ficha',
    subtitle: 'Seus dados mais importantes',
    screen: 'record',
  },
  {
    icon: FileText,
    title: 'Exames',
    subtitle: 'Veja e envie seus documentos',
    screen: 'exams',
  },
  {
    icon: HeartPulse,
    title: 'Cartão de emergência',
    screen: 'emergency-card',
  },
  {
    icon: CalendarDays,
    title: 'Consultas de pré-natal',
    screen: 'consultations',
  },
  {
    icon: Users,
    title: 'Compartilhar',
    subtitle: 'Escolha quem pode ver seus dados',
    screen: 'share',
  },
  {
    icon: Activity,
    title: 'Sinais e sintomas',
    subtitle: 'Receba uma orientação inicial',
    screen: 'symptoms',
  },
]
export function HomeScreen({
  user,
  patientId,
  viewMode,
  setViewMode,
  patient,
  ig,
  go,
  confirmLogout,
  startWizard,
}) {
  const t = useInterfaceText()
  const desktop = useDesktopView()
  const card = {
    minHeight: desktop ? 120 : 84,
    fontFamily: 'inherit',
    '& strong': { fontSize: desktop ? '1.15rem' : '1.05rem', lineHeight: 1.3 },
    '& small': { fontSize: '1rem', lineHeight: 1.35 },
    ...(desktop && {
      p: 2.5,
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'divider',
      borderRadius: 1,
    }),
  }
  return (
    <Page>
      <ScreenHeader
        title="Área da gestante"
        subtitle={t('Olá') + ', ' + (patient?.name || user?.name)}
        action={desktop && <AppBrand large />}
      />
      <PageBody>
        <SplitLayout
          minWidth={921}
          columns="minmax(0, 1fr) minmax(0, 2fr)"
          sx={{ gap: 'clamp(20px, 3vw, 44px)' }}
        >
          <Box>
            <GestationalAgeCard ig={ig} onInform={() => startWizard(patientId, 3, 'record')} />
            {patient?.risk && <Badge risk>{t(patient.risk)}</Badge>}
          </Box>
          <Box
            component="nav"
            aria-label={t('Menu principal')}
            sx={
              desktop
                ? {
                    display: 'grid',
                    gap: 1.75,
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    mt: { sm: 2.5, md: 0 },
                  }
                : {
                    mt: 2.5,
                    borderTop: 1,
                    borderColor: 'divider',
                  }
            }
          >
            {links.map(({ icon: Icon, title, subtitle, screen }) => (
              <MenuButton key={screen} sx={card} onClick={() => go(screen)}>
                <IconTile emergency={screen === 'emergency-card'} large={desktop}>
                  <Icon size={desktop ? 28 : 25} aria-hidden="true" />
                </IconTile>
                <Box component="span" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                  <strong>{t(title)}</strong>
                  {subtitle && <small>{t(subtitle)}</small>}
                </Box>
                <ChevronRight size={22} aria-hidden="true" />
              </MenuButton>
            ))}
            <MenuButton
              type="button"
              aria-haspopup="dialog"
              onClick={confirmLogout}
              sx={[
                card,
                desktop && {
                  gridColumn: '1 / -1',
                  justifySelf: 'center',
                  width: 'calc((100% - 14px) / 2)',
                },
              ]}
            >
              <IconTile large={desktop}>
                <LogOut size={desktop ? 28 : 25} aria-hidden="true" />
              </IconTile>
              <Box component="span" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                <strong>{t('Sair da conta')}</strong>
                <small>{t('Você terá que fazer login novamente')}</small>
              </Box>
              <ChevronRight size={22} aria-hidden="true" />
            </MenuButton>
          </Box>
        </SplitLayout>
      </PageBody>
      <ViewSwitch
        mode={viewMode}
        onToggle={() => setViewMode((mode) => (mode === 'web' ? 'mobile' : 'web'))}
      />
    </Page>
  )
}
export function GestationalAgeCard({ ig, onInform }) {
  const t = useInterfaceText()
  const age = ig && ig.weeks + ' ' + t('semanas e') + ' ' + ig.days + ' ' + t('dias')
  return (
    <Panel
      component="section"
      aria-label={t('Idade gestacional hoje')}
      sx={{
        mt: 0,
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontWeight: 700,
        }}
      >
        {t('Idade gestacional hoje')}
      </Typography>
      {ig ? (
        <>
          <Typography
            component="p"
            variant="h2"
            sx={{
              fontSize: 'clamp(24px, 4vw, 34px)',
              mt: 1,
            }}
          >
            {age}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={Math.min((ig.totalDays / 280) * 100, 100)}
            aria-label={t('Idade gestacional')}
            aria-valuetext={age}
            sx={{
              height: 8,
              borderRadius: 1,
              my: 1.5,
            }}
          />
          <HelpText>
            {t('Data provável do parto')}: <strong>{ig.dueDate}</strong>
          </HelpText>
        </>
      ) : (
        <>
          <HelpText
            sx={{
              mt: 1,
            }}
          >
            {t('Idade gestacional ainda não confirmada.')}
          </HelpText>
          <Button
            variant="outlined"
            sx={{
              mt: 2,
            }}
            onClick={onInform}
          >
            {t('Informar agora')}
          </Button>
        </>
      )}
    </Panel>
  )
}
export function EmergencyCardScreen({ patient, ig, go }) {
  return (
    <Page>
      <ScreenHeader title="Cartão de emergência" onBack={() => go('home')} />
      <PageBody>
        <EmergencyCard patient={patient} ig={ig} />
      </PageBody>
    </Page>
  )
}
export function ConsultationsScreen({ patient, go, openDocument, saveCareEntry }) {
  return (
    <Page>
      <ScreenHeader title="Consultas de pré-natal" onBack={() => go('home')} />
      <PageBody>
        <CareHistory
          kind="consultations"
          editable
          entries={patient.consultations}
          documents={patient.documents}
          openDocument={(id) => openDocument(id, 'consultations')}
          saveEntry={saveCareEntry}
        />
      </PageBody>
    </Page>
  )
}
