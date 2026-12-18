import { Button, Box, Stack, Typography } from '@mui/material'
import {
  Badge,
  HelpText,
  Page,
  PageBody,
  SplitLayout,
  ScreenHeader,
  Panel,
  SectionTitle,
} from '../ui/layout.jsx'
import { Notice } from '../ui/feedback.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { LockKeyhole, FileText } from 'lucide-react'
import { formatDate, isPhotoType } from '../../shared.js'
const reportSections = [
  ['exam', 'Exame e datas'],
  ['pregnancy', 'Gestação e histórico obstétrico'],
  ['findings', 'Medidas e achados'],
  ['medicines', 'Medicamentos e alergias'],
  ['conclusion', 'Conclusão registrada no PDF'],
]
export function DocumentViewScreen({
  documentId,
  documentBack,
  patientEmergency,
  patient,
  isPatient,
  authorization,
  go,
  reports,
  retryReport,
}) {
  const t = useInterfaceText()
  const doc = patient?.documents?.find((x) => x.id === documentId)
  const allowed = isPatient || (authorization && authorization.exams)
  return (
    <Page>
      <ScreenHeader
        title={doc?.name || t('Exame')}
        translateTitle={false}
        onBack={() => go(patientEmergency ? 'summary' : documentBack, !isPatient)}
      />
      <PageBody>
        {allowed && doc ? (
          <>
            <Badge
              sx={{
                mb: 2,
              }}
            >
              <LockKeyhole size={16} /> {t('Documento somente leitura')}
            </Badge>
            <HelpText>
              {formatDate(doc.date)}
              {doc.result ? ` · ${doc.result}` : ''}
            </HelpText>
            {doc.doctorName && (
              <HelpText>
                {t('Médico responsável')}: {doc.doctorName}
              </HelpText>
            )}
            <SplitLayout
              columns="repeat(2, minmax(0, 1fr))"
              minWidth={921}
              sx={{
                my: 2,
                '& > :only-child': {
                  gridColumn: '1 / -1',
                },
              }}
            >
              <FilePreview document={doc} />
              {isPatient && !patientEmergency && (
                <DocumentReport
                  photo={isPhotoType(doc.type)}
                  report={reports[doc.url]}
                  retry={() => retryReport(doc)}
                />
              )}
            </SplitLayout>
          </>
        ) : (
          <Notice tone="warning">{t('Documento indisponível ou não compartilhado pela paciente.')}</Notice>
        )}
        <Button
          onClick={() => go(patientEmergency ? 'summary' : documentBack, !isPatient)}
          variant="outlined"
          fullWidth
          sx={{
            mt: 2.5,
          }}
        >
          {t('Voltar')}
        </Button>
      </PageBody>
    </Page>
  )
}
export function FilePreview({ document }) {
  const t = useInterfaceText()
  const { url, fileName, name, type } = document
  return (
    <Panel
      sx={{
        minHeight: 250,
        p: 0,
        textAlign: 'center',
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
        borderStyle: 'dashed',
      }}
    >
      {!url ? (
        <Stack
          spacing={1}
          sx={{
            alignItems: 'center',
            p: 2,
          }}
        >
          <FileText size={45} aria-hidden="true" />
          <strong>{fileName}</strong>
          <HelpText>{t('Arquivo demonstrativo. Envie um PDF ou uma foto para visualizar aqui.')}</HelpText>
        </Stack>
      ) : isPhotoType(type) ? (
        <Box
          component="img"
          src={url}
          alt={t('Imagem do exame {name}', {
            name,
          })}
          sx={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: '55dvh',
            objectFit: 'contain',
          }}
        />
      ) : (
        <Box
          sx={{
            width: '100%',
          }}
        >
          <Button href={url} target="_blank" rel="noreferrer">
            {t('Abrir PDF original')}
          </Button>
          <Box
            component="iframe"
            src={url}
            title={t('PDF do exame {name}', {
              name,
            })}
            sx={{
              display: 'block',
              width: '100%',
              height: '55dvh',
              border: 0,
            }}
          />
        </Box>
      )}
    </Panel>
  )
}
function ReportSection({ title, children }) {
  return (
    <Box
      component="section"
      sx={{
        mt: 2,
        pt: 1.5,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Typography
        component="h3"
        sx={{
          fontWeight: 700,
          mb: 0.75,
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  )
}
function ExtractedReport({ report, photo }) {
  const t = useInterfaceText()
  return (
    <>
      <HelpText>
        {t(
          photo
            ? 'Informações extraídas da foto do laudo.'
            : 'Informações extraídas do PDF, com destaques da IA. Confira as páginas de origem.',
        )}
      </HelpText>
      {report.highlightsUnavailable && (
        <Notice tone="warning">
          {t(
            photo
              ? 'Os destaques da IA estão indisponíveis. Os trechos da foto estão abaixo.'
              : 'Os destaques da IA estão indisponíveis. Os trechos do PDF estão abaixo.',
          )}
        </Notice>
      )}
      {report.pagesWithoutText > 0 && (
        <Notice tone="warning">
          {t('{count} página(s) ficaram sem texto legível.', {
            count: report.pagesWithoutText,
          })}
        </Notice>
      )}
      {report.excerpts.some((item) => item.ocr) && (
        <Notice tone="warning">
          {t(
            photo
              ? 'Confira os números e as unidades, especialmente mcg e mg, na foto original.'
              : 'O OCR pode confundir números e unidades. Confira as doses, especialmente mcg e mg, no PDF original.',
          )}
        </Notice>
      )}
      {report.excerpts.length ? (
        reportSections.map(([key, title]) => {
          const items = report.excerpts.filter((item) => item.section === key)
          return (
            <ReportSection
              key={key}
              title={t(photo && key === 'conclusion' ? 'Conclusão registrada na foto' : title)}
            >
              {items.length ? (
                <ul>
                  {items.map((item) => (
                    <Box
                      component="li"
                      key={item.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        p: 0.75,
                        borderRadius: 0.5,
                        fontSize: 15,
                        overflowWrap: 'anywhere',
                        bgcolor: report.highlightIds.includes(item.id) ? 'pink' : undefined,
                      }}
                    >
                      <span>
                        {item.context && (
                          <Box
                            component="strong"
                            sx={{
                              display: 'block',
                            }}
                          >
                            {item.context}
                          </Box>
                        )}
                        {item.text}
                        {item.needsReview && (
                          <Box
                            component="strong"
                            sx={{
                              display: 'block',
                            }}
                          >
                            {t(photo ? 'Conferir leitura na foto' : 'Conferir leitura no PDF')}
                          </Box>
                        )}
                      </span>
                      <Typography
                        component="small"
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          flexShrink: 0,
                        }}
                      >
                        {photo ? t('Foto') : t('Página') + ' ' + item.page}
                        {item.ocr && ' · OCR'}
                      </Typography>
                    </Box>
                  ))}
                </ul>
              ) : (
                <HelpText>{t(photo ? 'Não localizado na foto.' : 'Não localizado no PDF.')}</HelpText>
              )}
            </ReportSection>
          )
        })
      ) : (
        <Typography
          sx={{
            mt: 1.5,
          }}
        >
          {t('Nenhum campo foi selecionado. Consulte as informações no PDF original.')}
        </Typography>
      )}
    </>
  )
}
export function DocumentReport({ report, retry, photo }) {
  const t = useInterfaceText()
  if (!report && !photo) return null
  return (
    <Panel
      component="section"
      aria-label={t('Relatório do documento')}
      sx={{
        my: 0,
      }}
    >
      <SectionTitle
        sx={{
          mt: 0,
        }}
      >
        {t('Relatório do documento')}
      </SectionTitle>
      {!report && (
        <Button variant="outlined" onClick={retry}>
          {t('Gerar relatório da foto')}
        </Button>
      )}
      {report?.status === 'pending' && (
        <Notice>
          {t(photo ? 'Lendo a foto e preparando o relatório…' : 'Lendo o PDF e preparando o relatório…')}
        </Notice>
      )}
      {report?.status === 'error' && (
        <>
          <Notice tone="error">{t(report.message)}</Notice>
          <Button variant="outlined" onClick={retry}>
            {t('Tentar novamente')}
          </Button>
        </>
      )}
      {report?.status === 'ready' &&
        (report.secoes ? (
          Object.entries(report.secoes).map(([title, items]) => (
            <ReportSection key={title} title={title}>
              <ul>
                {items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </ReportSection>
          ))
        ) : (
          <ExtractedReport report={report} photo={photo} />
        ))}
    </Panel>
  )
}
