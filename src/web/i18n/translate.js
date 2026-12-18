export const supportedLocales = [
  ['pt-BR', 'Português'],
  ['es', 'Español'],
  ['ht', 'Kreyòl ayisyen'],
  ['fr', 'Français'],
  ['en', 'English'],
]

export function translateInterface(message, values = {}, catalog = {}) {
  const { text, values: params } = typeof message === 'string' ? { text: message, values } : message
  const translated = Object.hasOwn(catalog, text) ? catalog[text] : undefined
  const pattern = typeof translated === 'string' ? translated : text
  return pattern.replace(/\{(\w+)\}/g, (whole, key) => params[key] ?? whole)
}
