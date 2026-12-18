import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import sharp from 'sharp'
import { generateDocumentReport } from '../src/api/reports/agent.js'

test('lê duas páginas só com imagens e mantém números, vírgulas e mcg/mg distintos', async () => {
  const bytes = await readFile(new URL('./fixtures/laudo-obstetrico-escaneado.pdf', import.meta.url))
  const task = getDocument({ data: new Uint8Array(bytes) })
  try {
    const pdf = await task.promise
    assert.equal(pdf.numPages, 2)
    for (const page of [1, 2]) assert.deepEqual((await (await pdf.getPage(page)).getTextContent()).items, [])
  } finally {
    await task.destroy()
  }

  let sentToOllama
  const report = await generateDocumentReport(bytes, { select: async candidates => {
    sentToOllama = candidates
    return { lineIds: [] }
  } })
  assert.equal(report.pagesWithoutText, 0)
  assert.ok(report.excerpts.every(item => item.ocr && !item.text.includes('Gestante Exemplo')))
  assert.deepEqual(report.excerpts.filter(item => item.section === 'medicines').map(({ page, text }) => [page, text]), [
    [2, 'Medicação: Exemplo A - 25 mcg'], [2, 'Medicação: Exemplo B - 0,05 mg'],
    [2, 'Medicação: Exemplo C - 125 mcg'], [2, 'Medicação: Exemplo D - 2,5 mg'],
  ])
  for (const expected of ['Data do exame: 01/10/2026', 'Idade gestacional: 24 semanas e 3 dias', 'Peso fetal estimado: 686 g', 'Índice de líquido amniótico (ILA): 13,2 cm']) {
    assert.ok(report.excerpts.some(item => item.page === 1 && item.text === expected), expected)
  }
  const heartRate = report.excerpts.find(item => item.text.startsWith('Frequência cardíaca fetal (FCF): 146 '))
  assert.ok(heartRate)
  if (heartRate.text !== 'Frequência cardíaca fetal (FCF): 146 bpm') {
    assert.equal(heartRate.needsReview, true)
    assert.ok(sentToOllama.every(item => item.id !== heartRate.id))
  }
})

for (const variant of ['inclinada', 'exif']) {
  test(`lê doses e unidades da foto ${variant} sem alterar os valores`, async () => {
    const bytes = await readFile(new URL(`./fixtures/laudo-foto-${variant}.jpg`, import.meta.url))
    let sentToOllama
    const report = await generateDocumentReport(bytes, {
      type: 'image/jpeg',
      select: async candidates => {
        sentToOllama = candidates
        return { lineIds: [] }
      },
    })
    assert.equal(report.pagesWithoutText, 0)
    assert.ok(report.excerpts.every(item => item.ocr && item.page === 1))
    assert.deepEqual(report.excerpts.filter(item => item.section === 'medicines').map(item => item.text), [
      'Medicação: Exemplo A - 25 mcg', 'Medicação: Exemplo B - 0,05 mg',
      'Medicação: Exemplo C - 125 mcg', 'Medicação: Exemplo D - 2,5 mg',
    ])
    assert.ok(report.excerpts.every(item => !item.needsReview || !sentToOllama.some(candidate => candidate.id === item.id)))
  })
}

test('foto em branco devolve erro de leitura sem gerar relatório', async () => {
  const bytes = await sharp({ create: { width: 480, height: 640, channels: 3, background: 'white' } }).png().toBuffer()
  await assert.rejects(generateDocumentReport(bytes, { type: 'image/png' }), {
    status: 422, message: 'Não foi possível ler a foto. Envie uma imagem mais nítida.',
  })
})
