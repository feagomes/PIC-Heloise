export const reportSections = [
  ['exam', 'Exame e datas'],
  ['pregnancy', 'Gestação e histórico obstétrico'],
  ['findings', 'Medidas e achados'],
  ['medicines', 'Medicamentos e alergias'],
  ['conclusion', 'Conclusão registrada no PDF'],
]

const labels = {
  exam: /^(?:exame|procedimento|t[eé]cnica|material|amostra|data(?: (?:do exame|da coleta|de emiss[aã]o))?)$/i,
  pregnancy: /^(?:idade gestacional(?: estimada)?|data prov[aá]vel do parto(?: \(dpp\))?|dpp|dum|data da [uú]ltima menstrua[cç][aã]o|paridade|hist[oó]rico obst[eé]trico|risco gestacional|n[uú]mero de fetos|corionicidade|amnionicidade)$/i,
  findings: /^(?:achados|medida|resultados?|tipo sangu[ií]neo|tipagem sangu[ií]nea|grupo sangu[ií]neo(?: abo)?|fator rh|hemoglobina|hemat[oó]crito|glicemia(?: de jejum)?|plaquetas|press[aã]o arterial|peso fetal estimado|frequ[eê]ncia card[ií]aca fetal(?: \(fcf\))?|fcf|placenta|l[ií]quido amni[oó]tico|[ií]ndice de l[ií]quido amni[oó]tico(?: \(ila\))?|dbp|cc|ca|cf|ccn|comprimento cabe[cç]a-n[aá]dega(?: \(ccn\))?|di[aâ]metro biparietal(?: \(dbp\))?|circunfer[eê]ncia cef[aá]lica(?: \(cc\))?|circunfer[eê]ncia abdominal(?: \(ca\))?|comprimento do f[eê]mur(?: \(cf\))?)$/i,
  medicines: /^(?:medica[cç][aã]o|medica[cç][oõ]es|medicamentos?(?: de uso cont[ií]nuo| em uso)?|alergias?(?: medicamentosas?)?|dose)$/i,
  conclusion: /^(?:conclus[aã]o|impress[aã]o (?:diagn[oó]stica|do exame))$/i,
}

export function reportCandidates(lines) {
  const candidates = []
  let narrativeSection = '', page = 0
  for (const { gap, ...line } of lines) {
    if (line.page !== page) { page = line.page; narrativeSection = '' }
    // ponytail: distância entre linhas delimita blocos livres. Laudos com colunas sobrepostas exigem análise de layout.
    if (gap > 36) narrativeSection = ''
    if (/^(?:paciente|nome|cpf|cns|prontu[aá]rio|endere[cç]o|telefone|contato|assinatura|crm|respons[aá]vel|recomenda[cç][aã]o|orienta[cç][aã]o|conduta)\b|(?:ignore|retorne|selecione)\b/i.test(line.text)) {
      narrativeSection = ''
      continue
    }

    const [label, ...rest] = line.text.split(':')
    const value = rest.join(':').trim()
    const section = Object.keys(labels).find(key => labels[key].test(label.trim()))
    if (section && value) {
      const item = { ...line, section }
      if (line.ocr && /^(?:fcf|frequ[eê]ncia card[ií]aca fetal)/i.test(label) && !/\bbpm\b/i.test(value)) item.needsReview = true
      candidates.push(item)
    }
    else if (!value && /^(?:laudo(?: de)? |exame de )?(?:ultrassom|ultrassonografia|hemograma|tipagem sangu[ií]nea)\b/i.test(label)) {
      candidates.push({ ...line, section: 'exam' })
    } else if (narrativeSection && !section && !rest.length && /[.!?]$/.test(line.text)) {
      candidates.push({ ...line, section: narrativeSection })
      continue
    }
    narrativeSection = /^(?:achados|resultados?|conclus[aã]o)$/i.test(label.trim()) ? section : ''
  }
  return candidates
}
