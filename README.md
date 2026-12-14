# Sistema de gerenciamento de documentos obstétricos

Protótipo navegável para demonstração de IHC. Use documentos e dados fictícios. Contas, autorizações, arquivos e relatórios duram até recarregar ou fechar a página.

- **Front-end** — JavaScript, React e Vite
- **UI/UX** — CSS, Tailwind CSS e Lucide
- **Back-end** — JavaScript no Node.js, com API local no Vite
- **Agente** — Ollama com Qwen3 4B, PDF.js para leitura e Tesseract.js para OCR
- **Dados** — memória da sessão do navegador

## Executar

```bash
npm ci
npm run dev
```

Use Node.js 22.13 ou superior na linha 22, ou Node.js 24 ou superior. Abra o endereço local exibido pelo Vite.

O seletor no cabeçalho oferece português, espanhol, crioulo haitiano, francês e inglês para a navegação, os formulários e as mensagens. O texto digitado e os trechos dos documentos ficam no idioma original. As traduções aguardam revisão com falantes e com a equipe clínica.

## Relatório de PDF com Ollama

1. Inicie o Ollama localmente (`ollama serve` se o serviço estiver parado) e confira o modelo com `ollama list`. Se necessário, instale com `ollama pull qwen3:4b`.
2. Como gestante, abra **Exames → Enviar exame**, preencha nome e data e envie um PDF fictício. O arquivo é anexado e o relatório começa em segundo plano. Abra **Ver** para acompanhar o resultado ou tentar novamente.
3. Use PDFs com texto ou escaneados, até 5 MB, 10 páginas e 7.000 caracteres extraídos. Fotos enviadas diretamente continuam disponíveis como anexos.

O serviço local do Vite recebe apenas o PDF. Ele organiza os campos reconhecidos em exame e datas, gestação e histórico, medidas e achados, medicamentos e alergias, e conclusão. Cada trecho conserva o texto e a página de origem. O Ollama escolhe até oito destaques entre esses trechos. As seções sem correspondência exibem “Não localizado no PDF”. O endpoint funciona com `npm run dev` ou `npm run preview`.

A leitura contempla medidas em parágrafos, biometrias com `:` ou `=`, conclusões intituladas “Opinião” ou “Impressão diagnóstica” e blocos com medidas por feto ou vaso. Os casos fictícios de primeiro trimestre, morfológico, gemelar e Doppler usam estruturas consultadas no [Compêndio da Radiologia](https://sites.google.com/site/compendiodaradiologia/us-obstetrico/modelo-de-laudos). O arquivo enviado é a fonte das informações do relatório. Se o Ollama falhar na seleção, a aplicação continua mostrando os trechos extraídos.

Páginas em imagem sem camada de texto são lidas localmente pelo Tesseract.js, com dados de idioma português já instalados pelo `npm ci`. O relatório marca os trechos reconhecidos como OCR e permite conferir o PDF original. O OCR copia os caracteres reconhecidos sem converter unidades e pode confundir números e letras. Confira doses e unidades no original. O [laudo escaneado fictício](tests/fixtures/laudo-obstetrico-escaneado.pdf) contém `25 mcg`, `0,05 mg`, `125 mcg` e `2,5 mg` na página 2.

Para testar com o arquivo de demonstração, envie o [laudo obstétrico fictício](tests/fixtures/laudo-obstetrico-ficticio.pdf). O relatório deve mostrar a data `01/10/2026`, a idade gestacional de `24 semanas e 3 dias`, oito medidas e achados, e a conclusão da página 1. O campo de medicamentos e alergias fica sem preenchimento. A estrutura do laudo foi inspirada nos campos de ultrassonografia do [Hospital Universitário Lauro Wanderley](https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-nordeste/hulw-ufpb/acesso-a-informacao/gestao-documental/pop-procedimento-operacional-padrao/2024/umul-unidade-de-saude-da-mulher/pnar-pre-natal-de-alto-risco/pop-umul-pnar-007_ultrassonografia-obstetrica.pdf/%40%40download/file#page=2).

## Organização e verificações

- `src/` reúne telas por fluxo, componentes comuns em `ui/`, estado e ações em hooks e a integração local em `reports/`.
- `tests/` contém verificações das regras do protótipo, documentos sintéticos e um teste com o modelo real.
- [Dúvidas e decisões em aberto](knowledge/decisoes/duvidas.md).

Rode `npm test` e `npm run build` após editar. Para conferir o Ollama real, rode `npm run test:ollama`. Para incluir o laudo de demonstração, use `npm run test:ollama -- tests/fixtures/laudo-obstetrico-ficticio.pdf`. O teste verifica trechos, páginas e destaques. A primeira geração pode demorar mais enquanto o modelo carrega.

## Banco de demonstração em Docker

Na raiz do repositório, rode `docker compose up -d --wait`. O PostgreSQL 17 fica em `127.0.0.1:55432`, no banco `pic_heloise`, com usuário `pic` e senha local `pic_demo_local`. `PIC_DB_PORT` e `PIC_DB_PASSWORD` permitem configurar a primeira inicialização. O Compose carrega o schema e os exemplos ao criar o volume e preserva os dados entre reinícios. [Documentação do PostgreSQL no Docker](https://docs.docker.com/guides/postgresql/immediate-setup-and-data-persistence/)

```powershell
docker compose exec db psql -U pic -d pic_heloise
Get-Content database/verificar.sql -Raw | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U pic -d pic_heloise
```

O [schema](database/01-schema.sql) vincula cada exame a uma paciente, ao médico que assina o laudo e, opcionalmente, a uma consulta da mesma paciente. A consulta tem seu próprio médico. O banco guarda também o nome como aparece no documento, o arquivo original em `bytea` e versões do relatório estruturado em `jsonb`. Os [seis laudos fictícios](database/fixtures) cobrem ultrassom inicial, morfológico, Doppler, gemelar, painel de laboratório e registro de medicamentos, com `mcg` e `mg` em exemplos distintos.

A carga de demonstração usa o [manifesto JSON](database/fixtures/dados.json) e os PDFs montados no container. Os PDFs já estão no repositório. Para regenerá-los, rode `python database/gerar-laudos.py` em um ambiente com ReportLab. Para incluir novos exemplos em um volume existente, acrescente seus registros e arquivos à pasta de exemplos e reaplique a carga:

```powershell
docker compose exec db psql -v ON_ERROR_STOP=1 -U pic -d pic_heloise -f /docker-entrypoint-initdb.d/02-seed.sql
```

Os uploads na interface continuam na sessão do navegador. O banco atende à modelagem e à carga fictícia desta etapa.

## Duas visualizações

O protótipo abre no layout web em telas a partir de 700 px e em coluna única no celular. Use **Ver versão web** ou **Ver versão celular** na base da entrada e das telas iniciais para alternar sem perder os dados da sessão. Na web, o conteúdo ocupa a largura do navegador e se distribui em colunas quando há espaço.

## Contas de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Gestante | `clara@email.com` | `123456` |
| Pré-natalista | `jose@email.com` | `123456` |
| Plantonista | `ana@email.com` | `123456` |

## Mapa de navegação

| Tela | Próxima tela / ação |
|---|---|
| Login | Cadastro; Início da gestante; Pacientes autorizadas; erro de credenciais permanece no Login |
| Cadastro | Login com confirmação de conta criada |
| Início da gestante | Minha ficha; Exames; Compartilhar; Sinais e sintomas; Sair |
| Minha ficha | Etapas 1 a 9 no primeiro preenchimento; depois resumo por seção com Editar |
| Cartão de emergência | Resumo em vermelho com identificação, datação gestacional, histórico, tipo sanguíneo, alergias, condições, medicamentos e atualização |
| Consultas de pré-natal | Registrar ou editar data e profissional, com vínculo opcional a um exame existente |
| Vacinas | Registrar ou editar nome, data de aplicação e dose opcional em Minha ficha |
| Passo a passo | Voltar; Continuar; Pular por enquanto nas etapas opcionais; resumo ao salvar |
| Exames | Enviar exame; Ver exame; Editar; Remover com confirmação e Desfazer |
| Compartilhar | Autorizar acesso com prazo; Revogar; nova autorização aparece para o profissional |
| Sinais e sintomas | Ver orientação após selecionar uma opção |
| Orientação inicial | Conteúdo educativo; ficha de urgência em leitura quando há sinal grave |
| Pacientes autorizadas | Buscar; resumo da paciente |
| Resumo da paciente | Ver exame; editar ficha se pré-natalista autorizado; simular expiração |
| Visualizar exame | Voltar para Exames ou resumo clínico |
| Acesso expirado | Voltar às pacientes |

## Heurísticas de Nielsen

| Heurística | Onde aparece |
|---|---|
| Visibilidade do status | Visualização atual, progresso de 9 etapas, rascunho salvo, envio simulado, prazo e contagem do acesso |
| Mundo real | “Minha ficha”, “problemas de saúde”, “remédios que uso”; DUM e G P C A só para profissional |
| Controle e liberdade | Voltar, pular etapa opcional, Desfazer remoção, revogar acesso |
| Consistência | Botão rosa para ação principal e nomes estáveis como “Autorizar acesso” |
| Prevenção de erros | Datas com calendário, seleções, verificação obstétrica, confirmação e leitura na urgência |
| Reconhecer em vez de lembrar | Histórico calculado e prévia “O que o profissional vai ver” |
| Flexibilidade e eficiência | Alternância web/celular sem perder dados; busca de pacientes; alertas antes do histórico; pré-natalista edita com autorização |
| Design minimalista | Quatro opções no início, seções secundárias recolhidas, só condições marcadas no resumo |
| Recuperação de erros | Mensagens diretas no login, na ficha, no anexo e no compartilhamento |
| Ajuda | Dica da idade gestacional, legenda de campos e conteúdo educativo |

## Decisões da reunião

| Decisão | Como foi implementada |
|---|---|
| Seleção em vez de digitação | Opções grandes, chips, caixas de seleção e listas para a maior parte da ficha |
| Padrão Google Forms | Asterisco nos obrigatórios; “(opcional)” em cinza nos opcionais |
| Campos condicionais | Contato, perdas, gemelaridade e detalhes de condições habilitados após a escolha |
| IG em semanas | Cálculo na data de acesso com prioridade ao ultrassom; semanas, dias e parto previsto |
| Alertas por cor | Vermelho, laranja, amarelo ou verde, sempre com ícone e texto |
| Modo somente leitura | Plantonista e gestante na ficha de urgência sem ações de edição |
| Anexo PDF/foto | Envio simulado, visualização, edição e remoção de exames |
| Campos opcionais | Contato de emergência, pré-natalista, local, resultado do exame e dose |
| Seções recolhidas | Infecções, gestações anteriores e remédios |
| HIV protegido | Campo separado; autorização sigilosa própria e desmarcada por padrão; ausência completa do campo sem permissão |

## Limites da demonstração

O cartão, as consultas e as vacinas aparecem para o profissional com autorização de acesso à ficha. O pré-natalista autorizado a preencher a ficha pode registrar consultas e vacinas. A autorização de exames também é necessária para consultar ou selecionar o exame vinculado. No cartão, P soma partos vaginais e cesáreas. A data de atualização se refere aos dados salvos da ficha.

As contas e permissões são simulações em memória. Os PDFs são enviados apenas ao serviço local para extração. O relatório organiza trechos do documento para conferência. O uso assistencial e as orientações do protótipo dependem de avaliação da equipe médica.
