import { useInterfaceText } from '../ui/language.jsx'
import { WizardStep, stepTitles } from '../record/wizard-step.jsx'
import { Check, Stethoscope } from 'lucide-react'
import { formatDate, medicalNotation } from '../data.js'
import { ScreenHeader, Notice } from '../ui/components.jsx'

export function WizardScreen({ wizardStep, wizardDraft, updateWizardDraft, formError, patient, isPatient, authorization, wizardDirty, wizardSequential, backFromWizard, saveWizard, removeMedicine }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title={isPatient && !patient?.completed ? 'Área da gestante' : stepTitles[wizardStep-1]} subtitle={isPatient && !patient?.completed ? `${t(stepTitles[wizardStep-1])} · ${t('Etapa {step} de 9', {step: wizardStep}).replace(/^./, c => c.toLowerCase())}` : t('Etapa {step} de 9', {step: wizardStep})} onBack={backFromWizard} /><main className="screen-body">
    {!isPatient && <Notice icon={Stethoscope}>{t('Você está editando a ficha de')} {wizardDraft.name || wizardDraft.fullName}. {medicalNotation(wizardDraft)} · {t("Data da última menstruação")}: {formatDate(wizardDraft.lastPeriod)}</Notice>}
    <div className="progress-track" role="progressbar" aria-valuenow={wizardStep} aria-valuemin={1} aria-valuemax={9} aria-label={t("Progresso da ficha")}><div className="progress-fill" style={{ width: `${wizardStep/9*100}%` }} /></div>
    <p className={wizardDirty || (!patient.completed && !patient.nextWizardStep) ? 'help-text' : 'status-note'} role="status">{wizardDirty ? t('Alterações não salvas') : patient.completed || patient.nextWizardStep ? <><Check size={16} aria-hidden="true" /> {t("Rascunho salvo nesta sessão")}</>  : t('Preenchimento iniciado')}</p>
    <p className="help-text">{t("Recarregar ou fechar a página apaga os dados da demonstração.")}</p>
    <p className="help-text mt-3">{t("* obrigatório")}</p>{formError && <Notice tone="error">{t(formError)}</Notice>}
    <WizardStep step={wizardStep} draft={wizardDraft} setDraft={updateWizardDraft} allowConfidential={isPatient || authorization?.confidential} onRemoveMedicine={removeMedicine} onUndoMedicine={() => {}} />
    {wizardStep >= 5 && <button className="ghost wide mt-4" onClick={() => saveWizard(true)}>{t('Pular por enquanto')}</button>}
  </main><footer className="action-footer"><div className="button-row"><button className="secondary" onClick={backFromWizard}>{t('Voltar')}</button><button className="primary" onClick={() => saveWizard()}>{t(wizardSequential && wizardStep < 9 ? 'Continuar' : 'Salvar dados')}</button></div></footer></div>
}
