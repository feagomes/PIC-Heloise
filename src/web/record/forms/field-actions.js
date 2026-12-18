import { otherOptions } from '../options.js'
export function fieldActions(draft, setDraft) {
  function update(key, value) {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }))
  }
  function focusAfter(key, value, id) {
    update(key, value)
    if (value) requestAnimationFrame(() => document.getElementById(id)?.focus())
  }
  function toggleExclusive(key, name, exclusive) {
    const legacy = otherOptions[key]?.legacy
    const current = (draft[key] || []).map((item) => (item === legacy ? 'Outro' : item))
    if (current.includes(name)) {
      update(
        key,
        current.filter((item) => item !== name),
      )
      return
    }
    const selected = exclusive.includes(name)
      ? [name]
      : [...current.filter((item) => !exclusive.includes(item)), name]
    update(key, selected)
    if (name.startsWith('Outra'))
      requestAnimationFrame(() => document.getElementById('detail-' + name)?.focus())
  }
  return {
    update,
    focusAfter,
    toggleExclusive,
  }
}
