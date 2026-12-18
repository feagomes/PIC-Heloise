import assert from 'node:assert/strict'
import { test } from 'node:test'
import { healthGroups, historyOptions, infectionOptions } from '../src/shared.js'
import { doseUnits, formatMedicine, otherOptions, recordOptions } from '../src/web/record/options.js'
import portuguese from '../src/web/i18n/pt-BR.json' with { type: 'json' }
import { supportedLocales, translateInterface } from '../src/web/i18n/translate.js'

test('traduz as opções da ficha sem alterar códigos ou textos inseridos pela paciente', () => {
  const labels = [
    ...healthGroups.flatMap(group => [group.title, ...group.items.map(([label]) => label)]),
    ...historyOptions.map(([label]) => label), ...infectionOptions,
    ...Object.values(doseUnits), ...Object.values(otherOptions).map(item => item.label),
  ]
  assert.ok(portuguese.includes('Alergia a {name}'))
  for (const label of labels) assert.ok(portuguese.includes(label), label)
  const allergy = { es: 'Alergia a', ht: 'Alèji ak', fr: 'Allergie à', en: 'Allergy to' }
  for (const [locale] of supportedLocales.slice(1)) {
    const catalog = { 'Alergia a {name}': `${allergy[locale]} {name}`, Outro: 'Example' }
    const t = (text, values) => translateInterface(text, values, catalog)
    const textTypedByPatient = 'Atenção {date} $&'
    const report = t('Alergia a {name}', { name: textTypedByPatient })
    assert.ok(report.endsWith(textTypedByPatient))
    assert.equal(report, `${allergy[locale]} ${textTypedByPatient}`)
    assert.deepEqual(recordOptions({ health: ['Outro'], otherHealth: textTypedByPatient }, 'health', t), [`${t('Outro')}: ${textTypedByPatient}`])
    assert.ok(formatMedicine({ name: textTypedByPatient, doseAmount: '0,05', doseUnit: 'mg' }, t).startsWith(`${textTypedByPatient} · 0,05`))
  }
})
