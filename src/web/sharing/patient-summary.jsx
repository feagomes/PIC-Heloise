import { Box, Button } from '@mui/material'
import {
  Badge,
  HelpText,
  MenuButton,
  Page,
  PageBody,
  Panel,
  SectionTitle,
  SplitLayout,
  ScreenHeader,
} from '../ui/layout.jsx'
import { Accordion } from '../ui/accordion.jsx'
import { AlertLine, Notice } from '../ui/feedback.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { formatMedicine, recordOptions } from '../record/options.js'
import { EmergencyCard, allergySummary } from '../record/emergency-card.jsx'
import { CareHistory } from '../record/care-history.jsx'
import { Baby, ChevronRight, Clock3, FileText, LockKeyhole } from 'lucide-react'
import {
  ageYears,
  clinicalAlerts,
  formatDate,
  medicalNotation,
  remaining,
  absoluteExpiry,
} from '../../shared.js'
export default function SummaryScreen({
  expireAuthorization,
  patientId,
  now,
  patientEmergency,
  setPatientEmergency,
  patient,
  isPatient,
  authorization,
  hasExpired,
  ig,
  canEdit,
  go,
  startWizard,
  openDocument,
  saveCareEntry,
}) {
  const t = useInterfaceText()
  if (hasExpired && !patientEmergency) return null
  const own = isPatient && patientEmergency
  const allowFicha = own || authorization?.ficha
  const allowExams = own || authorization?.exams
  const readOnly = own || !canEdit
  const alerts = allowFicha ? clinicalAlerts(patient, t) : []
  return (
    <Page>
      <ScreenHeader
        title={own ? t('Minha ficha de urgência') : patient.fullName}
        translateTitle={false}
        subtitle={
          allowFicha
            ? `${ageYears(patient.birthDate) ?? '—'} ${t('anos')} · ${ig ? `${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')}` : t('Idade gestacional não confirmada')}`
            : undefined
        }
        onBack={() => {
          setPatientEmergency(false)
          go(own ? 'orientation' : 'patients')
        }}
      />
      <PageBody>
        {!own && (
          <Notice icon={Clock3}>
            {t('Acesso até')} {absoluteExpiry(authorization.expiresAt)} ·{' '}
            {remaining(authorization.expiresAt, now, t)}
          </Notice>
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {allowFicha && <Badge risk>{t(patient.risk || 'Risco não informado')}</Badge>}
          {readOnly && (
            <Badge>
              <LockKeyhole size={16} /> {t('Modo somente leitura')}
            </Badge>
          )}
        </Box>
        {allowFicha && <EmergencyCard patient={patient} ig={ig} />}
        <SplitLayout>
          <div>
            {allowFicha ? (
              <>
                <Box
                  aria-label={t('Alertas clínicos')}
                  component="section"
                  sx={{
                    mt: 2.5,
                  }}
                >
                  <SectionTitle>{t('Alertas clínicos')}</SectionTitle>
                  {alerts.length ? (
                    alerts.map((a, i) => <AlertLine key={i} {...a} />)
                  ) : (
                    <AlertLine level="green" label="Sem alerta" text={t('Nenhum alerta registrado')} />
                  )}
                </Box>
                <SectionTitle>{t('Alergias')}</SectionTitle>
                <p>{allergySummary(patient, t)}</p>
                <Accordion title="Gestação e histórico obstétrico" defaultOpen={own}>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                      my: 1.5,
                      '& > div': {
                        p: 1,
                        textAlign: 'center',
                      },
                      '& small': {
                        display: 'block',
                        color: 'text.secondary',
                      },
                    }}
                  >
                    <div>
                      <small>{t('Tipo sanguíneo')}</small>
                      <strong>{t(patient.blood || '—')}</strong>
                    </div>
                    <div>
                      <small>{t('Histórico')}</small>
                      <strong>{medicalNotation(patient)}</strong>
                    </div>
                    <div>
                      <small>{t('Gestação')}</small>
                      <strong>
                        {patient.babies === 'multiple'
                          ? `${patient.babyCount || 2} ${t('bebês')}`
                          : t('Um bebê')}
                      </strong>
                    </div>
                  </Box>
                  {patient.babies === 'multiple' && (
                    <Notice icon={Baby}>{t(patient.placenta || 'Tipo de placenta não informado')}</Notice>
                  )}
                  <Accordion
                    title="Gestações anteriores"
                    count={recordOptions(patient, 'history', t).length}
                  >
                    <p>{recordOptions(patient, 'history', t).join(', ') || t('Nenhuma marcada')}</p>
                  </Accordion>
                </Accordion>
                <Accordion title="Problemas de saúde e remédios" defaultOpen={own}>
                  <SectionTitle>{t('Problemas de saúde')}</SectionTitle>
                  <p>{recordOptions(patient, 'health', t).join(', ') || t('Nenhum marcado')}</p>
                  <SectionTitle>{t('Remédios em uso')}</SectionTitle>
                  <p>
                    {patient.medicines?.length
                      ? patient.medicines.map((item) => formatMedicine(item, t)).join('; ')
                      : t('Nenhum registrado')}
                  </p>
                </Accordion>
                <Accordion title="Infecções" count={recordOptions(patient, 'infections', t).length}>
                  <p>{recordOptions(patient, 'infections', t).join(', ') || t('Nenhuma marcada')}</p>
                </Accordion>
                {(own || authorization?.confidential) && (
                  <Panel compact>
                    <HelpText component="span">
                      <Box
                        size={15}
                        component={LockKeyhole}
                        sx={{
                          display: 'inline',
                          mr: 0.5,
                        }}
                      />{' '}
                      {t('Informação sigilosa')}
                    </HelpText>
                    <p>
                      {t('HIV')}: {t(patient.hiv || 'Não informado')}
                    </p>
                  </Panel>
                )}
                <Accordion title="Contatos" defaultOpen={own}>
                  <p>
                    {t('Emergência')}: {patient.emergencyName || t('Não informado')}{' '}
                    {patient.emergencyRelation ? `(${t(patient.emergencyRelation)})` : ''}
                  </p>
                  {patient.emergencyPhone && (
                    <Button
                      href={`tel:${patient.emergencyPhone.replace(/\D/g, '')}`}
                      variant="outlined"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <span>{t('Ligar para contato')}</span>
                    </Button>
                  )}
                  <Box
                    component="p"
                    sx={{
                      mt: 1.5,
                    }}
                  >
                    {t('Pré-natalista')}: {patient.prenatalName || t('Não informado')}{' '}
                    {patient.prenatalCrm || ''}
                  </Box>
                  {patient.prenatalContact && (
                    <Button
                      href={`tel:${patient.prenatalContact.replace(/\D/g, '')}`}
                      variant="outlined"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <span>{t('Ligar para pré-natalista')}</span>
                    </Button>
                  )}
                </Accordion>
                {!own && (
                  <CareHistory
                    kind="vaccines"
                    entries={patient.vaccines}
                    editable={canEdit}
                    saveEntry={saveCareEntry}
                  />
                )}
              </>
            ) : (
              <Notice icon={LockKeyhole}>{t('Ficha: Não compartilhado pela paciente.')}</Notice>
            )}
          </div>
          <section>
            <SectionTitle>{t('Exames')}</SectionTitle>
            {allowExams ? (
              patient.documents?.length ? (
                patient.documents.map((doc) => (
                  <MenuButton key={doc.id} onClick={() => openDocument(doc.id)}>
                    <FileText size={21} />
                    <span>
                      <strong>{doc.name}</strong>
                      <small>
                        {formatDate(doc.date)} · {doc.result || t('Sem resultado curto')}
                      </small>
                    </span>
                    <ChevronRight size={18} />
                  </MenuButton>
                ))
              ) : (
                <HelpText>{t('Nenhum exame enviado.')}</HelpText>
              )
            ) : (
              <Notice icon={LockKeyhole}>{t('Exames: Não compartilhado pela paciente.')}</Notice>
            )}
            {!own && canEdit && allowFicha && (
              <Button
                onClick={() => startWizard(patientId, 1, 'summary')}
                variant="contained"
                fullWidth
                sx={{
                  mt: 3,
                }}
              >
                {t('Preencher ficha com a paciente')}
              </Button>
            )}
            {!own && allowFicha && (
              <CareHistory
                kind="consultations"
                entries={patient.consultations}
                editable={canEdit}
                documents={allowExams ? patient.documents : []}
                openDocument={allowExams ? openDocument : undefined}
                saveEntry={saveCareEntry}
              />
            )}
          </section>
        </SplitLayout>
        {!own && (
          <Button
            onClick={expireAuthorization}
            fullWidth
            sx={{
              mt: 2,
            }}
          >
            {t('Simular expiração')}{' '}
            <Box
              component="span"
              sx={{
                position: 'absolute',
                width: '1px',
                height: '1px',
                overflow: 'hidden',
                clip: 'rect(0,0,0,0)',
              }}
            >
              {t('do protótipo')}
            </Box>
          </Button>
        )}
      </PageBody>
    </Page>
  )
}
