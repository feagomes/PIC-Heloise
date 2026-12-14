import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { generateDocumentReport } from '../src/reports/agent.js'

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
