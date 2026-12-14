import { useInterfaceText } from '../ui/language.jsx'
import { formatMedicine } from '../record/medicine-dose.js'
import { EmergencyCard, allergySummary } from '../record/emergency-card.jsx'
import { CareHistory } from '../record/care-history.jsx'
import { recordOptions } from '../record/other-options.js'
import { Baby, ChevronRight, Clock3, FileText, LockKeyhole, LogOut, Search, ShieldCheck, Users } from 'lucide-react'
import { ageYears, clinicalAlerts, formatDate, gestationalAge, medicalNotation, remaining } from '../data.js'
import { ScreenHeader, Notice, Field, Choices, CheckRow, Accordion, AlertLine, ViewSwitch, LocalizedForm } from '../ui/components.jsx'
import { active, absoluteExpiry } from '../shared.js'

export function ShareScreen({ authorizations, patientId, formError, now, share, setShare, ig, go, authorize, revoke }) {
  const t = useInterfaceText()
  return <div className="screen"><ScreenHeader title="Quem pode ver meus dados" onBack={() => go('home')} /><main className="screen-body share-body"><div><p className="help-text">{t("Escolha um profissional, as informações e o prazo. Você pode revogar quando quiser.")}</p>{formError && <Notice tone="error">{t(formError)}</Notice>}
    <LocalizedForm id="share-form" onSubmit={authorize}><Field id="share-email" label="E-mail do profissional" help="Para testar: jose@email.com ou ana@email.com"><input id="share-email" type="email" className="text-input" value={share.email} onChange={e => setShare({ ...share, email: e.target.value })} required /></Field>
      <Choices legend="Tipo de acesso *" options={['Somente ver', 'Ver e preencher a ficha']} value={share.permission === 'read' ? 'Somente ver' : 'Ver e preencher a ficha'} onChange={v => setShare({ ...share, permission: v === 'Somente ver' ? 'read' : 'edit', duration: v === 'Somente ver' && share.duration === 'end' ? '24h' : share.duration })} />
      <details className="surface slim help-text"><summary className="cursor-pointer font-bold">{t("Como funciona o acesso?")}</summary>
        <p className="mt-2"><strong>{t("Somente ver")}</strong> {t("permite consultar as informações marcadas abaixo. O profissional de urgência tem apenas essa opção.")}</p>
        <p className="mt-2"><strong>{t("Ver e preencher a ficha")}</strong> {t("permite ao pré-natalista editar a ficha se ela for incluída. Exames ficam disponíveis para consulta e dados sigilosos exigem seleção separada.")}</p>
        <p className="mt-2">{t("O acesso termina no horário indicado em “Acessos ativos”. Para encerrá-lo antes, escolha")} <strong>{t("Revogar")}</strong> {t("ao lado do profissional e confirme.")}</p>
      </details>
      <Choices legend="Por quanto tempo *" options={share.permission === 'edit' ? ['24 horas', '7 dias', 'Até o fim da gestação'] : ['24 horas', '7 dias']} value={share.duration === '24h' ? '24 horas' : share.duration === '7d' ? '7 dias' : 'Até o fim da gestação'} onChange={v => setShare({ ...share, duration: v === '24 horas' ? '24h' : v === '7 dias' ? '7d' : 'end' })} />
      {share.duration === 'end' && <p className="help-text">{ig ? t('O prazo usa a data provável do parto ({date}), com duração mínima de 24 horas.', {date: ig.dueDate}) : t('Sem data provável do parto na ficha, a simulação usa 280 dias a partir da autorização.')}</p>}
      <div className="surface"><h2 className="font-bold">{t("O que o profissional vai ver")}</h2><CheckRow label="Ficha completa" checked={share.ficha} onChange={v => setShare({ ...share, ficha: v, confidential: v ? share.confidential : false })} /><CheckRow label="Exames" checked={share.exams} onChange={v => setShare({ ...share, exams: v })} /><div className="subsection"><CheckRow label="Incluir informações sigilosas" checked={share.confidential} disabled={!share.ficha} onChange={v => setShare({ ...share, confidential: v })} /><p className="field-help">{t("Inclui o campo de HIV. Marque ficha completa para habilitar.")}</p></div>
        {share.ficha && <p className="field-help">{t('A ficha inclui o cartão de emergência, as consultas e as vacinas.')}</p>}
        <p className="help-text mt-3">{t(share.ficha ? 'Ficha completa' : 'Ficha não incluída')} · {t(share.exams ? 'Exames' : 'Exames não incluídos')} · {t(share.confidential ? 'Dados sigilosos incluídos' : 'Dados sigilosos não incluídos')}</p></div>
      <Notice icon={ShieldCheck}>{t("Seus dados de saúde são sensíveis. Você controla quem acessa, o que acessa e até quando. Este é um protótipo sem armazenamento permanente.")}</Notice></LocalizedForm></div>
    <section className="share-access"><h2 className="section-title">{t("Acessos ativos")}</h2>{authorizations.filter(a => a.patientId === patientId && active(a, now)).length ? authorizations.filter(a => a.patientId === patientId && active(a, now)).map(a => <div className="surface" key={a.id}><strong>{a.professionalName}</strong><p className="help-text">{a.professionalEmail}</p><p>{t(a.permission === 'edit' ? 'Ver e preencher a ficha' : 'Somente ver')} · {[a.ficha && 'Ficha', a.exams && 'Exames', a.confidential && 'dados sigilosos'] .filter(Boolean).map(label => t(label)).join(', ')}</p><p className="help-text">{t('Até')} {absoluteExpiry(a.expiresAt)} · {remaining(a.expiresAt, now, t)}</p><button className="secondary wide mt-3" onClick={() => revoke(a)}>{t('Revogar')}</button></div>) : <div className="empty-state"><LockKeyhole /><strong>{t("Nenhum acesso ativo.")}</strong>{t("Autorize um profissional acima quando precisar.")}</div>}</section>
  </main><footer className="action-footer"><button className="primary wide" type="submit" form="share-form">{t("Autorizar acesso")}</button></footer></div>
}

export function PatientsScreen({ patients, authorizations, user, search, setSearch, now, viewMode, setViewMode, logout, choosePatient }) {
  const t = useInterfaceText()

    const visible = authorizations.filter(a => a.professionalEmail === user?.email && active(a, now)).filter(a => patients[a.patientId]?.fullName?.toLowerCase().includes(search.toLowerCase()))
    return <div className="screen no-footer patients-screen"><ScreenHeader title="Área do profissional de saúde" subtitle={`${t('Pacientes com acesso autorizado')} · ${t(user.function === 'prenatal' ? 'Pré-natalista' : 'Plantonista')}`} action={<button className="icon-button" aria-label={t('Sair')} onClick={logout}><LogOut size={20} /></button>} /><main className="screen-body"><Field optional id="patient-search" label="Buscar paciente"><div className="relative"><Search size={19} className="absolute top-4 left-3" aria-hidden="true" /><input id="patient-search" className="text-input search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Nome da paciente")} /></div></Field>
      {visible.length ? visible.map(a => { const p = patients[a.patientId], g = a.ficha ? gestationalAge(p) : null, hours = (a.expiresAt-now)/3600000; return <button key={a.id} className="list-row" onClick={() => choosePatient(a.patientId)}><span className="menu-icon"><Baby size={23} /></span><span className="flex-1"><strong>{p.fullName}</strong><small>{a.ficha && (g ? `${g.weeks} ${t('semanas')} · ` : `${t('Idade gestacional não confirmada')} · `)}{t(a.permission === 'edit' && a.ficha ? 'Ver e preencher' : 'Somente ver')} · {remaining(a.expiresAt, now, t)}</small>{hours <= 24 && <span className="text-sm" style={{ color: 'var(--atencao)' }}>{t("Atenção: vence em até 24 h")}</span>}</span><ChevronRight size={19} /></button> }) : <div className="empty-state"><Users /><strong>{t("Nenhuma paciente encontrada.")}</strong>{t("Confira a busca ou peça uma nova autorização.")}</div>}
    </main><ViewSwitch mode={viewMode} onToggle={() => setViewMode(mode => mode === 'web' ? 'mobile' : 'web')} /></div>
}

export function SummaryScreen({ setAuthorizations, patientId, now, patientEmergency, setPatientEmergency, patient, isPatient, authorization, hasExpired, ig, canEdit, go, startWizard, openDocument, saveCareEntry }) {
  const t = useInterfaceText()

    if (hasExpired && !patientEmergency) return null
      const own = isPatient && patientEmergency
      const allowFicha = own || authorization?.ficha
      const allowExams = own || authorization?.exams
      const readOnly = own || !canEdit
      const alerts = allowFicha ? clinicalAlerts(patient, t) : []
      return <div className="screen no-footer"><ScreenHeader title={own ? t('Minha ficha de urgência') : patient.fullName} translateTitle={false} subtitle={allowFicha ? `${ageYears(patient.birthDate) ?? '—'} ${t('anos')} · ${ig ? `${ig.weeks} ${t('semanas e')} ${ig.days} ${t('dias')}` : t('Idade gestacional não confirmada')}` : undefined} onBack={() => { setPatientEmergency(false); go(own ? 'orientation' : 'patients') }} /><main className="screen-body summary-body">
        {!own && <Notice icon={Clock3}>{t('Acesso até')} {absoluteExpiry(authorization.expiresAt)} · {remaining(authorization.expiresAt, now, t)}</Notice>}
        <div className="flex flex-wrap items-center gap-2">{allowFicha && <span className="risk-chip">{t(patient.risk || 'Risco não informado')}</span>}{readOnly && <span className="read-chip"><LockKeyhole size={16} /> {t("Modo somente leitura")}</span>}</div>
        {allowFicha && <EmergencyCard patient={patient} ig={ig} />}
        <div className="summary-grid"><div>{allowFicha ? <>
          <section aria-label={t("Alertas clínicos")} className="mt-5"><h2 className="section-title">{t("Alertas clínicos")}</h2>{alerts.length ? alerts.map((a, i) => <AlertLine key={i} {...a} />) : <AlertLine level="green" label="Sem alerta" text={t("Nenhum alerta registrado")} />}</section>
          <h2 className="section-title">{t("Alergias")}</h2><p>{allergySummary(patient, t)}</p>
          <Accordion title="Gestação e histórico obstétrico" defaultOpen={own}>
            <div className="key-grid"><div><small>{t("Tipo sanguíneo")}</small><strong>{t(patient.blood || '—')}</strong></div><div><small>{t("Histórico")}</small><strong>{medicalNotation(patient)}</strong></div><div><small>{t("Gestação")}</small><strong>{patient.babies === 'multiple' ? `${patient.babyCount || 2} ${t('bebês')}` : t('Um bebê')}</strong></div></div>
            {patient.babies === 'multiple' && <Notice icon={Baby}>{t(patient.placenta || 'Tipo de placenta não informado')}</Notice>}
            <Accordion title="Gestações anteriores" count={recordOptions(patient, 'history', t).length}><p>{recordOptions(patient, 'history', t).join(', ') || t('Nenhuma marcada')}</p></Accordion>
          </Accordion>
          <Accordion title="Problemas de saúde e remédios" defaultOpen={own}>
          <h2 className="section-title">{t("Problemas de saúde")}</h2><p>{recordOptions(patient, 'health', t).join(', ') || t('Nenhum marcado')}</p>
          <h2 className="section-title">{t("Remédios em uso")}</h2><p>{patient.medicines?.length ? patient.medicines.map(item => formatMedicine(item, t)).join('; ') : t('Nenhum registrado')}</p>
          </Accordion>
          <Accordion title="Infecções" count={recordOptions(patient, 'infections', t).length}><p>{recordOptions(patient, 'infections', t).join(', ') || t('Nenhuma marcada')}</p></Accordion>
          { (own || authorization?.confidential) && <div className="surface slim"><span className="help-text"><LockKeyhole size={15} className="inline mr-1" /> {t("Informação sigilosa")}</span><p>{t('HIV')}: {t(patient.hiv || 'Não informado')}</p></div> }
          <Accordion title="Contatos" defaultOpen={own}><p>{t('Emergência')}: {patient.emergencyName || t('Não informado')} {patient.emergencyRelation ? `(${t(patient.emergencyRelation)})` : ''}</p>{patient.emergencyPhone && <a className="secondary mt-2" href={`tel:${patient.emergencyPhone.replace(/\D/g, '')}`}><span>{t("Ligar para contato")}</span></a>}
          <p className="mt-3">{t('Pré-natalista')}: {patient.prenatalName || t('Não informado')} {patient.prenatalCrm || ''}</p>{patient.prenatalContact && <a className="secondary mt-2" href={`tel:${patient.prenatalContact.replace(/\D/g, '')}`}><span>{t("Ligar para pré-natalista")}</span></a>}
          </Accordion>
          {!own && <CareHistory kind="vaccines" entries={patient.vaccines} editable={canEdit} saveEntry={saveCareEntry} />}
        </> : <Notice icon={LockKeyhole}>{t("Ficha: Não compartilhado pela paciente.")}</Notice>}
        </div><section><h2 className="section-title">{t("Exames")}</h2>{allowExams ? patient.documents?.length ? patient.documents.map(doc => <button key={doc.id} className="list-row" onClick={() => openDocument(doc.id)}><FileText size={21} /><span><strong>{doc.name}</strong><small>{formatDate(doc.date)} · {doc.result || t('Sem resultado curto')}</small></span><ChevronRight size={18} /></button>) : <p className="muted">{t("Nenhum exame enviado.")}</p> : <Notice icon={LockKeyhole}>{t("Exames: Não compartilhado pela paciente.")}</Notice>}
        {!own && canEdit && allowFicha && <button className="primary wide mt-6" onClick={() => startWizard(patientId, 1, 'summary')}>{t('Preencher ficha com a paciente')}</button>}
        {!own && allowFicha && <CareHistory kind="consultations" entries={patient.consultations} editable={canEdit} documents={allowExams ? patient.documents : []} openDocument={allowExams ? openDocument : undefined} saveEntry={saveCareEntry} />}
        </section></div>{!own && <button className="ghost wide mt-4" onClick={() => { setAuthorizations(prev => prev.map(a => a.id === authorization.id ? { ...a, expiresAt: Date.now()-1 } : a)); go('expired') }}>{t('Simular expiração')} <span className="sr-only">{t("do protótipo")}</span></button>}
      </main></div>
}

export function ExpiredScreen({ go }) {
  const t = useInterfaceText()
  return <div className="screen no-footer"><main className="screen-body pt-24 text-center"><LockKeyhole size={49} className="mx-auto mb-5" aria-hidden="true" /><h1 className="page-title">{t("Acesso expirado")}</h1><p>{t("A autorização venceu. A paciente pode conceder um novo acesso para você consultar as informações.")}</p><button className="primary wide mt-7" onClick={() => go('patients')}>{t('Voltar às pacientes')}</button></main></div>
}
