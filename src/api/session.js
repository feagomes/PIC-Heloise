import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { accountsSeed, initialAuthorizations, initialPatients, obstetricError, validPastDate } from '../shared.js'
import { db, transaction } from './database.js'

const accounts = accountsSeed
const seedPatients = initialPatients()
const sessions = new Map()
const demoAuthorizations = [
  ...initialAuthorizations(),
  ...['PAC-01', 'PAC-02', 'PAC-03'].map(patientId => ({
    id: 'demo-' + patientId, patientId, professionalEmail: 'cecilia@demo.pic', professionalName: 'Dra. Cecília Modelo Alves',
    expiresAt: Date.now() + 7 * 86400000, permission: 'read', ficha: true, exams: true, confidential: false,
  })),
]
let grantsReady
function prepareGrants() {
  grantsReady ??= db.query(`INSERT INTO compartilhamento_prototipo (id,paciente_codigo,email_profissional,dados)
    SELECT item->>'id', item->>'patientId', item->>'professionalEmail', item FROM jsonb_array_elements($1::jsonb) AS x(item)
    ON CONFLICT DO NOTHING`, [JSON.stringify(demoAuthorizations)]).catch(error => { grantsReady = null; throw error })
  return grantsReady
}

const publicAccount = ({ name, email, profile, patientId, function: role, crm }) => ({ name, email, profile, patientId, function: role, crm })

export function httpError(status, message) {
  return Object.assign(new Error(message), { status })
}

export function currentUser(request) {
  const token = request.headers.cookie?.match(/(?:^|;\s*)pic_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const entry = sessions.get(token)
  return entry?.expiresAt > Date.now() ? entry.user : null
}

export function closeSession(request, response) {
  const token = request.headers.cookie?.match(/(?:^|;\s*)pic_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  sessions.delete(token)
  response.setHeader('Set-Cookie', 'pic_session=; HttpOnly; SameSite=Strict; Path=/api/prototype; Max-Age=0')
}

async function findSaved(email) {
  const result = await db.query('SELECT nome AS name, email, perfil AS profile, funcao AS function, crm, paciente_codigo AS "patientId", senha_hash, ficha FROM conta_prototipo WHERE email = $1', [email])
  return result.rows[0]
}

export async function signIn({ email, password, profile }, request, response) {
  email = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (typeof password !== 'string' || password.length > 256) throw httpError(401, 'E-mail ou senha incorretos. Confira e tente de novo.')
  const demo = accounts.find(account => account.email === email)
  const account = demo || await findSaved(email)
  const stored = account?.senha_hash?.split(':')
  const valid = demo ? demo.password === password : stored && timingSafeEqual(Buffer.from(stored[1], 'hex'), scryptSync(password, stored[0], 64))
  if (!valid) throw httpError(401, 'E-mail ou senha incorretos. Confira e tente de novo.')
  if (account.profile !== profile) return { correctProfile: account.profile }
  const user = publicAccount(account)
  const state = await sessionState(user)
  closeSession(request, response)
  const token = randomBytes(32).toString('hex')
  for (const [key, entry] of sessions) if (entry.expiresAt <= Date.now()) sessions.delete(key)
  sessions.set(token, { user, expiresAt: Date.now() + 8 * 3600000 })
  response.setHeader('Set-Cookie', 'pic_session=' + token + '; HttpOnly; SameSite=Strict; Path=/api/prototype; Max-Age=28800')
  return state
}

export async function registerAccount({ name, email, password, profile, crm, function: role }) {
  name = typeof name === 'string' ? name.trim() : ''
  email = typeof email === 'string' ? email.trim().toLowerCase() : ''
  crm = typeof crm === 'string' ? crm.trim() : ''
  if (!name || name.length > 120 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || typeof password !== 'string' ||
      password.length < 6 || password.length > 256 || !['patient', 'professional'].includes(profile) ||
      (profile === 'professional' && (!crm || !['prenatal', 'emergency'].includes(role)))) {
    throw httpError(400, 'Preencha os dados obrigatórios. A senha precisa ter pelo menos 6 caracteres.')
  }
  if (accounts.some(account => account.email === email)) throw httpError(409, 'Este e-mail já tem conta. Entre ou use outro e-mail.')
  const salt = randomBytes(16).toString('hex')
  const patientId = profile === 'patient' ? randomUUID() : null
  const ficha = patientId ? { id: patientId, name, fullName: name, pregnancies: 1, babies: 'single', igMode: 'unknown', completed: false } : null
  try {
    await db.query('INSERT INTO conta_prototipo (email,nome,senha_hash,perfil,funcao,crm,paciente_codigo,ficha) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [email, name, salt + ':' + scryptSync(password, salt, 64).toString('hex'), profile, role || null, crm || null, patientId, ficha])
  } catch (error) {
    if (error.code === '23505') throw httpError(409, 'Este e-mail já tem conta. Entre ou use outro e-mail.')
    throw error
  }
  return { email, profile }
}

export async function getAccess(user, patientId) {
  if (user.profile === 'patient') return user.patientId === patientId ? { ficha: true, exams: true, confidential: true, permission: 'edit' } : null
  await prepareGrants()
  const { rows: [row] } = await db.query('SELECT dados FROM compartilhamento_prototipo WHERE paciente_codigo=$1 AND email_profissional=$2', [patientId, user.email])
  return row?.dados.expiresAt > Date.now() ? row.dados : null
}

function patientRecord(id, saved, identity) {
  return saved || seedPatients[id] || (identity && { ...identity, id, name: identity.fullName.split(' ')[0], completed: true })
}

function visibleRecord(record, access) {
  if (access.confidential) return record
  const { hiv, ...visible } = record
  return visible
}

export async function sessionState(user) {
  await prepareGrants()
  const result = user.profile === 'patient'
    ? await db.query('SELECT dados FROM compartilhamento_prototipo WHERE paciente_codigo=$1', [user.patientId])
    : await db.query('SELECT dados FROM compartilhamento_prototipo WHERE email_profissional=$1', [user.email])
  const grants = result.rows.map(row => row.dados).filter(item => !item.revoked)
  const ids = user.profile === 'patient' ? [user.patientId] : grants.filter(item => item.expiresAt > Date.now()).map(item => item.patientId)
  const { rows } = await db.query('SELECT codigo AS id, nome_completo AS "fullName", data_nascimento::text AS "birthDate" FROM paciente WHERE codigo = ANY($1)', [ids])
  const { rows: saved } = await db.query(`SELECT p.id, COALESCE(f.ficha, c.ficha) AS ficha
    FROM unnest($1::text[]) AS p(id) LEFT JOIN ficha_prototipo f ON f.paciente_codigo=p.id
    LEFT JOIN conta_prototipo c ON c.paciente_codigo=p.id`, [ids])
  const patients = {}
  for (const id of ids) {
    const access = user.profile === 'patient' ? { ficha: true, confidential: true } : grants.find(item => item.patientId === id)
    if (!access?.ficha) {
      const identity = rows.find(row => row.id === id)
      if (identity) patients[id] = { id, fullName: identity.fullName, completed: true }
      continue
    }
    const identity = rows.find(row => row.id === id)
    const record = patientRecord(id, saved.find(row => row.id === id)?.ficha, identity)
    if (record) patients[id] = visibleRecord(record, access)
  }
  return { user, patients, authorizations: grants }
}

export async function recordHistory(patientId) {
  const { rows } = await db.query(`SELECT id::text, autor AS author, editado_em AS "editedAt"
    FROM historico_ficha_prototipo WHERE paciente_codigo=$1 ORDER BY editado_em DESC,id DESC LIMIT 4`, [patientId])
  return rows
}

export async function savePatient(user, patientId, ficha) {
  const access = await getAccess(user, patientId)
  if (!access?.ficha || access.permission !== 'edit') throw httpError(403, 'Acesso expirado')
  const { id, documents, consultations, vaccines, hiv, filledBy, filledDate, emergencyCardUpdatedAt, vaccine, ...changes } = ficha
  if (access.confidential && Object.hasOwn(ficha, 'hiv')) changes.hiv = hiv
  return transaction(async client => {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`ficha:${patientId}`])
    const { rows: [existing] } = await client.query(`SELECT p.nome_completo AS "fullName", p.data_nascimento::text AS "birthDate",
      COALESCE(f.ficha,c.ficha) AS ficha FROM (VALUES ($1::text)) AS key(codigo)
      LEFT JOIN paciente p ON p.codigo=key.codigo LEFT JOIN ficha_prototipo f ON f.paciente_codigo=key.codigo
      LEFT JOIN conta_prototipo c ON c.paciente_codigo=key.codigo`, [patientId])
    const identity = existing.fullName ? { fullName: existing.fullName, birthDate: existing.birthDate } : null
    const previous = patientRecord(patientId, existing.ficha, identity) || { id: patientId }
    if (vaccine !== undefined) changes.vaccines = updatedVaccines(previous.vaccines || [], vaccine)
    if (Number.isInteger(changes.nextWizardStep)) changes.nextWizardStep = Math.max(previous.nextWizardStep || 1, changes.nextWizardStep)
    const record = { ...previous, ...changes }
    const name = typeof record.fullName === 'string' && record.fullName.trim()
    if (!name || !validPastDate(record.birthDate)) throw httpError(400, 'Preencha nome, nascimento, telefone e tipo de pré-natal para continuar.')
    if (['pregnancies', 'vaginal', 'cesareans', 'losses', 'hadLoss'].some(field => Object.hasOwn(changes, field))) {
      const error = obstetricError(record)
      if (error) throw httpError(400, error)
    }
    const changed = Object.keys(changes).filter(field => !isDeepStrictEqual(previous[field], record[field]))
    const edited = changed.some(field => field !== 'nextWizardStep' && field !== 'completed')
    if (changed.length) {
      if (edited && emergencyCardUpdatedAt) record.emergencyCardUpdatedAt = Date.now()
      await client.query('INSERT INTO paciente (codigo,nome_completo,data_nascimento) VALUES ($1,$2,$3) ON CONFLICT (codigo) DO UPDATE SET nome_completo = EXCLUDED.nome_completo, data_nascimento = EXCLUDED.data_nascimento', [patientId, name, record.birthDate])
      await client.query('INSERT INTO ficha_prototipo (paciente_codigo,ficha) VALUES ($1,$2) ON CONFLICT (paciente_codigo) DO UPDATE SET ficha=EXCLUDED.ficha', [patientId, record])
      if (edited) await client.query('INSERT INTO historico_ficha_prototipo (paciente_codigo,autor) VALUES ($1,$2)', [patientId, user.name])
    }
    return visibleRecord(record, access)
  })
}

function updatedVaccines(entries, vaccine) {
  const id = vaccine?.id
  const name = typeof vaccine?.name === 'string' && vaccine.name.trim()
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(id) || !name || !validPastDate(vaccine.date)) {
    throw httpError(400, 'Confira a data e preencha o nome.')
  }
  const entry = { id, name, date: vaccine.date, dose: typeof vaccine.dose === 'string' ? vaccine.dose.trim() : '' }
  return entries.some(item => item.id === id) ? entries.map(item => item.id === id ? entry : item) : [...entries, entry]
}

export async function changeAccess(user, payload) {
  await prepareGrants()
  if (payload.remove) {
    await db.query(`UPDATE compartilhamento_prototipo SET dados=dados || '{"revoked":true,"expiresAt":0}'::jsonb
      WHERE id=$1 AND (paciente_codigo=$2 OR email_profissional=$3)`, [payload.remove, user.patientId || null, user.email])
  } else {
    if (user.profile !== 'patient') throw httpError(403, 'Acesso expirado')
    const email = typeof payload.professionalEmail === 'string' ? payload.professionalEmail.trim().toLowerCase() : ''
    const professional = accounts.find(account => account.email === email) || await findSaved(email)
    if (professional?.profile !== 'professional') throw httpError(400, 'Profissional não encontrado. Use um e-mail de profissional cadastrado.')
    if (!payload.ficha && !payload.exams) throw httpError(400, 'Escolha pelo menos uma informação para compartilhar.')
    if (payload.permission === 'edit' && professional.function !== 'prenatal') throw httpError(400, 'Este profissional atua na urgência e só pode receber acesso para ver.')
    if (!Number.isFinite(payload.expiresAt) || payload.expiresAt <= Date.now() || payload.expiresAt > Date.now() + 320 * 86400000) throw httpError(400, 'Confira o valor ou a data informada.')
    const grant = {
      id: randomUUID(), patientId: user.patientId, professionalEmail: professional.email, professionalName: professional.name,
      permission: payload.permission === 'edit' ? 'edit' : 'read', expiresAt: payload.expiresAt,
      ficha: payload.ficha === true, exams: payload.exams === true, confidential: payload.ficha === true && payload.confidential === true,
    }
    await db.query(`INSERT INTO compartilhamento_prototipo (id,paciente_codigo,email_profissional,dados) VALUES ($1,$2,$3,$4)
      ON CONFLICT (paciente_codigo,email_profissional) DO UPDATE SET id=EXCLUDED.id,dados=EXCLUDED.dados`, [grant.id, user.patientId, professional.email, grant])
  }
  return (await sessionState(user)).authorizations
}
