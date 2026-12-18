import { useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  OutlinedInput,
  Select,
  ToggleButton,
  Typography,
} from '@mui/material'
import { useInterfaceText } from './language.jsx'
import { Notice } from './feedback.jsx'
const hiddenInput = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
}
export function Field({ label, optional, id, help, error, children, sx }) {
  const t = useInterfaceText()
  return (
    <FormControl
      fullWidth
      error={Boolean(error)}
      sx={[
        {
          my: 1.25,
          gap: 0.75,
        },
        sx,
      ]}
    >
      <FormLabel
        htmlFor={id}
        sx={{
          fontWeight: 700,
          color: optional ? 'text.secondary' : 'text.primary',
        }}
      >
        {t(label)}
        {optional ? ' (' + t('opcional') + ')' : ' *'}
      </FormLabel>
      {children}
      {help && <FormHelperText>{t(help)}</FormHelperText>}
      {error && <FormHelperText role="alert">{t(error)}</FormHelperText>}
    </FormControl>
  )
}
export function PlainField({ label, id, help, children }) {
  const t = useInterfaceText()
  return (
    <FormControl
      fullWidth
      sx={{
        my: 1.25,
        gap: 0.75,
      }}
    >
      <FormLabel
        htmlFor={id}
        sx={{
          color: 'text.primary',
          fontWeight: 700,
        }}
      >
        {t(label)}
      </FormLabel>
      {children}
      {help && <FormHelperText>{t(help)}</FormHelperText>}
    </FormControl>
  )
}
export function TextInput({
  inputMode,
  min,
  max,
  step,
  maxLength,
  minLength,
  inputProps,
  sx,
  'aria-describedby': describedBy,
  'aria-label': label,
  ...props
}) {
  return (
    <OutlinedInput
      {...props}
      fullWidth
      sx={sx}
      inputProps={{
        inputMode,
        min,
        max,
        step,
        maxLength,
        minLength,
        'aria-describedby': describedBy,
        'aria-label': label,
        ...inputProps,
      }}
    />
  )
}
export function SelectInput({ id, children, ...props }) {
  return (
    <Select
      native
      fullWidth
      {...props}
      inputProps={{
        id,
      }}
    >
      {children}
    </Select>
  )
}
export function ChoiceGrid({ columns = 1, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        display: 'grid',
        gap: 1.25,
        my: 1.5,
        gridTemplateColumns: 'repeat(' + columns + ', minmax(0, 1fr))',
      }}
    />
  )
}
export function OptionButton({ selected, center = false, sx, ...props }) {
  return (
    <ToggleButton
      value={props.value ?? ''}
      selected={selected}
      {...props}
      sx={[
        {
          width: '100%',
          minHeight: 56,
          gap: 1.25,
          justifyContent: center ? 'center' : 'flex-start',
          textAlign: center ? 'center' : 'left',
          bgcolor: 'background.paper',
          color: 'text.primary',
          lineHeight: 1.3,
          whiteSpace: 'normal',
          '&.Mui-selected': {
            bgcolor: 'pink',
            borderColor: 'primary.main',
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
export function Choices({ legend, options, value, onChange, columns = 1, hint }) {
  const t = useInterfaceText()
  return (
    <Box
      component="fieldset"
      sx={{
        my: 2.5,
      }}
    >
      <Typography
        component="legend"
        sx={{
          fontWeight: 700,
        }}
      >
        {t(legend)}
      </Typography>
      {hint && (
        <Typography
          color="text.secondary"
          variant="body2"
          sx={{
            mt: 0.5,
          }}
        >
          {t(hint)}
        </Typography>
      )}
      <ChoiceGrid columns={columns}>
        {options.map((option) => {
          const selected = value === option
          return (
            <OptionButton key={option} value={option} selected={selected} onClick={() => onChange(option)}>
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 20,
                  height: 20,
                  flex: 'none',
                  borderRadius: '50%',
                  border: '2px solid',
                  borderColor: 'primary.main',
                  bgcolor: selected ? 'primary.main' : 'transparent',
                  boxShadow: selected ? 'inset 0 0 0 3px white' : undefined,
                }}
              />
              {t(option)}
            </OptionButton>
          )
        })}
      </ChoiceGrid>
    </Box>
  )
}
export function CountField({ id, label, value, onChange, min = 0 }) {
  return (
    <PlainField id={id} label={label}>
      <TextInput
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        step={1}
        value={value}
        onChange={(event) => onChange(event.target.value === '' ? '' : event.target.valueAsNumber)}
        sx={{
          maxWidth: '9rem',
        }}
      />
    </PlainField>
  )
}
export function CheckRow({ label, checked, onChange, disabled = false }) {
  const t = useInterfaceText()
  return (
    <FormControlLabel
      disabled={disabled}
      control={<Checkbox checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} />}
      label={t(label)}
      sx={{
        mx: 0,
        py: 0.25,
        minHeight: 50,
        width: '100%',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    />
  )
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
    setError(
      validity.valueMissing
        ? 'Preencha os campos obrigatórios.'
        : validity.typeMismatch
          ? 'Informe um e-mail válido.'
          : validity.tooShort
            ? 'Use pelo menos 6 caracteres.'
            : validity.rangeOverflow || validity.rangeUnderflow || validity.badInput
              ? 'Confira o valor ou a data informada.'
              : 'Confira o valor deste campo.',
    )
  }
  return (
    <Box
      component="form"
      {...props}
      onInvalid={showError}
      onInput={(event) => {
        setError('')
        onInput?.(event)
      }}
      onSubmit={(event) => {
        setError('')
        onSubmit(event)
      }}
    >
      {error && <Notice tone="error">{t(error)}</Notice>}
      {children}
    </Box>
  )
}
export function FileInput({ fileName, ...props }) {
  const t = useInterfaceText()
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1.5,
        overflowWrap: 'anywhere',
      }}
    >
      <Button
        component="label"
        variant="outlined"
        sx={{
          '&:focus-within': {
            outline: '3px solid',
            outlineColor: 'primary.dark',
          },
        }}
      >
        {t('Escolher arquivo')}
        <Box component="input" type="file" {...props} sx={hiddenInput} />
      </Button>
      <Typography color="text.secondary" variant="body2">
        {fileName || t('Nenhum arquivo selecionado')}
      </Typography>
    </Box>
  )
}
