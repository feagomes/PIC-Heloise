import { Box, Button, IconButton, Stack, Typography } from '@mui/material'
import { HelpText, MenuButton, Page, PageBody, Panel, ViewSwitch, ScreenHeader } from '../ui/layout.jsx'
import { Choices, Field, LocalizedForm, TextInput } from '../ui/forms.jsx'
import { Notice } from '../ui/feedback.jsx'
import { useInterfaceLocale, useInterfaceText } from '../ui/language.jsx'
import { loginOptions } from './use-account.js'
import { CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { accountsSeed } from '../../shared.js'
export function LoginScreen({
  email,
  setEmail,
  loginProfile,
  setLoginProfile,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  authError,
  setAuthError,
  notice,
  viewMode,
  setViewMode,
  go,
  login,
}) {
  const t = useInterfaceText()
  const locale = useInterfaceLocale()
  return (
    <Page lang={locale}>
      <PageBody
        split
        sx={{
          pt: 3.5,
        }}
      >
        <Panel
          component="section"
          sx={{
            my: 0,
            p: {
              xs: 2,
              sm: 3,
            },
            maxWidth: '42rem',
          }}
        >
          <Typography
            component="h1"
            variant="h1"
            sx={{
              fontSize: {
                xs: '1.5rem',
                sm: 'clamp(28px, 3vw, 40px)',
              },
              mb: 1,
            }}
          >
            {t('Sua gestação, suas informações')}
          </Typography>
          <HelpText>{t('Tenha seus dados importantes à mão quando precisar de atendimento.')}</HelpText>
          {notice && (
            <Notice tone="success" icon={CheckCircle2}>
              {t(notice)}
            </Notice>
          )}
          <Choices
            legend="Escolha seu perfil"
            options={Object.values(loginOptions)}
            value={loginOptions[loginProfile]}
            onChange={(option) => {
              setLoginProfile(option === loginOptions.patient ? 'patient' : 'professional')
              setAuthError('')
            }}
          />
          {authError && (
            <Notice tone="error">
              {authError.correctProfile
                ? `${t('Esta conta pertence a outro perfil.')} ${t('Selecione')} “${t(authError.correctProfile)}” ${t('acima e clique em Entrar novamente, ou use uma conta do perfil selecionado.')}`
                : t(authError)}
            </Notice>
          )}
          <LocalizedForm onSubmit={login}>
            <Field id="login-email" label="E-mail">
              <TextInput
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field id="login-password" label="Senha">
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                }}
              >
                <TextInput
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <IconButton
                  type="button"
                  aria-label={t(showPassword ? 'Ocultar senha' : 'Mostrar senha')}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </IconButton>
              </Box>
            </Field>
            <Button id="login-submit" type="submit" variant="contained" fullWidth>
              {t('Entrar')}
            </Button>
          </LocalizedForm>
          <Button
            onClick={() => go('register')}
            fullWidth
            sx={{
              mt: 1,
            }}
          >
            {t('Criar conta')}
          </Button>
        </Panel>
        <Panel
          component="aside"
          variant="elevation"
          elevation={0}
          sx={{
            bgcolor: 'pink',
            alignSelf: 'start',
            my: 0,
            p: 2.25,
          }}
        >
          <Typography component="h2" fontSize="1.125rem" fontWeight={700} lineHeight={1.4}>
            {t('Contas de demonstração')}
          </Typography>
          <HelpText sx={{ fontSize: '0.9375rem', lineHeight: 1.4 }}>
            {t('Escolha uma conta para preencher o formulário.')}
          </HelpText>
          <Stack gap={1.25} sx={{ mt: 1.5 }}>
            {accountsSeed.map((account) => (
              <MenuButton
                key={account.email}
                onClick={() => {
                  setEmail(account.email)
                  setPassword(account.password)
                  setLoginProfile(account.profile)
                  setAuthError('')
                  document.getElementById('login-submit')?.focus()
                }}
                sx={{
                  minHeight: 66,
                  py: 1,
                  px: 1.5,
                  fontFamily: 'inherit',
                  bgcolor: 'background.paper',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '10px',
                  '&:hover': { bgcolor: 'background.default' },
                }}
              >
                <Box component="span" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                  <Typography component="strong" fontSize="1.0625rem" fontWeight={700} lineHeight={1.35}>
                    {t(
                      account.profile === 'patient'
                        ? 'Gestante'
                        : account.function === 'prenatal'
                          ? 'Pré-natalista'
                          : 'Plantonista',
                    )}
                  </Typography>
                  <Typography component="span" color="text.secondary" fontSize="0.8125rem">
                    {account.email}
                  </Typography>
                </Box>
              </MenuButton>
            ))}
          </Stack>
        </Panel>
      </PageBody>
      <ViewSwitch
        mode={viewMode}
        onToggle={() => setViewMode((mode) => (mode === 'web' ? 'mobile' : 'web'))}
      />
    </Page>
  )
}
export function RegisterScreen({
  showPassword,
  setShowPassword,
  register,
  setRegister,
  formError,
  go,
  createAccount,
}) {
  const t = useInterfaceText()
  return (
    <Page>
      <ScreenHeader title="Criar conta" onBack={() => go('login')} />
      <PageBody>
        <HelpText>{t('* obrigatório')}</HelpText>
        {formError && <Notice tone="error">{t(formError)}</Notice>}
        <LocalizedForm onSubmit={createAccount}>
          <Field id="reg-name" label="Nome">
            <TextInput
              id="reg-name"
              value={register.name}
              onChange={(e) =>
                setRegister({
                  ...register,
                  name: e.target.value,
                })
              }
              required
            />
          </Field>
          <Field id="reg-email" label="E-mail">
            <TextInput
              id="reg-email"
              type="email"
              value={register.email}
              onChange={(e) =>
                setRegister({
                  ...register,
                  email: e.target.value,
                })
              }
              required
            />
          </Field>
          <Field id="reg-password" label="Senha" help="Use pelo menos 6 caracteres.">
            <Box
              sx={{
                display: 'flex',
                gap: 1,
              }}
            >
              <TextInput
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                minLength={6}
                value={register.password}
                onChange={(e) =>
                  setRegister({
                    ...register,
                    password: e.target.value,
                  })
                }
                required
              />
              <IconButton
                type="button"
                aria-label={t(showPassword ? 'Ocultar senha' : 'Mostrar senha')}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </IconButton>
            </Box>
          </Field>
          <Choices
            legend="Perfil *"
            options={['Gestante', 'Profissional de saúde']}
            value={register.profile === 'patient' ? 'Gestante' : 'Profissional de saúde'}
            onChange={(v) =>
              setRegister({
                ...register,
                profile: v === 'Gestante' ? 'patient' : 'professional',
              })
            }
            columns={2}
          />
          {register.profile === 'professional' && (
            <div>
              <Field id="reg-crm" label="CRM">
                <TextInput
                  id="reg-crm"
                  value={register.crm}
                  onChange={(e) =>
                    setRegister({
                      ...register,
                      crm: e.target.value,
                    })
                  }
                />
              </Field>
              <Choices
                legend="Função *"
                options={['Pré-natalista', 'Urgência e emergência']}
                value={register.function === 'prenatal' ? 'Pré-natalista' : 'Urgência e emergência'}
                onChange={(v) =>
                  setRegister({
                    ...register,
                    function: v === 'Pré-natalista' ? 'prenatal' : 'emergency',
                  })
                }
              />
            </div>
          )}
          <Notice icon={ShieldCheck}>
            {t(
              'Use dados fictícios nesta demonstração. Você decide quais informações compartilhar e por quanto tempo.',
            )}
          </Notice>
          <Button type="submit" variant="contained" fullWidth>
            {t('Criar conta')}
          </Button>
        </LocalizedForm>
      </PageBody>
    </Page>
  )
}
