import { Button, LinearProgress, Stack } from '@mui/material'
import { Check, Stethoscope } from 'lucide-react'
import { formatDate, medicalNotation } from '../../shared.js'
import { Notice } from '../ui/feedback.jsx'
import { ScreenHeader, ButtonRow, HelpText, Page, PageActions, PageBody } from '../ui/layout.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import IdentificationFields from './forms/identification.jsx'
import { PregnancyFields, GestationalAgeFields } from './forms/pregnancy.jsx'
import { BloodTypeFields, HealthFields, InfectionFields, PastPregnancyFields } from './forms/health.jsx'
import { AllergyFields, MedicineFields } from './forms/medicines.jsx'
export function WizardScreen({
  wizardStep,
  wizardDraft,
  updateWizardDraft,
  formError,
  patient,
  isPatient,
  authorization,
  wizardDirty,
  wizardSequential,
  backFromWizard,
  saveWizard,
  removeMedicine,
}) {
  const t = useInterfaceText()
  const title = stepTitles[wizardStep - 1]
  const isFirstFill = isPatient && !patient.completed
  const stepLabel = t('Etapa {step} de 9', {
    step: wizardStep,
  })
  const saved = patient.completed || patient.nextWizardStep
  return (
    <Page actions>
      <ScreenHeader
        title={isFirstFill ? 'Área da gestante' : title}
        subtitle={
          isFirstFill ? t(title) + ' · ' + stepLabel.replace(/^./, (char) => char.toLowerCase()) : stepLabel
        }
        onBack={backFromWizard}
      />
      <PageBody>
        {!isPatient && (
          <Notice icon={Stethoscope}>
            {t('Você está editando a ficha de')} {wizardDraft.name || wizardDraft.fullName}.{' '}
            {medicalNotation(wizardDraft)}
            {' · '}
            {t('Data da última menstruação')}: {formatDate(wizardDraft.lastPeriod)}
          </Notice>
        )}
        <LinearProgress
          variant="determinate"
          value={(wizardStep / 9) * 100}
          aria-label={t('Progresso da ficha')}
          aria-valuetext={stepLabel}
          sx={{
            my: 1.5,
            borderRadius: 1,
            height: 7,
          }}
        />
        <HelpText role="status">
          {wizardDirty ? (
            t('Alterações não salvas')
          ) : saved ? (
            <Stack
              component="span"
              direction="row"
              sx={{
                alignItems: 'center',
                gap: 0.75,
                color: 'success.main',
              }}
            >
              <Check size={16} aria-hidden="true" /> {t('Rascunho salvo')}
            </Stack>
          ) : (
            t('Preenchimento iniciado')
          )}
        </HelpText>
        <HelpText>{t('Salve as alterações antes de sair.')}</HelpText>
        <HelpText
          sx={{
            mt: 1.5,
          }}
        >
          {t('* obrigatório')}
        </HelpText>
        {formError && <Notice tone="error">{t(formError)}</Notice>}
        <WizardStep
          step={wizardStep}
          draft={wizardDraft}
          setDraft={updateWizardDraft}
          allowConfidential={isPatient || authorization?.confidential}
          onRemoveMedicine={removeMedicine}
        />
        {wizardStep >= 5 && (
          <Button
            fullWidth
            sx={{
              mt: 2,
            }}
            onClick={() => saveWizard(true)}
          >
            {t('Pular por enquanto')}
          </Button>
        )}
      </PageBody>
      <PageActions>
        <ButtonRow>
          <Button variant="outlined" onClick={backFromWizard}>
            {t('Voltar')}
          </Button>
          <Button variant="contained" onClick={() => saveWizard()}>
            {t(wizardSequential && wizardStep < 9 ? 'Continuar' : 'Salvar dados')}
          </Button>
        </ButtonRow>
      </PageActions>
    </Page>
  )
}
const steps = [
  {
    title: 'Identificação',
    Fields: IdentificationFields,
  },
  {
    title: 'Gestação e histórico',
    Fields: PregnancyFields,
  },
  {
    title: 'Idade gestacional',
    Fields: GestationalAgeFields,
  },
  {
    title: 'Tipo sanguíneo',
    Fields: BloodTypeFields,
  },
  {
    title: 'Problemas de saúde',
    Fields: HealthFields,
  },
  {
    title: 'Infecções',
    Fields: InfectionFields,
  },
  {
    title: 'Gestações anteriores',
    Fields: PastPregnancyFields,
  },
  {
    title: 'Alergias',
    Fields: AllergyFields,
  },
  {
    title: 'Remédios que uso',
    Fields: MedicineFields,
  },
]
export const stepTitles = steps.map(({ title }) => title)
export function WizardStep({ step, ...props }) {
  const Fields = steps[step - 1]?.Fields
  return Fields ? <Fields {...props} /> : null
}
