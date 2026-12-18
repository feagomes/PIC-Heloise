import { prepareDatabase } from './database.js'
import { changeAccess, closeSession, currentUser, getAccess, httpError, recordHistory, registerAccount, savePatient, sessionState, signIn } from './session.js'
import { listRecords, queueReport, readExam, saveConsultation, saveExam, setRemoved } from './records.js'

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}

async function readBody(req) {
  if (req.headers['content-type'] !== 'application/json') throw httpError(415, 'Confira o valor deste campo.')
  const limit = 7_100_000
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) {
      req.resume()
      throw httpError(413, 'O arquivo deve ter até 5 MB.')
    }
    chunks.push(chunk)
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString())
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch {}
  throw httpError(400, 'Confira o valor deste campo.')
}

export async function prototypeMiddleware(req, res, next) {
  const path = req.url?.split('?')[0]
  if (!path?.startsWith('/api/prototype/')) return next()
  const { method, headers } = req
  const host = headers.host || ''
  if (!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i.test(host) ||
      (headers.origin && headers.origin !== 'http://' + host) || headers['sec-fetch-site'] === 'cross-site') {
    return json(res, 403, { error: 'Abra o protótipo pelo endereço local.' })
  }
  try {
    if (method === 'POST' && path === '/api/prototype/logout') {
      closeSession(req, res)
      return json(res, 200, {})
    }
    await prepareDatabase()
    if (method === 'POST' && path === '/api/prototype/login') return json(res, 200, await signIn(await readBody(req), req, res))
    if (method === 'POST' && path === '/api/prototype/register') return json(res, 201, await registerAccount(await readBody(req)))
    const user = currentUser(req)
    if (!user) throw httpError(401, 'Entre novamente para acessar seus dados.')
    if (method === 'GET' && path === '/api/prototype/session') return json(res, 200, await sessionState(user))
    if (method === 'POST' && path === '/api/prototype/sharing') return json(res, 200, await changeAccess(user, await readBody(req)))
    const match = /^\/api\/prototype\/patients\/([a-zA-Z0-9-]+)(?:\/(records|record|visits|exams)(?:\/([a-zA-Z0-9-]+)\/(file|report|remove|restore))?)?$/.exec(path)
    if (!match) throw httpError(404, 'Documento indisponível ou não compartilhado pela paciente.')
    const [, patientId, action, id, operation] = match
    const access = await getAccess(user, patientId)
    if (!access) throw httpError(403, 'Acesso expirado')
    const owner = user.profile === 'patient' && user.patientId === patientId
    if (method === 'GET' && action === 'records') return json(res, 200, await listRecords(patientId, owner ? access : { ...access, hideReports: true }))
    if (method === 'GET' && action === 'record' && owner) return json(res, 200, await recordHistory(patientId))
    if (method === 'GET' && action === 'exams' && operation === 'file' && access.exams) {
      const exam = await readExam(patientId, id)
      res.writeHead(200, { 'Content-Type': exam.type, 'Content-Length': exam.arquivo.length, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' })
      return res.end(exam.arquivo)
    }
    if (method === 'POST' && action === 'record' && access.ficha && access.permission === 'edit') {
      return json(res, 200, await savePatient(user, patientId, await readBody(req)))
    }
    if (method === 'POST' && action === 'visits' && access.ficha && access.permission === 'edit') {
      await saveConsultation(patientId, access, await readBody(req))
      return json(res, 200, await listRecords(patientId, { ...access, hideReports: !owner }))
    }
    if (method === 'POST' && owner && action === 'exams') {
      if (!operation) await saveExam(patientId, await readBody(req))
      else if (operation === 'report') await queueReport(patientId, id, true)
      else if (operation === 'remove' || operation === 'restore') await setRemoved(patientId, id, operation === 'remove')
      else throw httpError(405, 'Confira o valor deste campo.')
      return json(res, 200, await listRecords(patientId, access))
    }
    throw httpError(403, 'Documento indisponível ou não compartilhado pela paciente.')
  } catch (error) {
    if (res.destroyed) return
    if (!error.status) console.error('API do PIC:', error.code || error.name)
    return json(res, error.status || 503, { error: error.status ? error.message : 'Erro no banco' })
  }
}

export function prototypeApi() {
  const register = server => { server.middlewares.use(prototypeMiddleware) }
  return { name: 'prototype-api', configureServer: register, configurePreviewServer: register }
}
