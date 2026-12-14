import { useInterfaceText } from '../ui/language.jsx'
import { ScreenHeader, Notice, CheckRow, AlertLine } from '../ui/components.jsx'

const symptomOptions = ['Dor de cabeça forte', 'Sangramento', 'Inchaço súbito', 'Redução de movimentos do bebê', 'Nenhum dos anteriores']

export function SymptomsScreen({ symptoms, go, chooseSymptoms, showOrientation }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Sinais e sintomas" onBack={() => go('home')} /><main className="screen-body"><p className="help-text">{t("O que você está sentindo agora? Marque todas as opções que se aplicam.")}</p>
    {symptomOptions.map(x => <CheckRow key={x} label={x} checked={symptoms.includes(x)} onChange={() => chooseSymptoms(x)} />)}
    {!symptoms.length && <p className="help-text mt-4" role="status">{t("Escolha ao menos uma opção para ver a orientação.")}</p>}
  </main><footer className="action-footer"><button className="primary wide" disabled={!symptoms.length} onClick={showOrientation}>{t("Ver orientação")}</button></footer></div>
}

export function OrientationScreen({ orientation, setPatientEmergency, go }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Orientação inicial" onBack={() => go('symptoms')} /><main className="screen-body"><div className="mt-5">{orientation === 'red' ? <AlertLine level="red" label="Alerta grave" text={t("Procure atendimento agora")} /> : orientation === 'orange' ? <AlertLine level="orange" label="Atenção" text={t("Fale com seu médico hoje")} /> : <AlertLine level="green" label="Sem alerta" text={t("Continue observando")} />}</div>
    <p className="mt-4">{t(orientation === 'red' ? 'Procure um serviço de urgência e mostre sua ficha ao chegar.' : orientation === 'orange' ? 'Entre em contato com seu pré-natalista para receber orientação.' : 'Se algum sinal novo aparecer, responda às perguntas novamente ou procure atendimento.')}</p>
    {orientation === 'red' && <button className="secondary wide mt-5" onClick={() => { setPatientEmergency(true); go('summary') }}>{t('Mostrar minha ficha de urgência')}</button>}
    <button className="secondary wide mt-3" onClick={() => go('education')}>{t('Conteúdo educativo')}</button>
  </main><footer className="action-footer"><Notice tone="warning">{t("Esta orientação não substitui avaliação médica.")}</Notice></footer></div>
}

export function EducationScreen({ go }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Conteúdo educativo" onBack={() => go('orientation')} /><main className="screen-body"><h2 className="section-title">{t("Sinais que pedem atenção")}</h2><p>{t("Sangramento e redução dos movimentos do bebê precisam de avaliação imediata. Dor de cabeça forte e inchaço súbito merecem contato com seu médico hoje.")}</p><Notice tone="warning">{t("Esta orientação não substitui avaliação médica.")}</Notice><button className="secondary wide mt-4" onClick={() => go('symptoms')}>{t('Responder novamente')}</button></main></div>
}
