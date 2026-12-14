import assert from 'node:assert/strict'
import { test } from 'node:test'
import { healthGroups, historyOptions, infectionOptions } from '../src/data.js'
import { doseUnits, formatMedicine } from '../src/record/medicine-dose.js'
import { otherOptions, recordOptions } from '../src/record/other-options.js'
import { supportedLocales, translateInterface } from '../src/ui/language-texts.js'

test('traduz as opções da ficha sem alterar códigos ou textos inseridos pela paciente', () => {
  const labels = [
    ...healthGroups.flatMap(group => [group.title, ...group.items.map(([label]) => label)]),
    ...historyOptions.map(([label]) => label), ...infectionOptions,
    ...Object.values(doseUnits), ...Object.values(otherOptions).map(item => item.label),
  ]
  for (const [locale] of supportedLocales.slice(1)) {
    const t = (text, values) => translateInterface(locale, text, values)
    for (const label of labels) assert.ok(t(label), `${locale}: ${label}`)
    const textTypedByPatient = 'Atenção {date} $&'
    const report = t('Alergia a {name}', { name: textTypedByPatient })
    assert.ok(report.endsWith(textTypedByPatient))
    assert.equal(report, `${{ es: 'Alergia a', ht: 'Alèji ak', fr: 'Allergie à', en: 'Allergy to' }[locale]} ${textTypedByPatient}`)
    assert.deepEqual(recordOptions({ health: ['Outro'], otherHealth: textTypedByPatient }, 'health', t), [`${t('Outro')}: ${textTypedByPatient}`])
    assert.ok(formatMedicine({ name: textTypedByPatient, doseAmount: '0,05', doseUnit: 'mg' }, t).startsWith(`${textTypedByPatient} · 0,05`))
  }
})
