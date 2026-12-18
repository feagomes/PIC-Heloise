import { Panel, EmptyState, HelpText, SplitLayout } from '../../ui/layout.jsx'
import { Box, Button, Typography } from '@mui/material'
import { Choices, Field, PlainField, SelectInput, TextInput, FileInput } from '../../ui/forms.jsx'
import { useInterfaceText } from '../../ui/language.jsx'
import { Plus } from 'lucide-react'
import { uid } from '../../../shared.js'
import { fieldActions } from './field-actions.js'
import { Accordion } from '../../ui/accordion.jsx'
import { doseFields, doseUnits } from '../options.js'
export function AllergyFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update } = fieldActions(draft, setDraft)
  const setAllergy = (id, key, value) =>
    update(
      'drugAllergies',
      (draft.drugAllergies || []).map((item) =>
        item.id === id
          ? {
              ...item,
              [key]: value,
            }
          : item,
      ),
    )
  return (
    <>
      <Choices
        legend="Você tem alergias conhecidas?"
        options={[
          'Não tenho alergias conhecidas',
          'Tenho alergia a medicamentos',
          'Tenho alergia a alimentos ou outras substâncias',
          'Não sei informar',
        ]}
        value={
          draft.allergyKind === 'none'
            ? 'Não tenho alergias conhecidas'
            : draft.allergyKind === 'medication'
              ? 'Tenho alergia a medicamentos'
              : draft.allergyKind === 'other'
                ? 'Tenho alergia a alimentos ou outras substâncias'
                : 'Não sei informar'
        }
        onChange={(v) =>
          update(
            'allergyKind',
            v.startsWith('Não tenho')
              ? 'none'
              : v.includes('medicamentos')
                ? 'medication'
                : v.includes('alimentos')
                  ? 'other'
                  : 'unknown',
          )
        }
      />
      {draft.allergyKind === 'medication' && (
        <div>
          {(draft.drugAllergies || []).map((item, i) => (
            <Panel key={item.id} component="section">
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <strong>
                  {t('Medicamento')} {i + 1}
                </strong>
                <Button
                  type="button"
                  onClick={() =>
                    update(
                      'drugAllergies',
                      draft.drugAllergies.filter((x) => x.id !== item.id),
                    )
                  }
                >
                  {t('Remover')}
                </Button>
              </Box>
              <Field label="Nome do medicamento" id={`allergy-${item.id}`}>
                <TextInput
                  id={`allergy-${item.id}`}
                  value={item.name || ''}
                  onChange={(e) => setAllergy(item.id, 'name', e.target.value)}
                />
              </Field>
              <PlainField label="Que reação você teve?" id={`reaction-${item.id}`}>
                <SelectInput
                  id={`reaction-${item.id}`}
                  value={item.reaction || ''}
                  onChange={(e) => setAllergy(item.id, 'reaction', e.target.value)}
                >
                  <option value="">{t('Escolha')}</option>
                  {[
                    'Coceira ou manchas na pele',
                    'Inchaço no rosto ou na garganta',
                    'Falta de ar',
                    'Desmaio',
                    'Outra',
                  ].map((x) => (
                    <option key={x} value={x}>
                      {t(x)}
                    </option>
                  ))}
                </SelectInput>
              </PlainField>
              {item.reaction === 'Outra' && (
                <PlainField label="Qual reação?" id={`other-reaction-${item.id}`}>
                  <TextInput
                    id={`other-reaction-${item.id}`}
                    value={item.otherReaction || ''}
                    onChange={(e) => setAllergy(item.id, 'otherReaction', e.target.value)}
                  />
                </PlainField>
              )}
            </Panel>
          ))}
          <Button
            type="button"
            onClick={() =>
              update('drugAllergies', [
                ...(draft.drugAllergies || []),
                {
                  id: uid(),
                  name: '',
                  reaction: '',
                  otherReaction: '',
                },
              ])
            }
            variant="outlined"
            fullWidth
          >
            <Plus size={19} /> {t('Adicionar medicamento')}
          </Button>
        </div>
      )}
      {draft.allergyKind === 'other' && (
        <PlainField label="Qual alimento ou substância?" id="other-allergy">
          <TextInput
            id="other-allergy"
            value={draft.otherAllergy || ''}
            onChange={(e) => update('otherAllergy', e.target.value)}
          />
        </PlainField>
      )}
    </>
  )
}
export function MedicineFields({ draft, setDraft, onRemoveMedicine }) {
  const t = useInterfaceText()
  const { update } = fieldActions(draft, setDraft)
  const updateMedicine = (id, changes) =>
    update(
      'medicines',
      (draft.medicines || []).map((item) =>
        item.id === id
          ? {
              ...item,
              ...changes,
            }
          : item,
      ),
    )
  const setMedicine = (id, key, value) =>
    updateMedicine(id, {
      [key]: value,
    })
  return (
    <Accordion title="Remédios que uso" count={draft.medicines?.length || 0}>
      {!draft.medicines?.length && (
        <EmptyState>
          <strong>{t('Você ainda não adicionou remédios.')}</strong>
          {t('Adicione o primeiro, se usar algum.')}
        </EmptyState>
      )}
      {(draft.medicines || []).map((item, i) => (
        <Panel key={item.id} component="section">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <strong>
              {t('Remédio')} {i + 1}
            </strong>
            <Button type="button" onClick={() => onRemoveMedicine(item)}>
              {t('Remover')}
            </Button>
          </Box>
          <Field label="Nome do medicamento" id={`medicine-${item.id}`}>
            <TextInput
              id={`medicine-${item.id}`}
              value={item.name || ''}
              onChange={(e) => setMedicine(item.id, 'name', e.target.value)}
            />
          </Field>
          <MedicineDoseField medicine={item} onChange={(changes) => updateMedicine(item.id, changes)} />
          <PlainField label="Frequência" id={`frequency-${item.id}`}>
            <SelectInput
              id={`frequency-${item.id}`}
              value={item.frequency || ''}
              onChange={(e) => setMedicine(item.id, 'frequency', e.target.value)}
            >
              <option value="">{t('Escolha')}</option>
              {['1 vez ao dia', '2 vezes ao dia', '3 vezes ao dia', 'Quando precisar', 'Outra'].map((x) => (
                <option key={x} value={x}>
                  {t(x)}
                </option>
              ))}
            </SelectInput>
          </PlainField>
          <PlainField label="Foto da receita (opcional)" id={`photo-${item.id}`}>
            <FileInput
              id={`photo-${item.id}`}
              accept="image/*"
              fileName={item.photo}
              onChange={(e) => setMedicine(item.id, 'photo', e.target.files?.[0]?.name || null)}
            />
            <small>{t('Tirar foto ou escolher arquivo')}</small>
          </PlainField>
          {item.photo && (
            <HelpText>
              {t('Foto selecionada')}: {item.photo}
            </HelpText>
          )}
        </Panel>
      ))}
      <Button
        type="button"
        onClick={() =>
          update('medicines', [
            ...(draft.medicines || []),
            {
              id: uid(),
              name: '',
              dose: '',
              frequency: '',
              photo: null,
            },
          ])
        }
        variant="outlined"
        fullWidth
      >
        <Plus size={19} /> {t('Adicionar remédio')}
      </Button>
    </Accordion>
  )
}
export function MedicineDoseField({ medicine, onChange }) {
  const t = useInterfaceText()
  const { amount, unit, other } = doseFields(medicine)
  const { id } = medicine
  const update = (changes) =>
    onChange({
      doseAmount: amount,
      doseUnit: unit,
      otherDoseUnit: other,
      ...changes,
    })
  return (
    <Box
      component="fieldset"
      sx={{
        mt: 2,
      }}
    >
      <Typography
        component="legend"
        sx={{
          fontWeight: 700,
        }}
      >
        {t('Dose')}{' '}
        <Typography
          component="span"
          sx={{
            color: 'text.secondary',
            fontWeight: 400,
          }}
        >
          {t('(opcional)')}
        </Typography>
      </Typography>
      <HelpText id={`dose-help-${id}`}>
        {t('Copie o valor e a unidade da receita. Se apagar a dose, limpe também a unidade.')}
      </HelpText>
      <SplitLayout columns="minmax(0, 1fr) minmax(0, 1.6fr)">
        <PlainField id={`dose-${id}`} label="Valor da dose">
          <TextInput
            id={`dose-${id}`}
            inputMode="decimal"
            aria-describedby={`dose-help-${id}`}
            value={amount}
            onChange={(e) =>
              update({
                doseAmount: e.target.value,
              })
            }
          />
        </PlainField>
        <PlainField id={`dose-unit-${id}`} label="Unidade da dose">
          <SelectInput
            id={`dose-unit-${id}`}
            value={unit}
            onChange={(e) =>
              update({
                doseUnit: e.target.value,
                otherDoseUnit: '',
              })
            }
          >
            <option value="">{t('Escolha')}</option>
            {Object.entries(doseUnits).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
            <option value="other">{t('Outra unidade')}</option>
          </SelectInput>
        </PlainField>
      </SplitLayout>
      {unit === 'other' && (
        <Field id={`other-unit-${id}`} label="Unidade indicada na receita">
          <TextInput
            id={`other-unit-${id}`}
            value={other}
            maxLength={40}
            onChange={(e) =>
              update({
                otherDoseUnit: e.target.value,
              })
            }
          />
        </Field>
      )}
    </Box>
  )
}
