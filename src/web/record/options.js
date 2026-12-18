import { listed } from '../../shared.js'
export const otherOptions = {
  health: {
    detail: 'otherHealth',
    label: 'Qual problema de saúde?',
  },
  infections: {
    detail: 'otherInfection',
    label: 'Qual infecção?',
    legacy: 'Outra infecção importante',
  },
  history: {
    detail: 'otherHistory',
    label: 'Qual outro fato da gestação?',
  },
}
export function selectedOther(patient, key) {
  const items = patient[key] || []
  const { legacy } = otherOptions[key]
  return items.includes('Outro') || (legacy !== undefined && items.includes(legacy))
}
export function recordOptions(patient, key, t = (text) => text) {
  if (!patient) return []
  const { detail, legacy } = otherOptions[key]
  return listed(patient[key]).map((item) => {
    const note =
      item === 'Outro' || item === legacy
        ? patient[detail]
        : key === 'health'
          ? patient.healthDetails?.[item]
          : ''
    const label = t(item === legacy ? 'Outro' : item)
    return note?.trim() ? `${label}: ${note}` : label
  })
}
export const doseUnits = {
  mcg: 'Microgramas (mcg)',
  mg: 'Miligramas (mg)',
  g: 'Gramas (g)',
  mL: 'Mililitros (mL)',
  UI: 'Unidades internacionais (UI)',
  gotas: 'Gotas',
  comprimidos: 'Comprimidos',
}
export function doseFields(medicine) {
  if (medicine.doseAmount !== undefined) {
    return {
      amount: medicine.doseAmount,
      unit: medicine.doseUnit || '',
      other: medicine.otherDoseUnit || '',
    }
  }
  const legacy = medicine.dose?.trim() || ''
  const match = legacy.match(/^([0-9]+(?:[.,][0-9]+)?)\s*([^\d\s.,].*)$/)
  if (!match)
    return {
      amount: '',
      unit: '',
      other: '',
    }
  const unit = match[2].replace(/^[μµ]g$/i, 'mcg')
  return Object.hasOwn(doseUnits, unit)
    ? {
        amount: match[1],
        unit,
        other: '',
      }
    : {
        amount: match[1],
        unit: 'other',
        other: unit,
      }
}
export function invalidDose(medicine) {
  if (medicine.doseAmount === undefined) return false
  const { amount, unit, other } = doseFields(medicine)
  if (!amount.trim() && !unit) return false
  return (
    !/^\d+(?:[.,]\d+)?$/.test(amount.trim()) ||
    Number(amount.replace(',', '.')) <= 0 ||
    !(Object.hasOwn(doseUnits, unit) || (unit === 'other' && other.trim()))
  )
}
export function formatDose(medicine, t = (text) => text) {
  const { amount, unit, other } = doseFields(medicine)
  if (!amount || !unit) return medicine.doseAmount === undefined ? medicine.dose?.trim() || '' : ''
  const label =
    unit === 'mcg'
      ? t('microgramas (mcg)')
      : unit === 'mg'
        ? t('miligramas (mg)')
        : unit === 'other'
          ? other
          : unit
  return `${amount} ${label}`
}
export function formatMedicine(medicine, t = (text) => text) {
  return [medicine.name, formatDose(medicine, t), medicine.frequency && t(medicine.frequency)]
    .filter(Boolean)
    .join(' · ')
}
