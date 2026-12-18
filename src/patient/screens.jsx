import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'
import { formatMedicine } from '../record/medicine-dose.js'
import { recordOptions } from '../record/other-options.js'
import { EmergencyCard } from '../record/emergency-card.jsx'
import { CareHistory } from '../record/care-history.jsx'
import { RecordEditHistory } from '../record/edit-history.jsx'
import { GestationalAgeCard } from '../patient/gestational-age-card.jsx'
import { Activity, CalendarDays, ChevronRight, ClipboardList, FileText, HeartPulse, LockKeyhole, LogOut, Users } from 'lucide-react'
import { ageYears, obstetricFields } from '../data.js'
import { ScreenHeader, Accordion, ViewSwitch } from '../ui/components.jsx'


export function HomeScreen({ user, patientId, viewMode, setViewMode, patient, ig, go, confirmLogout, startWizard }) {
  const t = useInterfaceText()
  const locale = useInterfaceLocale()
  return <div className="screen no-footer home-screen" lang={locale}><ScreenHeader title="Área da gestante" subtitle={`${t("Olá")}, ${patient?.name || user?.name}`} /><main className="screen-body home-body"><div className="home-dashboard">
    <div className="home-pregnancy"><GestationalAgeCard ig={ig} onInform={() => startWizard(patientId, 3, 'record')} />
    {patient?.risk && <span className="risk-chip">{t(patient.risk)}</span>}</div>
    <nav className="home-menu mt-5" aria-label={t('Menu principal')}>
      {[[ClipboardList, 'Minha ficha', 'Seus dados mais importantes', 'record'], [FileText, 'Exames', 'Veja e envie seus documentos', 'exams'], [HeartPulse, 'Cartão de emergência', '', 'emergency-card'], [CalendarDays, 'Consultas de pré-natal', '', 'consultations'], [Users, 'Compartilhar', 'Escolha quem pode ver seus dados', 'share'], [Activity, 'Sinais e sintomas', 'Receba uma orientação inicial', 'symptoms']].map(([Icon, label, hint, target]) => <button key={label} className={`home-link${target === 'emergency-card' ? ' emergency-link' : ''}`} onClick={() => go(target)}><span className="menu-icon"><Icon size={23} /></span><span><strong>{t(label)}</strong>{hint && <small>{t(hint)}</small>}</span><ChevronRight size={20} /></button>)}
      <button type="button" className="home-link home-sign-out" aria-haspopup="dialog" onClick={confirmLogout}>
        <span className="menu-icon"><LogOut size={23} aria-hidden="true" /></span>
        <span><strong>{t('Sair da conta')}</strong><small>{t('Você terá que fazer login novamente')}</small></span>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </nav>
  </div></main><ViewSwitch mode={viewMode} onToggle={() => setViewMode(mode => mode === 'web' ? 'mobile' : 'web')} /></div>
}

export function RecordScreen({ patientId, patient, ig, viewMode, go, startWizard, saveCareEntry }) {
  const t = useInterfaceText()
  const { pregnancies, vaginal, cesareans, losses } = obstetricFields(patient)
  const editHistory = <RecordEditHistory key={patientId} patientId={patientId} patient={patient} />
  return <div className="screen no-footer"><ScreenHeader title="Minha ficha" onBack={() => go('home')} /><main className="screen-body record-body">
    {viewMode === 'web' && editHistory}
    {!patient?.completed && <button className="primary wide" onClick={() => startWizard(patientId, patient?.nextWizardStep || 1, 'home')}>{t('Continuar preenchimento da ficha')}</button>}
    <p className="help-text">{t("Toque em Editar para atualizar uma parte da ficha.")}</p>
    <div className="record-grid">{[
      ['Idade gestacional', ig ? `${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')} · ${t('Parto previsto')}: ${ig.dueDate}` : t('Idade gestacional ainda não confirmada'), 3, 'Tempo de gestação em semanas e dias.'],
      ['Tipo sanguíneo', t(patient?.blood || t('Não informado')), 4, 'Confira o tipo e o sinal no seu exame de sangue.'],
      ['Identificação', `${patient?.fullName || t('Não informado')} · ${ageYears(patient?.birthDate) || '—'} ${t('anos')} · ${t(patient?.risk || 'Sem classificação')}`, 1],
      ['Gestação e histórico', `${pregnancies} ${t('Gestações').toLowerCase()} · ${vaginal} ${t('Partos normais').toLowerCase()} · ${cesareans} ${t('Cesáreas').toLowerCase()} · ${losses || 0} ${t('Perdas').toLowerCase()}`, 2],
      ['Problemas de saúde', recordOptions(patient, 'health', t).join(', ') || t('Nenhum marcado'), 5],
      ['Alergias', patient?.allergyKind === 'medication' ? patient.drugAllergies?.map(x => x.name).join(', ') : patient?.allergyKind === 'none' ? t('Nenhuma alergia conhecida') : patient?.otherAllergy || t('Não informado'), 8],
    ].map(([title, detail, step, help]) => <div className="section-row" key={title}><div><h2>{t(title)}</h2><p>{help ? <strong>{detail}</strong> : detail}</p>{help && <p>{t(help)}</p>}</div><button className="text-action" aria-label={t('Editar {section}', {section: t(title).toLowerCase()})} onClick={() => startWizard(patientId, step, 'record')}>{t('Editar')}</button></div>)}</div>
    <Accordion title="Infecções" count={recordOptions(patient, 'infections', t).length}><p>{recordOptions(patient, 'infections', t).join(', ') || t('Nenhuma marcada')}</p><div className="surface slim"><LockKeyhole size={16} className="inline mr-1" /> {t("Informação sigilosa:")} {t(patient?.hiv || 'Não informado')}</div><button className="text-action" onClick={() => startWizard(patientId, 6, 'record')}>{t('Editar')}</button></Accordion>
    <Accordion title="Gestações anteriores: fatos importantes" count={recordOptions(patient, 'history', t).length}><p>{recordOptions(patient, 'history', t).join(', ') || t('Nenhum marcado')}</p><button className="text-action" onClick={() => startWizard(patientId, 7, 'record')}>{t('Editar')}</button></Accordion>
    <Accordion title="Remédios que uso" count={patient?.medicines?.length || 0}>{patient?.medicines?.length ? patient.medicines.map(m => <p key={m.id}>{formatMedicine(m, t)}</p>) : <p>{t("Nenhum remédio adicionado.")}</p>}<button className="text-action" onClick={() => startWizard(patientId, 9, 'record')}>{t('Editar')}</button></Accordion>
    <CareHistory kind="vaccines" editable entries={patient.vaccines} saveEntry={saveCareEntry} />
    <button className="secondary wide mt-4" onClick={() => go('exams')}>{t('Ver meus exames')}</button>
    {viewMode === 'mobile' && editHistory}
  </main></div>
}

export function EmergencyCardScreen({ patient, ig, go }) {
  return <div className="screen no-footer"><ScreenHeader title="Cartão de emergência" onBack={() => go('home')} />
    <main className="screen-body"><EmergencyCard patient={patient} ig={ig} /></main>
  </div>
}

export function ConsultationsScreen({ patient, go, openDocument, saveCareEntry }) {
  return <div className="screen no-footer"><ScreenHeader title="Consultas de pré-natal" onBack={() => go('home')} />
    <main className="screen-body"><CareHistory kind="consultations" editable entries={patient.consultations} documents={patient.documents} openDocument={id => openDocument(id, 'consultations')} saveEntry={saveCareEntry} /></main>
  </div>
}
