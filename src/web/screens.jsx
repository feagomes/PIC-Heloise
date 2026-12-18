import { lazy, Suspense } from 'react'
import LinearProgress from '@mui/material/LinearProgress'
import { LoginScreen, RegisterScreen } from './account/pages.jsx'
import { EducationScreen, OrientationScreen, SymptomsScreen } from './patient/orientation.jsx'
import { useInterfaceText } from './ui/language.jsx'

function loadScreen(loadPages, name) {
  return lazy(async () => {
    const pages = await loadPages()
    return { default: pages[name] }
  })
}

const patientPages = () => import('./patient/pages.jsx')
const examPages = () => import('./exams/pages.jsx')
const professionalPages = () => import('./sharing/patients.jsx')

const HomeScreen = loadScreen(patientPages, 'HomeScreen')
const EmergencyCardScreen = loadScreen(patientPages, 'EmergencyCardScreen')
const ConsultationsScreen = loadScreen(patientPages, 'ConsultationsScreen')
const ExamsScreen = loadScreen(examPages, 'ExamsScreen')
const ExamFormScreen = loadScreen(examPages, 'ExamFormScreen')
const DocumentViewScreen = loadScreen(() => import('./exams/report.jsx'), 'DocumentViewScreen')
const RecordScreen = loadScreen(() => import('./record/my-record.jsx'), 'RecordScreen')
const WizardScreen = loadScreen(() => import('./record/edit-record.jsx'), 'WizardScreen')
const PatientsScreen = loadScreen(professionalPages, 'PatientsScreen')
const ExpiredScreen = loadScreen(professionalPages, 'ExpiredScreen')
const ShareScreen = lazy(() => import('./sharing/share-record.jsx'))
const SummaryScreen = lazy(() => import('./sharing/patient-summary.jsx'))

const screens = {
  login: ({ account, navigation }) => <LoginScreen {...account.signIn} {...navigation} />,
  register: ({ account, navigation, feedback }) => (
    <RegisterScreen {...account.signUp} go={navigation.go} formError={feedback.formError} />
  ),
  home: ({ account, patient, navigation }) => (
    <HomeScreen {...patient} {...navigation} user={account.user} confirmLogout={account.confirmLogout} />
  ),
  wizard: ({ record, access, patient, feedback }) =>
    record.wizardDraft && access.canEdit ? (
      <WizardScreen {...record} {...access} patient={patient.patient} formError={feedback.formError} />
    ) : null,
  record: ({ patient, navigation }) => <RecordScreen {...patient} {...navigation} />,
  'emergency-card': ({ access, patient, navigation }) =>
    access.isPatient ? (
      <EmergencyCardScreen patient={patient.patient} ig={patient.ig} go={navigation.go} />
    ) : null,
  consultations: ({ access, patient, navigation, documents }) =>
    access.isPatient ? (
      <ConsultationsScreen {...patient} go={navigation.go} openDocument={documents.openDocument} />
    ) : null,
  exams: ({ documents, patient, navigation }) => (
    <ExamsScreen {...documents} patient={patient.patient} go={navigation.go} />
  ),
  'exam-form': ({ documents, navigation, feedback }) => (
    <ExamFormScreen {...documents} go={navigation.go} formError={feedback.formError} />
  ),
  share: ({ sharing, patient, feedback, navigation }) => (
    <ShareScreen
      {...sharing}
      patientId={patient.patientId}
      ig={patient.ig}
      formError={feedback.formError}
      go={navigation.go}
    />
  ),
  symptoms: ({ symptoms, navigation }) => <SymptomsScreen {...symptoms} go={navigation.go} />,
  orientation: ({ symptoms, navigation }) => <OrientationScreen {...symptoms} go={navigation.go} />,
  education: ({ navigation }) => <EducationScreen go={navigation.go} />,
  patients: ({ sharing, navigation, account }) => (
    <PatientsScreen {...sharing} {...navigation} user={account.user} logout={account.confirmLogout} />
  ),
  summary: ({ patient, sharing, access, symptoms, documents, navigation }) =>
    patient.patient ? (
      <SummaryScreen
        {...patient}
        {...sharing}
        {...access}
        {...symptoms}
        go={navigation.go}
        openDocument={documents.openDocument}
      />
    ) : null,
  'document-view': ({ documents, patient, access, symptoms, navigation }) => (
    <DocumentViewScreen
      {...documents}
      patient={patient.patient}
      {...access}
      {...symptoms}
      go={navigation.go}
    />
  ),
  expired: ({ navigation }) => <ExpiredScreen go={navigation.go} />,
}
export function CurrentScreen({ app }) {
  const t = useInterfaceText()
  const name = app.navigation.screen
  const Screen = Object.hasOwn(screens, name) ? screens[name] : null
  return Screen ? (
    <Suspense fallback={<LinearProgress aria-label={t('Carregando…')} />}>
      <Screen {...app} />
    </Suspense>
  ) : null
}
