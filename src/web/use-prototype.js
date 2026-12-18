import { useState } from 'react'
import { useAccount } from './account/use-account.js'
import { useFeedback } from './ui/feedback.jsx'
import { useNavigation } from './use-navigation.js'
import { gestationalAge, initialPatients } from '../shared.js'
import { useDocuments } from './exams/use-documents.js'
import { useSymptoms } from './patient/orientation.jsx'
import { useRecord } from './record/use-record.js'
import { useSharing } from './sharing/use-sharing.js'
export function usePrototype() {
  const [patients, setPatients] = useState(initialPatients)
  const [patientId, setPatientId] = useState('clara')
  const patient = patients[patientId]
  const feedback = useFeedback()
  const sharing = useSharing(feedback)
  const account = useAccount({
    onSignIn,
    onSignOut,
    goToLogin: () => navigation.go('login'),
    setFormError: feedback.setFormError,
    setModal: feedback.setModal,
  })
  const { user } = account
  const isPatient = user?.profile === 'patient'
  const authorization = !isPatient && user ? sharing.findAuthorization(patientId, user.email) : null
  const hasExpired = Boolean(user && !isPatient && !authorization)
  const canEdit =
    isPatient ||
    (user?.function === 'prenatal' && authorization?.permission === 'edit' && authorization.ficha)
  const ig = patient ? gestationalAge(patient) : null
  const navigation = useNavigation({
    user,
    hasExpired,
    setFormError: feedback.setFormError,
    canOpenPatient: () => Boolean(sharing.findAuthorization(patientId, user?.email, Date.now())),
  })
  const { go } = navigation
  const symptoms = useSymptoms(go)
  const documents = useDocuments({
    patientId,
    user,
    isPatient,
    canRead: Boolean(user && (isPatient || authorization)),
    go,
    setFormError: feedback.setFormError,
    setModal: feedback.setModal,
    flash: feedback.flash,
  })
  const record = useRecord({
    patientId,
    patient,
    isPatient,
    canEdit,
    authorization,
    updatePatient,
    saveVisit: documents.saveVisit,
    go,
    feedback,
  })
  function updatePatient(id, saved) {
    setPatients((current) => ({
      ...current,
      [id]: saved,
    }))
  }
  function startWizard(id, step = 1, from = 'record') {
    setPatientId(id)
    record.beginWizard(patients[id], step, from)
    go('wizard', !isPatient && Boolean(user))
  }
  function onSignIn(session) {
    const currentPatients = {
      ...initialPatients(),
      ...session.patients,
    }
    setPatients(currentPatients)
    sharing.loadAuthorizations(session.authorizations)
    if (session.user.profile === 'professional') {
      go('patients')
      return
    }
    const recordId = session.user.patientId
    const ownRecord = currentPatients[recordId]
    setPatientId(recordId)
    if (!ownRecord.completed) {
      record.beginWizard(ownRecord, ownRecord.nextWizardStep || 1, 'home')
      go('wizard')
    } else go('home')
  }
  function onSignOut() {
    sharing.setSearch('')
    feedback.setToast(null)
    symptoms.setPatientEmergency(false)
    go('login')
  }
  function choosePatient(id) {
    setPatientId(id)
    go(sharing.findAuthorization(id, user?.email, Date.now()) ? 'summary' : 'expired')
  }
  async function expireAuthorization() {
    if (authorization && (await sharing.removeAuthorization(authorization.id))) go('expired')
  }
  return {
    account,
    navigation,
    feedback,
    record,
    documents,
    symptoms,
    patient: {
      patient: patient && {
        ...patient,
        documents: documents.documents,
        consultations: documents.consultations,
      },
      patientId,
      ig,
      startWizard,
      saveCareEntry: record.saveCareEntry,
    },
    sharing: {
      authorizations: sharing.authorizations,
      now: sharing.now,
      share: sharing.share,
      setShare: sharing.setShare,
      search: sharing.search,
      setSearch: sharing.setSearch,
      patients,
      choosePatient,
      expireAuthorization,
      revoke: sharing.revoke,
      authorize: (event) => sharing.authorize(event, ig?.dueTimestamp),
    },
    access: {
      isPatient,
      canEdit,
      authorization,
      hasExpired,
    },
  }
}
