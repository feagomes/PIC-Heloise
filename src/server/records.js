import { db, transaction } from './database.js'
import { httpError } from './session.js'
import { validPastDate } from '../data.js'
import { generateDocumentReport, maxPdfBytes } from '../reports/agent.js'
import { isPhotoType } from '../documents/attachment-types.js'

const processing = new Map()
const unavailable = 'Documento indisponível ou não compartilhado pela paciente.'
const fileTypes = {
  'application/pdf': bytes => bytes.subarray(0, 5).toString() === '%PDF-',
  'image/png': bytes => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
  'image/jpeg': bytes => bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')),
  'image/webp': bytes => bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP',
  'image/gif': bytes => /^GIF8[79]a$/.test(bytes.subarray(0, 6).toString()),
}

export async function listRecords(patientId, access) {
  const [exams, visits, doctors] = await Promise.all([
    access.exams ? db.query(
      `SELECT e.codigo AS id, COALESCE(e.titulo,m.titulo) AS name, e.data_exame::text AS date, e.resultado_curto AS result,
         e.arquivo_nome AS "fileName", e.arquivo_mime AS type, e.medico_nome_no_documento AS "doctorName", d.registro AS "doctorCode",
         c.codigo AS "consultationId", e.revisao_arquivo AS revision, e.erro_relatorio AS error, e.relatorio_pendente AS pending, r.conteudo AS report
       FROM exame e JOIN paciente p ON p.id=e.paciente_id JOIN modelo_laudo m ON m.codigo=e.modelo_codigo
       LEFT JOIN consulta c ON c.id=e.consulta_id LEFT JOIN medico d ON d.id=e.medico_laudo_id
       LEFT JOIN LATERAL (SELECT conteudo FROM relatorio_exame WHERE exame_id=e.id ORDER BY versao DESC LIMIT 1) r ON true
       WHERE p.codigo=$1 AND e.removido_em IS NULL ORDER BY e.data_exame DESC,e.id DESC`,
      [patientId]) : { rows: [] },
    access.ficha ? db.query(
      'SELECT c.codigo AS id,c.data_consulta::text AS date,COALESCE(c.medico_nome_informado,m.nome_completo) AS name FROM consulta c JOIN paciente p ON p.id=c.paciente_id JOIN medico m ON m.id=c.medico_id WHERE p.codigo=$1 ORDER BY c.data_consulta DESC',
      [patientId]) : { rows: [] },
    access.permission === 'edit' && access.exams ? db.query('SELECT registro AS code, nome_completo AS name FROM medico ORDER BY nome_completo') : { rows: [] },
  ])
  if (!access.hideReports) for (const exam of exams.rows) {
    if (exam.pending && !processing.has(exam.id)) await queueReport(patientId, exam.id)
  }
  const consultations = visits.rows.map(visit => {
    const documentIds = exams.rows.filter(exam => exam.consultationId === visit.id).map(exam => exam.id)
    return { ...visit, documentIds, documentId: documentIds[0] || '' }
  })
  return { consultations, doctors: doctors.rows, documents: exams.rows.map(({ error, report, pending, ...doc }) => ({
    ...doc, url: '/api/prototype/patients/' + encodeURIComponent(patientId) + '/exams/' + encodeURIComponent(doc.id) + '/file?v=' + doc.revision,
    report: access.hideReports ? null : pending ? { status: 'pending' } :
      error ? { status: 'error', message: error } : report ? { ...report, status: 'ready' } : null,
  })) }
}

const validId = value => typeof value === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value)
const scalar = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''

export async function saveExam(patientId, input) {
  const { id, type, file, consultationId } = input
  const title = scalar(input.name, 160)
  const bytes = typeof file === 'string' ? Buffer.from(file, 'base64') : null
  if (!validId(id) || !title || !validPastDate(input.date) || (consultationId && !validId(consultationId))) throw httpError(400, 'Informe nome, data e escolha um PDF ou foto.')
  if (bytes && (!Object.hasOwn(fileTypes, type) || !fileTypes[type](bytes))) throw httpError(415, 'Escolha um arquivo PDF ou uma foto.')
  if (bytes?.length > maxPdfBytes) throw httpError(413, 'O arquivo deve ter até 5 MB.')
  const saved = await transaction(async client => {
    const { rows: [patient] } = await client.query('SELECT id FROM paciente WHERE codigo=$1', [patientId])
    if (!patient) throw httpError(400, 'Preencha nome, nascimento, telefone e tipo de pré-natal para continuar.')
    const { rows: [old] } = await client.query('SELECT id, paciente_id, arquivo_mime, arquivo_nome, removido_em FROM exame WHERE codigo=$1 FOR UPDATE', [id])
    if (old && (old.paciente_id !== patient.id || old.removido_em)) throw httpError(404, unavailable)
    if (!old && !bytes) throw httpError(400, 'Informe nome, data e escolha um PDF ou foto.')
    const consultation = consultationId ? (await client.query('SELECT id FROM consulta WHERE codigo=$1 AND paciente_id=$2', [consultationId, patient.id])).rows[0] : null
    if (consultationId && !consultation) throw httpError(400, 'Consulta indisponível para esta paciente.')
    let doctor = input.doctorCode ? (await client.query('SELECT id,nome_completo FROM medico WHERE registro=$1', [input.doctorCode])).rows[0] : null
    if (input.doctorCode && !doctor) throw httpError(400, 'Médico não encontrado.')
    const doctorName = scalar(input.doctorName, 160) || doctor?.nome_completo || null
    if (!doctor && doctorName) doctor = await doctorByName(client, doctorName)
    const needsReport = Boolean(bytes)
    const params = [id, patient.id, title, input.date, scalar(input.result, 2000), doctor?.id || null, doctorName, consultation?.id || null, bytes ? scalar(input.fileName, 240) || 'exame' : old.arquivo_nome, bytes ? type : old.arquivo_mime, bytes, needsReport]
    if (old) {
      await client.query(`UPDATE exame SET titulo=$3,data_exame=$4,resultado_curto=$5,medico_laudo_id=$6,medico_nome_no_documento=$7,consulta_id=$8,
        arquivo_nome=$9,arquivo_mime=$10,arquivo=COALESCE($11,arquivo), revisao_arquivo=revisao_arquivo+CASE WHEN $11 IS NULL THEN 0 ELSE 1 END,
        erro_relatorio=CASE WHEN $11 IS NULL THEN erro_relatorio END, relatorio_pendente=CASE WHEN $11 IS NULL THEN relatorio_pendente ELSE $12 END
        WHERE codigo=$1 AND paciente_id=$2`, params)
      if (bytes) await client.query('DELETE FROM relatorio_exame WHERE exame_id=$1', [old.id])
    } else {
      await client.query("INSERT INTO exame (codigo,paciente_id,titulo,data_exame,resultado_curto,medico_laudo_id,medico_nome_no_documento,consulta_id,arquivo_nome,arquivo_mime,arquivo,relatorio_pendente,modelo_codigo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'upload')", params)
    }
    return needsReport
  })
  if (saved) await queueReport(patientId, id)
}

export async function readExam(patientId, id) {
  const { rows: [exam] } = await db.query(
    'SELECT e.id,e.arquivo,e.arquivo_mime AS type,e.revisao_arquivo AS revision,e.relatorio_pendente AS pending FROM exame e JOIN paciente p ON p.id=e.paciente_id WHERE e.codigo=$1 AND p.codigo=$2 AND e.removido_em IS NULL',
    [id, patientId])
  if (!exam) throw httpError(404, unavailable)
  return exam
}

export async function queueReport(patientId, id, retry = false) {
  const exam = await readExam(patientId, id)
  if (!retry && !exam.pending) return
  if (exam.type !== 'application/pdf' && !isPhotoType(exam.type)) return
  if (processing.get(id) === exam.revision) return
  processing.set(id, exam.revision)
  if (retry) {
    try { await db.query('UPDATE exame SET erro_relatorio=NULL,relatorio_pendente=true WHERE id=$1 AND revisao_arquivo=$2', [exam.id, exam.revision]) }
    catch (error) {
      if (processing.get(id) === exam.revision) processing.delete(id)
      throw error
    }
  }
  void (async () => {
    try {
      const report = await generateDocumentReport(exam.arquivo, { type: exam.type })
      await transaction(async client => {
        const current = await client.query('UPDATE exame SET erro_relatorio=NULL,relatorio_pendente=false WHERE id=$1 AND revisao_arquivo=$2 RETURNING id', [exam.id, exam.revision])
        if (!current.rowCount) return
        await client.query("INSERT INTO relatorio_exame (exame_id,versao,origem,conteudo) SELECT $1,COALESCE(MAX(versao),0)+1,'agente',$2 FROM relatorio_exame WHERE exame_id=$1", [exam.id, report])
      })
    } catch (error) {
      try {
        await db.query('UPDATE exame SET erro_relatorio=$3,relatorio_pendente=false WHERE id=$1 AND revisao_arquivo=$2', [exam.id, exam.revision, error.status ? error.message : 'Não foi possível gerar o relatório. Tente novamente.'])
      } catch (failure) { console.error('Relatório do PIC:', failure.code) }
    } finally {
      if (processing.get(id) === exam.revision) processing.delete(id)
    }
  })()
}

export async function setRemoved(patientId, id, remove) {
  const result = await db.query('UPDATE exame SET removido_em=CASE WHEN $3 THEN now() ELSE NULL END FROM paciente p WHERE p.id=exame.paciente_id AND p.codigo=$1 AND exame.codigo=$2', [patientId, id, remove])
  if (!result.rowCount) throw httpError(404, unavailable)
}

async function doctorByName(client, name) {
  const { rows: [existing] } = await client.query('SELECT id FROM medico WHERE lower(nome_completo)=lower($1) ORDER BY id LIMIT 1', [name])
  if (existing) return existing
  const { rows: [doctor] } = await client.query("INSERT INTO medico (registro,nome_completo) VALUES ('informado:' || lower($1),$1) ON CONFLICT (registro) DO UPDATE SET registro=EXCLUDED.registro RETURNING id", [name])
  return doctor
}

export async function saveConsultation(patientId, access, input) {
  const name = scalar(input.name, 160)
  if (!validId(input.id) || !name || !validPastDate(input.date)) throw httpError(400, 'Confira a data e preencha o nome.')
  await transaction(async client => {
    const { rows: [patient] } = await client.query('SELECT id FROM paciente WHERE codigo=$1', [patientId])
    if (!patient) throw httpError(400, 'Confira a data e preencha o nome.')
    const doctor = await doctorByName(client, name)
    const { rows: [visit] } = await client.query('INSERT INTO consulta (codigo,paciente_id,medico_id,data_consulta,medico_nome_informado) VALUES ($1,$2,$3,$4,$5) ON CONFLICT(codigo) DO UPDATE SET medico_id=EXCLUDED.medico_id,data_consulta=EXCLUDED.data_consulta,medico_nome_informado=EXCLUDED.medico_nome_informado WHERE consulta.paciente_id=EXCLUDED.paciente_id RETURNING id', [input.id, patient.id, doctor.id, input.date, name])
    if (!visit) throw httpError(404, 'Consulta indisponível para esta paciente.')
    if (access.exams && Object.hasOwn(input, 'documentId')) {
      const { rows: [exam] } = input.documentId ? await client.query('SELECT id FROM exame WHERE codigo=$1 AND paciente_id=$2 AND removido_em IS NULL FOR UPDATE', [input.documentId, patient.id]) : { rows: [] }
      if (input.documentId && !exam) throw httpError(404, unavailable)
      if (input.previousDocumentId && input.previousDocumentId !== input.documentId) await client.query('UPDATE exame SET consulta_id=NULL WHERE consulta_id=$1 AND codigo=$2', [visit.id, input.previousDocumentId])
      if (exam) await client.query('UPDATE exame SET consulta_id=$2 WHERE id=$1', [exam.id, visit.id])
    }
  })
}
