import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { generateDocumentReport } from '../src/api/reports/agent.js'
import { makePdf, obstetricFormats, syntheticCases } from './fixtures/pdf.js'

const samples = [...syntheticCases, ...obstetricFormats.map(sample => ({ ...sample, pdf: makePdf(...sample.pages) }))]
samples.push({
  name: 'laudo escaneado com duas páginas e doses',
  pdf: await readFile(new URL('./fixtures/laudo-obstetrico-escaneado.pdf', import.meta.url)),
  expected: [
    { page: 1, text: 'Data do exame: 01/10/2026' },
    { page: 1, text: 'Peso fetal estimado: 686 g' },
    { page: 2, text: 'Exemplo A - 25 mcg' },
    { page: 2, text: 'Exemplo B - 0,05 mg' },
    { page: 2, text: 'Exemplo C - 125 mcg' },
    { page: 2, text: 'Exemplo D - 2,5 mg' },
  ],
  forbidden: 'Gestante Exemplo OCR',
})
for (const variant of ['inclinada', 'exif']) samples.push({
  name: `foto simulada (${variant}) com doses`,
  pdf: await readFile(new URL(`./fixtures/laudo-foto-${variant}.jpg`, import.meta.url)),
  type: 'image/jpeg',
  expected: [
    { page: 1, text: 'Exemplo A - 25 mcg' },
    { page: 1, text: 'Exemplo B - 0,05 mg' },
    { page: 1, text: 'Exemplo C - 125 mcg' },
    { page: 1, text: 'Exemplo D - 2,5 mg' },
  ],
  forbidden: 'Gestante Exemplo OCR',
})
if (process.argv[2]) samples.push({
  name: 'laudo obstétrico fictício entregue',
  pdf: await readFile(process.argv[2]),
  expected: [
    { page: 1, text: 'Ultrassonografia obstétrica' },
    { page: 1, text: 'Data do exame: 01/10/2026' },
    { page: 1, text: 'Idade gestacional: 24 semanas e 3 dias' },
    { page: 1, text: 'Diâmetro biparietal (DBP): 60,1 mm' },
    { page: 1, text: 'Frequência cardíaca fetal (FCF): 146 bpm' },
    { page: 1, text: 'Índice de líquido amniótico (ILA): 13,2 cm' },
    { page: 1, text: 'Gestação única com biometria estimada em 24 semanas e 3 dias.' },
  ],
  forbidden: /Gestante Exemplo 001|Exemplo acadêmico|Sem assinatura/,
})

for (const sample of samples) {
  const start = performance.now()
  const result = await generateDocumentReport(sample.pdf, { type: sample.type })
  for (const { page, text, section, context } of sample.expected) {
    assert.ok(result.excerpts.some(item => item.page === page && item.text.includes(text) &&
      (!section || item.section === section) && (!context || item.context === context)), `${sample.name}: esperado na página ${page}: ${text}`)
  }
  if (sample.forbidden) assert.ok(result.excerpts.every(item => !new RegExp(sample.forbidden).test(item.text)), sample.name)
  assert.ok(result.highlightIds.length > 0 && result.highlightIds.every(id => result.excerpts.some(item => item.id === id)), sample.name)
  console.log(`${sample.name}: ${result.excerpts.length} trechos, ${result.highlightIds.length} destaques, ${((performance.now() - start) / 1000).toFixed(2)} s`)
}
