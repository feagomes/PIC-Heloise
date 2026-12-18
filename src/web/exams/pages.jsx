import { Box, Button } from '@mui/material'
import {
  EmptyState,
  Page,
  PageActions,
  PageBody,
  SectionRow,
  ScreenHeader,
  HelpText,
} from '../ui/layout.jsx'
import { Notice } from '../ui/feedback.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { FileText, Upload } from 'lucide-react'
import { formatDate, localISO, photoTypes } from '../../shared.js'
import { Field, FileInput, LocalizedForm, SelectInput, TextInput } from '../ui/forms.jsx'
export function ExamsScreen({
  editDocument,
  startDocument,
  recordsError,
  patient,
  go,
  openDocument,
  removeDocument,
  reports,
}) {
  const t = useInterfaceText()
  return (
    <Page actions>
      <ScreenHeader title="Meus exames" onBack={() => go('home')} />
      <PageBody>
        {recordsError && <Notice tone="error">{t(recordsError)}</Notice>}
        <Notice>
          {t(
            'Não recebeu cópia do exame? Tudo bem. O mais importante são os dados da sua ficha. Se quiser, peça a cópia na sua UBS.',
          )}
        </Notice>
        {patient?.documents?.length ? (
          patient.documents.map((doc) => (
            <SectionRow key={doc.id}>
              <FileText size={22} />
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <h2>{doc.name}</h2>
                <p>
                  {formatDate(doc.date)}
                  {doc.result ? ` · ${doc.result}` : ''}
                </p>
                {reports[doc.url] && (
                  <p role="status">
                    {t(
                      {
                        pending: 'Gerando relatório…',
                        ready: 'Relatório disponível',
                        error: 'Relatório indisponível. Abra o exame para ver o motivo.',
                      }[reports[doc.url].status],
                    )}
                  </p>
                )}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    mt: 0.5,
                  }}
                >
                  <Button
                    onClick={() => openDocument(doc.id)}
                    sx={{
                      px: 0.75,
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                      minHeight: 48,
                    }}
                  >
                    {t('Ver')}
                  </Button>
                  <Button
                    onClick={() => editDocument(doc)}
                    sx={{
                      px: 0.75,
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                      minHeight: 48,
                    }}
                  >
                    {t('Editar')}
                  </Button>
                  <Button
                    onClick={() => removeDocument(doc)}
                    sx={{
                      px: 0.75,
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                      minHeight: 48,
                    }}
                  >
                    {t('Remover')}
                  </Button>
                </Box>
              </Box>
            </SectionRow>
          ))
        ) : (
          <EmptyState>
            <FileText />
            <strong>{t('Você ainda não enviou exames.')}</strong>
            {t('Envie um PDF ou uma foto quando tiver uma cópia.')}
          </EmptyState>
        )}
      </PageBody>
      <PageActions>
        <Button onClick={startDocument} variant="contained" fullWidth>
          <Upload size={19} /> {t('Enviar exame')}
        </Button>
      </PageActions>
    </Page>
  )
}
export function ExamFormScreen({
  formError,
  documentDraft,
  setDocumentDraft,
  documentId,
  go,
  sendDocument,
  doctors,
  consultations,
  savingDocument,
}) {
  const t = useInterfaceText()
  return (
    <Page actions>
      <ScreenHeader title={documentId ? 'Editar exame' : 'Enviar exame'} onBack={() => go('exams')} />
      <PageBody>
        <HelpText>{t('* obrigatório')}</HelpText>
        {formError && <Notice tone="error">{t(formError)}</Notice>}
        <LocalizedForm id="document-form" onSubmit={sendDocument}>
          <Field id="doc-name" label="Nome do exame">
            <TextInput
              id="doc-name"
              value={documentDraft.name}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  name: e.target.value,
                })
              }
              required
            />
          </Field>
          <Field id="doc-date" label="Data">
            <TextInput
              id="doc-date"
              type="date"
              max={localISO()}
              value={documentDraft.date}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  date: e.target.value,
                })
              }
              required
            />
          </Field>
          <Field optional id="doc-result" label="Resultado curto">
            <TextInput
              id="doc-result"
              value={documentDraft.result}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  result: e.target.value,
                })
              }
              multiline
              minRows={3}
            />
          </Field>
          <Field optional id="doc-doctor" label="Médico responsável">
            <SelectInput
              id="doc-doctor"
              value={documentDraft.doctorCode || ''}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  doctorCode: e.target.value,
                })
              }
            >
              <option value="">{t('Não informado')}</option>
              {doctors.map((doctor) => (
                <option key={doctor.code} value={doctor.code}>
                  {doctor.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field optional id="doc-doctor-name" label="Nome do médico no laudo">
            <TextInput
              id="doc-doctor-name"
              value={documentDraft.doctorName || ''}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  doctorName: e.target.value,
                })
              }
            />
          </Field>
          <Field optional id="doc-visit" label="Consulta de pré-natal">
            <SelectInput
              id="doc-visit"
              value={documentDraft.consultationId || ''}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  consultationId: e.target.value,
                })
              }
            >
              <option value="">{t('Sem consulta vinculada')}</option>
              {consultations.map((visit) => (
                <option key={visit.id} value={visit.id}>
                  {formatDate(visit.date)} · {visit.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field
            id="doc-file"
            label="Anexo PDF ou foto"
            help={
              documentId
                ? 'Escolha um novo arquivo para substituir o anterior.'
                : 'Escolha um PDF ou uma foto.'
            }
          >
            <FileInput
              id="doc-file"
              accept={['application/pdf', ...photoTypes].join(',')}
              fileName={documentDraft.file?.name}
              onChange={(e) =>
                setDocumentDraft({
                  ...documentDraft,
                  file: e.target.files?.[0] || null,
                })
              }
            />
          </Field>
          <HelpText>
            {t('PDFs e fotos de laudos geram um relatório salvo com o exame. Use documentos fictícios.')}
          </HelpText>
        </LocalizedForm>
      </PageBody>
      <PageActions>
        <Button form="document-form" disabled={savingDocument} type="submit" variant="contained" fullWidth>
          {t(savingDocument ? 'Salvando exame…' : 'Salvar exame')}
        </Button>
      </PageActions>
    </Page>
  )
}
