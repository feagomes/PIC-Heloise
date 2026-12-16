import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { db } from '../src/server/database.js'

const base = process.env.PIC_TEST_URL || 'http://127.0.0.1:5173'
const upload = randomUUID()
const consultation = randomUUID()
const photo = process.argv.includes('--photo')
const fileName = photo ? 'laudo-foto-inclinada.jpg' : 'laudo-obstetrico-escaneado.pdf'
const bytes = await readFile(new URL('../tests/fixtures/' + fileName, import.meta.url))

async function request(path, cookie, input) {
  const headers = cookie ? { Cookie: cookie } : {}
  if (input !== undefined) headers['Content-Type'] = 'application/json'
  return fetch(base + '/api/prototype/' + path, {
    headers, ...(input !== undefined ? { method: 'POST', body: JSON.stringify(input) } : {}),
  })
}

async function login(email, profile) {
  const response = await request('login', '', { email, password: '123456', profile })
  assert.equal(response.status, 200, await response.clone().text())
  return response.headers.get('set-cookie').split(';')[0]
}

const patientPath = 'patients/PAC-01/'
const filePath = patientPath + 'exams/' + upload + '/file'
try {
  const owner = await login('lia@demo.pic', 'patient')
  const other = await login('nara@demo.pic', 'patient')
  const clinician = await login('cecilia@demo.pic', 'professional')
  const baseline = await (await request(patientPath + 'records', owner)).json()
  assert.ok(baseline.documents.some(doc => doc.id === 'ultrassom-inicial' && doc.report?.secoes))
  assert.equal((await request(patientPath + 'records', other)).status, 403)
  assert.equal((await request(filePath, '')).status, 401)

  const visit = await request(patientPath + 'visits', owner, {
    id: consultation, date: '2026-11-05', name: 'Rafael Exemplo Melo',
  })
  assert.equal(visit.status, 200, await visit.clone().text())
  const payload = {
    id: upload, name: 'Laudo do teste automatizado', date: '2026-11-05', result: 'Texto externo ao laudo',
    fileName, type: photo ? 'image/jpeg' : 'application/pdf', file: bytes.toString('base64'),
    doctorCode: 'DEMO-002', doctorName: 'Dr. Rafael Exemplo Melo', consultationId: 'CON-03',
  }
  assert.equal((await request(patientPath + 'exams', owner, payload)).status, 400)
  payload.consultationId = consultation
  const sent = await request(patientPath + 'exams', owner, payload)
  assert.equal(sent.status, 200, await sent.clone().text())

  const reopened = await login('lia@demo.pic', 'patient')
  let document
  for (let attempt = 0; attempt < 120; attempt++) {
    const records = await (await request(patientPath + 'records', reopened)).json()
    document = records.documents.find(doc => doc.id === upload)
    if (document?.report?.status === 'ready' || document?.report?.status === 'error') break
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  assert.equal(document?.report?.status, 'ready', JSON.stringify(document?.report))
  assert.equal(document.consultationId, consultation)
  assert.equal(document.doctorCode, 'DEMO-002')
  assert.equal(document.doctorName, payload.doctorName)
  if (!photo) assert.ok(document.report.excerpts.some(item => item.text.includes('24 semanas e 3 dias')))
  for (const dose of ['25 mcg', '0,05 mg', '125 mcg', '2,5 mg']) {
    assert.ok(document.report.excerpts.some(item => item.ocr && item.page === (photo ? 1 : 2) && item.text.endsWith('- ' + dose)), dose)
  }
  assert.ok(document.report.excerpts.every(item => !item.text.includes(payload.result)))
  const raw = await request(filePath, reopened)
  assert.equal(raw.status, 200)
  assert.equal(raw.headers.get('content-type'), payload.type)
  assert.deepEqual(Buffer.from(await raw.arrayBuffer()), bytes)
  assert.equal((await request(filePath, other)).status, 403)
  assert.equal((await request(filePath, clinician)).status, 200)
  const clinicianData = await (await request(patientPath + 'records', clinician)).json()
  assert.equal(clinicianData.documents.find(doc => doc.id === upload).report, null)
  assert.equal((await request(patientPath + 'exams/' + upload + '/remove', clinician, {})).status, 403)
  for (const [operation, expected] of [['remove', 404], ['restore', 200]]) {
    assert.equal((await request(patientPath + 'exams/' + upload + '/' + operation, reopened, {})).status, 200)
    assert.equal((await request(filePath, reopened)).status, expected)
  }
  const { rows: [saved] } = await db.query("SELECT r.origem, c.codigo AS consulta, m.registro FROM exame e JOIN relatorio_exame r ON r.exame_id=e.id JOIN consulta c ON c.id=e.consulta_id JOIN medico m ON m.id=e.medico_laudo_id WHERE e.codigo=$1", [upload])
  assert.deepEqual(saved, { origem: 'agente', consulta: consultation, registro: 'DEMO-002' })
  console.log(`Integração PostgreSQL (${fileName}): vínculos, binário, relatório do agente, remoção, restauração e permissões conferidos.`)
} finally {
  try {
    await db.query('DELETE FROM exame WHERE codigo=$1', [upload])
    await db.query('DELETE FROM consulta WHERE codigo=$1', [consultation])
  } finally { await db.end() }
}
