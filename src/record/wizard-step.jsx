import { useInterfaceText } from '../ui/language.jsx'
import { Baby, ClipboardList, LockKeyhole, Plus } from 'lucide-react'
import { gestationalAge, healthGroups, historyOptions, infectionOptions, localISO } from '../data.js'
import { Notice, Field, PlainField, Choices, CountField, CheckRow, Accordion, FileInput } from '../ui/components.jsx'
import { uid } from '../shared.js'
import { MedicineDoseField } from './medicine-dose-field.jsx'
import { otherOptions, selectedOther } from './other-options.js'

function OtherOption({ group, draft, onToggle, onText }) {
  const { detail, label } = otherOptions[group]
  const id = `other-${group}`
  const checked = selectedOther(draft, group)
  return <>
    <CheckRow label="Outro" checked={checked} onChange={() => {
      onToggle()
      if (!checked) requestAnimationFrame(() => document.getElementById(id)?.focus())
    }} />
    {checked && <div className="other-option">
      <PlainField id={id} label={label}><input id={id} className="text-input" maxLength={200} value={draft[detail] || ''} onChange={e => onText(detail, e.target.value)} /></PlainField>
    </div>}
  </>
}

export function WizardStep({ step, draft, setDraft, allowConfidential, onRemoveMedicine, onUndoMedicine }) {
  const t = useInterfaceText()
  const hadLoss = draft.hadLoss ?? Boolean(draft.losses)
  const update = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
  const focusAfter = (key, value, id) => { update(key, value); if (value) requestAnimationFrame(() => document.getElementById(id)?.focus()) }
  const setList = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
  const toggleExclusive = (key, name, special = []) => {
    const legacy = otherOptions[key]?.legacy
    const current = (draft[key] || []).map(item => item === legacy ? 'Outro' : item)
    const next = special.includes(name) ? (current.includes(name) ? [] : [name]) :
      current.includes(name) ? current.filter(x => x !== name) : [...current.filter(x => !special.includes(x)), name]
    setList(key, next)
    if (name.startsWith('Outra') && next.includes(name)) requestAnimationFrame(() => document.getElementById(`detail-${name}`)?.focus())
  }
  const setAllergy = (id, key, value) => setList('drugAllergies', (draft.drugAllergies || []).map(item => item.id === id ? { ...item, [key]: value } : item))
  const updateMedicine = (id, changes) => setList('medicines', (draft.medicines || []).map(item => item.id === id ? { ...item, ...changes } : item))
  const setMedicine = (id, key, value) => updateMedicine(id, { [key]: value })

  if (step === 1) return <>
    <Field id="full-name" label="Nome completo"><input id="full-name" className="text-input" autoComplete="name" value={draft.fullName || ''} onChange={e => update('fullName', e.target.value)} /></Field>
    <Field id="birth" label="Data de nascimento"><input id="birth" type="date" className="date-input" max={localISO()} value={draft.birthDate || ''} onChange={e => update('birthDate', e.target.value)} /></Field>
    <Field id="phone" label="Telefone"><input id="phone" type="tel" className="text-input" autoComplete="tel" value={draft.phone || ''} onChange={e => update('phone', e.target.value)} /></Field>
    <Choices legend="Deseja informar um contato de emergência?" options={['Sim', 'Não']} value={draft.emergencyWanted ? 'Sim' : 'Não'} onChange={v => focusAfter('emergencyWanted', v === 'Sim', 'emergency-name')} />
    <div className={`conditional ${draft.emergencyWanted ? 'revealed' : 'disabled'}`}>
      <PlainField label="Nome do contato" id="emergency-name"><input id="emergency-name" className="text-input" disabled={!draft.emergencyWanted} aria-disabled={!draft.emergencyWanted} aria-describedby="emergency-help" value={draft.emergencyName || ''} onChange={e => update('emergencyName', e.target.value)} /></PlainField>
      <p id="emergency-help" className="field-help">{t("Marque “Sim” para preencher o contato.")}</p>
      <PlainField label="Parentesco" id="emergency-relation"><select id="emergency-relation" className="select-input" disabled={!draft.emergencyWanted} value={draft.emergencyRelation || ''} onChange={e => update('emergencyRelation', e.target.value)}><option value="">{t("Escolha")}</option>{['Companheiro(a)', 'Mãe', 'Pai', 'Irmão(ã)', 'Outro'].map(x => <option key={x} value={x}>{t(x)}</option>)}</select></PlainField>
      <PlainField label="Telefone do contato" id="emergency-phone"><input id="emergency-phone" type="tel" className="text-input" disabled={!draft.emergencyWanted} value={draft.emergencyPhone || ''} onChange={e => update('emergencyPhone', e.target.value)} /></PlainField>
    </div>
    <div className="subsection"><h3>{t("Médico pré-natalista")} <span className="optional">{t("(opcional)")}</span></h3>
      <PlainField label="Nome" id="prenatal-name"><input id="prenatal-name" className="text-input" value={draft.prenatalName || ''} onChange={e => update('prenatalName', e.target.value)} /></PlainField>
      <PlainField label="CRM" id="prenatal-crm"><input id="prenatal-crm" className="text-input" value={draft.prenatalCrm || ''} onChange={e => update('prenatalCrm', e.target.value)} /></PlainField>
      <PlainField label="Telefone ou local de atendimento" id="prenatal-contact"><input id="prenatal-contact" className="text-input" value={draft.prenatalContact || ''} onChange={e => update('prenatalContact', e.target.value)} /></PlainField>
    </div>
    <Choices legend="Tipo de pré-natal *" options={['Risco habitual', 'Alto risco']} value={draft.risk} onChange={v => update('risk', v)} columns={2} />
    <Choices legend="Onde faz o pré-natal (opcional)" options={['SUS (UBS)', 'Plano de saúde', 'Particular']} value={draft.prenatalPlace} onChange={v => update('prenatalPlace', v)} />
  </>

  if (step === 2) return <>
    <p className="help-text mb-4">{t("Digite a quantidade exata. Informe 0 se não teve parto normal ou cesárea.")}</p>
    <CountField id="pregnancies" label="Quantas gestações você já teve, contando a atual? *" value={draft.pregnancies ?? 1} min={1} onChange={v => update('pregnancies', v)} />
    <Choices legend="Você já teve alguma gravidez que terminou em aborto ou perda gestacional?" options={['Não', 'Sim']} value={hadLoss ? 'Sim' : 'Não'} onChange={v => {
      const hadLoss = v === 'Sim'
      setDraft(prev => ({ ...prev, hadLoss, losses: hadLoss ? prev.losses || 1 : 0 }))
      if (hadLoss) requestAnimationFrame(() => document.getElementById('losses')?.focus())
    }} columns={2} />
    {hadLoss && <div className="conditional revealed">
      <CountField id="losses" label="Quantas perdas gestacionais? *" value={draft.losses} min={1} onChange={v => update('losses', v)} />
    </div>}
    <CountField id="vaginal" label="Quantas vezes você teve parto normal?" value={draft.vaginal ?? 0} onChange={v => update('vaginal', v)} />
    <CountField id="cesareans" label="Quantas vezes você teve cesárea?" value={draft.cesareans ?? 0} onChange={v => update('cesareans', v)} />
    <Choices legend="Esta gestação é de um bebê só ou de mais de um?" options={['Um bebê', 'Gêmeos ou mais']} value={draft.babies === 'multiple' ? 'Gêmeos ou mais' : 'Um bebê'} onChange={v => focusAfter('babies', v === 'Gêmeos ou mais' ? 'multiple' : 'single', 'baby-count')} />
    {draft.babies === 'multiple' && <div className="conditional revealed surface"><h3 className="font-bold">{t("Gestação múltipla")}</h3>
      <fieldset id="baby-count" tabIndex={-1}><legend className="field-label">{t("Número de bebês")}</legend><div className="chip-row">{[2,3,4].map(n => <button key={n} type="button" className={`chip ${draft.babyCount === n ? 'selected' : ''}`} aria-pressed={draft.babyCount === n} onClick={() => update('babyCount', n)}>{n === 4 ? '4+' : n}</button>)}</div></fieldset>
      <PlainField label="Tipo de placenta" id="placenta"><select id="placenta" className="select-input" value={draft.placenta || ''} onChange={e => update('placenta', e.target.value)}><option value="">{t("Escolha")}</option><option value="Uma placenta (monocoriônica)">{t("Uma placenta (monocoriônica)")}</option><option value="Duas ou mais placentas (dicoriônica)">{t("Duas ou mais placentas (dicoriônica)")}</option><option value="Não sei informar">{t("Não sei informar")}</option></select></PlainField>
      <p className="field-help">{t("Confira o tipo no laudo do ultrassom. Se não encontrar, escolha “Não sei informar”.")}</p>
    </div>}
    <Notice icon={ClipboardList}>{t('Gestações')}: {draft.pregnancies === '' ? '—' : draft.pregnancies} · {t('Partos normais')}: {draft.vaginal === '' ? '—' : draft.vaginal ?? 0} · {t('Cesáreas')}: {draft.cesareans === '' ? '—' : draft.cesareans ?? 0} · {t('Perdas')}: {draft.losses === '' ? '—' : draft.losses ?? 0}</Notice>
  </>

  if (step === 3) {
    const ig = gestationalAge(draft)
    return <>
      <Choices legend="Você sabe a data em que começou sua última menstruação?" options={['Sim, sei a data da última menstruação', 'Sim, sei a data e tenho ultrassonografia', 'Não sei / não lembro']} value={draft.igMode === 'ultrasound' ? 'Sim, sei a data e tenho ultrassonografia' : draft.igMode === 'dum' ? 'Sim, sei a data da última menstruação' : 'Não sei / não lembro'} onChange={v => update('igMode', v === 'Sim, sei a data e tenho ultrassonografia' ? 'ultrasound' : v === 'Sim, sei a data da última menstruação' ? 'dum' : 'unknown')} />
      {draft.igMode !== 'unknown' && <Field label="Data da última menstruação" id="last-period"><input id="last-period" type="date" max={localISO()} className="date-input" value={draft.lastPeriod || ''} onChange={e => update('lastPeriod', e.target.value)} /></Field>}
      {draft.igMode === 'ultrasound' && <div className="surface conditional revealed">
        <Field label="Data do primeiro ultrassom" id="us-date"><input id="us-date" type="date" max={localISO()} className="date-input" value={draft.ultrasoundDate || ''} onChange={e => update('ultrasoundDate', e.target.value)} /></Field>
        <p className="help-text">{t("Copie as semanas e os dias que aparecem no laudo, na data do exame.")}</p>
        <div className="option-grid two">
          <PlainField label="Semanas no exame" id="us-weeks"><select id="us-weeks" className="select-input" value={draft.ultrasoundWeeks ?? ''} onChange={e => update('ultrasoundWeeks', e.target.value === '' ? '' : Number(e.target.value))}><option value="">{t("Escolha")}</option>{Array.from({ length: 43 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></PlainField>
          <PlainField label="Dias no exame" id="us-days"><select id="us-days" className="select-input" value={draft.ultrasoundDays ?? ''} onChange={e => update('ultrasoundDays', e.target.value === '' ? '' : Number(e.target.value))}><option value="">{t("Escolha")}</option>{Array.from({ length: 7 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></PlainField>
        </div>
      </div>}
      {ig ? <Notice tone="success" icon={Baby}>{t('Hoje')}: <strong>{ig.weeks} {t('semanas e')} {ig.days} {t('dias')}</strong>. {t('Data provável do parto')}: {ig.dueDate}. {t('Base do cálculo')}: {t(ig.source)}.</Notice>
        : <Notice tone="warning">{t("Idade gestacional ainda não confirmada.")}</Notice>}
      <details className="help-text mt-3"><summary className="cursor-pointer">{t("Por que contamos em semanas?")}</summary>{t("Semanas e dias mostram com mais precisão a evolução da gestação. Meses têm durações diferentes.")}</details>
    </>
  }

  if (step === 4) return <>
    <fieldset aria-describedby="blood-help"><legend className="field-label">{t("Qual é seu tipo sanguíneo?")}</legend><p id="blood-help" className="field-help mt-1">{t("Use o tipo que aparece no seu exame, incluindo o sinal positivo (+) ou negativo (−). Se não souber, marque “Não sei”.")}</p><div className="option-grid three">{['A+','A−','B+','B−','AB+','AB−','O+','O−','Não sei'].map(type => <button type="button" key={type} className={`option-card center ${draft.blood === type ? 'selected' : ''}`} aria-pressed={draft.blood === type} onClick={() => update('blood', type)}>{t(type)}</button>)}</div></fieldset>
    {draft.blood?.includes('−') && <Notice>{t("Profissional: conferir informações relacionadas ao fator Rh negativo durante o atendimento.")}</Notice>}
  </>

  if (step === 5) return <>
    <p className="help-text">{t("Marque apenas o que se aplica a você. Se tiver dúvida, converse com seu pré-natalista.")}</p>
    {healthGroups.map(group => <div className="subsection" key={group.title}><h3>{t(group.title)}</h3>{group.items.map(([name, , hasDetail]) => <div key={name}>
      <CheckRow label={name} checked={draft.health?.includes(name)} onChange={() => toggleExclusive('health', name, ['Nenhuma dessas condições'])} />
      {hasDetail && draft.health?.includes(name) && <div className="other-option"><PlainField label="Qual?" id={`detail-${name}`}><input id={`detail-${name}`} className="text-input" value={draft.healthDetails?.[name] || ''} onChange={e => setDraft(prev => ({ ...prev, healthDetails: { ...prev.healthDetails, [name]: e.target.value } }))} /></PlainField></div>}
    </div>)}</div>)}
    <OtherOption group="health" draft={draft} onText={update} onToggle={() => toggleExclusive('health', 'Outro', ['Nenhuma dessas condições'])} />
    <CheckRow label="Nenhuma dessas condições" checked={draft.health?.includes('Nenhuma dessas condições')} onChange={() => toggleExclusive('health', 'Nenhuma dessas condições', ['Nenhuma dessas condições'])} />
  </>

  if (step === 6) return <>
    <Accordion title="Infecções" count={(draft.infections || []).filter(x => !['Nenhuma dessas condições', 'Não sei informar'].includes(x)).length}>
      {infectionOptions.filter(name => name !== otherOptions.infections.legacy).map(name => <CheckRow key={name} label={name} checked={draft.infections?.includes(name)} onChange={() => toggleExclusive('infections', name, ['Nenhuma dessas condições','Não sei informar'])} />)}
      <OtherOption group="infections" draft={draft} onText={update} onToggle={() => toggleExclusive('infections', 'Outro', ['Nenhuma dessas condições', 'Não sei informar'])} />
      {['Nenhuma dessas condições','Não sei informar'].map(name => <CheckRow key={name} label={name} checked={draft.infections?.includes(name)} onChange={() => toggleExclusive('infections', name, ['Nenhuma dessas condições','Não sei informar'])} />)}
    </Accordion>
    {allowConfidential && <section className="surface"><p className="flex items-center gap-2 font-bold"><LockKeyhole size={20} /> {t("Informação sigilosa")}</p><p className="help-text mt-2">{t("Só profissionais que você autorizar a ver dados sigilosos poderão ver.")}</p>
      <PlainField label="HIV" id="hiv"><select id="hiv" className="select-input" value={draft.hiv || 'Não informado'} onChange={e => update('hiv', e.target.value)}><option value="Não informado">{t("Não informado")}</option><option value="Sim">{t("Sim")}</option><option value="Não">{t("Não")}</option></select></PlainField>
    </section>}
  </>

  if (step === 7) return <Accordion title="Gestações anteriores: fatos importantes" count={(draft.history || []).filter(x => !['Nenhuma dessas condições','Não sei informar'].includes(x)).length}>
    <p className="field-help">{t("Marque os itens registrados na sua ficha ou informados no atendimento. Use “Não sei informar” se tiver dúvida.")}</p>
    {historyOptions.map(([name]) => <CheckRow key={name} label={name} checked={draft.history?.includes(name)} onChange={() => toggleExclusive('history', name, ['Nenhuma dessas condições','Não sei informar'])} />)}
    <OtherOption group="history" draft={draft} onText={update} onToggle={() => toggleExclusive('history', 'Outro', ['Nenhuma dessas condições', 'Não sei informar'])} />
    {['Nenhuma dessas condições','Não sei informar'].map(name => <CheckRow key={name} label={name} checked={draft.history?.includes(name)} onChange={() => toggleExclusive('history', name, ['Nenhuma dessas condições','Não sei informar'])} />)}
  </Accordion>

  if (step === 8) return <>
    <Choices legend="Você tem alergias conhecidas?" options={['Não tenho alergias conhecidas', 'Tenho alergia a medicamentos', 'Tenho alergia a alimentos ou outras substâncias', 'Não sei informar']} value={draft.allergyKind === 'none' ? 'Não tenho alergias conhecidas' : draft.allergyKind === 'medication' ? 'Tenho alergia a medicamentos' : draft.allergyKind === 'other' ? 'Tenho alergia a alimentos ou outras substâncias' : 'Não sei informar'} onChange={v => update('allergyKind', v.startsWith('Não tenho') ? 'none' : v.includes('medicamentos') ? 'medication' : v.includes('alimentos') ? 'other' : 'unknown')} />
    {draft.allergyKind === 'medication' && <div className="conditional revealed">
      {(draft.drugAllergies || []).map((item, i) => <section className="surface" key={item.id}><div className="flex items-center justify-between"><strong>{t("Medicamento")} {i+1}</strong><button type="button" className="text-action" onClick={() => setList('drugAllergies', draft.drugAllergies.filter(x => x.id !== item.id))}>{t("Remover")}</button></div>
        <Field label="Nome do medicamento" id={`allergy-${item.id}`}><input id={`allergy-${item.id}`} className="text-input" value={item.name || ''} onChange={e => setAllergy(item.id, 'name', e.target.value)} /></Field>
        <PlainField label="Que reação você teve?" id={`reaction-${item.id}`}><select id={`reaction-${item.id}`} className="select-input" value={item.reaction || ''} onChange={e => setAllergy(item.id, 'reaction', e.target.value)}><option value="">{t("Escolha")}</option>{['Coceira ou manchas na pele','Inchaço no rosto ou na garganta','Falta de ar','Desmaio','Outra'].map(x => <option key={x} value={x}>{t(x)}</option>)}</select></PlainField>
        {item.reaction === 'Outra' && <PlainField label="Qual reação?" id={`other-reaction-${item.id}`}><input id={`other-reaction-${item.id}`} className="text-input" value={item.otherReaction || ''} onChange={e => setAllergy(item.id, 'otherReaction', e.target.value)} /></PlainField>}
      </section>)}
      <button type="button" className="secondary wide" onClick={() => setList('drugAllergies', [...(draft.drugAllergies || []), { id: uid(), name: '', reaction: '', otherReaction: '' }])}><Plus size={19} /> {t("Adicionar medicamento")}</button>
    </div>}
    {draft.allergyKind === 'other' && <PlainField label="Qual alimento ou substância?" id="other-allergy"><input id="other-allergy" className="text-input" value={draft.otherAllergy || ''} onChange={e => update('otherAllergy', e.target.value)} /></PlainField>}
  </>

  return <Accordion title="Remédios que uso" count={draft.medicines?.length || 0}>
    {!draft.medicines?.length && <div className="empty-state"><strong>{t("Você ainda não adicionou remédios.")}</strong>{t("Adicione o primeiro, se usar algum.")}</div>}
    {(draft.medicines || []).map((item, i) => <section className="surface" key={item.id}><div className="flex items-center justify-between"><strong>{t("Remédio")} {i+1}</strong><button type="button" className="text-action" onClick={() => onRemoveMedicine(item)}>{t("Remover")}</button></div>
      <Field label="Nome do medicamento" id={`medicine-${item.id}`}><input id={`medicine-${item.id}`} className="text-input" value={item.name || ''} onChange={e => setMedicine(item.id, 'name', e.target.value)} /></Field>
      <MedicineDoseField medicine={item} onChange={changes => updateMedicine(item.id, changes)} />
      <PlainField label="Frequência" id={`frequency-${item.id}`}><select id={`frequency-${item.id}`} className="select-input" value={item.frequency || ''} onChange={e => setMedicine(item.id, 'frequency', e.target.value)}><option value="">{t("Escolha")}</option>{['1 vez ao dia','2 vezes ao dia','3 vezes ao dia','Quando precisar','Outra'].map(x => <option key={x} value={x}>{t(x)}</option>)}</select></PlainField>
      <PlainField label="Foto da receita (opcional)" id={`photo-${item.id}`}><FileInput id={`photo-${item.id}`} accept="image/*" fileName={item.photo} onChange={e => setMedicine(item.id, 'photo', e.target.files?.[0]?.name || null)} /><small>{t("Tirar foto ou escolher arquivo")}</small></PlainField>
      {item.photo && <p className="help-text">{t('Foto selecionada')}: {item.photo}</p>}
    </section>)}
    <button type="button" className="secondary wide" onClick={() => setList('medicines', [...(draft.medicines || []), { id: uid(), name: '', dose: '', frequency: '', photo: null }])}><Plus size={19} /> {t("Adicionar remédio")}</button>
    {onUndoMedicine && <p className="sr-only">{t("É possível desfazer a remoção pelo aviso que aparece na base.")}</p>}
  </Accordion>
}

export const stepTitles = ['Identificação', 'Gestação e histórico', 'Idade gestacional', 'Tipo sanguíneo', 'Problemas de saúde', 'Infecções', 'Gestações anteriores', 'Alergias', 'Remédios que uso']
