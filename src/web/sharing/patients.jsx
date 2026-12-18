import { Box, IconButton, InputAdornment, Button, Typography } from '@mui/material'
import {
  EmptyState,
  IconTile,
  MenuButton,
  Page,
  PageBody,
  ScreenHeader,
  ViewSwitch,
} from '../ui/layout.jsx'
import { Field, TextInput } from '../ui/forms.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { Baby, ChevronRight, LogOut, Search, Users, LockKeyhole } from 'lucide-react'
import { gestationalAge, remaining, active } from '../../shared.js'
export function PatientsScreen({
  patients,
  authorizations,
  user,
  search,
  setSearch,
  now,
  viewMode,
  setViewMode,
  logout,
  choosePatient,
}) {
  const t = useInterfaceText()
  const visible = authorizations
    .filter((a) => a.professionalEmail === user?.email && active(a, now))
    .filter((a) => patients[a.patientId]?.fullName?.toLowerCase().includes(search.toLowerCase()))
  return (
    <Page>
      <ScreenHeader
        title="Área do profissional de saúde"
        subtitle={`${t('Pacientes com acesso autorizado')} · ${t(user.function === 'prenatal' ? 'Pré-natalista' : 'Plantonista')}`}
        action={
          <IconButton aria-label={t('Sair')} onClick={logout}>
            <LogOut size={20} />
          </IconButton>
        }
      />
      <PageBody>
        <Field
          optional
          id="patient-search"
          label="Buscar paciente"
          sx={{
            maxWidth: '34rem',
          }}
        >
          <TextInput
            id="patient-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Search size={19} aria-hidden="true" />
              </InputAdornment>
            }
            placeholder={t('Nome da paciente')}
          />
        </Field>
        {visible.length ? (
          visible.map((a) => {
            const p = patients[a.patientId],
              g = a.ficha ? gestationalAge(p) : null,
              hours = (a.expiresAt - now) / 3600000
            return (
              <MenuButton key={a.id} onClick={() => choosePatient(a.patientId)}>
                <IconTile>
                  <Baby size={23} />
                </IconTile>
                <Box
                  component="span"
                  sx={{
                    flex: 1,
                  }}
                >
                  <strong>{p.fullName}</strong>
                  <small>
                    {a.ficha &&
                      (g ? `${g.weeks} ${t('semanas')} · ` : `${t('Idade gestacional não confirmada')} · `)}
                    {t(a.permission === 'edit' && a.ficha ? 'Ver e preencher' : 'Somente ver')} ·{' '}
                    {remaining(a.expiresAt, now, t)}
                  </small>
                  {hours <= 24 && (
                    <Box
                      sx={{
                        fontSize: 14,
                        color: 'attention.text',
                      }}
                      component="span"
                    >
                      {t('Atenção: vence em até 24 h')}
                    </Box>
                  )}
                </Box>
                <ChevronRight size={19} />
              </MenuButton>
            )
          })
        ) : (
          <EmptyState>
            <Users />
            <strong>{t('Nenhuma paciente encontrada.')}</strong>
            {t('Confira a busca ou peça uma nova autorização.')}
          </EmptyState>
        )}
      </PageBody>
      <ViewSwitch
        mode={viewMode}
        onToggle={() => setViewMode((mode) => (mode === 'web' ? 'mobile' : 'web'))}
      />
    </Page>
  )
}
export function ExpiredScreen({ go }) {
  const t = useInterfaceText()
  return (
    <Page>
      <PageBody
        sx={{
          pt: 12,
          textAlign: 'center',
        }}
      >
        <Box
          size={49}
          aria-hidden="true"
          component={LockKeyhole}
          sx={{
            mx: 'auto',
            mb: 2.5,
          }}
        />
        <Typography
          component="h1"
          variant="h1"
          sx={{
            fontSize: {
              xs: '1.5rem',
              sm: 'clamp(28px, 3vw, 40px)',
            },
            mb: 1,
          }}
        >
          {t('Acesso expirado')}
        </Typography>
        <p>
          {t(
            'A autorização venceu. A paciente pode conceder um novo acesso para você consultar as informações.',
          )}
        </p>
        <Button
          onClick={() => go('patients')}
          variant="contained"
          fullWidth
          sx={{
            mt: 3.5,
          }}
        >
          {t('Voltar às pacientes')}
        </Button>
      </PageBody>
    </Page>
  )
}
