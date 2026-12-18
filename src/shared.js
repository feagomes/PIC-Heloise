export const healthGroups = [
  { title: 'Pressão e coração', items: [
    ['Pressão alta antes da gravidez', 'yellow'],
    ['Pressão alta nesta gestação', 'orange'],
    ['Pré-eclâmpsia ou eclâmpsia nesta gestação', 'orange'],
    ['Pré-eclâmpsia em gestação anterior', 'yellow'],
    ['Outra doença do coração', 'orange', true],
  ] },
  { title: 'Diabetes', items: [
    ['Diabetes tipo 1', 'orange'], ['Diabetes tipo 2', 'orange'],
    ['Diabetes gestacional nesta gravidez', 'orange'],
    ['Diabetes gestacional em gravidez anterior', 'yellow'],
  ] },
  { title: 'Sangue e coagulação', items: [
    ['Anemia importante ou em tratamento', 'yellow'], ['Anemia falciforme', 'yellow'],
    ['Trombofilia', 'orange'], ['Problema de coagulação ou sangramento', 'orange'],
  ] },
  { title: 'Outras condições', items: [
    ['Hipotireoidismo', 'yellow'], ['Doença renal', 'yellow'], ['Lúpus', 'orange'],
    ['Outra doença autoimune', 'yellow', true],
    ['Epilepsia ou outra doença neurológica', 'yellow'],
    ['Asma moderada ou grave', 'yellow'], ['Câncer atual ou em tratamento', 'orange'],
    ['Transplante de órgão', 'yellow'], ['Outra doença crônica importante', 'yellow', true],
  ] },
]

export const infectionOptions = [
  'Sífilis diagnosticada nesta gestação', 'Hepatite B', 'Hepatite C',
  'Toxoplasmose na gestação atual', 'Tuberculose ativa ou em tratamento',
  'Infecção urinária de repetição', 'Outra infecção importante',
]

export const historyOptions = [
  ['Parto prematuro anterior', 'yellow'], ['Aborto de repetição', 'yellow'],
  ['Óbito fetal ou neonatal anterior', 'yellow'],
  ['Três ou mais cesáreas anteriores', 'yellow'],
  ['Hemorragia grave em gestação ou parto anterior', 'orange'],
  ['Restrição de crescimento do bebê em gestação anterior ou atual', 'yellow'],
  ['Colo do útero curto ou incompetência cervical', 'yellow'],
  ['Isoimunização Rh / anticorpos maternos', 'yellow'],
  ['Malformação fetal diagnosticada nesta gestação', 'yellow'],
]

export const accountsSeed = [
  { name: 'Clara', email: 'clara@email.com', password: '123456', profile: 'patient', patientId: 'clara' },
  { name: 'Dr. José Gomes', email: 'jose@email.com', password: '123456', profile: 'professional', function: 'prenatal', crm: 'CRM 12345' },
  { name: 'Dra. Ana Ribeiro', email: 'ana@email.com', password: '123456', profile: 'professional', function: 'emergency', crm: 'CRM 67890' },
  { name: 'Lia', email: 'lia@demo.pic', password: '123456', profile: 'patient', patientId: 'PAC-01' },
  { name: 'Nara', email: 'nara@demo.pic', password: '123456', profile: 'patient', patientId: 'PAC-02' },
  { name: 'Bia', email: 'bia@demo.pic', password: '123456', profile: 'patient', patientId: 'PAC-03' },
  { name: 'Dra. Cecília Modelo Alves', email: 'cecilia@demo.pic', password: '123456', profile: 'professional', function: 'prenatal', crm: 'DEMO-001' },
]

export function localISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysAgo(n) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return localISO(d)
}

function utcDay(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  const day = Date.UTC(y, m - 1, d)
  const check = new Date(day)
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d ? day : null
}

export function gestationalAge(patient, today = localISO()) {
  const now = utcDay(today)
  const us = utcDay(patient.ultrasoundDate)
  const dum = utcDay(patient.lastPeriod)
  let total = null
  let source = null
  if (patient.igMode === 'ultrasound' && us !== null && patient.ultrasoundWeeks !== '' && patient.ultrasoundWeeks != null && patient.ultrasoundDays !== '' && patient.ultrasoundDays != null && Number.isFinite(Number(patient.ultrasoundWeeks)) && Number.isFinite(Number(patient.ultrasoundDays))) {
    total = Number(patient.ultrasoundWeeks) * 7 + Number(patient.ultrasoundDays) + Math.floor((now - us) / 86400000)
    source = 'ultrassom'
  } else if (patient.igMode !== 'unknown' && dum !== null) {
    total = Math.floor((now - dum) / 86400000)
    source = 'última menstruação'
  }
  if (total === null || total < 0 || total > 315 || (us !== null && us > now && patient.igMode === 'ultrasound') || (dum !== null && dum > now && patient.igMode === 'dum')) return null
  const due = new Date(now + (280 - total) * 86400000)
  return { totalDays: total, weeks: Math.floor(total / 7), days: total % 7,
    dueDate: `${String(due.getUTCDate()).padStart(2,'0')}/${String(due.getUTCMonth()+1).padStart(2,'0')}/${due.getUTCFullYear()}`,
    dueTimestamp: due.getTime(), source }
}

export function formatDate(iso) {
  const day = utcDay(iso)
  if (day === null) return 'Não informado'
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(day)
}

export function validPastDate(iso, today = localISO()) {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && utcDay(iso) !== null && iso <= today
}

export function ageYears(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  const now = new Date()
  return now.getFullYear() - y - (now.getMonth()+1 < m || (now.getMonth()+1 === m && now.getDate() < d) ? 1 : 0)
}

function obstetricCount(patient) {
  return Number(patient.vaginal || 0) + Number(patient.cesareans || 0) + Number(patient.losses || 0)
}

export function obstetricFields(patient) {
  const hadLoss = patient.hadLoss ?? Boolean(Number(patient.losses))
  return {
    pregnancies: patient.pregnancies ?? 1,
    vaginal: patient.vaginal ?? 0,
    cesareans: patient.cesareans ?? 0,
    losses: hadLoss ? patient.losses ?? '' : 0,
    hadLoss,
  }
}

export function obstetricError(patient) {
  const counts = obstetricFields(patient)
  if ([counts.pregnancies, counts.vaginal, counts.cesareans, counts.losses].some(value =>
    value === '' || !Number.isSafeInteger(Number(value)) || Number(value) < 0) || (counts.hadLoss && Number(counts.losses) < 1)) {
    return 'Preencha as quantidades com números inteiros. Se marcou que houve perda, informe pelo menos uma.'
  }
  if (obstetricCount(counts) >= Number(counts.pregnancies)) {
    return 'O total de gestações precisa incluir a atual e ser maior que a soma de partos normais, cesáreas e perdas.'
  }
  return ''
}

export function medicalNotation(patient) {
  return `G${patient.pregnancies || 0} P${patient.vaginal || 0} C${patient.cesareans || 0} A${patient.losses || 0}`
}

export function emergencyParity(patient) {
  if (!patient.pregnancies) return null
  const deliveries = Number(patient.vaginal || 0) + Number(patient.cesareans || 0)
  return `G${patient.pregnancies} P${deliveries} A${patient.losses || 0}`
}

export function clinicalAlerts(patient, t = (text, values = {}) => text.replace('{name}', () => values.name)) {
  const alerts = []
  if (patient.allergyKind === 'medication') {
    for (const allergy of patient.drugAllergies || []) {
      if (!allergy.name?.trim()) continue
      const severe = ['Inchaço no rosto ou na garganta', 'Falta de ar', 'Desmaio'].includes(allergy.reaction)
      alerts.push({ level: 'red', label: severe ? 'Alergia grave' : 'Alerta grave', text: t('Alergia a {name}', {name: allergy.name}) })
    }
  }
  for (const group of healthGroups) for (const [name, level] of group.items) {
    if (patient.health?.includes(name)) alerts.push({ level, label: level === 'orange' ? 'Atenção' : 'Observar', text: patient.healthDetails?.[name] ? `${t(name)}: ${patient.healthDetails[name]}` : t(name) })
  }
  for (const [name, level] of historyOptions) {
    if (patient.history?.includes(name)) alerts.push({ level, label: level === 'orange' ? 'Atenção' : 'Observar', text: t(name) })
  }
  const order = { red: 0, orange: 1, yellow: 2 }
  return alerts.sort((a, b) => order[a.level] - order[b.level])
}

export function initialPatients() {
  return {
    clara: {
      id: 'clara', name: 'Clara', fullName: 'Clara Martins', birthDate: '1997-03-12', phone: '(44) 99999-1234',
      emergencyWanted: true, emergencyName: 'Paulo Martins', emergencyRelation: 'Companheiro', emergencyPhone: '(44) 99999-5678',
      prenatalName: 'Dr. José Gomes', prenatalCrm: 'CRM 12345', prenatalContact: '(44) 3333-0101', prenatalPlace: 'SUS (UBS)', risk: 'Alto risco',
      pregnancies: 1, losses: 0, vaginal: 0, cesareans: 0, babies: 'single', babyCount: 1, placenta: '',
      igMode: 'ultrasound', lastPeriod: daysAgo(171), ultrasoundDate: daysAgo(115), ultrasoundWeeks: 8, ultrasoundDays: 0,
      blood: 'O−', health: ['Diabetes gestacional nesta gravidez', 'Hipotireoidismo'], healthDetails: {},
      infections: [], hiv: 'Não informado', history: [], allergyKind: 'medication',
      drugAllergies: [{ id: 'al1', name: 'Dipirona', reaction: 'Inchaço no rosto ou na garganta', otherReaction: '' }], otherAllergy: '',
      medicines: [{ id: 'med1', name: 'Levotiroxina', doseAmount: '50', doseUnit: 'mcg', frequency: '1 vez ao dia', photo: null }],
      documents: [],
      completed: true, filledBy: 'Dr. José Gomes', filledDate: '2026-10-20',
    },
    mariana: {
      id: 'mariana', name: 'Mariana', fullName: 'Mariana Costa', birthDate: '1995-06-22', phone: '(44) 99999-1111',
      risk: 'Risco habitual', prenatalPlace: 'Plano de saúde', pregnancies: 2, losses: 0, vaginal: 1, cesareans: 0,
      babies: 'single', babyCount: 1, igMode: 'dum', lastPeriod: daysAgo(98), blood: 'A+', health: [], infections: [], history: [],
      allergyKind: 'none', drugAllergies: [], medicines: [], documents: [], completed: true,
    },
    beatriz: {
      id: 'beatriz', name: 'Beatriz', fullName: 'Beatriz Souza', birthDate: '1999-01-15', phone: '(44) 99999-2222',
      risk: 'Risco habitual', prenatalPlace: 'Particular', pregnancies: 1, losses: 0, vaginal: 0, cesareans: 0,
      babies: 'multiple', babyCount: 2, placenta: 'Uma placenta (monocoriônica)', igMode: 'unknown', lastPeriod: '', blood: 'Não sei',
      health: [], infections: [], history: [], allergyKind: 'unknown', drugAllergies: [], medicines: [], documents: [], completed: true,
    },
  }
}

export function initialAuthorizations() {
  const h = n => Date.now() + n * 3600000
  return [
    { id: 'a1', patientId: 'clara', professionalEmail: 'jose@email.com', professionalName: 'Dr. José Gomes', permission: 'edit', expiresAt: h(24*7), ficha: true, exams: true, confidential: false },
    { id: 'a2', patientId: 'clara', professionalEmail: 'ana@email.com', professionalName: 'Dra. Ana Ribeiro', permission: 'read', expiresAt: h(24), ficha: true, exams: true, confidential: false },
    { id: 'a3', patientId: 'mariana', professionalEmail: 'ana@email.com', professionalName: 'Dra. Ana Ribeiro', permission: 'read', expiresAt: h(24*7), ficha: true, exams: true, confidential: false },
    { id: 'a4', patientId: 'beatriz', professionalEmail: 'ana@email.com', professionalName: 'Dra. Ana Ribeiro', permission: 'read', expiresAt: h(12), ficha: true, exams: false, confidential: false },
    { id: 'a5', patientId: 'mariana', professionalEmail: 'jose@email.com', professionalName: 'Dr. José Gomes', permission: 'edit', expiresAt: h(24*7), ficha: true, exams: true, confidential: false },
    { id: 'a6', patientId: 'beatriz', professionalEmail: 'jose@email.com', professionalName: 'Dr. José Gomes', permission: 'edit', expiresAt: h(24*7), ficha: true, exams: false, confidential: false },
  ]
}

export function remaining(expiresAt, now = Date.now(), t = (text, {count} = {}) => text.replace('{count}', count)) {
  const ms = expiresAt - now
  if (ms <= 0) return t('expirado')
  const hours = Math.ceil(ms / 3600000)
  if (hours < 24) return t('{count} h restantes', {count: hours})
  const days = Math.ceil(hours / 24)
  return t(days === 1 ? '{count} dia restante' : '{count} dias restantes', {count: days})
}

export const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
export const active = (authorization, now) => authorization.expiresAt > now
export const absoluteExpiry = timestamp => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(timestamp)
export const listed = items => (items || []).filter(x => !['Nenhuma dessas condições', 'Não sei informar'].includes(x))

export const photoTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const isPhotoType = type => photoTypes.includes(type)
