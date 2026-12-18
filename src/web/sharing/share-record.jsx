import { Box, Button } from '@mui/material'
import { Accordion } from '../ui/accordion.jsx'
import {
  EmptyState,
  HelpText,
  Page,
  PageActions,
  PageBody,
  Panel,
  SectionTitle,
  ScreenHeader,
} from '../ui/layout.jsx'
import { CheckRow, Choices, Field, LocalizedForm, TextInput } from '../ui/forms.jsx'
import { Notice } from '../ui/feedback.jsx'
import { useInterfaceText } from '../ui/language.jsx'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { remaining, active, absoluteExpiry } from '../../shared.js'
export default function ShareScreen({
  authorizations,
  patientId,
  formError,
  now,
  share,
  setShare,
  ig,
  go,
  authorize,
  revoke,
}) {
  const t = useInterfaceText()
  const grants = authorizations.filter((grant) => grant.patientId === patientId && active(grant, now))
  return (
    <Page actions>
      <ScreenHeader title="Quem pode ver meus dados" onBack={() => go('home')} />
      <PageBody split>
        <div>
          <HelpText>
            {t('Escolha um profissional, as informações e o prazo. Você pode revogar quando quiser.')}
          </HelpText>
          {formError && <Notice tone="error">{t(formError)}</Notice>}
          <LocalizedForm id="share-form" onSubmit={authorize}>
            <Field
              id="share-email"
              label="E-mail do profissional"
              help="Para testar: jose@email.com ou ana@email.com"
            >
              <TextInput
                id="share-email"
                type="email"
                value={share.email}
                onChange={(e) =>
                  setShare({
                    ...share,
                    email: e.target.value,
                  })
                }
                required
              />
            </Field>
            <Choices
              legend="Tipo de acesso *"
              options={['Somente ver', 'Ver e preencher a ficha']}
              value={share.permission === 'read' ? 'Somente ver' : 'Ver e preencher a ficha'}
              onChange={(v) =>
                setShare({
                  ...share,
                  permission: v === 'Somente ver' ? 'read' : 'edit',
                  duration: v === 'Somente ver' && share.duration === 'end' ? '24h' : share.duration,
                })
              }
            />
            <Accordion
              title="Como funciona o acesso?"
              sx={{
                color: 'text.secondary',
                fontSize: 15,
              }}
            >
              <Box
                component="p"
                sx={{
                  mt: 1,
                }}
              >
                <strong>{t('Somente ver')}</strong>{' '}
                {t(
                  'permite consultar as informações marcadas abaixo. O profissional de urgência tem apenas essa opção.',
                )}
              </Box>
              <Box
                component="p"
                sx={{
                  mt: 1,
                }}
              >
                <strong>{t('Ver e preencher a ficha')}</strong>{' '}
                {t(
                  'permite ao pré-natalista editar a ficha se ela for incluída. Exames ficam disponíveis para consulta e dados sigilosos exigem seleção separada.',
                )}
              </Box>
              <Box
                component="p"
                sx={{
                  mt: 1,
                }}
              >
                {t(
                  'O acesso termina no horário indicado em “Acessos ativos”. Para encerrá-lo antes, escolha',
                )}{' '}
                <strong>{t('Revogar')}</strong> {t('ao lado do profissional e confirme.')}
              </Box>
            </Accordion>
            <Choices
              legend="Por quanto tempo *"
              options={
                share.permission === 'edit'
                  ? ['24 horas', '7 dias', 'Até o fim da gestação']
                  : ['24 horas', '7 dias']
              }
              value={
                share.duration === '24h'
                  ? '24 horas'
                  : share.duration === '7d'
                    ? '7 dias'
                    : 'Até o fim da gestação'
              }
              onChange={(v) =>
                setShare({
                  ...share,
                  duration: v === '24 horas' ? '24h' : v === '7 dias' ? '7d' : 'end',
                })
              }
            />
            {share.duration === 'end' && (
              <HelpText>
                {ig
                  ? t('O prazo usa a data provável do parto ({date}), com duração mínima de 24 horas.', {
                      date: ig.dueDate,
                    })
                  : t(
                      'Sem data provável do parto na ficha, a simulação usa 280 dias a partir da autorização.',
                    )}
              </HelpText>
            )}
            <Panel>
              <Box
                component="h2"
                sx={{
                  fontWeight: 700,
                }}
              >
                {t('O que o profissional vai ver')}
              </Box>
              <CheckRow
                label="Ficha completa"
                checked={share.ficha}
                onChange={(v) =>
                  setShare({
                    ...share,
                    ficha: v,
                    confidential: v ? share.confidential : false,
                  })
                }
              />
              <CheckRow
                label="Exames"
                checked={share.exams}
                onChange={(v) =>
                  setShare({
                    ...share,
                    exams: v,
                  })
                }
              />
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
                <CheckRow
                  label="Incluir informações sigilosas"
                  checked={share.confidential}
                  disabled={!share.ficha}
                  onChange={(v) =>
                    setShare({
                      ...share,
                      confidential: v,
                    })
                  }
                />
                <HelpText>{t('Inclui o campo de HIV. Marque ficha completa para habilitar.')}</HelpText>
              </Box>
              {share.ficha && (
                <HelpText>
                  {t('A ficha inclui o cartão de emergência, as consultas e as vacinas.')}
                </HelpText>
              )}
              <HelpText
                sx={{
                  mt: 1.5,
                }}
              >
                {t(share.ficha ? 'Ficha completa' : 'Ficha não incluída')} ·{' '}
                {t(share.exams ? 'Exames' : 'Exames não incluídos')} ·{' '}
                {t(share.confidential ? 'Dados sigilosos incluídos' : 'Dados sigilosos não incluídos')}
              </HelpText>
            </Panel>
            <Notice icon={ShieldCheck}>
              {t('Você decide quem tem acesso, quais dados pode ver e até quando.')}
            </Notice>
          </LocalizedForm>
        </div>
        <Box
          component="section"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            mb: 1.5,
            py: 1,
          }}
        >
          <SectionTitle>{t('Acessos ativos')}</SectionTitle>
          {grants.length ? (
            grants.map((a) => (
              <Panel key={a.id}>
                <strong>{a.professionalName}</strong>
                <HelpText>{a.professionalEmail}</HelpText>
                <p>
                  {t(a.permission === 'edit' ? 'Ver e preencher a ficha' : 'Somente ver')} ·{' '}
                  {[a.ficha && 'Ficha', a.exams && 'Exames', a.confidential && 'dados sigilosos']
                    .filter(Boolean)
                    .map((label) => t(label))
                    .join(', ')}
                </p>
                <HelpText>
                  {t('Até')} {absoluteExpiry(a.expiresAt)} · {remaining(a.expiresAt, now, t)}
                </HelpText>
                <Button
                  onClick={() => revoke(a)}
                  variant="outlined"
                  fullWidth
                  sx={{
                    mt: 1.5,
                  }}
                >
                  {t('Revogar')}
                </Button>
              </Panel>
            ))
          ) : (
            <EmptyState>
              <LockKeyhole />
              <strong>{t('Nenhum acesso ativo.')}</strong>
              {t('Autorize um profissional acima quando precisar.')}
            </EmptyState>
          )}
        </Box>
      </PageBody>
      <PageActions>
        <Button type="submit" form="share-form" variant="contained" fullWidth>
          {t('Autorizar acesso')}
        </Button>
      </PageActions>
    </Page>
  )
}
