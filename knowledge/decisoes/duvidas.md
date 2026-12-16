# Dúvidas do PIC

Registre aqui decisões em aberto e atualize o item quando houver uma resposta da equipe.

## Relatório de documentos

- [ ] Quais tipos de documento e quais campos são prioritários? O protótipo reconhece uma lista inicial de rótulos. Precisamos de laudos sintéticos com layouts e unidades variados para medir o que a extração deixa de identificar.
- [ ] Quais formatos têm campos em tabelas, colunas ou texto livre? O relatório atual reconhece rótulos e blocos simples. Testar layouts representativos antes de definir quais laudos a aplicação consegue preencher integralmente.
- [ ] Ampliar a avaliação com laudos de instituições diferentes e medir cobertura por campo. A imagem de Doppler enviada ajudou a conferir os índices por artéria, a idade gestacional com referência à primeira datação e erros de OCR em símbolos como `±`.
- [ ] O relatório deve ser visível também ao profissional autorizado a ver exames? Na primeira versão, fica na área da gestante.
- [ ] Quem vai revisar o relatório e como poderá corrigir um trecho extraído antes de qualquer uso fora da demonstração?
- [ ] Validar o OCR com outros exemplos sintéticos de baixa resolução, manuscritos, rotação, colunas e páginas que misturam texto selecionável com imagens. A leitura atual aciona o OCR em páginas rasterizadas sem texto selecionável. No laudo fictício de duas páginas, as quatro doses em mcg e mg foram preservadas e a leitura de `bpm` como `bom` ficou marcada para conferência. Avaliar separadamente a leitura de fotos anexadas.
- [ ] Qual tamanho, quantidade de páginas e latência serão aceitáveis no computador de referência? O protótipo começa com limites de 5 MB, 10 páginas e 7.000 caracteres. Avaliar o tempo com o modelo frio e já carregado.
- [ ] Se o projeto avançar para dados reais, como serão definidos o ambiente, os acessos e a retenção dos arquivos e resultados?

## Ficha obstétrica

- [ ] Validar com a equipe a apresentação de G-P-A no cartão e o conjunto de condições que devem aparecer. O protótipo soma partos vaginais e cesáreas em P e mostra as condições registradas na ficha.
- [ ] Definir identificação profissional padronizada, comprovante e histórico de retificações. As consultas têm persistência e aceitam o nome digitado. As vacinas ainda ficam na sessão.

- [ ] Revisar com a equipe as explicações de termos clínicos e as regras usadas no protótipo antes de qualquer uso assistencial.
- [ ] Confirmar quais unidades de dose precisam de opção própria além de mcg, mg, g, mL, UI, gotas e comprimidos. O formulário tem uma opção para copiar outra unidade da receita e mantém escritos os valores registrados.
- [ ] **Ideia futura, a avaliar com a equipe clínica:** sugerir a unidade quando a paciente informar só o número (por exemplo, `250`) e sinalizar possível divergência quando já houver `mcg` ou `mg`, preservando a unidade digitada. Antes de decidir pelo preenchimento sugerido, definir fontes validadas, apresentação do medicamento e como confirmar a unidade na receita.
- [ ] Revisar a ficha livre de “Outro” com a equipe e decidir se algum termo informado deve virar opção da lista. Definir como tratar menções sensíveis em texto livre e anexos. A permissão de dados sigilosos do protótipo cobre o campo de HIV, não classifica automaticamente texto ou arquivos.
- [ ] Identificar a tela e o caminho que geraram o recorte com duas linhas rosas. O recorte não permite vincular o erro a um componente específico. A revisão do formulário retirou campos de detalhe inativos e ajustou a quebra de texto em telas estreitas.

## Idiomas

- [ ] Validar espanhol, crioulo haitiano, francês e inglês com falantes e com a equipe. Confirmar em particular se o espanhol funciona bem para pacientes venezuelanas. As traduções da interface são preliminares. Nomes, descrições livres, resultados digitados e trechos dos PDFs mantêm o texto de origem.
- [ ] Levantar quais outros idiomas as pacientes usam e quem vai revisar cada tradução.

### Termos e mensagens para revisão clínica

| Área | Termos e mensagens | O que validar |
| --- | --- | --- |
| Pré-natal e histórico | Risco habitual e alto risco, idade gestacional, data provável do parto, data da última menstruação (DUM), parto vaginal, cesárea, aborto e perda gestacional, G/P/C/A | Termos que as pacientes reconhecem e distinções que a equipe usa na ficha. |
| Gestação múltipla e Rh | Monocoriônica e dicoriônica, tipo de placenta, fator Rh negativo e isoimunização Rh / anticorpos maternos | Rever a associação do tipo de placenta ao número de placentas e escolher termos equivalentes no laudo, sem simplificar o conceito de corionicidade. |
| Condições de saúde | Pré-eclâmpsia, eclâmpsia, diabetes gestacional, anemia falciforme, trombofilia, doença autoimune e hipotireoidismo | Confirmar o termo técnico e uma explicação compreensível em cada idioma. |
| Gestações anteriores | Óbito fetal e neonatal, perdas gestacionais repetidas, hemorragia, restrição de crescimento, colo do útero curto e insuficiência cervical, malformação fetal | Revisar equivalentes, distinções e linguagem sensível para a paciente. |
| Infecções e sigilo | HIV/VIH, sífilis, hepatites B e C, toxoplasmose, tuberculose e infecção urinária de repetição | Revisar a terminologia e a compreensão do que o compartilhamento inclui. |
| Medicamentos e alergias | Dose, frequência, microgramas (mcg), miligramas (mg), UI/IU, falta de ar, desmaio, inchaço de face ou garganta | Confirmar a leitura dos rótulos e siglas e garantir que as unidades digitadas e selecionadas sejam preservadas. |
| Sinais e orientações | Sangramento, diminuição dos movimentos do bebê, dor de cabeça forte, inchaço súbito e mensagens sobre quando procurar atendimento | Revisar a tradução, a compreensão da urgência e o conteúdo clínico original antes de uso assistencial. |

## Uso do software no atendimento

- [ ] O software será usado junto com o prontuário atual, como complemento, ou vai substituí-lo no fluxo de atendimento?
- [ ] Definir acesso a informações sigilosas com a equipe clínica e a instituição. O perfil médico por si só não determina quem precisa da informação. Para pré-natal, parto ou urgência, definir quais profissionais em atendimento precisam de quais dados, com qual fundamento e como registrar o acesso. A possibilidade de tutela da saúde no art. 11 da LGPD não elimina a necessidade de limitar o acesso nem a proteção especial do diagnóstico de HIV. O protótipo mantém a autorização específica, desmarcada por padrão.
  - [Código de Ética Médica, arts. 73 e 85](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2018/2217_2018.pdf)
  - [LGPD, arts. 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
  - [Lei 14.289/2022, arts. 2º e 3º](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14289.htm)
  - [Nota Técnica 355/2023 do Ministério da Saúde sobre sigilo no diagnóstico de HIV](https://www.gov.br/aids/pt-br/central-de-conteudo/notas-tecnicas/2023/sei_ms-0037533854-nota-tecnica-355-orientar-gestores-e-profissionais-de-saude-sobre-a-garantia-de-sigilo-quanto-ao-diagnos.pdf)
