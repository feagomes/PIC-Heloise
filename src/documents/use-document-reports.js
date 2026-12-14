import { useRef, useState } from 'react'
import { requestDocumentReport } from './report-request.js'

export function useDocumentReports() {
  const [reports, setReports] = useState({})
  const pending = useRef(new Map())

  async function generateReport(doc, file) {
    if (pending.current.get(doc.id) === doc.url) return
    pending.current.set(doc.id, doc.url)
    setReports(prev => ({ ...prev, [doc.url]: { status: 'pending' } }))

    try {
      const pdf = file ?? await fetch(doc.url).then(response => response.blob())
      const report = await requestDocumentReport(pdf)
      setReports(prev => ({ ...prev, [doc.url]: { status: 'ready', ...report } }))
    } catch (error) {
      setReports(prev => ({ ...prev, [doc.url]: { status: 'error', message: error.message } }))
    } finally {
      if (pending.current.get(doc.id) === doc.url) pending.current.delete(doc.id)
    }
  }

  return { reports, generateReport }
}
