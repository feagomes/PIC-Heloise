import { InterfaceLanguage, AppHeader, useInterfaceText } from './ui/language.jsx'
import { usePrototype } from './use-prototype.js'
import { LoginScreen, RegisterScreen } from './account/screens.jsx'
import { HomeScreen, RecordScreen, EmergencyCardScreen, ConsultationsScreen } from './patient/screens.jsx'
import { ExamsScreen, ExamFormScreen, DocumentViewScreen } from './documents/screens.jsx'
import { ShareScreen, PatientsScreen, SummaryScreen, ExpiredScreen } from './sharing/screens.jsx'
import { SymptomsScreen, OrientationScreen, EducationScreen } from './orientation/screens.jsx'
import { WizardScreen } from './record/screens.jsx'

export default function App() {
  return <InterfaceLanguage><Prototype /></InterfaceLanguage>
}

function Prototype() {
  const t = useInterfaceText()
  const {
    screen, toast, setToast, modal, setModal, viewMode, canEdit, wizardDraft, patient, email,
    setEmail, loginProfile, setLoginProfile, password, setPassword, showPassword, setShowPassword,
    authError, setAuthError, notice, setViewMode, go, login, register, setRegister, formError,
    createAccount, user, patientId, ig, logout, startWizard, wizardStep, updateWizardDraft, isPatient,
    authorization, wizardDirty, wizardSequential, backFromWizard, saveWizard, removeMedicine,
    setDocumentDraft, editDocument, startDocument, openDocument, removeDocument, documentDraft, documentId, documentBack, doctors, savingDocument, recordsError,
    reports, retryReport, sendDocument, authorizations, now, share, setShare, authorize, revoke, symptoms,
    chooseSymptoms, showOrientation, orientation, setPatientEmergency, patients, search, setSearch,
    choosePatient, expireAuthorization, patientEmergency, hasExpired, saveCareEntry,
  } = usePrototype()

  let screenContent
  if (screen === 'login') screenContent = <LoginScreen
    email={email} setEmail={setEmail} loginProfile={loginProfile} setLoginProfile={setLoginProfile} password={password} setPassword={setPassword} showPassword={showPassword} setShowPassword={setShowPassword} authError={authError} setAuthError={setAuthError} notice={notice} viewMode={viewMode} setViewMode={setViewMode} go={go} login={login}
  />
  else if (screen === 'register') screenContent = <RegisterScreen
    showPassword={showPassword} setShowPassword={setShowPassword} register={register} setRegister={setRegister} formError={formError} go={go} createAccount={createAccount}
  />
  else if (screen === 'home') screenContent = <HomeScreen
    user={user} patientId={patientId} viewMode={viewMode} setViewMode={setViewMode} patient={patient} ig={ig} go={go} logout={logout} startWizard={startWizard}
  />
  else if (screen === 'wizard' && wizardDraft && canEdit) screenContent = <WizardScreen
    wizardStep={wizardStep} wizardDraft={wizardDraft} updateWizardDraft={updateWizardDraft} formError={formError} patient={patient} isPatient={isPatient} authorization={authorization} wizardDirty={wizardDirty} wizardSequential={wizardSequential} backFromWizard={backFromWizard} saveWizard={saveWizard} removeMedicine={removeMedicine}
  />
  else if (screen === 'record') screenContent = <RecordScreen
    patientId={patientId} patient={patient} ig={ig} go={go} startWizard={startWizard} saveCareEntry={saveCareEntry}
  />
  else if (screen === 'emergency-card' && isPatient) screenContent = <EmergencyCardScreen patient={patient} ig={ig} go={go} />
  else if (screen === 'consultations' && isPatient) screenContent = <ConsultationsScreen patient={patient} go={go} openDocument={openDocument} saveCareEntry={saveCareEntry} />
  else if (screen === 'exams') screenContent = <ExamsScreen
    editDocument={editDocument} startDocument={startDocument} recordsError={recordsError} patient={patient} go={go} openDocument={openDocument} removeDocument={removeDocument} reports={reports}
  />
  else if (screen === 'exam-form') screenContent = <ExamFormScreen
    formError={formError} documentDraft={documentDraft} setDocumentDraft={setDocumentDraft} documentId={documentId} go={go} sendDocument={sendDocument} doctors={doctors} consultations={patient.consultations} savingDocument={savingDocument}
  />
  else if (screen === 'share') screenContent = <ShareScreen
    authorizations={authorizations} patientId={patientId} formError={formError} now={now} share={share} setShare={setShare} ig={ig} go={go} authorize={authorize} revoke={revoke}
  />
  else if (screen === 'symptoms') screenContent = <SymptomsScreen
    symptoms={symptoms} go={go} chooseSymptoms={chooseSymptoms} showOrientation={showOrientation}
  />
  else if (screen === 'orientation') screenContent = <OrientationScreen
    orientation={orientation} setPatientEmergency={setPatientEmergency} go={go}
  />
  else if (screen === 'education') screenContent = <EducationScreen
    go={go}
  />
  else if (screen === 'patients') screenContent = <PatientsScreen
    patients={patients} authorizations={authorizations} user={user} search={search} setSearch={setSearch} now={now} viewMode={viewMode} setViewMode={setViewMode} logout={logout} choosePatient={choosePatient}
  />
  else if (screen === 'summary' && patient) screenContent = <SummaryScreen
    expireAuthorization={expireAuthorization} patientId={patientId} now={now} patientEmergency={patientEmergency} setPatientEmergency={setPatientEmergency} patient={patient} isPatient={isPatient} authorization={authorization} hasExpired={hasExpired} ig={ig} canEdit={canEdit} go={go} startWizard={startWizard} openDocument={openDocument} saveCareEntry={saveCareEntry}
  />
  else if (screen === 'document-view') screenContent = <DocumentViewScreen
    documentId={documentId} documentBack={documentBack} patientEmergency={patientEmergency} patient={patient} isPatient={isPatient} authorization={authorization} go={go} reports={reports} retryReport={retryReport}
  />
  else if (screen === 'expired') screenContent = <ExpiredScreen
    go={go}
  />

  return <div className={`app-shell ${viewMode === 'web' ? 'view-web' : 'view-mobile'}`}><AppHeader />{screenContent}{modal && <div className="sheet-backdrop" onClick={() => setModal(null)}><div className="sheet" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body" onClick={e => e.stopPropagation()}><h2 id="confirm-title">{t(modal.title)}</h2><p id="confirm-body" className="mb-5">{t(modal.body)}</p><div className="button-row"><button className="secondary" onClick={() => setModal(null)}>{t('Cancelar')}</button><button className="danger-button" onClick={modal.action}>{t(modal.confirm)}</button></div></div></div>}{toast && <div className="toast" role="status" aria-live="polite"><span>{t(toast.message)}</span>{toast.undo && <button onClick={() => { toast.undo(); setToast(null) }}>{t('Desfazer')}</button>}</div>}</div>
}
