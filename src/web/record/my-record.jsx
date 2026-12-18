import { useDesktopView, HelpText, Page, PageBody, Panel, ScreenHeader } from '../ui/layout.jsx'
import { Box, Button, Stack, Typography } from '@mui/material'
import { Accordion } from '../ui/accordion.jsx'
import { useInterfaceText, useInterfaceLocale } from '../ui/language.jsx'
import { formatMedicine, recordOptions } from './options.js'
import { CareHistory } from './care-history.jsx'
import { LockKeyhole } from 'lucide-react'
import { ageYears, obstetricFields } from '../../shared.js'
import { useEffect, useState } from 'react'
import { prototypeRequest } from '../request.js'
const historyTitle = 'Histórico de atualização'

export function RecordScreen({ patientId, patient, ig, go, startWizard, saveCareEntry }) {
  const t = useInterfaceText()
  const desktop = useDesktopView()
  const { pregnancies, vaginal, cesareans, losses } = obstetricFields(patient)
  const editHistory = <RecordEditHistory key={patientId} patientId={patientId} patient={patient} />
  return (
    <Page>
      <ScreenHeader title="Minha ficha" onBack={() => go('home')} />
      <PageBody>
        {desktop && editHistory}
        {!patient?.completed && (
          <Button
            onClick={() => startWizard(patientId, patient?.nextWizardStep || 1, 'home')}
            variant="contained"
            fullWidth
          >
            {t('Continuar preenchimento da ficha')}
          </Button>
        )}
        <HelpText>{t('Toque em Editar para atualizar uma parte da ficha.')}</HelpText>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: desktop ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
            gap: 1.5,
            my: 1.5,
          }}
        >
          {[
            [
              'Idade gestacional',
              ig
                ? `${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')} · ${t('Parto previsto')}: ${ig.dueDate}`
                : t('Idade gestacional ainda não confirmada'),
              3,
              'Tempo de gestação em semanas e dias.',
            ],
            [
              'Tipo sanguíneo',
              t(patient?.blood || t('Não informado')),
              4,
              'Confira o tipo e o sinal no seu exame de sangue.',
            ],
            [
              'Identificação',
              `${patient?.fullName || t('Não informado')} · ${ageYears(patient?.birthDate) || '—'} ${t('anos')} · ${t(patient?.risk || 'Sem classificação')}`,
              1,
            ],
            [
              'Gestação e histórico',
              `${pregnancies} ${t('Gestações').toLowerCase()} · ${vaginal} ${t('Partos normais').toLowerCase()} · ${cesareans} ${t('Cesáreas').toLowerCase()} · ${losses || 0} ${t('Perdas').toLowerCase()}`,
              2,
            ],
            [
              'Problemas de saúde',
              recordOptions(patient, 'health', t).join(', ') || t('Nenhum marcado'),
              5,
            ],
            [
              'Alergias',
              patient?.allergyKind === 'medication'
                ? patient.drugAllergies?.map((x) => x.name).join(', ')
                : patient?.allergyKind === 'none'
                  ? t('Nenhuma alergia conhecida')
                  : patient?.otherAllergy || t('Não informado'),
              8,
            ],
          ].map(([title, detail, step, help]) => (
            <Panel
              key={title}
              component="section"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                my: 0,
                minHeight: 104,
              }}
            >
              <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                <Typography component="h2" fontSize="1.0625rem" fontWeight={700}>
                  {t(title)}
                </Typography>
                <HelpText>{help ? <strong>{detail}</strong> : detail}</HelpText>
                {help && <HelpText>{t(help)}</HelpText>}
              </Box>
              <Button
                aria-label={t('Editar {section}', {
                  section: t(title).toLowerCase(),
                })}
                onClick={() => startWizard(patientId, step, 'record')}
                sx={{ flexShrink: 0, px: 1 }}
              >
                {t('Editar')}
              </Button>
            </Panel>
          ))}
        </Box>
        <Accordion title="Infecções" count={recordOptions(patient, 'infections', t).length}>
          <p>{recordOptions(patient, 'infections', t).join(', ') || t('Nenhuma marcada')}</p>
          <Panel compact>
            <Box
              size={16}
              component={LockKeyhole}
              sx={{
                display: 'inline',
                mr: 0.5,
              }}
            />{' '}
            {t('Informação sigilosa:')} {t(patient?.hiv || 'Não informado')}
          </Panel>
          <Button onClick={() => startWizard(patientId, 6, 'record')}>{t('Editar')}</Button>
        </Accordion>
        <Accordion
          title="Gestações anteriores: fatos importantes"
          count={recordOptions(patient, 'history', t).length}
        >
          <p>{recordOptions(patient, 'history', t).join(', ') || t('Nenhum marcado')}</p>
          <Button onClick={() => startWizard(patientId, 7, 'record')}>{t('Editar')}</Button>
        </Accordion>
        <Accordion title="Remédios que uso" count={patient?.medicines?.length || 0}>
          {patient?.medicines?.length ? (
            patient.medicines.map((m) => <p key={m.id}>{formatMedicine(m, t)}</p>)
          ) : (
            <p>{t('Nenhum remédio adicionado.')}</p>
          )}
          <Button onClick={() => startWizard(patientId, 9, 'record')}>{t('Editar')}</Button>
        </Accordion>
        <CareHistory kind="vaccines" editable entries={patient.vaccines} saveEntry={saveCareEntry} />
        <Button
          onClick={() => go('exams')}
          variant="outlined"
          fullWidth
          sx={{
            mt: 2,
          }}
        >
          {t('Ver meus exames')}
        </Button>
        {!desktop && editHistory}
      </PageBody>
    </Page>
  )
}
function EditStamp({ edit }) {
  const locale = useInterfaceLocale()
  const date = new Date(edit.editedAt || edit.date + 'T00:00:00')
  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    ...(edit.editedAt && {
      timeStyle: 'short',
    }),
  })
  return (
    <Stack
      component="span"
      direction="row"
      sx={{
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '2px 12px',
      }}
    >
      <Typography
        component="strong"
        variant="body2"
        sx={{
          fontWeight: 700,
          overflowWrap: 'anywhere',
        }}
      >
        {edit.author}
      </Typography>
      <Typography
        component="time"
        variant="body2"
        color="text.secondary"
        dateTime={edit.editedAt || edit.date}
      >
        {format.format(date)}
      </Typography>
    </Stack>
  )
}
export function RecordEditHistory({ patientId, patient }) {
  const t = useInterfaceText()
  const [result, setResult] = useState(null)
  useEffect(() => {
    let current = true
    prototypeRequest('patients/' + patientId + '/record')
      .then((edits) => {
        if (current)
          setResult({
            edits,
          })
      })
      .catch((error) => {
        if (current)
          setResult({
            error: error.message,
          })
      })
    return () => {
      current = false
    }
  }, [patientId, patient.vaccines])
  const legacy =
    patient.filledBy &&
    /^\d{4}-\d{2}-\d{2}$/.test(patient.filledDate || '') &&
    Number.isFinite(Date.parse(patient.filledDate))
      ? [
          {
            id: 'legacy',
            author: patient.filledBy,
            date: patient.filledDate,
          },
        ]
      : []
  const edits = [...(result?.edits || []), ...legacy]
  const [latest] = edits
  if (!latest || !result || result.error)
    return (
      <Panel component="section" aria-label={t(historyTitle)}>
        <Typography
          component="h2"
          sx={{
            fontWeight: 700,
          }}
        >
          {t(historyTitle)}
        </Typography>
        <HelpText role="status">
          {t(result?.error || (result ? 'Nenhuma edição registrada.' : 'Carregando histórico…'))}
        </HelpText>
      </Panel>
    )
  return (
    <Accordion title={historyTitle} preview={<EditStamp edit={latest} />}>
      <Box
        component="ol"
        aria-label={t('Últimas edições da ficha')}
        sx={{
          position: 'relative',
          pl: 2.5,
          py: 0.5,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 10,
            bottom: 12,
            left: 4,
            borderLeft: 2,
            borderColor: 'success.main',
          },
        }}
      >
        {edits.slice(0, 3).map((edit) => (
          <Box
            component="li"
            key={edit.id}
            sx={{
              position: 'relative',
              pb: 1,
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 6,
                left: -20,
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: 'success.main',
              },
            }}
          >
            <EditStamp edit={edit} />
          </Box>
        ))}
        {edits.length > 3 && (
          <Typography
            component="li"
            color="success.main"
            aria-label={t('Há mais edições no histórico.')}
            sx={{
              fontWeight: 700,
            }}
          >
            ...
          </Typography>
        )}
      </Box>
    </Accordion>
  )
}
