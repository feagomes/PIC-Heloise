# Caderneta pré-natal

Fiz este protótipo para um projeto de IHC. A ideia é reunir a ficha da gestante, os exames e os dados do pré-natal em um só lugar. A gestante pode atualizar a ficha, acompanhar o histórico de edições, enviar laudos e escolher o que compartilha com a equipe de saúde.

## Como rodar

Você vai precisar de Node.js 22.13+ na linha 22 ou Node.js 24+, além de Docker com Compose.

```bash
npm ci
docker compose up -d --wait
npm run dev
```

Abra [http://127.0.0.1:5173](http://127.0.0.1:5173). O PostgreSQL guarda os dados. As migrações e os exemplos de demonstração ficam na pasta `database/`.

A interface fica em `src/web/`, e a API que cuida do banco e dos laudos fica em `src/api/`.

## Testar o protótipo

A senha das contas de demonstração é `123456`.

| Conta | E-mail |
| --- | --- |
| Gestante | `clara@email.com` |
| Gestante com laudos de exemplo | `lia@demo.pic` |
| Pré-natalista | `jose@email.com` |
| Plantonista | `ana@email.com` |

Use apenas dados e documentos fictícios. Dá para enviar um PDF ou uma foto do laudo e conferir os trechos extraídos com a indicação da página. Para testar os destaques do relatório, rode o Ollama localmente e baixe o modelo com `ollama pull qwen3:4b`.

As frases da interface ficam em `src/web/i18n/pt-BR.json`. Use `npm run translate` com internet para gerar os outros idiomas, ou `npm run translate -- en` para gerar só o inglês. O comando envia apenas as frases novas ou alteradas da interface ao Google Tradutor. O protótipo abre em português em um clone novo e carrega as traduções depois que forem geradas.

Para rodar as verificações do projeto, use `npm test` e `npm run build`.
