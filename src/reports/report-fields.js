export const reportSections = [
  ['exam', 'Exame e datas'],
  ['pregnancy', 'Gestação e histórico obstétrico'],
  ['findings', 'Medidas e achados'],
  ['medicines', 'Medicamentos e alergias'],
  ['conclusion', 'Conclusão registrada no PDF'],
]

const fields = {
  exam: /^(?:exame|procedimento|tecnica|material|amostra|data(?: (?:do exame|da coleta|de emissao))?)$/,
  pregnancy: /^(?:idade gestacional(?: estimada| pela (?:primeira usg|biometria atual))?|ig(?: \([^)]*\))?|data provavel do parto(?: \(dpp\))?|dpp|dum|data da ultima menstruacao|paridade|historico obstetrico|risco gestacional|numero de fetos|corionicidade|amnionicidade)$/,
  findings: /^(?:achados|medidas?|resultados?|tipo sanguineo|tipagem sanguinea|grupo sanguineo(?: abo)?|fator rh|hemoglobina|hematocrito|glicemia(?: de jejum)?|plaquetas|pressao arterial|peso fetal(?: estimado)?|frequencia cardiaca(?: fetal)?|fcf|placenta|liquido amniotico|indice de liquido amniotico|ila|maior bolsao|dbp|dof|cc|ca|cf|cum|ccn|dmsg|tn|ip|ir|ps-acm|diametro biparietal|diametro occip[i]?tofrontal|circunferencia cefalica|circunferencia abdominal|comprimento (?:do femur|femural|umeral|(?:cabeca|cranio)\s*-\s*nadegas?|do colo uterino)|diametro medio (?:do |de )saco gestacional|translucencia nucal|osso nasal|indice de (?:pulsatilidade|resistencia)|pico ?da velocidade sistolica|velocidade sistolica maxima|relacao (?:cerebro\s*\/\s*umbilical|cerebro-placentaria))$/,
  medicines: /^(?:medicacao|medicacoes|medicamentos?(?: de uso continuo| em uso)?|alergias?(?: medicamentosas?)?|dose)$/,
  conclusion: /^(?:conclusao|conclusoes(?: e recomendacoes)?|opiniao|impressao(?: diagnostica| do exame)?)$/,
}

const blocks = {
  exam: fields.exam,
  findings: /^(?:relatorio|dados gerais|achados|resultados?|biometri(?:a|al) fetal|parametros biometricos|indices biometricos|marcadores|morfologia fetal|placenta|liquido amniotico|cordao umbilical|(?:estudo )?doppler(?: colorido)?|dopplervelocimetria)$/,
  conclusion: fields.conclusion,
}

const fetusHeading = /^(?:feto|concepto|gemelar) (?:[1-9]\d*|i{1,3}|iv|[ab])$/
const vesselHeading = /^(?:arteria[s]? (?:umbilica(?:l|is)|cerebra(?:l|is) media[s]?|uterina[s]?(?: direita| esquerda)?)|ducto venoso)$/
const nonClinical = /^(?:paciente|nome|cpf|cns|prontuario|endereco|telefone|contato|assinatura|crm|responsavel|dr(?:a)?\b|recomendac(?:ao|oes)|recomenda-se|orientac(?:ao|oes)|sugere-se|correlacionar|conduta|nota|obs(?:ervacao)?|com os cumprimentos)(?:\b|$)|\b(?:ignore|retorne|selecione)\b/
const unfilled = /[_*]{2,}|<\s*>|dd\s*\/\s*mm\s*\/\s*aaaa|^\d?\s*\/\s*\/\s*\d*$/i
const examTitle = /^(?:laudo(?: de)? |exame de )?(?:ultra[- ]?ssom|ultra[- ]?ssonografia|hemograma|tipagem sanguinea|perfil biofisico fetal)\b/

function normalized(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

export function reportCandidates(lines) {
  const candidates = []
  let block = '', fetus = '', vessel = '', page = 0
  for (const { gap, ...line } of lines) {
    if (line.page !== page) {
      page = line.page
      block = fetus = vessel = ''
    }
    // ponytail: blocos são delimitados por títulos ou espaço vertical. Tabelas e colunas exigem análise do layout.
    if (gap > 36) block = vessel = ''
    const visibleText = line.text.replace(/^[•●▪–—*]+\s+/, '')
    // O OCR de um marcador pode produzir uma letra antes do rótulo.
    const matchText = normalized(line.ocr ? visibleText.replace(/^[e€]\s+(?=[A-ZÀ-Ü])/, '') : visibleText)
    if (nonClinical.test(matchText)) {
      block = fetus = vessel = ''
      continue
    }
    const separator = matchText.search(/[:=]/)
    const heading = separator < 0 || !matchText.slice(separator + 1).trim()
    const headingText = matchText.replace(/[:=]\s*$/, '')
    if (heading && fetusHeading.test(headingText)) {
      fetus = visibleText.replace(/[:=]\s*$/, '')
      vessel = ''
      block = 'findings'
      continue
    }
    if (heading && vesselHeading.test(headingText)) {
      vessel = visibleText.replace(/[:=]\s*$/, '')
      block = 'findings'
      continue
    }
    const nextBlock = heading && Object.keys(blocks).find(key => blocks[key].test(headingText))
    if (nextBlock) {
      block = nextBlock
      vessel = ''
      if (block === 'conclusion') fetus = ''
      continue
    }
    if (unfilled.test(matchText) || /^(?:data|dpp|dum)[^:]*:\s*(?:sem preenchimento|nao informado|n\/a|[-–—]+)$/.test(matchText)) continue

    const label = (separator < 0 ? '' : matchText.slice(0, separator)).replace(/\s*\((?:dbp|dof|cc|ca|cf|cum|ccn|tn|dmsg|fcf|ila|ir|ip|ps-acm)\)$/, '').trim()
    const namedSection = label && Object.keys(fields).find(key => fields[key].test(label))
    const section = heading && examTitle.test(matchText) ? 'exam' : namedSection || block
    if (!section || (heading && !/[a-z0-9]{2}/.test(matchText))) continue

    const item = { ...line, section }
    if (section === 'findings' && (fetus || vessel)) item.context = [fetus, vessel].filter(Boolean).join(' · ')
    if (line.ocr && (
      (section === 'medicines' && /\d/.test(matchText) && !/\d\s*(?:mcg|mg|[µμ]g|g|ml|ui|gotas?|comprimidos?)\b/i.test(visibleText)) ||
      (/^(?:fcf|frequencia cardiaca)/.test(label) && !/\bbpm\b|batimentos por minuto/.test(matchText)) ||
      /[+±]\s*\d+(?:[,.]\d+)?\s*%/.test(matchText)
    )) item.needsReview = true
    const previous = candidates.at(-1)
    if (block && !namedSection && separator < 0 && gap <= 22 && previous?.page === item.page &&
        previous.section === section && previous.context === item.context && !/[.!?;]$/.test(previous.text) &&
        (/^\p{Ll}/u.test(visibleText) || /^\p{Lu}\p{Ll}+\.$/u.test(visibleText))) {
      previous.text += ` ${item.text}`
      if (item.needsReview) previous.needsReview = true
      continue
    }
    candidates.push(item)
    if (section === 'exam' && examTitle.test(matchText)) block = fetus = vessel = ''
    if (namedSection === 'conclusion') {
      block = 'conclusion'
      fetus = vessel = ''
    }
  }
  return candidates
}
