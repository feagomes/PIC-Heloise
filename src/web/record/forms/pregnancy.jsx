import { HelpText, Panel } from '../../ui/layout.jsx'
import { Box, ToggleButton, Typography } from '@mui/material'
import {
  Choices,
  CountField,
  PlainField,
  SelectInput,
  ChoiceGrid,
  Field,
  TextInput,
} from '../../ui/forms.jsx'
import { Notice } from '../../ui/feedback.jsx'
import { useInterfaceText } from '../../ui/language.jsx'
import { ClipboardList, Baby } from 'lucide-react'
import { obstetricFields, gestationalAge, localISO } from '../../../shared.js'
import { fieldActions } from './field-actions.js'
import { Accordion } from '../../ui/accordion.jsx'
export function PregnancyFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update, focusAfter } = fieldActions(draft, setDraft)
  const { pregnancies, hadLoss, losses, vaginal, cesareans } = obstetricFields(draft)
  return (
    <>
      <HelpText
        sx={{
          mb: 2,
        }}
      >
        {t('Digite a quantidade exata. Informe 0 se não teve parto normal ou cesárea.')}
      </HelpText>
      <CountField
        id="pregnancies"
        label="Quantas gestações você já teve, contando a atual? *"
        value={pregnancies}
        min={1}
        onChange={(v) => update('pregnancies', v)}
      />
      <Choices
        legend="Você já teve alguma gravidez que terminou em aborto ou perda gestacional?"
        options={['Não', 'Sim']}
        value={hadLoss ? 'Sim' : 'Não'}
        onChange={(v) => {
          const hadLoss = v === 'Sim'
          setDraft((prev) => ({
            ...prev,
            hadLoss,
            losses: hadLoss ? prev.losses || 1 : 0,
          }))
          if (hadLoss) requestAnimationFrame(() => document.getElementById('losses')?.focus())
        }}
        columns={2}
      />
      {hadLoss && (
        <div>
          <CountField
            id="losses"
            label="Quantas perdas gestacionais? *"
            value={losses}
            min={1}
            onChange={(v) => update('losses', v)}
          />
        </div>
      )}
      <CountField
        id="vaginal"
        label="Quantas vezes você teve parto normal?"
        value={vaginal}
        onChange={(v) => update('vaginal', v)}
      />
      <CountField
        id="cesareans"
        label="Quantas vezes você teve cesárea?"
        value={cesareans}
        onChange={(v) => update('cesareans', v)}
      />
      <Choices
        legend="Esta gestação é de um bebê só ou de mais de um?"
        options={['Um bebê', 'Gêmeos ou mais']}
        value={draft.babies === 'multiple' ? 'Gêmeos ou mais' : 'Um bebê'}
        onChange={(v) => focusAfter('babies', v === 'Gêmeos ou mais' ? 'multiple' : 'single', 'baby-count')}
      />
      {draft.babies === 'multiple' && (
        <Panel>
          <Box
            component="h3"
            sx={{
              fontWeight: 700,
            }}
          >
            {t('Gestação múltipla')}
          </Box>
          <fieldset id="baby-count" tabIndex={-1}>
            <Typography
              component="legend"
              sx={{
                fontWeight: 700,
              }}
            >
              {t('Número de bebês')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                my: 1,
              }}
            >
              {[2, 3, 4].map((n) => (
                <ToggleButton
                  key={n}
                  type="button"
                  aria-pressed={draft.babyCount === n}
                  onClick={() => update('babyCount', n)}
                  value="baby-count"
                  selected={draft.babyCount === n}
                  sx={{
                    minWidth: 48,
                    minHeight: 48,
                    bgcolor: 'background.paper',
                    '&.Mui-selected': {
                      bgcolor: 'pink',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  {n === 4 ? '4+' : n}
                </ToggleButton>
              ))}
            </Box>
          </fieldset>
          <PlainField label="Tipo de placenta" id="placenta">
            <SelectInput
              id="placenta"
              value={draft.placenta || ''}
              onChange={(e) => update('placenta', e.target.value)}
            >
              <option value="">{t('Escolha')}</option>
              <option value="Uma placenta (monocoriônica)">{t('Uma placenta (monocoriônica)')}</option>
              <option value="Duas ou mais placentas (dicoriônica)">
                {t('Duas ou mais placentas (dicoriônica)')}
              </option>
              <option value="Não sei informar">{t('Não sei informar')}</option>
            </SelectInput>
          </PlainField>
          <HelpText>
            {t('Confira o tipo no laudo do ultrassom. Se não encontrar, escolha “Não sei informar”.')}
          </HelpText>
        </Panel>
      )}
      <Notice icon={ClipboardList}>
        {t('Gestações')}: {pregnancies || '—'} · {t('Partos normais')}: {vaginal === '' ? '—' : vaginal} ·{' '}
        {t('Cesáreas')}: {cesareans === '' ? '—' : cesareans} · {t('Perdas')}:{' '}
        {losses === '' ? '—' : losses}
      </Notice>
    </>
  )
}
export function GestationalAgeFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update } = fieldActions(draft, setDraft)
  const ig = gestationalAge(draft)
  return (
    <>
      <Choices
        legend="Você sabe a data em que começou sua última menstruação?"
        options={[
          'Sim, sei a data da última menstruação',
          'Sim, sei a data e tenho ultrassonografia',
          'Não sei / não lembro',
        ]}
        value={
          draft.igMode === 'ultrasound'
            ? 'Sim, sei a data e tenho ultrassonografia'
            : draft.igMode === 'dum'
              ? 'Sim, sei a data da última menstruação'
              : 'Não sei / não lembro'
        }
        onChange={(v) =>
          update(
            'igMode',
            v === 'Sim, sei a data e tenho ultrassonografia'
              ? 'ultrasound'
              : v === 'Sim, sei a data da última menstruação'
                ? 'dum'
                : 'unknown',
          )
        }
      />
      {draft.igMode !== 'unknown' && (
        <Field label="Data da última menstruação" id="last-period">
          <TextInput
            id="last-period"
            type="date"
            max={localISO()}
            value={draft.lastPeriod || ''}
            onChange={(e) => update('lastPeriod', e.target.value)}
          />
        </Field>
      )}
      {draft.igMode === 'ultrasound' && (
        <Panel>
          <Field label="Data do primeiro ultrassom" id="us-date">
            <TextInput
              id="us-date"
              type="date"
              max={localISO()}
              value={draft.ultrasoundDate || ''}
              onChange={(e) => update('ultrasoundDate', e.target.value)}
            />
          </Field>
          <HelpText>{t('Copie as semanas e os dias que aparecem no laudo, na data do exame.')}</HelpText>
          <ChoiceGrid columns={2}>
            <PlainField label="Semanas no exame" id="us-weeks">
              <SelectInput
                id="us-weeks"
                value={draft.ultrasoundWeeks ?? ''}
                onChange={(e) =>
                  update('ultrasoundWeeks', e.target.value === '' ? '' : Number(e.target.value))
                }
              >
                <option value="">{t('Escolha')}</option>
                {Array.from(
                  {
                    length: 43,
                  },
                  (_, i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ),
                )}
              </SelectInput>
            </PlainField>
            <PlainField label="Dias no exame" id="us-days">
              <SelectInput
                id="us-days"
                value={draft.ultrasoundDays ?? ''}
                onChange={(e) =>
                  update('ultrasoundDays', e.target.value === '' ? '' : Number(e.target.value))
                }
              >
                <option value="">{t('Escolha')}</option>
                {Array.from(
                  {
                    length: 7,
                  },
                  (_, i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ),
                )}
              </SelectInput>
            </PlainField>
          </ChoiceGrid>
        </Panel>
      )}
      {ig ? (
        <Notice tone="success" icon={Baby}>
          {t('Hoje')}:{' '}
          <strong>
            {ig.weeks} {t('semanas e')} {ig.days} {t('dias')}
          </strong>
          . {t('Data provável do parto')}: {ig.dueDate}. {t('Base do cálculo')}: {t(ig.source)}.
        </Notice>
      ) : (
        <Notice tone="warning">{t('Idade gestacional ainda não confirmada.')}</Notice>
      )}
      <Accordion title="Por que contamos em semanas?">
        <HelpText>
          {t(
            'Semanas e dias mostram com mais precisão a evolução da gestação. Meses têm durações diferentes.',
          )}
        </HelpText>
      </Accordion>
    </>
  )
}
