import { useEffect, useRef, useState } from 'react'
import { gestationalAge, initialAuthorizations, initialPatients, obstetricError, obstetricFields, validPastDate } from './data.js'
import { active, absoluteExpiry } from './shared.js'
import { useDocuments } from './documents/use-documents.js'
import { invalidDose } from './record/medicine-dose.js'
import { otherOptions, selectedOther } from './record/other-options.js'
import { prototypeRequest } from './prototype-request.js'
import { loginOptions } from './account/login-options.js'

export function usePrototype() {
  const [patients, setPatients] = useState(initialPatients)
  const [authorizations, setAuthorizations] = useState(initialAuthorizations)
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('login')
  const [patientId, setPatientId] = useState('clara')
  const [wizardStep, setWizardStep] = useState(1)
  const [wizardDraft, setWizardDraft] = useState(null)
  const [wizardFrom, setWizardFrom] = useState('home')
  const [email, setEmail] = useState('')
  const [loginProfile, setLoginProfile] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [register, setRegister] = useState({ name: '', email: '', password: '', profile: 'patient', crm: '', function: 'prenatal' })
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState('')
  const [now, setNow] = useState(Date.now())
  const [share, setShare] = useState({ email: '', permission: 'read', duration: '24h', ficha: true, exams: true, confidential: false })
  const [symptoms, setSymptoms] = useState([])
  const [orientation, setOrientation] = useState('green')
  const [patientEmergency, setPatientEmergency] = useState(false)
  const [viewMode, setViewMode] = useState(() => window.matchMedia('(min-width: 700px)').matches ? 'web' : 'mobile')
  const timer = useRef(null)

  useEffect(() => {
    const nextExpiry = Math.min(...authorizations.filter(a => active(a, now)).map(a => a.expiresAt))
    const id = setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(30000, nextExpiry - Date.now())))
    return () => clearTimeout(id)
  }, [authorizations, now])
  useEffect(() => {
    if (!toast) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer.current)
  }, [toast])
  useEffect(() => {
    if (user) document.querySelector('.topbar h1')?.focus()
  }, [user])
  useEffect(() => {
    if (user?.profile === 'professional' && ['summary', 'wizard', 'document-view'].includes(screen) && !authorizations.some(a => a.patientId === patientId && a.professionalEmail === user.email && active(a, now))) {
      setScreen('expired')
    }
  }, [authorizations, now, patientId, screen, user])

  const patient = patients[patientId]
  const isPatient = user?.profile === 'patient'
  const authorization = !isPatient && user ? authorizations.find(a => a.patientId === patientId && a.professionalEmail === user.email && active(a, now)) : null
  const hasExpired = !isPatient && user && !authorization
  const ig = patient ? gestationalAge(patient) : null
  const canEdit = isPatient || (user?.function === 'prenatal' && authorization?.permission === 'edit' && authorization.ficha)
  const wizardDirty = wizardDraft !== patient
  const wizardSequential = wizardFrom === 'summary' || wizardFrom === 'new' || (wizardFrom === 'home' && !patient?.completed)

  function go(next, protectedPatient = false) {
    setFormError('')
    if (protectedPatient && !isPatient) {
      const valid = authorizations.some(a => a.patientId === patientId && a.professionalEmail === user?.email && active(a, Date.now()))
      if (!valid) next = 'expired'
    }
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function flash(message, undo) { setToast({ message, undo }) }
  async function login(event) {
    event.preventDefault()
    if (!loginProfile) { setAuthError('Escolha o perfil acima para entrar.'); return }
    try {
      const result = await prototypeRequest('login', { email, password, profile: loginProfile })
      if (result.correctProfile) { setAuthError({ correctProfile: loginOptions[result.correctProfile] }); return }
      const found = result.user
      const currentPatients = { ...initialPatients(), ...result.patients }
      setPatients(currentPatients)
      setAuthorizations(result.authorizations)
      setAuthError(''); setNotice(''); setFormError(''); setUser(found); setNow(Date.now())
      if (found.profile === 'patient') {
        const p = currentPatients[found.patientId]
        setPatientId(found.patientId)
        if (!p.completed) {
          setWizardDraft(p); setWizardStep(p.nextWizardStep || 1); setWizardFrom('home'); go('wizard')
          return
        }
        go('home')
      } else go('patients')
    } catch (error) { setAuthError(error.message) }
  }
  async function createAccount(event) {
    event.preventDefault()
    try {
      const account = await prototypeRequest('register', register)
      setEmail(account.email); setLoginProfile(account.profile); setPassword(''); setAuthError(''); setFormError(''); setNotice('Conta criada. Entre com o e-mail e a senha cadastrados.'); go('login')
    } catch (error) { setFormError(error.message) }
  }
  async function logout() {
    try { await prototypeRequest('logout', {}) }
    catch (error) { setAuthError(error.message) }
    finally { setUser(null); setPassword(''); setSearch(''); setToast(null); setPatientEmergency(false); go('login') }
  }
  function confirmLogout() {
    setModal({ title: 'Sair da conta?', body: 'Você terá que fazer login novamente', confirm: 'Sair da conta', action: () => {
      setModal(null)
      void logout()
    } })
  }
  function startWizard(id, step = 1, from = 'record') {
    setToast(null)
    setPatientId(id); setWizardDraft(patients[id]); setWizardStep(step); setWizardFrom(from); go('wizard', !isPatient && Boolean(user))
  }
  function updateWizardDraft(update) {
    setFormError('')
    setWizardDraft(update)
  }
  function backFromWizard() {
    if (wizardSequential && wizardStep > 1) {
      setWizardStep(wizardStep - 1)
      setFormError('')
      window.scrollTo(0, 0)
    } else go(isPatient ? 'record' : 'summary', !isPatient)
  }
  function validateStep() {
    if (wizardStep === 1 && (!wizardDraft.fullName?.trim() || !wizardDraft.birthDate || !wizardDraft.phone?.trim() || !wizardDraft.risk)) return 'Preencha nome, nascimento, telefone e tipo de pré-natal para continuar.'
    if (wizardStep === 2) return obstetricError(wizardDraft)
    if (wizardStep === 3) {
      if (wizardDraft.igMode !== 'unknown' && !wizardDraft.lastPeriod) return 'Escolha a data da última menstruação ou marque que não sabe informar.'
      if (wizardDraft.igMode === 'ultrasound' && (!wizardDraft.ultrasoundDate || wizardDraft.ultrasoundWeeks === '' || wizardDraft.ultrasoundWeeks === undefined || wizardDraft.ultrasoundDays === '' || wizardDraft.ultrasoundDays === undefined)) return 'Informe a data e as semanas e dias do ultrassom.'
      if (wizardDraft.igMode !== 'unknown' && !gestationalAge(wizardDraft)) return 'Confira as datas. Elas não podem estar no futuro e precisam resultar em uma idade gestacional válida.'
    }
    if (wizardStep === 8 && wizardDraft.allergyKind === 'medication' && (!(wizardDraft.drugAllergies || []).length || wizardDraft.drugAllergies.some(a => !a.name?.trim()))) return 'Adicione o nome de cada medicamento que causa alergia.'
    if (wizardStep === 9 && wizardDraft.medicines?.some(m => !m.name?.trim())) return 'Preencha o nome dos remédios adicionados ou remova os itens vazios.'
    return ''
  }
  async function saveWizard(skip = false) {
    if (!isPatient && (!canEdit || !active(authorization, Date.now()))) { go('expired'); return }
    const otherGroup = { 5: 'health', 6: 'infections', 7: 'history' }[wizardStep]
    const detail = otherOptions[otherGroup]?.detail
    const hasOther = detail && selectedOther(wizardDraft, otherGroup)
    const missingDetail = hasOther && !wizardDraft[detail]?.trim()
    const error = (missingDetail && 'Preencha o campo Outro ou desmarque a opção.') ||
      (wizardStep === 9 && wizardDraft.medicines?.some(invalidDose) && 'Confira os remédios: preencha uma dose maior que zero e escolha a unidade indicada na receita.') ||
      (skip && wizardStep >= 5 ? '' : validateStep())
    if (error) { setFormError(error); return }
    const draft = { ...wizardDraft }
    const previous = wizardStep === 2 ? { ...patient, ...obstetricFields(patient) } : patient
    if (wizardStep === 2) Object.assign(draft, obstetricFields(draft))
    if (detail && !hasOther && draft[detail]) draft[detail] = ''
    const continueWizard = wizardStep < 9 && wizardSequential
    if (continueWizard && isPatient) draft.nextWizardStep = Math.max(patient.nextWizardStep || 1, wizardStep + 1)
    if (wizardStep === 9) draft.completed = true
    const changes = Object.fromEntries(Object.entries(draft).filter(([field, value]) => value !== previous[field]))
    if (wizardDirty && [1, 2, 3, 4, 5, 8, 9].includes(wizardStep)) changes.emergencyCardUpdatedAt = true
    let saved
    try { saved = await prototypeRequest('patients/' + patientId + '/record', changes) }
    catch (error) { setFormError(error.message); return }
    setPatients(prev => ({ ...prev, [patientId]: saved }))
    setWizardDraft(saved)
    setFormError('')
    if (continueWizard) {
      setWizardStep(wizardStep + 1)
      window.scrollTo(0, 0)
    } else { flash('Ficha salva'); go(isPatient ? 'record' : 'summary', !isPatient) }
  }
  function removeMedicine(item) {
    setModal({ title: 'Remover remédio?', body: { text: 'O remédio {name} será removido da ficha.', values: { name: item.name || '—' } }, confirm: 'Remover', action: () => {
      setWizardDraft(prev => ({ ...prev, medicines: prev.medicines.filter(m => m.id !== item.id) }))
      setModal(null)
      flash('Remédio removido', () => setWizardDraft(prev => ({ ...prev, medicines: [...(prev.medicines || []), item] })))
    } })
  }
  async function saveCareEntry(kind, draft) {
    if (!isPatient && (!canEdit || !active(authorization, Date.now()))) return 'Acesso expirado'
    if (!validPastDate(draft.date) || !draft.name.trim()) return 'Confira a data e preencha o nome.'
    const mayLink = isPatient || authorization?.exams
    if (kind === 'consultations') {
      try { await saveVisit(draft, mayLink) } catch (error) { return error.message }
    } else {
      try {
        const saved = await prototypeRequest('patients/' + patientId + '/record', { vaccine: draft })
        setPatients(prev => ({ ...prev, [patientId]: saved }))
      } catch (error) { return error.message }
    }
    flash(kind === 'consultations' ? 'Consulta salva' : 'Vacina salva')
    return ''
  }
  async function authorize(event) {
    event.preventDefault()
    const currentTime = Date.now()
    const duration = share.duration === '24h' ? 86400000 : share.duration === '7d' ? 7*86400000 : Math.max(86400000, (gestationalAge(patient)?.dueTimestamp || currentTime + 280*86400000) - currentTime)
    const expiresAt = currentTime + duration
    try {
      const grants = await prototypeRequest('sharing', { ...share, professionalEmail: share.email, expiresAt })
      setAuthorizations(grants)
      setNow(currentTime)
      setFormError(''); setShare({ email: '', permission: 'read', duration: '24h', ficha: true, exams: true, confidential: false }); flash({ text: 'Acesso autorizado até {date}', values: { date: absoluteExpiry(expiresAt) } })
    } catch (error) { setFormError(error.message) }
  }
  function revoke(a) { setModal({ title: 'Revogar acesso?', body: { text: '{name} deixará de ver os dados imediatamente.', values: { name: a.professionalName } }, confirm: 'Revogar', action: async () => {
    setModal(null)
    try { setAuthorizations(await prototypeRequest('sharing', { remove: a.id })); flash('Acesso revogado') }
    catch (error) { flash(error.message) }
  } }) }
  async function expireAuthorization() {
    try { setAuthorizations(await prototypeRequest('sharing', { remove: authorization.id })); go('expired') }
    catch (error) { flash(error.message) }
  }
  const { documentDraft, setDocumentDraft, documentId, documentBack, openDocument, editDocument, startDocument,
    sendDocument, removeDocument, reports, retryReport, documents, consultations, doctors, saveVisit, savingDocument, recordsError } =
    useDocuments({ patientId, user, canRead: Boolean(user && (isPatient || authorization)), isPatient, setFormError, setModal, flash, go })
  const visiblePatient = patient && { ...patient, documents, consultations }

  function chooseSymptoms(item) { setSymptoms(prev => item === 'Nenhum dos anteriores' ? (prev.includes(item) ? [] : [item]) : prev.includes(item) ? prev.filter(x => x !== item) : [...prev.filter(x => x !== 'Nenhum dos anteriores'), item]) }
  function showOrientation() { setOrientation(symptoms.some(x => ['Sangramento', 'Redução de movimentos do bebê'].includes(x)) ? 'red' : symptoms.some(x => ['Dor de cabeça forte', 'Inchaço súbito'].includes(x)) ? 'orange' : 'green'); go('orientation') }
  function choosePatient(id) { setPatientId(id); const ok = authorizations.some(a => a.patientId === id && a.professionalEmail === user.email && active(a, Date.now())); go(ok ? 'summary' : 'expired') }

  return {
    screen, toast, setToast, modal, setModal, viewMode, canEdit, wizardDraft, patient: visiblePatient, email,
    setEmail, loginProfile, setLoginProfile, password, setPassword, showPassword, setShowPassword,
    authError, setAuthError, notice, setViewMode, go, login, register, setRegister, formError,
    createAccount, user, patientId, ig, confirmLogout, startWizard, wizardStep, updateWizardDraft, isPatient,
    authorization, wizardDirty, wizardSequential, backFromWizard, saveWizard, removeMedicine,
    setDocumentDraft, editDocument, startDocument, openDocument, removeDocument, documentDraft, documentId, documentBack, doctors, savingDocument, recordsError,
    reports, retryReport, sendDocument, authorizations, now, share, setShare, authorize, revoke, symptoms,
    chooseSymptoms, showOrientation, orientation, setPatientEmergency, patients, search, setSearch,
    choosePatient, expireAuthorization, patientEmergency, hasExpired, saveCareEntry,
  }
}
