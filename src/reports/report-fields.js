export const reportSections = [
  ['exam', 'Exame e datas'],
  ['pregnancy', 'Gestação e histórico obstétrico'],
  ['findings', 'Medidas e achados'],
  ['medicines', 'Medicamentos e alergias'],
  ['conclusion', 'Conclusão registrada no PDF'],
]

const fields = {
  exam: /^(?:exame|procedimento|tecnica|material|amostra|data(?: (?:do exame|da coleta|de emissao))?)$/,
  pregnancy: /^(?:(?:idade gestacional|ig)(?: estimada| de referencia| pela (?:primeira usg|biometria(?: atual)?)| \([^)]*\))?|data provavel do parto(?: \(dpp\))?|dpp(?: pela datacao(?: mantida)?)?|dum|data da ultima menstruacao|paridade|historico obstetrico|risco gestacional|numero de fetos|corionicidade|amnionicidade)$/,
  findings: /^(?:achados|medidas?|resultados?|tipo sanguineo|tipagem sanguinea|grupo sanguineo(?: abo)?|fator rh|hemoglobina|hematocrito|glicemia(?: de jejum)?|plaquetas|pressao arterial|peso fetal(?: estimado)?|percentil(?: do peso)?|frequencia cardiaca(?: fetal)?|fcf|apresentacao fetal|placenta|liquido amniotico|indice de liquido amniotico|ila|maior bolsao|dbp|dof|cc|ca|cf|cum|ccn|dmsg|tn|ip|ir|ps-acm|diametro biparietal|diametro occip[i]?tofrontal|circunferencia cefalica|circunferencia abdominal|comprimento (?:do femur|femural|umeral|(?:cabeca|cranio)\s*-\s*nadegas?|do colo uterino)|diametro medio (?:do |de )saco gestacional|translucencia nucal|osso nasal|indice de (?:pulsatilidade|resistencia)|pico ?da velocidade sistolica|velocidade sistolica maxima|relacao (?:cerebro\s*\/\s*umbilical|cerebro-?placentaria)|rcp)$/,
  medicines: /^(?:medicacao|medicacoes|medicamentos?(?: de uso continuo| em uso(?: referidos?)?)?|alergias?(?: medicamentosas?| referidas?)?|dose)$/,
  conclusion: /^(?:conclusao|conclusoes(?: e recomendacoes)?|opiniao|impressao(?: diagnostica| do exame)?)$/,
}

const blocks = {
  exam: fields.exam,
  findings: /^(?:relatorio|dados gerais|achados|resultados?|biometri(?:a|al) (?:fetal|atual)|parametros biometricos|indices biometricos|marcadores|morfologia fetal|placenta|liquido amniotico|cordao umbilical|(?:estudo )?doppler(?: colorido)?|dopplervelocimetria)$/,
  conclusion: fields.conclusion,
}

const fetusHeading = /^(?:feto|concepto|gemelar) (?:[1-9]\d*|i{1,3}|iv|[ab])$/
const vesselHeading = /^(?:arteria[s]? (?:umbilica(?:l|is)|cerebra(?:l|is) media[s]?|uterina[s]?(?: direita| esquerda)?)|ducto venoso)$/
const nonClinical = /^(?:paciente|nome|cpf|cns|prontuario|endereco|telefone|contato|assinatura|crm|responsavel|dr(?:a)?\b|recomendac(?:ao|oes)|recomenda-se|orientac(?:ao|oes)|sugere-se|correlacionar|conduta|nota|obs(?:ervacao)?|com os cumprimentos)(?:\b|$)|\b(?:ignore|retorne|selecione)\b/
const unfilled = /[_*]{2,}|<\s*>|dd\s*\/\s*mm\s*\/\s*aaaa|^\d?\s*\/\s*\/\s*\d*$/i
const examTitle = /^(?:laudo(?: de)? |exame de )?(?:ultra[- ]?ssom|ultra[- ]?ssonografia|hemograma|tipagem sanguinea|perfil biofisico fetal)\b/

const adminPrint = /^(?:(?:data|hora|horario) (?:da|de) impressao\b|impresso em\b|impressao\s*[:=]?\s*\d)/
const comparisonHeading = /^(?:comparativo\b|(?:dados d[oe]s? )?exames? (?:anterior(?:es)?|previos?)$)/
const historicalField = /^(?:(?:exame|peso fetal(?: estimado)?|fcf|(?:idade gestacional|ig)) (?:anterior|previo|naquele exame)|registro antigo)$/
const currentHeading = /^(?:referencia usada na aquisicao atual|anexo tecnico\s*\/\s*aquisicao atual|exame atual|aquisicao atual|biometria atual)$/
const biometricRow = /^(?:dbp|dof|cc|ca|cf|cum|ccn|dmsg|tn) (?:de )?\d+(?:[.,]\d+)? (?:mm|cm)\b/
const clinicalFinding = /^(?:feto (?:unico|vivo)\b|apresentacao (?:cefalica|pelvica|transversa)\b|placenta (?:anterior|posterior|fundica|lateral)\b|(?:frequencia cardiaca fetal|fcf) (?:foi de )?\d+\s*bpm\b|a arteria umbilical apresentou fluxo\b)/
const dopplerHeader = /^(?:(?:vaso|arteria) )?(ip ir|ir ip)$/
const dopplerRow = /^(.+?)\s+\d+(?:[.,]\d+)?\s+\d+(?:[.,]\d+)?$/

function normalized(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

export function reportCandidates(lines) {
  const candidates = []
  let block = '', fetus = '', vessel = '', dopplerColumns = '', page = 0
  let inComparison = false, lastSource
  for (const { gap, x, ...line } of lines) {
    if (line.page !== page) {
      page = line.page
      block = fetus = vessel = dopplerColumns = ''
      inComparison = false
    }
    if (gap > 36) block = vessel = dopplerColumns = ''
    const visibleText = line.text.replace(/^[•●▪–—*]+\s+/, '')
    // O OCR de um marcador pode produzir uma letra antes do rótulo.
    const matchText = normalized(line.ocr ? visibleText.replace(/^[e€]\s+(?=[A-ZÀ-Ü])/, '') : visibleText)
    if (nonClinical.test(matchText) || adminPrint.test(matchText)) {
      block = fetus = vessel = dopplerColumns = ''
      continue
    }
    const separator = matchText.search(/[:=]/)
    const heading = separator < 0 || !matchText.slice(separator + 1).trim()
    const headingText = matchText.replace(/^[a-z]?\.?\d+(?:\.\d+)*\s*[|/.-]\s*/, '').replace(/[:=]\s*$/, '')
    if (heading && comparisonHeading.test(headingText)) {
      inComparison = true
      block = fetus = vessel = dopplerColumns = ''
      continue
    }
    if (heading && (currentHeading.test(headingText) || blocks.conclusion.test(headingText))) inComparison = false
    if (inComparison) continue

    const columns = heading && dopplerHeader.exec(headingText)
    if (columns) {
      dopplerColumns = columns[1].toUpperCase().replace(' ', ' · ')
      continue
    }
    if (heading && fetusHeading.test(headingText)) {
      fetus = visibleText.replace(/[:=]\s*$/, '')
      vessel = dopplerColumns = ''
      block = 'findings'
      continue
    }
    if (heading && vesselHeading.test(headingText)) {
      vessel = visibleText.replace(/[:=]\s*$/, '')
      dopplerColumns = ''
      block = 'findings'
      continue
    }
    const nextBlock = heading && Object.keys(blocks).find(key => blocks[key].test(headingText))
    if (nextBlock) {
      block = nextBlock
      vessel = dopplerColumns = ''
      if (block === 'conclusion') fetus = ''
      continue
    }
    if (unfilled.test(matchText) || /^(?:data|dpp|dum)[^:]*:\s*(?:sem preenchimento|nao informado|n\/a|[-–—]+)$/.test(matchText)) continue

    const label = (separator < 0 ? '' : matchText.slice(0, separator)).trim()
      .replace(/\s*\((?:dbp|dof|cc|ca|cf|cum|ccn|dmsg|tn|fcf|ila|ir|ip|ps-acm|rcp|liquido amniotico)\)$/, '')
    if (historicalField.test(label)) continue

    const row = dopplerColumns && dopplerRow.exec(matchText)
    const vesselInRow = row && vesselHeading.test(row[1].replace(/\s*\([^)]*\)$/, ''))
    if (!vesselInRow) dopplerColumns = ''
    const namedSection = label && Object.keys(fields).find(key => fields[key].test(label))
    const describedFinding = vesselInRow || biometricRow.test(matchText) || clinicalFinding.test(matchText)
    const previous = candidates.at(-1)
    const sameParagraph = lastSource?.id === line.id - 1 && previous?.page === line.page &&
      (x === undefined || lastSource.x === undefined || Math.abs(x - lastSource.x) <= 12)
    const examSubtitle = previous?.section === 'exam' && /^com doppler(?: colorido)?$/.test(matchText)
    const continuation = sameParagraph && !namedSection && separator < 0 &&
      ((examSubtitle && gap <= 30) || (gap <= 22 && !/[.!?;]$/.test(previous.text) &&
        (/^\p{Ll}/u.test(visibleText) || /^\p{Lu}\p{Ll}+\.$/u.test(visibleText))))
    const section = heading && examTitle.test(matchText) ? 'exam' : namedSection ||
      (continuation && previous.section) || (describedFinding && block !== 'conclusion' ? 'findings' : block)
    if (!section || (heading && !/[a-z0-9]{2}/.test(matchText))) continue

    const item = { ...line, section }
    if (section === 'findings' && (fetus || vessel || vesselInRow)) {
      item.context = [fetus, vesselInRow ? dopplerColumns : vessel].filter(Boolean).join(' · ')
    }
    if (line.ocr && (
      (section === 'medicines' && /\d/.test(matchText) && !/\d\s*(?:mcg|mg|[µμ]g|g|ml|ui|gotas?|comprimidos?)\b/i.test(visibleText)) ||
      (/^(?:fcf|frequencia cardiaca)/.test(label) && !/\bbpm\b|batimentos por minuto/.test(matchText)) ||
      /[+±]\s*\d+(?:[.,]\d+)?\s*%/.test(matchText)
    )) item.needsReview = true
    lastSource = { id: line.id, x }
    if (continuation && previous.section === section && previous.context === item.context) {
      previous.text += ' ' + item.text
      if (item.needsReview) previous.needsReview = true
      continue
    }
    candidates.push(item)
    if (section === 'exam' && examTitle.test(matchText)) block = fetus = vessel = dopplerColumns = ''
    if (namedSection === 'conclusion') {
      block = 'conclusion'
      fetus = vessel = dopplerColumns = ''
    }
  }
  return candidates
}
