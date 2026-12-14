import { FileText } from 'lucide-react'
import { useInterfaceText } from '../ui/language.jsx'

export function FilePreview({ document }) {
  const t = useInterfaceText()
  const { url, type, name, fileName } = document
  return <div className="file-preview">
    {!url ? <div><FileText size={45} className="mx-auto mb-3" aria-hidden="true" /><strong>{fileName}</strong><p className="help-text">{t('Arquivo demonstrativo. Envie um PDF ou uma foto para visualizar aqui.')}</p></div>
      : type.startsWith('image/') ? <img src={url} alt={t('Imagem do exame {name}', { name })} />
      : <div className="pdf-frame">
        <a className="text-action" href={url} target="_blank" rel="noreferrer">{t('Abrir PDF original')}</a>
        <iframe src={url} title={t('PDF do exame {name}', { name })} />
      </div>}
  </div>
}
