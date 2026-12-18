import { useCallback, useEffect, useRef, useState } from 'react'
import { uid } from '../../shared.js'
import { prototypeRequest } from '../request.js'
const emptyDraft = {
  name: '',
  date: '',
  result: '',
  file: null,
  doctorName: '',
  doctorCode: '',
  consultationId: '',
}
const emptyRecords = {
  documents: [],
  consultations: [],
  doctors: [],
}
function encodeFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'))
    reader.readAsDataURL(file)
  })
}
export function useDocuments({ patientId, user, canRead, isPatient, setFormError, setModal, flash, go }) {
  const [documentDraft, setDocumentDraft] = useState(emptyDraft)
  const [documentId, setDocumentId] = useState(null)
  const [documentBack, setDocumentBack] = useState('exams')
  const [recordsByPatient, setRecords] = useState({})
  const [recordsError, setRecordsError] = useState('')
  const [savingDocument, setSavingDocument] = useState(false)
  const saving = useRef(false)
  const uploadId = useRef(null)
  const viewer = useRef(user?.email)
  viewer.current = user?.email
  useEffect(() => {
    setRecords({})
    setRecordsError('')
  }, [user?.email])
  const scope = user?.email + ':' + patientId
  const records = canRead ? recordsByPatient[scope] || emptyRecords : emptyRecords
  const path = 'patients/' + patientId + '/'
  const update = useCallback(
    (value) => {
      if (viewer.current === user?.email)
        setRecords((prev) => ({
          ...prev,
          [scope]: value,
        }))
    },
    [scope, user?.email],
  )
  const reload = useCallback(async () => {
    if (!canRead) return
    try {
      update(await prototypeRequest(path + 'records'))
      setRecordsError('')
    } catch (error) {
      setRecordsError(error.message)
    }
  }, [canRead, path, update])
  useEffect(() => {
    void reload()
  }, [reload])
  const pending = records.documents.some((doc) => doc.report?.status === 'pending')
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(reload, 1200)
    return () => clearTimeout(timer)
  }, [pending, records, reload])
  const documents = records.documents
  const reports = Object.fromEntries(
    records.documents.filter((doc) => doc.report).map((doc) => [doc.url, doc.report]),
  )
  function openDocument(id, from = isPatient ? 'exams' : 'summary') {
    setDocumentBack(from)
    setDocumentId(id)
    go('document-view', !isPatient)
  }
  function editDocument(doc) {
    setDocumentId(doc.id)
    setDocumentDraft({
      ...emptyDraft,
      ...doc,
    })
    go('exam-form')
  }
  function startDocument() {
    uploadId.current = uid()
    setDocumentId(null)
    setDocumentDraft(emptyDraft)
    go('exam-form')
  }
  async function sendDocument(event) {
    event.preventDefault()
    if (!isPatient || saving.current) return
    const { file, ...draft } = documentDraft
    if (!draft.name.trim() || !draft.date || (!file && !documentId)) {
      setFormError('Informe nome, data e escolha um PDF ou foto.')
      return
    }
    if (file?.size > 5 * 1024 * 1024) {
      setFormError('O arquivo deve ter até 5 MB.')
      return
    }
    saving.current = true
    setSavingDocument(true)
    setFormError('')
    try {
      const id = documentId || (uploadId.current ??= uid())
      update(
        await prototypeRequest(path + 'exams', {
          ...draft,
          id,
          file: file ? await encodeFile(file) : null,
          type: file?.type,
          fileName: file?.name,
        }),
      )
      if (viewer.current !== user.email) return
      setDocumentId(null)
      setDocumentDraft(emptyDraft)
      flash('Exame salvo')
      go('exams')
    } catch (error) {
      if (viewer.current === user.email) setFormError(error.message)
    } finally {
      saving.current = false
      setSavingDocument(false)
    }
  }
  async function mutate(id, operation) {
    try {
      update(await prototypeRequest(path + 'exams/' + id + '/' + operation, {}))
      return true
    } catch (error) {
      flash(error.message)
      return false
    }
  }
  function removeDocument(doc) {
    setModal({
      title: 'Remover exame?',
      body: {
        text: '{name} sairá da lista.',
        values: {
          name: doc.name,
        },
      },
      confirm: 'Remover',
      action: async () => {
        setModal(null)
        if (await mutate(doc.id, 'remove')) flash('Exame removido', () => mutate(doc.id, 'restore'))
      },
    })
  }
  async function saveVisit(draft, mayLink) {
    const { documentId: selected, ...fields } = draft
    const previousDocumentId = records.consultations.find((item) => item.id === draft.id)?.documentId
    update(
      await prototypeRequest(path + 'visits', {
        ...fields,
        id: draft.id || uid(),
        ...(mayLink
          ? {
              documentId: selected || '',
              previousDocumentId,
            }
          : {}),
      }),
    )
  }
  return {
    documentDraft,
    setDocumentDraft,
    documentId,
    documentBack,
    openDocument,
    editDocument,
    startDocument,
    sendDocument,
    removeDocument,
    reports,
    retryReport: (doc) => mutate(doc.id, 'report'),
    documents,
    consultations: records.consultations,
    doctors: records.doctors,
    saveVisit,
    savingDocument,
    recordsError,
  }
}
