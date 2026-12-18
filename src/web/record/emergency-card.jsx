import { Box, Paper, Stack, Typography } from '@mui/material'
import { HeartPulse } from 'lucide-react'
import { emergencyParity, formatDate } from '../../shared.js'
import { formatMedicine, recordOptions } from './options.js'
import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'
export function allergySummary(patient, t) {
  if (patient.allergyKind === 'medication') {
    return (
      patient.drugAllergies
        ?.map(
          ({ name, reaction, otherReaction }) =>
            name &&
            `${name}${reaction ? ` — ${t(reaction)}${reaction === 'Outra' && otherReaction ? `: ${otherReaction}` : ''}` : ''}`,
        )
        .filter(Boolean)
        .join('; ') || t('Não informado')
    )
  }
  return patient.allergyKind === 'none'
    ? t('Nenhuma alergia conhecida')
    : patient.otherAllergy || t('Não informado')
}
function FactList({ rows, minWidth, separator = false }) {
  const t = useInterfaceText()
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, ' + minWidth + 'px), 1fr))',
        gap: 1.25,
        px: 2,
        py: 1.5,
        overflowWrap: 'anywhere',
        borderColor: 'divider',
        borderTop: separator ? 1 : 0,
      }}
    >
      {rows.map(([label, value]) => (
        <div key={label}>
          <Typography
            component="dt"
            variant="body2"
            color="error.main"
            sx={{
              fontWeight: 700,
            }}
          >
            {t(label)}
          </Typography>
          <Typography component="dd">{value}</Typography>
        </div>
      ))}
    </Box>
  )
}
export function EmergencyCard({ patient, ig }) {
  const t = useInterfaceText()
  const locale = useInterfaceLocale()
  const missing = t('Não informado')
  const updated = patient.emergencyCardUpdatedAt
  const updatedLabel = updated
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(updated)
    : patient.filledDate
      ? t(formatDate(patient.filledDate))
      : missing
  const facts = [
    ['Nome completo', patient.fullName || missing],
    ['Data de nascimento', t(formatDate(patient.birthDate))],
    ['Idade gestacional', ig ? `${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')}` : missing],
    ['Data provável do parto', ig?.dueDate || missing],
    ['Histórico obstétrico (G-P-A)', emergencyParity(patient) || missing],
    ['Tipo sanguíneo', patient.blood ? t(patient.blood) : missing],
  ]
  const clinical = [
    ['Alergias', allergySummary(patient, t)],
    ['Condições crônicas e da gestação', recordOptions(patient, 'health', t).join(', ') || missing],
    ['Remédios em uso', patient.medicines?.map((item) => formatMedicine(item, t)).join('; ') || missing],
  ]
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={t('Cartão de emergência')}
      sx={{
        my: 2,
        overflow: 'hidden',
        bgcolor: 'error.light',
        borderColor: 'error.main',
      }}
    >
      <Stack
        component="h2"
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 1,
          fontSize: 19,
          px: 2,
          py: 1.5,
          bgcolor: 'error.main',
          color: '#fff',
        }}
      >
        <HeartPulse size={23} aria-hidden="true" /> {t('Cartão de emergência')}
      </Stack>
      <FactList rows={facts} minWidth={135} />
      <FactList rows={clinical} minWidth={230} separator />
      <Typography
        variant="body2"
        sx={{
          px: 2,
          py: 1.25,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        {t('Última atualização: {date}', {
          date: updatedLabel,
        })}
      </Typography>
    </Paper>
  )
}
