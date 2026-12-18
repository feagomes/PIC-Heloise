import { Box, Button, Typography } from '@mui/material'
import { ButtonRow, HelpText, Panel, SectionRow } from '../ui/layout.jsx'
import { Notice } from '../ui/feedback.jsx'
import { Field, LocalizedForm, SelectInput, TextInput } from '../ui/forms.jsx'
import { useState } from 'react'
import { formatDate, localISO, uid } from '../../shared.js'
import { FilePreview } from '../exams/report.jsx'
import { useInterfaceText } from '../ui/language.jsx'
export function CareHistory({ entries = [], kind, editable, documents = [], openDocument, saveEntry }) {
  const t = useInterfaceText()
  const consultation = kind === 'consultations'
  const title = t(consultation ? 'Consultas de pré-natal' : 'Vacinas')
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const selectedExam = consultation && openDocument && documents.find((doc) => doc.id === draft?.documentId)
  const setField = (key, value) => {
    setError('')
    setDraft((current) => ({
      ...current,
      [key]: value,
    }))
  }
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      const failure = await saveEntry(kind, draft)
      if (failure) setError(failure)
      else setDraft(null)
    } finally {
      setSaving(false)
    }
  }
  return (
    <Panel
      aria-label={title}
      component="section"
      sx={{
        overflowWrap: 'anywhere',
        '& form': {
          maxWidth: '42rem',
          my: 1.5,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: consultation ? 'wrap' : 'nowrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          minHeight: consultation ? undefined : 70,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            variant={consultation ? 'h2' : 'body1'}
            fontSize={consultation ? undefined : '1.0625rem'}
            fontWeight={consultation ? undefined : 700}
          >
            {title}
          </Typography>
          {!consultation && !entries.length && <HelpText>{t('Nenhuma vacina registrada.')}</HelpText>}
        </Box>
        {editable && !draft && (
          <Button
            sx={consultation ? undefined : { flexShrink: 0, maxWidth: '50%', px: 1 }}
            onClick={() => {
              setError('')
              setDraft({
                id: uid(),
                date: '',
                name: '',
                dose: '',
                documentId: '',
              })
            }}
          >
            {t(consultation ? 'Registrar consulta' : 'Registrar vacina')}
          </Button>
        )}
      </Box>
      {editable && draft && (
        <LocalizedForm onSubmit={submit}>
          {error && <Notice tone="error">{t(error)}</Notice>}
          <Field id={`${kind}-date`} label={consultation ? 'Data da consulta' : 'Data da aplicação'}>
            <TextInput
              id={`${kind}-date`}
              type="date"
              max={localISO()}
              value={draft.date}
              onChange={(e) => setField('date', e.target.value)}
              required
            />
          </Field>
          <Field id={`${kind}-name`} label={consultation ? 'Profissional que atendeu' : 'Nome da vacina'}>
            <TextInput
              id={`${kind}-name`}
              value={draft.name}
              maxLength={120}
              onChange={(e) => setField('name', e.target.value)}
              required
            />
          </Field>
          {consultation && openDocument && (
            <Field optional id="consultation-exam" label="Exame vinculado">
              <SelectInput
                id="consultation-exam"
                value={draft.documentId || ''}
                onChange={(e) => setField('documentId', e.target.value)}
              >
                <option value="">{t('Sem exame vinculado')}</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} · {formatDate(doc.date)}
                  </option>
                ))}
                {draft.documentId && !documents.some((doc) => doc.id === draft.documentId) && (
                  <option value={draft.documentId} disabled>
                    {t('Exame vinculado indisponível')}
                  </option>
                )}
              </SelectInput>
            </Field>
          )}
          {selectedExam && (
            <Box
              sx={{
                mb: 2,
              }}
            >
              <Box
                component="p"
                sx={{
                  fontWeight: 700,
                }}
              >
                {selectedExam.name}
              </Box>
              <HelpText
                sx={{
                  mb: 1,
                }}
              >
                {formatDate(selectedExam.date)}
                {selectedExam.result && ` · ${selectedExam.result}`}
              </HelpText>
              <FilePreview document={selectedExam} />
            </Box>
          )}
          {!consultation && (
            <Field optional id="vaccine-dose" label="Dose aplicada">
              <TextInput
                id="vaccine-dose"
                value={draft.dose || ''}
                maxLength={60}
                onChange={(e) => setField('dose', e.target.value)}
              />
            </Field>
          )}
          <ButtonRow>
            <Button type="button" disabled={saving} onClick={() => setDraft(null)} variant="outlined">
              {t('Cancelar')}
            </Button>
            <Button disabled={saving} type="submit" variant="contained">
              {t('Salvar dados')}
            </Button>
          </ButtonRow>
        </LocalizedForm>
      )}
      {entries.length ? (
        <ul>
          {[...entries]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((entry) => {
              const linked = openDocument
                ? documents.filter((item) => (entry.documentIds || [entry.documentId]).includes(item.id))
                : []
              return (
                <SectionRow key={entry.id} component="li">
                  <Box
                    sx={{
                      minWidth: 0,
                    }}
                  >
                    <strong>{entry.name}</strong>
                    <p>
                      {formatDate(entry.date)}
                      {entry.dose && ` · ${entry.dose}`}
                    </p>
                    {linked.map((doc) => (
                      <div key={doc.id}>
                        <Button
                          onClick={() => openDocument(doc.id)}
                          sx={{
                            px: 0.75,
                            textDecoration: 'underline',
                            textUnderlineOffset: 3,
                            minHeight: 48,
                            textAlign: 'left',
                          }}
                        >
                          {t('Ver exame vinculado: {name}', {
                            name: doc.name,
                          })}
                        </Button>
                      </div>
                    ))}
                    {openDocument && entry.documentId && !linked.length && (
                      <p>{t('Exame vinculado indisponível')}</p>
                    )}
                  </Box>
                  {editable && !draft && (
                    <Button
                      aria-label={t('Editar {section}', {
                        section: entry.name,
                      })}
                      onClick={() => {
                        setError('')
                        setDraft(entry)
                      }}
                    >
                      {t('Editar')}
                    </Button>
                  )}
                </SectionRow>
              )
            })}
        </ul>
      ) : consultation && <HelpText>{t('Nenhuma consulta registrada.')}</HelpText>}
    </Panel>
  )
}
