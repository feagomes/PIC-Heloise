import { addAbortListener } from 'node:events'
import { OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createWorker, OEM, PSM } from 'tesseract.js'
import portuguese from '@tesseract.js-data/por'
import sharp from 'sharp'

const imageOps = new Set([
  OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintInlineImageXObjectGroup, OPS.paintImageXObjectRepeat,
])

export async function hasPageImage(page) {
  return (await page.getOperatorList()).fnArray.some(op => imageOps.has(op))
}

export function createDocumentOcr(signal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(60000)])
  let workerPromise

  async function read(page, canvasFactory) {
    deadline.throwIfAborted()
    const original = page.getViewport({ scale: 1 })
    const scale = Math.min(2.6, 2500 / Math.max(original.width, original.height))
    const viewport = page.getViewport({ scale })
    const surface = canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height))
    try {
      const render = page.render({ canvasContext: surface.context, viewport })
      const stopRender = addAbortListener(deadline, () => render.cancel())
      try { await render.promise } finally { stopRender[Symbol.dispose]() }
      return reportLines(await recognize(surface.canvas.toBuffer('image/png'), scale), scale)
    } finally {
      canvasFactory.destroy(surface)
    }
  }

  async function recognize(image, pixelsPerPoint) {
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
        return worker.recognize(image, {
          tessedit_pageseg_mode: PSM.AUTO, user_defined_dpi: String(Math.round(pixelsPerPoint * 72)),
        }, { blocks: true })
      })
      const { data } = await Promise.race([recognition, cancelled])
      return (data.blocks ?? []).flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines))
    } finally {
      stopRecognition[Symbol.dispose]()
    }
  }

  async function readPhoto(bytes) {
    deadline.throwIfAborted()
    const { data, info } = await sharp(bytes, { limitInputPixels: 32_000_000 })
      .autoOrient()
      .resize({ width: 2500, height: 2500, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .greyscale()
      .normalise()
      .png()
      .toBuffer({ resolveWithObject: true })
    // ponytail: aproxima a altura de uma página para usar os mesmos limites de espaçamento do PDF.
    const scale = Math.max(1, info.height / 842)
    const lines = await recognize(data, scale)
    const angles = lines.map(({ baseline: { x0, y0, x1, y1 } }) =>
      x1 - x0 >= 80 ? Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI : 0,
    ).filter(angle => Math.abs(angle) <= 10).sort((a, b) => a - b)
    const angle = angles[Math.floor(angles.length / 2)]
    // ponytail: corrige inclinação leve. Perspectiva acentuada exige uma nova foto.
    if (angles.length >= 3 && Math.abs(angle) >= 0.5) {
      const straight = await sharp(data).rotate(-angle, { background: '#ffffff' }).png().toBuffer()
      const reread = await recognize(straight, scale)
      if (reread.length >= lines.length) return reportLines(reread, scale)
    }
    return reportLines(lines, scale)
  }

  function close() {
    if (!workerPromise) return
    const stop = workerPromise.then(worker => worker.terminate(), () => {})
    // A criação ainda em curso libera o worker quando terminar.
    if (!deadline.aborted) return stop
    void stop
  }

  return { read, readPhoto, close }
}

function reportLines(lines, pixelsPerPoint) {
  let previousY
  return lines.map(line => {
    const y = line.bbox.y0
    const result = { text: line.text.trim(), gap: Math.abs(y - previousY) / pixelsPerPoint || 0, ocr: true }
    if (line.words.some(word => /\d|^(?:mcg|mg|[µμ]g)\b/i.test(word.text) && word.confidence < 85)) result.needsReview = true
    previousY = y
    return result
  }).filter(line => line.text)
}
