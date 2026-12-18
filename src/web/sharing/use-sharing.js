import { useEffect, useState } from 'react'
import { initialAuthorizations, absoluteExpiry, active } from '../../shared.js'
import { prototypeRequest } from '../request.js'
const day = 86400000
const emptyShare = {
  email: '',
  permission: 'read',
  duration: '24h',
  ficha: true,
  exams: true,
  confidential: false,
}
export function useSharing({ setFormError, setModal, flash }) {
  const [authorizations, setAuthorizations] = useState(initialAuthorizations)
  const [now, setNow] = useState(Date.now)
  const [share, setShare] = useState(emptyShare)
  const [search, setSearch] = useState('')
  useEffect(() => {
    const nextExpiry = Math.min(
      ...authorizations.filter((grant) => active(grant, now)).map((grant) => grant.expiresAt),
    )
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.max(0, Math.min(30000, nextExpiry - Date.now())),
    )
    return () => clearTimeout(timer)
  }, [authorizations, now])
  function findAuthorization(patientId, email, timestamp = now) {
    return authorizations.find(
      (grant) =>
        grant.patientId === patientId && grant.professionalEmail === email && active(grant, timestamp),
    )
  }
  function loadAuthorizations(grants) {
    setAuthorizations(grants)
    setNow(Date.now())
  }
  async function authorize(event, dueTimestamp) {
    event.preventDefault()
    const currentTime = Date.now()
    const duration =
      {
        '24h': day,
        '7d': 7 * day,
      }[share.duration] || Math.max(day, (dueTimestamp || currentTime + 280 * day) - currentTime)
    const expiresAt = currentTime + duration
    try {
      const grants = await prototypeRequest('sharing', {
        ...share,
        professionalEmail: share.email,
        expiresAt,
      })
      setAuthorizations(grants)
      setNow(currentTime)
      setFormError('')
      setShare(emptyShare)
      flash({
        text: 'Acesso autorizado até {date}',
        values: {
          date: absoluteExpiry(expiresAt),
        },
      })
    } catch (error) {
      setFormError(error.message)
    }
  }
  async function removeAuthorization(id) {
    try {
      setAuthorizations(
        await prototypeRequest('sharing', {
          remove: id,
        }),
      )
      return true
    } catch (error) {
      flash(error.message)
      return false
    }
  }
  function revoke(grant) {
    setModal({
      title: 'Revogar acesso?',
      body: {
        text: '{name} deixará de ver os dados imediatamente.',
        values: {
          name: grant.professionalName,
        },
      },
      confirm: 'Revogar',
      action: async () => {
        setModal(null)
        if (await removeAuthorization(grant.id)) flash('Acesso revogado')
      },
    })
  }
  return {
    authorizations,
    now,
    share,
    setShare,
    search,
    setSearch,
    findAuthorization,
    loadAuthorizations,
    authorize,
    revoke,
    removeAuthorization,
  }
}
