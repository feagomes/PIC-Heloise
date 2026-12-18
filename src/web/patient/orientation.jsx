import { Button, Box } from '@mui/material'
import { HelpText, Page, PageActions, PageBody, ScreenHeader, SectionTitle } from '../ui/layout.jsx'
import { CheckRow } from '../ui/forms.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { AlertLine, Notice } from '../ui/feedback.jsx'
import { useState } from 'react'
const symptomOptions = [
  'Dor de cabeça forte',
  'Sangramento',
  'Inchaço súbito',
  'Redução de movimentos do bebê',
  'Nenhum dos anteriores',
]
export function SymptomsScreen({ symptoms, go, chooseSymptoms, showOrientation }) {
  const t = useInterfaceText()
  return (
    <Page actions>
      <ScreenHeader title="Sinais e sintomas" onBack={() => go('home')} />
      <PageBody>
        <HelpText>{t('O que você está sentindo agora? Marque todas as opções que se aplicam.')}</HelpText>
        {symptomOptions.map((x) => (
          <CheckRow key={x} label={x} checked={symptoms.includes(x)} onChange={() => chooseSymptoms(x)} />
        ))}
        {!symptoms.length && (
          <HelpText
            role="status"
            sx={{
              mt: 2,
            }}
          >
            {t('Escolha ao menos uma opção para ver a orientação.')}
          </HelpText>
        )}
      </PageBody>
      <PageActions>
        <Button disabled={!symptoms.length} onClick={showOrientation} variant="contained" fullWidth>
          {t('Ver orientação')}
        </Button>
      </PageActions>
    </Page>
  )
}
export function OrientationScreen({ orientation, setPatientEmergency, go }) {
  const t = useInterfaceText()
  return (
    <Page actions>
      <ScreenHeader title="Orientação inicial" onBack={() => go('symptoms')} />
      <PageBody>
        <Box
          sx={{
            mt: 2.5,
          }}
        >
          {orientation === 'red' ? (
            <AlertLine level="red" label="Alerta grave" text={t('Procure atendimento agora')} />
          ) : orientation === 'orange' ? (
            <AlertLine level="orange" label="Atenção" text={t('Fale com seu médico hoje')} />
          ) : (
            <AlertLine level="green" label="Sem alerta" text={t('Continue observando')} />
          )}
        </Box>
        <Box
          component="p"
          sx={{
            mt: 2,
          }}
        >
          {t(
            orientation === 'red'
              ? 'Procure um serviço de urgência e mostre sua ficha ao chegar.'
              : orientation === 'orange'
                ? 'Entre em contato com seu pré-natalista para receber orientação.'
                : 'Se algum sinal novo aparecer, responda às perguntas novamente ou procure atendimento.',
          )}
        </Box>
        {orientation === 'red' && (
          <Button
            onClick={() => {
              setPatientEmergency(true)
              go('summary')
            }}
            variant="outlined"
            fullWidth
            sx={{
              mt: 2.5,
            }}
          >
            {t('Mostrar minha ficha de urgência')}
          </Button>
        )}
        <Button
          onClick={() => go('education')}
          variant="outlined"
          fullWidth
          sx={{
            mt: 1.5,
          }}
        >
          {t('Conteúdo educativo')}
        </Button>
      </PageBody>
      <PageActions>
        <Notice tone="warning">{t('Esta orientação não substitui avaliação médica.')}</Notice>
      </PageActions>
    </Page>
  )
}
export function EducationScreen({ go }) {
  const t = useInterfaceText()
  return (
    <Page actions>
      <ScreenHeader title="Conteúdo educativo" onBack={() => go('orientation')} />
      <PageBody>
        <SectionTitle>{t('Sinais que pedem atenção')}</SectionTitle>
        <p>
          {t(
            'Sangramento e redução dos movimentos do bebê precisam de avaliação imediata. Dor de cabeça forte e inchaço súbito merecem contato com seu médico hoje.',
          )}
        </p>
        <Notice tone="warning">{t('Esta orientação não substitui avaliação médica.')}</Notice>
        <Button
          onClick={() => go('symptoms')}
          variant="outlined"
          fullWidth
          sx={{
            mt: 2,
          }}
        >
          {t('Responder novamente')}
        </Button>
      </PageBody>
    </Page>
  )
}
const none = 'Nenhum dos anteriores'
const urgentSymptoms = ['Sangramento', 'Redução de movimentos do bebê']
const attentionSymptoms = ['Dor de cabeça forte', 'Inchaço súbito']
export function useSymptoms(go) {
  const [symptoms, setSymptoms] = useState([])
  const [orientation, setOrientation] = useState('green')
  const [patientEmergency, setPatientEmergency] = useState(false)
  function chooseSymptoms(item) {
    setSymptoms((selected) => {
      if (selected.includes(item)) return selected.filter((symptom) => symptom !== item)
      if (item === none) return [none]
      return [...selected.filter((symptom) => symptom !== none), item]
    })
  }
  function showOrientation() {
    const urgent = urgentSymptoms.some((symptom) => symptoms.includes(symptom))
    const attention = attentionSymptoms.some((symptom) => symptoms.includes(symptom))
    setOrientation(urgent ? 'red' : attention ? 'orange' : 'green')
    go('orientation')
  }
  return {
    symptoms,
    orientation,
    patientEmergency,
    chooseSymptoms,
    showOrientation,
    setPatientEmergency,
  }
}
