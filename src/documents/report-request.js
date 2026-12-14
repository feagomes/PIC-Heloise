export async function requestDocumentReport(file) {
  let response, body
  try {
    response = await fetch('/api/document-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/pdf' },
      body: file,
      signal: AbortSignal.timeout(160000),
    })
    body = await response.json()
  } catch {
    throw new Error('Não foi possível acessar o gerador local. Abra o protótipo pelo Vite e tente novamente.')
  }
  if (response.ok && Array.isArray(body?.excerpts) && Array.isArray(body.highlightIds)) return body
  throw new Error(body?.error || 'O gerador local retornou um relatório inválido.')
}
