import { useInterfaceText } from './language.jsx'
import { useEffect, useRef, useState } from 'react'
import { AlertCircle, AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, Monitor, Smartphone } from 'lucide-react'

export function ScreenHeader({ title, subtitle, onBack, action, translateTitle = true }) {
  const t = useInterfaceText()
  return <header className="topbar">
    {onBack && <button className="icon-button" aria-label={t('Voltar')} onClick={onBack}><ArrowLeft size={23} /></button>}
    <div className="min-w-0 flex-1"><h1 tabIndex={-1}>{translateTitle ? t(title) : title}</h1>{subtitle && <p className="subheading">{subtitle}</p>}</div>
    {action}
  </header>
}

export function Notice({ tone = 'info', icon: Icon = AlertCircle, children }) {
  return <div className={`inline-notice ${tone}`} role={tone === 'error' ? 'alert' : 'status'}><Icon size={18} aria-hidden="true" /><span>{children}</span></div>
}

export function ConfirmationDialog({ modal, onClose }) {
  const t = useInterfaceText()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return <dialog ref={ref} className="sheet-backdrop" role="alertdialog" aria-labelledby="confirm-title" aria-describedby="confirm-body"
    onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="sheet">
      <h2 id="confirm-title">{t(modal.title)}</h2>
      <p id="confirm-body" className="mb-5">{t(modal.body)}</p>
      <div className="button-row">
        <button className="secondary" onClick={onClose}>{t('Cancelar')}</button>
        <button className="danger-button" onClick={modal.action}>{t(modal.confirm)}</button>
      </div>
    </div>
  </dialog>
}

export function Field({ label, optional, id, help, error, children }) {
  const t = useInterfaceText()
  return <div className="form-field">
    <label htmlFor={id} className={optional ? 'optional' : ''}>{t(label)}{optional ? ` (${t('opcional')})` : ' *'}</label>
    {children}
    {help && <small>{t(help)}</small>}
    {error && <p className="field-error" role="alert">{t(error)}</p>}
  </div>
}

export function PlainField({ label, id, help, children }) {
  const t = useInterfaceText()
  return <div className="form-field"><label htmlFor={id}>{t(label)}</label>{children}{help && <small>{t(help)}</small>}</div>
}

export function Choices({ legend, options, value, onChange, columns = 1, hint }) {
  const t = useInterfaceText()
  return <fieldset className="my-5"><legend className="field-label">{t(legend)}</legend>{hint && <p className="field-help mt-1">{t(hint)}</p>}
    <div className={`option-grid ${columns === 2 ? 'two' : columns === 3 ? 'three' : ''}`}>
      {options.map(option => <button key={option} type="button" className={`option-card ${value === option ? 'selected' : ''}`} aria-pressed={value === option} onClick={() => onChange(option)}><span className="choice-dot" aria-hidden="true" />{t(option)}</button>)}
    </div>
  </fieldset>
}

export function CountField({ id, label, value, onChange, min = 0 }) {
  return <PlainField id={id} label={label}>
    <input id={id} type="number" inputMode="numeric" min={min} step="1" className="text-input count-input" value={value} onChange={e => onChange(e.target.value === '' ? '' : e.target.valueAsNumber)} />
  </PlainField>
}

export function CheckRow({ label, checked, onChange, disabled = false }) {
  const t = useInterfaceText()
  return <label className="checkbox-row"><input type="checkbox" checked={Boolean(checked)} disabled={disabled} onChange={e => onChange(e.target.checked)} /><span>{t(label)}</span></label>
}

export function Accordion({ title, count, children, defaultOpen = false }) {
  const t = useInterfaceText()
  const [open, setOpen] = useState(defaultOpen)
  return <section className="surface slim">
    <button type="button" className="accordion-trigger" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span>{t(title)}{count !== undefined && <small className="block">{count} {t(count === 1 ? 'marcado' : 'marcados')}</small>}</span>
      {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
    </button>
    {open && <div className="border-t pt-2" style={{ borderColor: 'var(--rosa-borda)' }}>{children}</div>}
  </section>
}

export function AlertLine({ level, label, text }) {
  const t = useInterfaceText()
  const Icon = level === 'green' ? CheckCircle2 : level === 'yellow' ? AlertCircle : AlertTriangle
  return <div className={`alert-line ${level}`}><Icon size={19} aria-hidden="true" /><span><strong>{t(label)}:</strong> {text}</span></div>
}

export function ViewSwitch({ mode, onToggle }) {
  const t = useInterfaceText()
  const web = mode === 'web'
  const Icon = web ? Smartphone : Monitor
  return <div className="view-switch-wrap">
    <span className="view-current" role="status" aria-live="polite">{t(web ? 'Visualização web' : 'Visualização celular')}</span>
    <button type="button" className="view-switch" onClick={onToggle}><Icon size={19} aria-hidden="true" />{t(web ? 'Ver versão celular' : 'Ver versão web')}</button>
  </div>
}

export function LocalizedForm({ children, onInput, onSubmit, ...props }) {
  const t = useInterfaceText()
  const [error, setError] = useState('')
  function showError(event) {
    event.preventDefault()
    const field = event.currentTarget.querySelector(':invalid')
    if (event.target !== field) return
    field.focus()
    const { validity } = field
    setError(validity.valueMissing ? 'Preencha os campos obrigatórios.' :
      validity.typeMismatch ? 'Informe um e-mail válido.' :
      validity.tooShort ? 'Use pelo menos 6 caracteres.' :
      validity.rangeOverflow || validity.rangeUnderflow || validity.badInput ? 'Confira o valor ou a data informada.' :
      'Confira o valor deste campo.')
  }

  return <form {...props} onInvalid={showError}
    onInput={event => { setError(''); onInput?.(event) }}
    onSubmit={event => { setError(''); onSubmit(event) }}>
    {error && <Notice tone="error">{t(error)}</Notice>}
    {children}
  </form>
}

export function FileInput({ fileName, ...props }) {
  const t = useInterfaceText()
  return <div className="text-input file-input">
    <input {...props} type="file" />
    <span aria-hidden="true">{t('Escolher arquivo')}</span>
    <span aria-hidden="true">{fileName || t('Nenhum arquivo selecionado')}</span>
  </div>
}
