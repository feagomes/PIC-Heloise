import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'
import { loginOptions } from '../account/login-options.js'
import { CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { accountsSeed } from '../data.js'
import { ScreenHeader, Notice, Field, Choices, ViewSwitch, LocalizedForm } from '../ui/components.jsx'

export function LoginScreen({ email, setEmail, loginProfile, setLoginProfile, password, setPassword, showPassword, setShowPassword, authError, setAuthError, notice, viewMode, setViewMode, go, login }) {
  const t = useInterfaceText()
  const locale = useInterfaceLocale()
  return <div className="screen no-footer entry-screen" lang={locale}><main className="screen-body login-content">
    <section className="login-panel"><h1 className="page-title">{t('Sua gestação, suas informações')}</h1><p className="help-text">{t('Tenha seus dados importantes à mão quando precisar de atendimento.')}</p>
    {notice && <Notice tone="success" icon={CheckCircle2}>{t(notice)}</Notice>}
    <Choices legend="Escolha seu perfil" options={Object.values(loginOptions)} value={loginOptions[loginProfile]} onChange={option => { setLoginProfile(option === loginOptions.patient ? 'patient' : 'professional'); setAuthError('') }} />
    {authError && <Notice tone="error">{authError.correctProfile
      ? `${t('Esta conta pertence a outro perfil.')} ${t('Selecione')} “${t(authError.correctProfile)}” ${t('acima e clique em Entrar novamente, ou use uma conta do perfil selecionado.')}`
      : t(authError)}</Notice>}
    <LocalizedForm onSubmit={login}><Field id="login-email" label="E-mail"><input id="login-email" type="email" className="text-input" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></Field>
      <Field id="login-password" label="Senha"><div className="flex gap-2"><input id="login-password" type={showPassword ? 'text' : 'password'} className="text-input" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /><button type="button" className="icon-button" aria-label={t(showPassword ? 'Ocultar senha' : 'Mostrar senha')} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</button></div></Field>
      <button id="login-submit" className="primary wide" type="submit">{t('Entrar')}</button></LocalizedForm>
    <button className="text-action wide mt-2" onClick={() => go('register')}>{t('Criar conta')}</button></section>
    <aside className="demo-panel"><h2>{t('Contas de demonstração')}</h2><p className="help-text">{t('Escolha uma conta para preencher o formulário.')}</p>{accountsSeed.map(a => <button key={a.email} className="demo-account" onClick={() => { setEmail(a.email); setPassword(a.password); setLoginProfile(a.profile); setAuthError(''); document.getElementById('login-submit')?.focus() }}><strong>{t(a.profile === 'patient' ? 'Gestante' : a.function === 'prenatal' ? 'Pré-natalista' : 'Plantonista')}</strong><small>{a.email}</small></button>)}</aside>
  </main><ViewSwitch mode={viewMode} onToggle={() => setViewMode(mode => mode === 'web' ? 'mobile' : 'web')} /></div>
}

export function RegisterScreen({ showPassword, setShowPassword, register, setRegister, formError, go, createAccount }) {
  const t = useInterfaceText()
  return <div className="screen no-footer"><ScreenHeader title="Criar conta" onBack={() => go('login')} /><main className="screen-body"><p className="help-text">{t("* obrigatório")}</p>{formError && <Notice tone="error">{t(formError)}</Notice>}
    <LocalizedForm onSubmit={createAccount}><Field id="reg-name" label="Nome"><input id="reg-name" className="text-input" value={register.name} onChange={e => setRegister({ ...register, name: e.target.value })} required /></Field>
      <Field id="reg-email" label="E-mail"><input id="reg-email" type="email" className="text-input" value={register.email} onChange={e => setRegister({ ...register, email: e.target.value })} required /></Field>
      <Field id="reg-password" label="Senha" help="Use pelo menos 6 caracteres."><div className="flex gap-2"><input id="reg-password" type={showPassword ? 'text' : 'password'} minLength={6} className="text-input" value={register.password} onChange={e => setRegister({ ...register, password: e.target.value })} required /><button type="button" className="icon-button" aria-label={t(showPassword ? 'Ocultar senha' : 'Mostrar senha')} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</button></div></Field>
      <Choices legend="Perfil *" options={['Gestante', 'Profissional de saúde']} value={register.profile === 'patient' ? 'Gestante' : 'Profissional de saúde'} onChange={v => setRegister({ ...register, profile: v === 'Gestante' ? 'patient' : 'professional' })} columns={2} />
      {register.profile === 'professional' && <div className="conditional revealed"><Field id="reg-crm" label="CRM"><input id="reg-crm" className="text-input" value={register.crm} onChange={e => setRegister({ ...register, crm: e.target.value })} /></Field><Choices legend="Função *" options={['Pré-natalista', 'Urgência e emergência']} value={register.function === 'prenatal' ? 'Pré-natalista' : 'Urgência e emergência'} onChange={v => setRegister({ ...register, function: v === 'Pré-natalista' ? 'prenatal' : 'emergency' })} /></div>}
      <Notice icon={ShieldCheck}>{t("Seus dados de saúde são sensíveis. No protótipo, ficam apenas nesta sessão do navegador. Você decide quais informações compartilhar e por quanto tempo.")}</Notice>
      <button className="primary wide" type="submit">{t("Criar conta")}</button></LocalizedForm>
  </main></div>
}
