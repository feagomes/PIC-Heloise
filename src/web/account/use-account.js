import { useState } from 'react'
import { prototypeRequest } from '../request.js'
const emptyRegistration = {
  name: '',
  email: '',
  password: '',
  profile: 'patient',
  crm: '',
  function: 'prenatal',
}
export function useAccount({ onSignIn, onSignOut, goToLogin, setFormError, setModal }) {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [loginProfile, setLoginProfile] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [notice, setNotice] = useState('')
  const [register, setRegister] = useState(emptyRegistration)
  async function login(event) {
    event.preventDefault()
    if (!loginProfile) {
      setAuthError('Escolha o perfil acima para entrar.')
      return
    }
    try {
      const result = await prototypeRequest('login', {
        email,
        password,
        profile: loginProfile,
      })
      if (result.correctProfile) {
        setAuthError({
          correctProfile: loginOptions[result.correctProfile],
        })
        return
      }
      setAuthError('')
      setNotice('')
      setUser(result.user)
      onSignIn(result)
    } catch (error) {
      setAuthError(error.message)
    }
  }
  async function createAccount(event) {
    event.preventDefault()
    try {
      const account = await prototypeRequest('register', register)
      setEmail(account.email)
      setLoginProfile(account.profile)
      setPassword('')
      setAuthError('')
      setNotice('Conta criada. Entre com o e-mail e a senha cadastrados.')
      goToLogin()
    } catch (error) {
      setFormError(error.message)
    }
  }
  async function logout() {
    setModal(null)
    try {
      await prototypeRequest('logout', {})
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setUser(null)
      setPassword('')
      onSignOut()
    }
  }
  function confirmLogout() {
    setModal({
      title: 'Sair da conta?',
      body: 'Você terá que fazer login novamente',
      confirm: 'Sair da conta',
      action: logout,
    })
  }
  const passwordVisibility = {
    showPassword,
    setShowPassword,
  }
  return {
    user,
    confirmLogout,
    signIn: {
      email,
      setEmail,
      loginProfile,
      setLoginProfile,
      password,
      setPassword,
      authError,
      setAuthError,
      notice,
      login,
      ...passwordVisibility,
    },
    signUp: {
      register,
      setRegister,
      createAccount,
      ...passwordVisibility,
    },
  }
}
export const loginOptions = {
  patient: 'Entrar como gestante',
  professional: 'Entrar como profissional de saúde',
}
