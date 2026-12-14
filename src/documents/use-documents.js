import { useState } from 'react'
import { uid } from '../shared.js'
import { useDocumentReports } from './use-document-reports.js'

export function useDocuments({ patient, patientId, isPatient, setPatients, setFormError, setModal, flash, go }) {
  const [documentDraft, setDocumentDraft] = useState({ name: '', date: '', result: '', file: null })
  const [documentId, setDocumentId] = useState(null)
  const [documentBack, setDocumentBack] = useState('exams')
  const { reports, generateReport } = useDocumentReports()

  function openDocument(id, from = isPatient ? 'exams' : 'summary') {
    setDocumentBack(from)
    setDocumentId(id)
    go('document-view', !isPatient)
  }
  function sendDocument(event) {
    event.preventDefault()
    if (!isPatient) return
    const previous = patient.documents?.find(x => x.id === documentId)
    if (!documentDraft.name.trim() || !documentDraft.date || (!documentDraft.file && !previous)) { setFormError('Informe nome, data e escolha um PDF ou foto.'); return }
    if (documentDraft.file && !(documentDraft.file.type === 'application/pdf' || documentDraft.file.type.startsWith('image/'))) { setFormError('Escolha um arquivo PDF ou uma foto.'); return }
    setFormError('')
    const doc = { id: documentId || uid(), name: documentDraft.name.trim(), date: documentDraft.date, result: documentDraft.result.trim(), fileName: documentDraft.file?.name || previous.fileName, url: documentDraft.file ? URL.createObjectURL(documentDraft.file) : previous.url, type: documentDraft.file?.type || previous.type }
    setPatients(prev => ({ ...prev, [patientId]: { ...prev[patientId], documents: documentId ? prev[patientId].documents.map(x => x.id === documentId ? doc : x) : [...(prev[patientId].documents || []), doc] } }))
    setDocumentId(null)
    setDocumentDraft({ name: '', date: '', result: '', file: null })
    flash('Exame salvo')
    go('exams')
    if (documentDraft.file && doc.type === 'application/pdf') void generateReport(doc, documentDraft.file)
  }
  function removeDocument(doc) {
    setModal({ title: 'Remover exame?', body: { text: '{name} sairá da lista.', values: { name: doc.name } }, confirm: 'Remover', action: () => {
      setPatients(prev => ({ ...prev, [patientId]: { ...prev[patientId], documents: prev[patientId].documents.filter(x => x.id !== doc.id) } }))
      setModal(null); flash('Exame removido', () => setPatients(prev => ({ ...prev, [patientId]: { ...prev[patientId], documents: [...(prev[patientId].documents || []), doc] } })))
    } })
  }

  function retryReport(doc) {
    if (isPatient && doc.type === 'application/pdf' && doc.url) void generateReport(doc)
  }

  return { documentDraft, setDocumentDraft, documentId, setDocumentId, documentBack, openDocument, sendDocument, removeDocument, reports, retryReport }
}
