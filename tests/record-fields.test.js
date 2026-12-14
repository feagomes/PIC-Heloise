import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initialPatients } from '../src/data.js'
import { doseFields, formatDose, invalidDose } from '../src/record/medicine-dose.js'
import { recordOptions, selectedOther } from '../src/record/other-options.js'

test('preserva mcg e mg como unidades distintas sem inferir uma unidade', () => {
  const medicine = initialPatients().clara.medicines[0]
  assert.equal(formatDose(medicine), '50 microgramas (mcg)')
  assert.equal(formatDose({ dose: '0,05 mg' }), '0,05 miligramas (mg)')
  assert.equal(doseFields({ dose: '50 µg' }).unit, 'mcg')
  assert.equal(doseFields({ dose: '50' }).unit, '')
  assert.equal(invalidDose({ doseAmount: '50', doseUnit: '' }), true)
  assert.equal(invalidDose({ doseAmount: '0,05', doseUnit: 'mg' }), false)
  assert.equal(invalidDose({ doseAmount: '50', doseUnit: 'other', otherDoseUnit: ' ' }), true)
})

test('apresenta o detalhe de Outro apenas com a opção marcada', () => {
  assert.deepEqual(recordOptions({ health: ['Outro'], otherHealth: ' Condição fictícia ' }, 'health'), ['Outro:  Condição fictícia '])
  assert.deepEqual(recordOptions({ history: ['Não sei informar'], otherHistory: 'texto antigo' }, 'history'), [])
  const oldRecord = { infections: ['Outra infecção importante'], otherInfection: 'Exemplo fictício' }
  assert.equal(selectedOther(oldRecord, 'infections'), true)
  assert.deepEqual(recordOptions(oldRecord, 'infections'), ['Outro: Exemplo fictício'])
})
