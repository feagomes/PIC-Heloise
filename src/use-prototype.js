import { useEffect, useRef, useState } from 'react'
import { accountsSeed, gestationalAge, initialAuthorizations, initialPatients, localISO, obstetricInvalid, validPastDate } from './data.js'
import { uid, active, absoluteExpiry } from './shared.js'
import { useDocuments } from './documents/use-documents.js'
import { invalidDose } from './record/medicine-dose.js'
import { otherOptions, selectedOther } from './record/other-options.js'
import { loginOptions } from './account/login-options.js'

export function usePrototype() {
  const [accounts, setAccounts] = useState(accountsSeed)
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
  function login(event) {
    event.preventDefault()
    if (!loginProfile) { setAuthError('Escolha o perfil acima para entrar.'); return }
    const found = accounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password)
    if (!found) { setAuthError('E-mail ou senha incorretos. Confira e tente de novo.'); return }
    if (found.profile !== loginProfile) {
      setAuthError({ correctProfile: loginOptions[found.profile] })
      return
    }
    setAuthError(''); setNotice(''); setUser(found)
    if (found.profile === 'patient') {
      setPatientId(found.patientId)
      const p = patients[found.patientId]
      if (!p?.completed) { startWizard(found.patientId, p?.nextWizardStep || 1, 'home'); return }
      go('home')
    } else go('patients')
  }
  function createAccount(event) {
    event.preventDefault()
    const name = register.name.trim(), address = register.email.trim().toLowerCase()
    if (!name || !/^\S+@\S+\.\S+$/.test(address) || register.password.length < 6 || (register.profile === 'professional' && (!register.crm.trim() || !register.function))) {
      setFormError('Preencha os dados obrigatórios. A senha precisa ter pelo menos 6 caracteres.'); return
    }
    if (accounts.some(a => a.email.toLowerCase() === address)) { setFormError('Este e-mail já tem conta. Entre ou use outro e-mail.'); return }
    const id = uid()
    const next = { id, name, email: address, password: register.password, profile: register.profile, function: register.profile === 'professional' ? register.function : null, crm: register.crm, patientId: register.profile === 'patient' ? id : null }
    setAccounts(prev => [...prev, next])
    if (register.profile === 'patient') setPatients(prev => ({ ...prev, [id]: { id, name, fullName: name, pregnancies: 1, babies: 'single', igMode: 'unknown', risk: '', blood: 'Não sei', health: [], infections: [], history: [], drugAllergies: [], medicines: [], documents: [], completed: false } }))
    setEmail(address); setLoginProfile(next.profile); setPassword(''); setAuthError(''); setFormError(''); setNotice('Conta criada. Entre com o e-mail e a senha cadastrados.'); go('login')
  }
  function logout() { setUser(null); setPassword(''); setSearch(''); setToast(null); setPatientEmergency(false); go('login') }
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
    if (obstetricInvalid(wizardDraft)) return 'Confira a etapa Gestação e histórico. Use quantidades inteiras e verifique se partos, cesáreas e perdas somam menos que o total de gestações.'
    if (wizardStep === 3) {
      if (wizardDraft.igMode !== 'unknown' && !wizardDraft.lastPeriod) return 'Escolha a data da última menstruação ou marque que não sabe informar.'
      if (wizardDraft.igMode === 'ultrasound' && (!wizardDraft.ultrasoundDate || wizardDraft.ultrasoundWeeks === '' || wizardDraft.ultrasoundWeeks === undefined || wizardDraft.ultrasoundDays === '' || wizardDraft.ultrasoundDays === undefined)) return 'Informe a data e as semanas e dias do ultrassom.'
      if (wizardDraft.igMode !== 'unknown' && !gestationalAge(wizardDraft)) return 'Confira as datas. Elas não podem estar no futuro e precisam resultar em uma idade gestacional válida.'
    }
    if (wizardStep === 8 && wizardDraft.allergyKind === 'medication' && (!(wizardDraft.drugAllergies || []).length || wizardDraft.drugAllergies.some(a => !a.name?.trim()))) return 'Adicione o nome de cada medicamento que causa alergia.'
    if (wizardStep === 9 && wizardDraft.medicines?.some(m => !m.name?.trim())) return 'Preencha o nome dos remédios adicionados ou remova os itens vazios.'
    return ''
  }
  function saveWizard(skip = false) {
    if (!isPatient && (!canEdit || !active(authorization, Date.now()))) { go('expired'); return }
    const missingDetail = Object.entries(otherOptions).find(([key, { detail }]) =>
      selectedOther(wizardDraft, key) && !wizardDraft[detail]?.trim())
    const error = (missingDetail && 'Preencha o campo Outro ou desmarque a opção.') ||
      (wizardDraft.medicines?.some(invalidDose) && 'Confira os remédios: preencha uma dose maior que zero e escolha a unidade indicada na receita.') ||
      (skip && !obstetricInvalid(wizardDraft) ? '' : validateStep())
    if (error) { setFormError(error); return }
    const draft = { ...wizardDraft }
    if (wizardDirty && [1, 2, 3, 4, 5, 8, 9].includes(wizardStep)) draft.emergencyCardUpdatedAt = Date.now()
    for (const [key, { detail }] of Object.entries(otherOptions)) draft[detail] = selectedOther(draft, key) ? draft[detail] : ''
    const continueWizard = wizardStep < 9 && wizardSequential
    if (continueWizard && isPatient) draft.nextWizardStep = Math.max(patient.nextWizardStep || 1, wizardStep + 1)
    if (wizardStep === 9) draft.completed = true
    if (!isPatient) { draft.filledBy = user.name; draft.filledDate = localISO() }
    setPatients(prev => ({ ...prev, [patientId]: draft }))
    setWizardDraft(draft)
    setFormError('')
    if (continueWizard) {
      setWizardStep(wizardStep + 1)
      window.scrollTo(0, 0)
    } else { flash('Dados salvos nesta sessão'); go(isPatient ? 'record' : 'summary', !isPatient) }
  }
  function removeMedicine(item) {
    setModal({ title: 'Remover remédio?', body: { text: 'O remédio {name} será removido da ficha.', values: { name: item.name || '—' } }, confirm: 'Remover', action: () => {
      setWizardDraft(prev => ({ ...prev, medicines: prev.medicines.filter(m => m.id !== item.id) }))
      setModal(null)
      flash('Remédio removido', () => setWizardDraft(prev => ({ ...prev, medicines: [...(prev.medicines || []), item] })))
    } })
  }
  function saveCareEntry(kind, draft) {
    if (!isPatient && (!canEdit || !active(authorization, Date.now()))) return 'Acesso expirado'
    if (!validPastDate(draft.date) || !draft.name.trim()) return 'Confira a data e preencha o nome.'
    const entries = patient[kind] || []
    const previous = entries.find(item => item.id === draft.id)
    const mayLink = isPatient || authorization?.exams
    if (kind === 'consultations' && mayLink && draft.documentId && !patient.documents?.some(doc => doc.id === draft.documentId) && draft.documentId !== previous?.documentId) return 'Exame vinculado indisponível'
    const entry = { id: previous?.id || uid(), date: draft.date, name: draft.name,
      ...(kind === 'consultations' ? { documentId: mayLink ? draft.documentId || '' : previous?.documentId || '' } : { dose: draft.dose || '' }) }
    setPatients(prev => {
      const current = prev[patientId]
      const records = current[kind] || []
      return { ...prev, [patientId]: { ...current, [kind]: previous ? records.map(item => item.id === entry.id ? entry : item) : [...records, entry] } }
    })
    flash('Dados salvos nesta sessão')
    return ''
  }
  function authorize(event) {
    event.preventDefault()
    const professional = accounts.find(a => a.email.toLowerCase() === share.email.trim().toLowerCase() && a.profile === 'professional')
    if (!professional) { setFormError('Profissional não encontrado. Use um e-mail de profissional cadastrado.'); return }
    if (!share.ficha && !share.exams) { setFormError('Escolha pelo menos uma informação para compartilhar.'); return }
    if (share.permission === 'edit' && professional.function !== 'prenatal') { setFormError('Este profissional atua na urgência e só pode receber acesso para ver.'); return }
    const currentTime = Date.now()
    const duration = share.duration === '24h' ? 86400000 : share.duration === '7d' ? 7*86400000 : Math.max(86400000, (gestationalAge(patient)?.dueTimestamp || currentTime + 280*86400000) - currentTime)
    const a = { id: uid(), patientId, professionalEmail: professional.email, professionalName: professional.name, permission: share.permission, expiresAt: currentTime + duration, ficha: share.ficha, exams: share.exams, confidential: share.confidential && share.ficha }
    setAuthorizations(prev => [...prev.filter(old => !(old.patientId === patientId && old.professionalEmail === professional.email)), a])
    setNow(currentTime)
    setFormError(''); setShare({ email: '', permission: 'read', duration: '24h', ficha: true, exams: true, confidential: false }); flash({ text: 'Acesso autorizado até {date}', values: { date: absoluteExpiry(a.expiresAt) } })
  }
  function revoke(a) { setModal({ title: 'Revogar acesso?', body: { text: '{name} deixará de ver os dados imediatamente.', values: { name: a.professionalName } }, confirm: 'Revogar', action: () => { setAuthorizations(prev => prev.filter(x => x.id !== a.id)); setModal(null); flash('Acesso revogado') } }) }
  const { documentDraft, setDocumentDraft, documentId, setDocumentId, documentBack, openDocument, sendDocument, removeDocument, reports, retryReport } =
    useDocuments({ patient, patientId, isPatient, setPatients, setFormError, setModal, flash, go })

  function chooseSymptoms(item) { setSymptoms(prev => item === 'Nenhum dos anteriores' ? (prev.includes(item) ? [] : [item]) : prev.includes(item) ? prev.filter(x => x !== item) : [...prev.filter(x => x !== 'Nenhum dos anteriores'), item]) }
  function showOrientation() { setOrientation(symptoms.some(x => ['Sangramento', 'Redução de movimentos do bebê'].includes(x)) ? 'red' : symptoms.some(x => ['Dor de cabeça forte', 'Inchaço súbito'].includes(x)) ? 'orange' : 'green'); go('orientation') }
  function choosePatient(id) { setPatientId(id); const ok = authorizations.some(a => a.patientId === id && a.professionalEmail === user.email && active(a, Date.now())); go(ok ? 'summary' : 'expired') }

  return {
    screen, toast, setToast, modal, setModal, viewMode, canEdit, wizardDraft, patient, email,
    setEmail, loginProfile, setLoginProfile, password, setPassword, showPassword, setShowPassword,
    authError, setAuthError, notice, setViewMode, go, login, register, setRegister, formError,
    createAccount, user, patientId, ig, logout, startWizard, wizardStep, updateWizardDraft, isPatient,
    authorization, wizardDirty, wizardSequential, backFromWizard, saveWizard, removeMedicine,
    setDocumentDraft, setDocumentId, openDocument, removeDocument, documentDraft, documentId, documentBack,
    reports, retryReport, sendDocument, authorizations, now, share, setShare, authorize, revoke, symptoms,
    chooseSymptoms, showOrientation, orientation, setPatientEmergency, patients, search, setSearch,
    choosePatient, setAuthorizations, patientEmergency, hasExpired, saveCareEntry,
  }
}
