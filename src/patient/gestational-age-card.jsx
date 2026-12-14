import { useInterfaceText } from '../ui/language.jsx'

export function GestationalAgeCard({ ig, onInform }) {
  const t = useInterfaceText()
  return <section className="ig-card" aria-label={t('Idade gestacional hoje')}>
    <h2>{t('Idade gestacional hoje')}</h2>
    {ig ? <>
      <p className="ig-number">{ig.weeks} {t('semanas e')} {ig.days} {t('dias')}</p>
      <progress max={280} value={Math.min(ig.totalDays, 280)} aria-label={t('Idade gestacional')} aria-valuetext={`${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')}`} />
      <p className="ig-caption">{t('Data provável do parto')}: <strong>{ig.dueDate}</strong></p>
    </> : <><p className="ig-caption mt-2">{t('Idade gestacional ainda não confirmada.')}</p><button className="secondary mt-4" onClick={onInform}>{t('Informar agora')}</button></>}
  </section>
}
