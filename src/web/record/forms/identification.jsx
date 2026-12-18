import { HelpText } from '../../ui/layout.jsx'
import { Box, Typography } from '@mui/material'
import { Choices, Field, PlainField, SelectInput, TextInput } from '../../ui/forms.jsx'
import { useInterfaceText } from '../../ui/language.jsx'
import { localISO } from '../../../shared.js'
import { fieldActions } from './field-actions.js'
export default function IdentificationFields({ draft, setDraft }) {
  const t = useInterfaceText()
  const { update, focusAfter } = fieldActions(draft, setDraft)
  return (
    <>
      <Field id="full-name" label="Nome completo">
        <TextInput
          id="full-name"
          autoComplete="name"
          value={draft.fullName || ''}
          onChange={(e) => update('fullName', e.target.value)}
        />
      </Field>
      <Field id="birth" label="Data de nascimento">
        <TextInput
          id="birth"
          type="date"
          max={localISO()}
          value={draft.birthDate || ''}
          onChange={(e) => update('birthDate', e.target.value)}
        />
      </Field>
      <Field id="phone" label="Telefone">
        <TextInput
          id="phone"
          type="tel"
          autoComplete="tel"
          value={draft.phone || ''}
          onChange={(e) => update('phone', e.target.value)}
        />
      </Field>
      <Choices
        legend="Deseja informar um contato de emergência?"
        options={['Sim', 'Não']}
        value={draft.emergencyWanted ? 'Sim' : 'Não'}
        onChange={(v) => focusAfter('emergencyWanted', v === 'Sim', 'emergency-name')}
      />
      <Box
        sx={{
          opacity: draft.emergencyWanted ? 1 : 0.55,
        }}
      >
        <PlainField label="Nome do contato" id="emergency-name">
          <TextInput
            id="emergency-name"
            disabled={!draft.emergencyWanted}
            aria-disabled={!draft.emergencyWanted}
            aria-describedby="emergency-help"
            value={draft.emergencyName || ''}
            onChange={(e) => update('emergencyName', e.target.value)}
          />
        </PlainField>
        <HelpText id="emergency-help">{t('Marque “Sim” para preencher o contato.')}</HelpText>
        <PlainField label="Parentesco" id="emergency-relation">
          <SelectInput
            id="emergency-relation"
            disabled={!draft.emergencyWanted}
            value={draft.emergencyRelation || ''}
            onChange={(e) => update('emergencyRelation', e.target.value)}
          >
            <option value="">{t('Escolha')}</option>
            {['Companheiro(a)', 'Mãe', 'Pai', 'Irmão(ã)', 'Outro'].map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </SelectInput>
        </PlainField>
        <PlainField label="Telefone do contato" id="emergency-phone">
          <TextInput
            id="emergency-phone"
            type="tel"
            disabled={!draft.emergencyWanted}
            value={draft.emergencyPhone || ''}
            onChange={(e) => update('emergencyPhone', e.target.value)}
          />
        </PlainField>
      </Box>
      <Box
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
        <h3>
          {t('Médico pré-natalista')}{' '}
          <Typography
            component="span"
            sx={{
              color: 'text.secondary',
              fontWeight: 400,
            }}
          >
            {t('(opcional)')}
          </Typography>
        </h3>
        <PlainField label="Nome" id="prenatal-name">
          <TextInput
            id="prenatal-name"
            value={draft.prenatalName || ''}
            onChange={(e) => update('prenatalName', e.target.value)}
          />
        </PlainField>
        <PlainField label="CRM" id="prenatal-crm">
          <TextInput
            id="prenatal-crm"
            value={draft.prenatalCrm || ''}
            onChange={(e) => update('prenatalCrm', e.target.value)}
          />
        </PlainField>
        <PlainField label="Telefone ou local de atendimento" id="prenatal-contact">
          <TextInput
            id="prenatal-contact"
            value={draft.prenatalContact || ''}
            onChange={(e) => update('prenatalContact', e.target.value)}
          />
        </PlainField>
      </Box>
      <Choices
        legend="Tipo de pré-natal *"
        options={['Risco habitual', 'Alto risco']}
        value={draft.risk}
        onChange={(v) => update('risk', v)}
        columns={2}
      />
      <Choices
        legend="Onde faz o pré-natal (opcional)"
        options={['SUS (UBS)', 'Plano de saúde', 'Particular']}
        value={draft.prenatalPlace}
        onChange={(v) => update('prenatalPlace', v)}
      />
    </>
  )
}
