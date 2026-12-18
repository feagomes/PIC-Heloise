import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { translate } from 'google-translate-api-x'
import portuguese from './pt-BR.json' with { type: 'json' }
import { supportedLocales } from './translate.js'

const folder = new URL('../../../public/translations/', import.meta.url)
const languages = supportedLocales.map(([locale]) => locale).filter(locale => locale !== 'pt-BR')
const batchSize = 24
const placeholderPattern = /\{\w+\}/g

function placeholders(text) {
  return (text.match(placeholderPattern) || []).sort().join(' ')
}

function validTranslation(source, translated) {
  return typeof translated === 'string' && translated.trim() !== '' &&
    placeholders(source) === placeholders(translated)
}

function restoreFields(message, source) {
  const fields = source.match(placeholderPattern) || []
  return message?.replace(/XQZ(\d+)ZQX/gi, (marker, field) => fields[field] ?? marker)
}

async function translateBatch(locale, sources) {
  // O tradutor recebe marcadores no lugar de campos como {name}.
  const marked = sources.map(source => {
    let index = 0
    return source.replace(placeholderPattern, () => `XQZ${index++}ZQX`)
  })
  const options = {
    from: 'pt',
    to: locale,
    requestFunction: (url, request) => fetch(url, { ...request, signal: AbortSignal.timeout(20000) }),
  }
  const result = await translate(marked, { ...options, rejectOnPartialFail: false })
  const messages = []
  for (const [index, source] of sources.entries()) {
    let translated = restoreFields(result[index]?.text, source)
    if (!validTranslation(source, translated)) {
      const retry = await translate(marked[index], { ...options, forceBatch: false })
      translated = restoreFields(retry?.text, source)
    }
    if (!validTranslation(source, translated)) {
      throw new Error(`Tradução inválida para ${locale}: ${source}`)
    }
    messages.push(translated)
  }
  return messages
}

async function generate(locale) {
  const file = new URL(`${locale}.json`, folder)
  const previous = await readFile(file, 'utf8')
    .then(JSON.parse)
    .catch(error => {
      if (error.code === 'ENOENT') return {}
      throw error
    })
  const catalog = new Map(portuguese
    .filter(text => Object.hasOwn(previous, text) && validTranslation(text, previous[text]))
    .map(text => [text, previous[text]]))
  const missing = portuguese.filter(text => !catalog.has(text))
  console.log(`${locale} · frases pendentes: ${missing.length}`)

  for (let index = 0; index < missing.length; index += batchSize) {
    const batch = missing.slice(index, index + batchSize)
    const translations = await translateBatch(locale, batch)
    batch.forEach((source, offset) => catalog.set(source, translations[offset]))
  }
  if (!missing.length && Object.keys(previous).length === portuguese.length) return

  const output = Object.fromEntries(portuguese.map(text => [text, catalog.get(text)]))
  const tempFile = new URL(`.${locale}-${randomUUID()}.tmp`, folder)
  try {
    await writeFile(tempFile, JSON.stringify(output, null, 2) + '\n')
    await rename(tempFile, file)
  } finally {
    await rm(tempFile, { force: true })
  }
}

try {
  const requested = process.argv.slice(2)
  const locales = requested.length ? [...new Set(requested)] : languages
  if (locales.some(locale => !languages.includes(locale))) {
    throw new Error('Idiomas disponíveis: es, ht, fr, en.')
  }
  await mkdir(folder, { recursive: true })
  for (const locale of locales) await generate(locale)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
