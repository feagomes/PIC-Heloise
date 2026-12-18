import { useState } from 'react'
import { obstetricFields, validPastDate, active, gestationalAge, obstetricError } from '../../shared.js'
import { prototypeRequest } from '../request.js'
import { otherOptions, selectedOther, invalidDose } from './options.js'
const emergencySteps = [1, 2, 3, 4, 5, 8, 9]
export function useRecord({
  patientId,
  patient,
  isPatient,
  canEdit,
  authorization,
  updatePatient,
  saveVisit,
  go,
  feedback,
}) {
  const [wizardStep, setWizardStep] = useState(1)
  const [wizardDraft, setWizardDraft] = useState(null)
  const [wizardFrom, setWizardFrom] = useState('home')
  const { setFormError, setModal, setToast, flash } = feedback
  const wizardDirty = wizardDraft !== patient
  const wizardSequential =
    wizardFrom === 'summary' || wizardFrom === 'new' || (wizardFrom === 'home' && !patient?.completed)
  const recordPath = 'patients/' + patientId + '/record'
  function beginWizard(record, step, from) {
    setToast(null)
    setWizardDraft(record)
    setWizardStep(step)
    setWizardFrom(from)
  }
  function updateWizardDraft(update) {
    setFormError('')
    setWizardDraft(update)
  }
  function backFromWizard() {
    if (wizardSequential && wizardStep > 1) {
      setWizardStep((step) => step - 1)
      setFormError('')
      window.scrollTo(0, 0)
      return
    }
    go(isPatient ? 'record' : 'summary', !isPatient)
  }
  function mayEdit() {
    return isPatient || (canEdit && active(authorization, Date.now()))
  }
  async function saveWizard(skip = false) {
    if (!mayEdit()) {
      go('expired')
      return
    }
    const error = checkRecordStep(wizardStep, wizardDraft, skip)
    if (error) {
      setFormError(error)
      return
    }
    const draft = {
      ...wizardDraft,
    }
    const previous =
      wizardStep === 2
        ? {
            ...patient,
            ...obstetricFields(patient),
          }
        : patient
    if (wizardStep === 2) Object.assign(draft, obstetricFields(draft))
    const otherGroup = otherGroupByStep[wizardStep]
    const detail = otherOptions[otherGroup]?.detail
    if (detail && draft[detail] && !selectedOther(draft, otherGroup)) draft[detail] = ''
    const continueWizard = wizardStep < 9 && wizardSequential
    if (continueWizard && isPatient)
      draft.nextWizardStep = Math.max(patient.nextWizardStep || 1, wizardStep + 1)
    if (wizardStep === 9) draft.completed = true
    const changes = Object.fromEntries(
      Object.entries(draft).filter(([field, value]) => value !== previous[field]),
    )
    if (wizardDirty && emergencySteps.includes(wizardStep)) changes.emergencyCardUpdatedAt = true
    let saved
    try {
      saved = await prototypeRequest(recordPath, changes)
    } catch (error) {
      setFormError(error.message)
      return
    }
    updatePatient(patientId, saved)
    setWizardDraft(saved)
    setFormError('')
    if (continueWizard) {
      setWizardStep(wizardStep + 1)
      window.scrollTo(0, 0)
      return
    }
    flash('Ficha salva')
    go(isPatient ? 'record' : 'summary', !isPatient)
  }
  function removeMedicine(item) {
    setModal({
      title: 'Remover remédio?',
      body: {
        text: 'O remédio {name} será removido da ficha.',
        values: {
          name: item.name || '—',
        },
      },
      confirm: 'Remover',
      action: () => {
        setWizardDraft((draft) => ({
          ...draft,
          medicines: draft.medicines.filter((medicine) => medicine.id !== item.id),
        }))
        setModal(null)
        flash('Remédio removido', () =>
          setWizardDraft((draft) => ({
            ...draft,
            medicines: [...(draft.medicines || []), item],
          })),
        )
      },
    })
  }
  async function saveCareEntry(kind, draft) {
    if (!mayEdit()) return 'Acesso expirado'
    if (!validPastDate(draft.date) || !draft.name.trim()) return 'Confira a data e preencha o nome.'
    try {
      if (kind === 'consultations') await saveVisit(draft, isPatient || authorization?.exams)
      else
        updatePatient(
          patientId,
          await prototypeRequest(recordPath, {
            vaccine: draft,
          }),
        )
    } catch (error) {
      return error.message
    }
    flash(kind === 'consultations' ? 'Consulta salva' : 'Vacina salva')
    return ''
  }
  return {
    beginWizard,
    saveCareEntry,
    wizardStep,
    wizardDraft,
    wizardDirty,
    wizardSequential,
    updateWizardDraft,
    backFromWizard,
    saveWizard,
    removeMedicine,
  }
}
export const otherGroupByStep = {
  5: 'health',
  6: 'infections',
  7: 'history',
}
export function checkRecordStep(step, draft, skip = false) {
  const otherGroup = otherGroupByStep[step]
  if (otherGroup && selectedOther(draft, otherGroup) && !draft[otherOptions[otherGroup].detail]?.trim()) {
    return 'Preencha o campo Outro ou desmarque a opção.'
  }
  if (step === 9 && draft.medicines?.some(invalidDose)) {
    return 'Confira os remédios: preencha uma dose maior que zero e escolha a unidade indicada na receita.'
  }
  if (skip && step >= 5) return ''
  if (step === 1 && (!draft.fullName?.trim() || !draft.birthDate || !draft.phone?.trim() || !draft.risk)) {
    return 'Preencha nome, nascimento, telefone e tipo de pré-natal para continuar.'
  }
  if (step === 2) return obstetricError(draft)
  if (step === 3 && draft.igMode !== 'unknown') {
    if (!draft.lastPeriod) return 'Escolha a data da última menstruação ou marque que não sabe informar.'
    if (
      draft.igMode === 'ultrasound' &&
      (!draft.ultrasoundDate ||
        [draft.ultrasoundWeeks, draft.ultrasoundDays].some((value) => value === '' || value === undefined))
    ) {
      return 'Informe a data e as semanas e dias do ultrassom.'
    }
    if (!gestationalAge(draft)) {
      return 'Confira as datas. Elas não podem estar no futuro e precisam resultar em uma idade gestacional válida.'
    }
  }
  if (
    step === 8 &&
    draft.allergyKind === 'medication' &&
    (!draft.drugAllergies?.length || draft.drugAllergies.some((allergy) => !allergy.name?.trim()))
  ) {
    return 'Adicione o nome de cada medicamento que causa alergia.'
  }
  if (step === 9 && draft.medicines?.some((medicine) => !medicine.name?.trim())) {
    return 'Preencha o nome dos remédios adicionados ou remova os itens vazios.'
  }
  return ''
}
