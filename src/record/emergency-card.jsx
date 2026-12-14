import { HeartPulse } from 'lucide-react'
import { emergencyParity, formatDate } from '../data.js'
import { formatMedicine } from './medicine-dose.js'
import { recordOptions } from './other-options.js'
import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'

export function allergySummary(patient, t) {
  if (patient.allergyKind === 'medication') {
    return patient.drugAllergies?.map(({ name, reaction, otherReaction }) => (
      name && `${name}${reaction ? ` — ${t(reaction)}${reaction === 'Outra' && otherReaction ? `: ${otherReaction}` : ''}` : ''}`
    )).filter(Boolean).join('; ') || t('Não informado')
  }
  return patient.allergyKind === 'none' ? t('Nenhuma alergia conhecida') : patient.otherAllergy || t('Não informado')
}

export function EmergencyCard({ patient, ig }) {
  const t = useInterfaceText()
  const locale = useInterfaceLocale()
  const missing = t('Não informado')
  const updated = patient.emergencyCardUpdatedAt
  const updatedLabel = updated ? new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' }).format(updated)
    : patient.filledDate ? t(formatDate(patient.filledDate)) : missing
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
    ['Remédios em uso', patient.medicines?.map(item => formatMedicine(item, t)).join('; ') || missing],
  ]
  return <section className="emergency-card" aria-label={t('Cartão de emergência')}>
    <h2><HeartPulse size={23} aria-hidden="true" /> {t('Cartão de emergência')}</h2>
    <dl className="emergency-facts">{facts.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
    <dl className="emergency-clinical">{clinical.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
    <p className="emergency-updated">{t('Última atualização: {date}', { date: updatedLabel })}</p>
  </section>
}
