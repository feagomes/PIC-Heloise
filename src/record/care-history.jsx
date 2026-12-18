import { useState } from 'react'
import { formatDate, localISO } from '../data.js'
import { FilePreview } from '../documents/file-preview.jsx'
import { Field, Notice, LocalizedForm } from '../ui/components.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { uid } from '../shared.js'

export function CareHistory({ entries = [], kind, editable, documents = [], openDocument, saveEntry }) {
  const t = useInterfaceText()
  const consultation = kind === 'consultations'
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const selectedExam = consultation && openDocument && documents.find(doc => doc.id === draft?.documentId)
  const setField = (key, value) => {
    setError('')
    setDraft(current => ({ ...current, [key]: value }))
  }
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      const failure = await saveEntry(kind, draft)
      if (failure) setError(failure)
      else setDraft(null)
    } finally { setSaving(false) }
  }
  return <section className="surface care-history" aria-label={t(consultation ? 'Consultas de pré-natal' : 'Vacinas')}>
    <div className="care-history-header"><h2>{t(consultation ? 'Consultas de pré-natal' : 'Vacinas')}</h2>
      {editable && !draft && <button className="text-action" onClick={() => { setError(''); setDraft({ id: uid(), date: '', name: '', dose: '', documentId: '' }) }}>
        {t(consultation ? 'Registrar consulta' : 'Registrar vacina')}
      </button>}
    </div>
    {editable && draft && <LocalizedForm onSubmit={submit}>
      {error && <Notice tone="error">{t(error)}</Notice>}
      <Field id={`${kind}-date`} label={consultation ? 'Data da consulta' : 'Data da aplicação'}><input id={`${kind}-date`} className="date-input" type="date" max={localISO()} value={draft.date} onChange={e => setField('date', e.target.value)} required /></Field>
      <Field id={`${kind}-name`} label={consultation ? 'Profissional que atendeu' : 'Nome da vacina'}><input id={`${kind}-name`} className="text-input" value={draft.name} maxLength={120} onChange={e => setField('name', e.target.value)} required /></Field>
      {consultation && openDocument && <Field optional id="consultation-exam" label="Exame vinculado"><select id="consultation-exam" className="select-input" value={draft.documentId || ''} onChange={e => setField('documentId', e.target.value)}>
        <option value="">{t('Sem exame vinculado')}</option>{documents.map(doc => <option key={doc.id} value={doc.id}>{doc.name} · {formatDate(doc.date)}</option>)}
        {draft.documentId && !documents.some(doc => doc.id === draft.documentId) && <option value={draft.documentId} disabled>{t('Exame vinculado indisponível')}</option>}
      </select></Field>}
      {selectedExam && <div className="mb-4">
        <p className="font-bold">{selectedExam.name}</p>
        <p className="help-text mb-2">{formatDate(selectedExam.date)}{selectedExam.result && ` · ${selectedExam.result}`}</p>
        <FilePreview document={selectedExam} />
      </div>}
      {!consultation && <Field optional id="vaccine-dose" label="Dose aplicada"><input id="vaccine-dose" className="text-input" value={draft.dose || ''} maxLength={60} onChange={e => setField('dose', e.target.value)} /></Field>}
      <div className="button-row"><button type="button" disabled={saving} className="secondary" onClick={() => setDraft(null)}>{t('Cancelar')}</button><button className="primary" disabled={saving} type="submit">{t('Salvar dados')}</button></div>
    </LocalizedForm>}
    {entries.length ? <ul>{[...entries].sort((a, b) => b.date.localeCompare(a.date)).map(entry => {
      const linked = openDocument ? documents.filter(item => (entry.documentIds || [entry.documentId]).includes(item.id)) : []
      return <li className="section-row" key={entry.id}><div className="min-w-0"><strong>{entry.name}</strong><p>{formatDate(entry.date)}{entry.dose && ` · ${entry.dose}`}</p>
        {linked.map(doc => <div key={doc.id}><button className="mini-link min-h-12 text-left" onClick={() => openDocument(doc.id)}>{t('Ver exame vinculado: {name}', { name: doc.name })}</button></div>)}
        {openDocument && entry.documentId && !linked.length && <p>{t('Exame vinculado indisponível')}</p>}
      </div>{editable && !draft && <button className="text-action" aria-label={t('Editar {section}', { section: entry.name })} onClick={() => { setError(''); setDraft(entry) }}>{t('Editar')}</button>}</li>
    })}</ul> : <p className="help-text">{t(consultation ? 'Nenhuma consulta registrada.' : 'Nenhuma vacina registrada.')}</p>}
  </section>
}
