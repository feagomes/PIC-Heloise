import { listed } from '../shared.js'

export const otherOptions = {
  health: { detail: 'otherHealth', label: 'Qual problema de saúde?' },
  infections: { detail: 'otherInfection', label: 'Qual infecção?', legacy: 'Outra infecção importante' },
  history: { detail: 'otherHistory', label: 'Qual outro fato da gestação?' },
}

export function selectedOther(patient, key) {
  const items = patient[key] || []
  const { legacy } = otherOptions[key]
  return items.includes('Outro') || (legacy !== undefined && items.includes(legacy))
}

export function recordOptions(patient, key, t = text => text) {
  if (!patient) return []
  const { detail, legacy } = otherOptions[key]
  return listed(patient[key]).map(item => {
    const note = item === 'Outro' || item === legacy ? patient[detail] : key === 'health' ? patient.healthDetails?.[item] : ''
    const label = t(item === legacy ? 'Outro' : item)
    return note?.trim() ? `${label}: ${note}` : label
  })
}
