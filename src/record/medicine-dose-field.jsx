import { useInterfaceText } from '../ui/language.jsx'
import { Field, PlainField } from '../ui/components.jsx'
import { doseFields, doseUnits } from './medicine-dose.js'

export function MedicineDoseField({ medicine, onChange }) {
  const t = useInterfaceText()
  const { amount, unit, other } = doseFields(medicine)
  const { id } = medicine
  const update = (changes) => onChange({ doseAmount: amount, doseUnit: unit, otherDoseUnit: other, ...changes })
  return <fieldset className="mt-4">
    <legend className="field-label">{t("Dose")} <span className="optional">{t("(opcional)")}</span></legend>
    <p id={`dose-help-${id}`} className="field-help">{t("Copie o valor e a unidade da receita. Se apagar a dose, limpe também a unidade.")}</p>
    <div className="dose-fields">
      <PlainField id={`dose-${id}`} label="Valor da dose"><input id={`dose-${id}`} inputMode="decimal" className="text-input" aria-describedby={`dose-help-${id}`} value={amount} onChange={e => update({ doseAmount: e.target.value })} /></PlainField>
      <PlainField id={`dose-unit-${id}`} label="Unidade da dose"><select id={`dose-unit-${id}`} className="select-input" value={unit} onChange={e => update({ doseUnit: e.target.value, otherDoseUnit: '' })}>
        <option value="">{t("Escolha")}</option>
        {Object.entries(doseUnits).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
        <option value="other">{t("Outra unidade")}</option>
      </select></PlainField>
    </div>
    {unit === 'other' && <Field id={`other-unit-${id}`} label="Unidade indicada na receita"><input id={`other-unit-${id}`} className="text-input" value={other} maxLength={40} onChange={e => update({ otherDoseUnit: e.target.value })} /></Field>}
  </fieldset>
}
