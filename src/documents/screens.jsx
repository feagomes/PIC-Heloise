import { useInterfaceText } from '../ui/language.jsx'
import { FileText, LockKeyhole, Upload } from 'lucide-react'
import { formatDate, localISO } from '../data.js'
import { ScreenHeader, Notice, Field, FileInput, LocalizedForm } from '../ui/components.jsx'
import { DocumentReport } from './report.jsx'

export function ExamsScreen({ setDocumentDraft, setDocumentId, patient, go, openDocument, removeDocument, reports }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Meus exames" onBack={() => go('home')} /><main className="screen-body">
    <Notice>{t("Não recebeu cópia do exame? Tudo bem. O mais importante são os dados da sua ficha. Se quiser, peça a cópia na sua UBS.")}</Notice>
    {patient?.documents?.length ? patient.documents.map(doc => <div className="section-row" key={doc.id}><FileText size={22} /><div className="flex-1 min-w-0"><h2>{doc.name}</h2><p>{formatDate(doc.date)}{doc.result ? ` · ${doc.result}` : ''}</p>{reports[doc.url] && <p role="status">{t(({ pending: 'Gerando relatório…', ready: 'Relatório disponível', error: 'Relatório indisponível. Abra o exame para ver o motivo.' })[reports[doc.url].status])}</p>}<div className="flex gap-3 mt-1"><button className="mini-link min-h-12" onClick={() => openDocument(doc.id)}>{t('Ver')}</button><button className="mini-link min-h-12" onClick={() => { setDocumentId(doc.id); setDocumentDraft({ name: doc.name, date: doc.date, result: doc.result, file: null }); go('exam-form') }}>{t('Editar')}</button><button className="mini-link min-h-12" onClick={() => removeDocument(doc)}>{t('Remover')}</button></div></div></div>) : <div className="empty-state"><FileText /><strong>{t("Você ainda não enviou exames.")}</strong>{t("Envie um PDF ou uma foto quando tiver uma cópia.")}</div>}
  </main><footer className="action-footer"><button className="primary wide" onClick={() => { setDocumentId(null); setDocumentDraft({ name: '', date: '', result: '', file: null }); go('exam-form') }}><Upload size={19} /> {t("Enviar exame")}</button></footer></div>
}

export function ExamFormScreen({ formError, documentDraft, setDocumentDraft, documentId, go, sendDocument }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title={documentId ? 'Editar exame' : 'Enviar exame'} onBack={() => go('exams')} /><main className="screen-body"><p className="help-text">{t("* obrigatório")}</p>{formError && <Notice tone="error">{t(formError)}</Notice>}
    <LocalizedForm id="document-form" onSubmit={sendDocument}><Field id="doc-name" label="Nome do exame"><input id="doc-name" className="text-input" value={documentDraft.name} onChange={e => setDocumentDraft({ ...documentDraft, name: e.target.value })} required /></Field>
      <Field id="doc-date" label="Data"><input id="doc-date" type="date" max={localISO()} className="date-input" value={documentDraft.date} onChange={e => setDocumentDraft({ ...documentDraft, date: e.target.value })} required /></Field>
      <Field optional id="doc-result" label="Resultado curto"><textarea id="doc-result" className="textarea-input" value={documentDraft.result} onChange={e => setDocumentDraft({ ...documentDraft, result: e.target.value })} /></Field>
      <Field id="doc-file" label="Anexo PDF ou foto" help={documentId ? 'Escolha um novo arquivo para substituir o anterior.' : 'Escolha um PDF ou uma foto.'}><FileInput id="doc-file" accept="application/pdf,image/*" fileName={documentDraft.file?.name} onChange={e => setDocumentDraft({ ...documentDraft, file: e.target.files?.[0] || null })} /></Field>
      <p className="help-text">{t("PDFs com texto ou escaneados geram um relatório nesta sessão. Use documentos fictícios.")}</p></LocalizedForm>
  </main><footer className="action-footer"><button form="document-form" type="submit" className="primary wide">{t('Salvar exame')}</button></footer></div>
}

export function DocumentViewScreen({ documentId, patientEmergency, patient, isPatient, authorization, go, reports, retryReport }) {
  const t = useInterfaceText()

    const doc = patient?.documents?.find(x => x.id === documentId)
    const allowed = isPatient || (authorization && authorization.exams)
    return <div className="screen no-footer"><ScreenHeader title={doc?.name || t('Exame')} translateTitle={false} onBack={() => go(isPatient && !patientEmergency ? 'exams' : 'summary', !isPatient)} /><main className="screen-body">{allowed && doc ? <><span className="read-chip mb-4"><LockKeyhole size={16} /> {t("Documento somente leitura")}</span><p className="help-text">{formatDate(doc.date)}{doc.result ? ` · ${doc.result}` : ''}</p><div className="document-layout"><div className="file-preview">{doc.url ? doc.type.startsWith('image/') ? <img src={doc.url} alt={t('Imagem do exame {name}', {name: doc.name})} /> : <div className="pdf-frame"><a className="text-action" href={doc.url} target="_blank" rel="noreferrer">{t('Abrir PDF original')}</a><iframe src={doc.url} title={t('PDF do exame {name}', {name: doc.name})} /></div> : <div><FileText size={45} className="mx-auto mb-3" /><strong>{doc.fileName}</strong><p className="help-text">{t("Arquivo demonstrativo. Envie um PDF ou uma foto para visualizar aqui.")}</p></div>}</div>{isPatient && !patientEmergency && <DocumentReport report={reports[doc.url]} retry={() => retryReport(doc)} />}</div></> : <Notice tone="warning">{t("Documento indisponível ou não compartilhado pela paciente.")}</Notice>}<button className="secondary wide mt-5" onClick={() => go(isPatient && !patientEmergency ? 'exams' : 'summary', !isPatient)}>{t('Voltar')}</button></main></div>
}
