export const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
export const active = (authorization, now) => authorization.expiresAt > now
export const absoluteExpiry = timestamp => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(timestamp)
export const listed = items => (items || []).filter(x => !['Nenhuma dessas condições', 'Não sei informar'].includes(x))
