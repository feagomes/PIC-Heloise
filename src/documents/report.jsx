import { useInterfaceText } from '../ui/language.jsx'
import { Notice } from '../ui/components.jsx'
import { reportSections } from '../reports/report-fields.js'

export function DocumentReport({ report, retry, photo }) {
  const t = useInterfaceText()
  if (!report && !photo) return null
  return <section className="surface document-report" aria-label={t("Relatório do documento")}>
    <h2 className="section-title">{t("Relatório do documento")}</h2>
    {!report && <button className="secondary" onClick={retry}>{t('Gerar relatório da foto')}</button>}
    {report?.status === 'pending' && <Notice>{t(photo ? 'Lendo a foto e preparando o relatório…' : 'Lendo o PDF e preparando o relatório…')}</Notice>}
    {report?.status === 'error' && <>
      <Notice tone="error">{t(report.message)}</Notice>
      <button className="secondary mt-3" onClick={retry}>{t("Tentar novamente")}</button>
    </>}
    {report?.status === 'ready' && report.secoes && Object.entries(report.secoes).map(([title, items]) => <div className="report-section" key={title}><h3>{title}</h3><ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul></div>)}
    {report?.status === 'ready' && !report.secoes && <>
      <p className="help-text">{t(photo ? 'Informações extraídas da foto do laudo.' : 'Informações extraídas do PDF, com destaques da IA. Confira as páginas de origem.')}</p>
      {report.highlightsUnavailable && <Notice tone="warning">{t(photo ? 'Os destaques da IA estão indisponíveis. Os trechos da foto estão abaixo.' : 'Os destaques da IA estão indisponíveis. Os trechos do PDF estão abaixo.')}</Notice>}
      {report.pagesWithoutText > 0 && <Notice tone="warning">{t('{count} página(s) ficaram sem texto legível.', {count: report.pagesWithoutText})}</Notice>}
      {report.excerpts.some(item => item.ocr) && <Notice tone="warning">{t(photo ? 'Confira os números e as unidades, especialmente mcg e mg, na foto original.' : 'O OCR pode confundir números e unidades. Confira as doses, especialmente mcg e mg, no PDF original.')}</Notice>}
      {report.excerpts.length ? reportSections.map(([key, title]) => {
        const items = report.excerpts.filter(item => item.section === key)
        return <div className="report-section" key={key}>
          <h3>{t(photo && key === 'conclusion' ? 'Conclusão registrada na foto' : title)}</h3>
          {items.length ? <ul>{items.map(item => <li key={item.id} className={report.highlightIds.includes(item.id) ? 'report-highlight' : undefined}>
            <span>{item.context && <strong className="block">{item.context}</strong>}{item.text}{item.needsReview && <strong className="block">{t(photo ? 'Conferir leitura na foto' : 'Conferir leitura no PDF')}</strong>}</span><small>{photo ? t('Foto') : `${t('Página')} ${item.page}`}{item.ocr && ' · OCR'}</small>
          </li>)}</ul> : <p className="help-text">{t(photo ? 'Não localizado na foto.' : 'Não localizado no PDF.')}</p>}
        </div>
      }) : <p className="mt-3">{t("Nenhum campo foi selecionado. Consulte as informações no PDF original.")}</p>}
    </>}
  </section>
}
