import { generateDocumentReport, maxPdfBytes, ReportError, reportEndpoint } from './agent.js'

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

export async function documentReportMiddleware(request, response, next) {
  if (request.url?.split('?')[0] !== reportEndpoint) return next()
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return reply(response, 405, { error: 'Use POST para enviar um PDF.' })
  }
  const host = request.headers.host ?? ''
  if (!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i.test(host) ||
      (request.headers.origin && request.headers.origin !== `http://${host}`)) {
    return reply(response, 403, { error: 'Abra o protótipo pelo endereço local.' })
  }
  if (request.headers['content-type'] !== 'application/pdf') return reply(response, 415, { error: 'Envie um documento PDF.' })
  if (Number(request.headers['content-length']) > maxPdfBytes) return reply(response, 413, { error: 'O relatório aceita PDFs de até 5 MB.' })

  const controller = new AbortController()
  response.once('close', () => controller.abort())
  try {
    const chunks = []
    let size = 0
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length
      if (size > maxPdfBytes) {
        request.resume()
        throw new ReportError('O relatório aceita PDFs de até 5 MB.', 413)
      }
      chunks.push(chunk)
    }
    const result = await generateDocumentReport(Buffer.concat(chunks, size), { signal: controller.signal })
    if (!response.destroyed) reply(response, 200, result)
  } catch (error) {
    if (!response.destroyed) reply(response, error.status || 500, { error: error.status ? error.message : 'Não foi possível gerar o relatório. Tente novamente.' })
  }
}

export function documentReports() {
  function register(server) {
    server.middlewares.use(documentReportMiddleware)
  }
  return { name: 'document-reports', configureServer: register, configurePreviewServer: register }
}
