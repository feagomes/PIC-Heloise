import { HelpText, Panel } from '../../ui/layout.jsx'
import { Typography, Box } from '@mui/material'
import { ChoiceGrid, OptionButton, CheckRow, PlainField, TextInput, SelectInput } from '../../ui/forms.jsx'
import { Notice } from '../../ui/feedback.jsx'
import { useInterfaceText } from '../../ui/language.jsx'
import { fieldActions } from './field-actions.js'
import { healthGroups, infectionOptions, historyOptions } from '../../../shared.js'
import { Accordion } from '../../ui/accordion.jsx'
import { LockKeyhole } from 'lucide-react'
import { otherOptions, selectedOther } from '../options.js'
export function BloodTypeFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update } = fieldActions(draft, setDraft)
  return (
    <>
      <fieldset aria-describedby="blood-help">
        <Typography
          component="legend"
          sx={{
            fontWeight: 700,
          }}
        >
          {t('Qual é seu tipo sanguíneo?')}
        </Typography>
        <HelpText
          id="blood-help"
          sx={{
            mt: 0.5,
          }}
        >
          {t(
            'Use o tipo que aparece no seu exame, incluindo o sinal positivo (+) ou negativo (−). Se não souber, marque “Não sei”.',
          )}
        </HelpText>
        <ChoiceGrid columns={3}>
          {['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'Não sei'].map((type) => (
            <OptionButton
              type="button"
              key={type}
              aria-pressed={draft.blood === type}
              onClick={() => update('blood', type)}
              center
              selected={draft.blood === type}
            >
              {t(type)}
            </OptionButton>
          ))}
        </ChoiceGrid>
      </fieldset>
      {draft.blood?.includes('−') && (
        <Notice>
          {t('Profissional: conferir informações relacionadas ao fator Rh negativo durante o atendimento.')}
        </Notice>
      )}
    </>
  )
}
export function HealthFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update, toggleExclusive } = fieldActions(draft, setDraft)
  return (
    <>
      <HelpText>
        {t('Marque apenas o que se aplica a você. Se tiver dúvida, converse com seu pré-natalista.')}
      </HelpText>
      {healthGroups.map((group) => (
        <Box
          key={group.title}
          sx={{
            mt: 3,
            pb: 1,
            pt: 2,
            borderTop: 1,
            borderColor: 'divider',
            '& h3': {
              mb: 1,
            },
          }}
        >
          <h3>{t(group.title)}</h3>
          {group.items.map(([name, , hasDetail]) => (
            <div key={name}>
              <CheckRow
                label={name}
                checked={draft.health?.includes(name)}
                onChange={() => toggleExclusive('health', name, ['Nenhuma dessas condições'])}
              />
              {hasDetail && draft.health?.includes(name) && (
                <Box
                  sx={{
                    pl: 2,
                    borderLeft: 2,
                    borderColor: 'divider',
                  }}
                >
                  <PlainField label="Qual?" id={`detail-${name}`}>
                    <TextInput
                      id={`detail-${name}`}
                      value={draft.healthDetails?.[name] || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          healthDetails: {
                            ...prev.healthDetails,
                            [name]: e.target.value,
                          },
                        }))
                      }
                    />
                  </PlainField>
                </Box>
              )}
            </div>
          ))}
        </Box>
      ))}
      <OtherOption
        group="health"
        draft={draft}
        onText={update}
        onToggle={() => toggleExclusive('health', 'Outro', ['Nenhuma dessas condições'])}
      />
      <CheckRow
        label="Nenhuma dessas condições"
        checked={draft.health?.includes('Nenhuma dessas condições')}
        onChange={() => toggleExclusive('health', 'Nenhuma dessas condições', ['Nenhuma dessas condições'])}
      />
    </>
  )
}
export function InfectionFields({ draft, setDraft, allowConfidential }) {
  const t = useInterfaceText()
  const { update, toggleExclusive } = fieldActions(draft, setDraft)
  return (
    <>
      <Accordion
        title="Infecções"
        count={
          (draft.infections || []).filter(
            (x) => !['Nenhuma dessas condições', 'Não sei informar'].includes(x),
          ).length
        }
      >
        {infectionOptions
          .filter((name) => name !== otherOptions.infections.legacy)
          .map((name) => (
            <CheckRow
              key={name}
              label={name}
              checked={draft.infections?.includes(name)}
              onChange={() =>
                toggleExclusive('infections', name, ['Nenhuma dessas condições', 'Não sei informar'])
              }
            />
          ))}
        <OtherOption
          group="infections"
          draft={draft}
          onText={update}
          onToggle={() =>
            toggleExclusive('infections', 'Outro', ['Nenhuma dessas condições', 'Não sei informar'])
          }
        />
        {['Nenhuma dessas condições', 'Não sei informar'].map((name) => (
          <CheckRow
            key={name}
            label={name}
            checked={draft.infections?.includes(name)}
            onChange={() =>
              toggleExclusive('infections', name, ['Nenhuma dessas condições', 'Não sei informar'])
            }
          />
        ))}
      </Accordion>
      {allowConfidential && (
        <Panel component="section">
          <Box
            component="p"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontWeight: 700,
            }}
          >
            <LockKeyhole size={20} /> {t('Informação sigilosa')}
          </Box>
          <HelpText
            sx={{
              mt: 1,
            }}
          >
            {t('Só profissionais que você autorizar a ver dados sigilosos poderão ver.')}
          </HelpText>
          <PlainField label="HIV" id="hiv">
            <SelectInput
              id="hiv"
              value={draft.hiv || 'Não informado'}
              onChange={(e) => update('hiv', e.target.value)}
            >
              <option value="Não informado">{t('Não informado')}</option>
              <option value="Sim">{t('Sim')}</option>
              <option value="Não">{t('Não')}</option>
            </SelectInput>
          </PlainField>
        </Panel>
      )}
    </>
  )
}
export function PastPregnancyFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update, toggleExclusive } = fieldActions(draft, setDraft)
  return (
    <Accordion
      title="Gestações anteriores: fatos importantes"
      count={
        (draft.history || []).filter((x) => !['Nenhuma dessas condições', 'Não sei informar'].includes(x))
          .length
      }
    >
      <HelpText>
        {t(
          'Marque os itens registrados na sua ficha ou informados no atendimento. Use “Não sei informar” se tiver dúvida.',
        )}
      </HelpText>
      {historyOptions.map(([name]) => (
        <CheckRow
          key={name}
          label={name}
          checked={draft.history?.includes(name)}
          onChange={() =>
            toggleExclusive('history', name, ['Nenhuma dessas condições', 'Não sei informar'])
          }
        />
      ))}
      <OtherOption
        group="history"
        draft={draft}
        onText={update}
        onToggle={() =>
          toggleExclusive('history', 'Outro', ['Nenhuma dessas condições', 'Não sei informar'])
        }
      />
      {['Nenhuma dessas condições', 'Não sei informar'].map((name) => (
        <CheckRow
          key={name}
          label={name}
          checked={draft.history?.includes(name)}
          onChange={() =>
            toggleExclusive('history', name, ['Nenhuma dessas condições', 'Não sei informar'])
          }
        />
      ))}
    </Accordion>
  )
}
export function OtherOption({ group, draft, onToggle, onText }) {
  const { detail, label } = otherOptions[group]
  const id = `other-${group}`
  const checked = selectedOther(draft, group)
  return (
    <>
      <CheckRow
        label="Outro"
        checked={checked}
        onChange={() => {
          onToggle()
          if (!checked) requestAnimationFrame(() => document.getElementById(id)?.focus())
        }}
      />
      {checked && (
        <Box
          sx={{
            pl: 2,
            borderLeft: 2,
            borderColor: 'divider',
          }}
        >
          <PlainField id={id} label={label}>
            <TextInput
              id={id}
              maxLength={200}
              value={draft[detail] || ''}
              onChange={(e) => onText(detail, e.target.value)}
            />
          </PlainField>
        </Box>
      )}
    </>
  )
}
