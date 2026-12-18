import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { prototypeRequest } from '../prototype-request.js'
import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'

function EditStamp({ edit }) {
  const locale = useInterfaceLocale()
  const date = new Date(edit.editedAt || `${edit.date}T00:00:00`)
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'short', ...(edit.editedAt && { timeStyle: 'short' }) })
  return <span className="record-edit-stamp">
    <strong>{edit.author}</strong>
    <time dateTime={edit.editedAt || edit.date}>{format.format(date)}</time>
  </span>
}

export function RecordEditHistory({ patientId, patient }) {
  const t = useInterfaceText()
  const [result, setResult] = useState(null)

  useEffect(() => {
    let current = true
    prototypeRequest(`patients/${patientId}/record`).then(edits => {
      if (current) setResult({ edits })
    }).catch(error => {
      if (current) setResult({ error: error.message })
    })
    return () => { current = false }
  }, [patientId, patient.vaccines])

  const legacy = patient.filledBy && /^\d{4}-\d{2}-\d{2}$/.test(patient.filledDate || '') && Number.isFinite(Date.parse(patient.filledDate))
    ? [{ id: 'legacy', author: patient.filledBy, date: patient.filledDate }] : []
  const edits = [...(result?.edits || []), ...legacy]
  const [latest] = edits
  if (!latest || !result || result.error) return <section className="surface slim record-edit-history" aria-label={t('Histórico')}>
    <h2>{t('Histórico')}</h2>
    <p className="help-text" role="status">{t(result?.error || (result ? 'Nenhuma edição registrada.' : 'Carregando histórico…'))}</p>
  </section>

  return <details className="surface slim record-edit-history">
    <summary className="accordion-trigger">
      <span>{t('Histórico')}<span className="record-edit-latest"><EditStamp edit={latest} /></span></span>
      <ChevronDown size={20} aria-hidden="true" />
    </summary>
    <ol className="record-timeline" aria-label={t('Últimas edições da ficha')}>
      {edits.slice(0, 3).map(edit => <li key={edit.id}><EditStamp edit={edit} /></li>)}
      {edits.length > 3 && <li className="record-timeline-more"><span aria-hidden="true">...</span><span className="sr-only">{t('Há mais edições no histórico.')}</span></li>}
    </ol>
  </details>
}
