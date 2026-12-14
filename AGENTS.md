# Organização do protótipo

- Mantenha telas e funções do mesmo fluxo juntas em `src/`. Use `src/ui/` para componentes de interface compartilhados.
- Coloque estado e ações de um fluxo em hooks com nome descritivo. Mantenha regras que não precisam de React em funções comuns, junto da área responsável.
- Separe leitura de PDF, geração do relatório e apresentação. Preserve as permissões por perfil quando alterar arquivos ou relatórios.
- Use nomes em minúsculas com hífens para módulos novos. Coloque verificações em `tests/` e atualize [o registro de dúvidas](knowledge/decisoes/duvidas.md) conforme surgirem decisões.
- Rode `npm test` e `npm run build` após mudar o código. Ao mudar o agente, rode também `npm run test:ollama` com o modelo local e confira o impacto nos exemplos fictícios.
