import { useInterfaceText } from '../ui/language.jsx'
import { FileText, LockKeyhole, Upload } from 'lucide-react'
import { formatDate, localISO } from '../data.js'
import { ScreenHeader, Notice, Field, FileInput, LocalizedForm } from '../ui/components.jsx'
import { DocumentReport } from './report.jsx'
import { FilePreview } from './file-preview.jsx'
import { isPhotoType, photoTypes } from './attachment-types.js'

export function ExamsScreen({ editDocument, startDocument, recordsError, patient, go, openDocument, removeDocument, reports }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Meus exames" onBack={() => go('home')} /><main className="screen-body">
    {recordsError && <Notice tone="error">{t(recordsError)}</Notice>}<Notice>{t("Não recebeu cópia do exame? Tudo bem. O mais importante são os dados da sua ficha. Se quiser, peça a cópia na sua UBS.")}</Notice>
    {patient?.documents?.length ? patient.documents.map(doc => <div className="section-row" key={doc.id}><FileText size={22} /><div className="flex-1 min-w-0"><h2>{doc.name}</h2><p>{formatDate(doc.date)}{doc.result ? ` · ${doc.result}` : ''}</p>{reports[doc.url] && <p role="status">{t(({ pending: 'Gerando relatório…', ready: 'Relatório disponível', error: 'Relatório indisponível. Abra o exame para ver o motivo.' })[reports[doc.url].status])}</p>}<div className="flex gap-3 mt-1"><button className="mini-link min-h-12" onClick={() => openDocument(doc.id)}>{t('Ver')}</button><button className="mini-link min-h-12" onClick={() => editDocument(doc)}>{t('Editar')}</button><button className="mini-link min-h-12" onClick={() => removeDocument(doc)}>{t('Remover')}</button></div></div></div>) : <div className="empty-state"><FileText /><strong>{t("Você ainda não enviou exames.")}</strong>{t("Envie um PDF ou uma foto quando tiver uma cópia.")}</div>}
  </main><footer className="action-footer"><button className="primary wide" onClick={startDocument}><Upload size={19} /> {t("Enviar exame")}</button></footer></div>
}

export function ExamFormScreen({ formError, documentDraft, setDocumentDraft, documentId, go, sendDocument, doctors, consultations, savingDocument }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title={documentId ? 'Editar exame' : 'Enviar exame'} onBack={() => go('exams')} /><main className="screen-body"><p className="help-text">{t("* obrigatório")}</p>{formError && <Notice tone="error">{t(formError)}</Notice>}
    <LocalizedForm id="document-form" onSubmit={sendDocument}><Field id="doc-name" label="Nome do exame"><input id="doc-name" className="text-input" value={documentDraft.name} onChange={e => setDocumentDraft({ ...documentDraft, name: e.target.value })} required /></Field>
      <Field id="doc-date" label="Data"><input id="doc-date" type="date" max={localISO()} className="date-input" value={documentDraft.date} onChange={e => setDocumentDraft({ ...documentDraft, date: e.target.value })} required /></Field>
      <Field optional id="doc-result" label="Resultado curto"><textarea id="doc-result" className="textarea-input" value={documentDraft.result} onChange={e => setDocumentDraft({ ...documentDraft, result: e.target.value })} /></Field>
      <Field optional id="doc-doctor" label="Médico responsável"><select id="doc-doctor" className="select-input" value={documentDraft.doctorCode || ''} onChange={e => setDocumentDraft({ ...documentDraft, doctorCode: e.target.value })}><option value="">{t('Não informado')}</option>{doctors.map(doctor => <option key={doctor.code} value={doctor.code}>{doctor.name}</option>)}</select></Field>
      <Field optional id="doc-doctor-name" label="Nome do médico no laudo"><input id="doc-doctor-name" className="text-input" value={documentDraft.doctorName || ''} onChange={e => setDocumentDraft({ ...documentDraft, doctorName: e.target.value })} /></Field>
      <Field optional id="doc-visit" label="Consulta de pré-natal"><select id="doc-visit" className="select-input" value={documentDraft.consultationId || ''} onChange={e => setDocumentDraft({ ...documentDraft, consultationId: e.target.value })}><option value="">{t('Sem consulta vinculada')}</option>{consultations.map(visit => <option key={visit.id} value={visit.id}>{formatDate(visit.date)} · {visit.name}</option>)}</select></Field>
      <Field id="doc-file" label="Anexo PDF ou foto" help={documentId ? 'Escolha um novo arquivo para substituir o anterior.' : 'Escolha um PDF ou uma foto.'}><FileInput id="doc-file" accept={['application/pdf', ...photoTypes].join(',')} fileName={documentDraft.file?.name} onChange={e => setDocumentDraft({ ...documentDraft, file: e.target.files?.[0] || null })} /></Field>
      <p className="help-text">{t("PDFs e fotos de laudos geram um relatório salvo com o exame. Use documentos fictícios.")}</p></LocalizedForm>
  </main><footer className="action-footer"><button form="document-form" disabled={savingDocument} type="submit" className="primary wide">{t(savingDocument ? 'Salvando exame…' : 'Salvar exame')}</button></footer></div>
}

export function DocumentViewScreen({ documentId, documentBack, patientEmergency, patient, isPatient, authorization, go, reports, retryReport }) {
  const t = useInterfaceText()

    const doc = patient?.documents?.find(x => x.id === documentId)
    const allowed = isPatient || (authorization && authorization.exams)
    return <div className="screen no-footer"><ScreenHeader title={doc?.name || t('Exame')} translateTitle={false} onBack={() => go(patientEmergency ? 'summary' : documentBack, !isPatient)} /><main className="screen-body">{allowed && doc ? <><span className="read-chip mb-4"><LockKeyhole size={16} /> {t("Documento somente leitura")}</span><p className="help-text">{formatDate(doc.date)}{doc.result ? ` · ${doc.result}` : ''}</p>{doc.doctorName && <p className="help-text">{t('Médico responsável')}: {doc.doctorName}</p>}<div className="document-layout"><FilePreview document={doc} />{isPatient && !patientEmergency && <DocumentReport photo={isPhotoType(doc.type)} report={reports[doc.url]} retry={() => retryReport(doc)} />}</div></> : <Notice tone="warning">{t("Documento indisponível ou não compartilhado pela paciente.")}</Notice>}<button className="secondary wide mt-5" onClick={() => go(patientEmergency ? 'summary' : documentBack, !isPatient)}>{t('Voltar')}</button></main></div>
}
