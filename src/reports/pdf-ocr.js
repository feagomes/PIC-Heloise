import { addAbortListener } from 'node:events'
import { OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createWorker, OEM, PSM } from 'tesseract.js'
import portuguese from '@tesseract.js-data/por'

const imageOps = new Set([
  OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintInlineImageXObjectGroup, OPS.paintImageXObjectRepeat,
])

export async function hasPageImage(page) {
  return (await page.getOperatorList()).fnArray.some(op => imageOps.has(op))
}

export function createPdfOcr(signal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(60000)])
  let workerPromise

  async function read(page, canvasFactory) {
    deadline.throwIfAborted()
    const original = page.getViewport({ scale: 1 })
    const scale = Math.min(3.5, 2500 / Math.max(original.width, original.height))
    const viewport = page.getViewport({ scale })
    const surface = canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height))
    try {
      const render = page.render({ canvasContext: surface.context, viewport })
      const stopRender = addAbortListener(deadline, () => render.cancel())
      try { await render.promise } finally { stopRender[Symbol.dispose]() }
      deadline.throwIfAborted()
      workerPromise ??= createWorker(portuguese.code, OEM.LSTM_ONLY, {
        langPath: portuguese.langPath, gzip: portuguese.gzip, cacheMethod: 'none',
        errorHandler: () => {},
      })
      let stopRecognition
      const cancelled = new Promise((_, reject) => {
        stopRecognition = addAbortListener(deadline, () => reject(deadline.reason))
      })
      try {
        const recognition = workerPromise.then(worker => {
          deadline.throwIfAborted()
          return worker.recognize(surface.canvas.toBuffer('image/png'), {
            tessedit_pageseg_mode: PSM.AUTO, user_defined_dpi: String(Math.round(scale * 72)),
          }, { blocks: true })
        })
        const { data } = await Promise.race([recognition, cancelled])
        let previousY
        return (data.blocks ?? []).flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines)).map(line => {
          const y = line.bbox.y0
          const result = { text: line.text.trim(), gap: Math.abs(y - previousY) / scale || 0, ocr: true }
          if (line.words.some(word => /\d|^(?:mcg|mg|[µμ]g)\b/i.test(word.text) && word.confidence < 85)) result.needsReview = true
          previousY = y
          return result
        }).filter(line => line.text)
      } finally {
        stopRecognition[Symbol.dispose]()
      }
    } finally {
      canvasFactory.destroy(surface)
    }
  }

  function close() {
    if (!workerPromise) return
    const stop = workerPromise.then(worker => worker.terminate(), () => {})
    // A criação ainda em curso libera o worker quando terminar.
    if (!deadline.aborted) return stop
    void stop
  }

  return { read, close }
}
