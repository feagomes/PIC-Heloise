BEGIN;

ALTER TABLE exame ALTER COLUMN medico_laudo_id DROP NOT NULL;
ALTER TABLE exame ALTER COLUMN medico_nome_no_documento DROP NOT NULL;
ALTER TABLE exame ADD COLUMN IF NOT EXISTS titulo text;
ALTER TABLE exame ADD COLUMN IF NOT EXISTS resultado_curto text NOT NULL DEFAULT '';
ALTER TABLE exame ADD COLUMN IF NOT EXISTS revisao_arquivo integer NOT NULL DEFAULT 1;
ALTER TABLE exame ADD COLUMN IF NOT EXISTS removido_em timestamptz;
ALTER TABLE exame ADD COLUMN IF NOT EXISTS erro_relatorio text;
ALTER TABLE exame ADD COLUMN IF NOT EXISTS relatorio_pendente boolean NOT NULL DEFAULT false;
ALTER TABLE exame DROP CONSTRAINT IF EXISTS exame_arquivo_mime_check;
ALTER TABLE exame ADD CONSTRAINT exame_arquivo_mime_check CHECK (arquivo_mime IN ('application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif'));
ALTER TABLE consulta ADD COLUMN IF NOT EXISTS medico_nome_informado text;

INSERT INTO modelo_laudo (codigo, titulo, formato) VALUES ('upload', 'Exame enviado', 'arquivo original') ON CONFLICT DO NOTHING;
INSERT INTO paciente (codigo, nome_completo, data_nascimento) VALUES
    ('clara', 'Clara Martins', '1997-03-12'), ('mariana', 'Mariana Costa', '1995-06-22'), ('beatriz', 'Beatriz Souza', '1999-01-15')
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS conta_prototipo (
    email text PRIMARY KEY,
    nome text NOT NULL,
    senha_hash text NOT NULL,
    perfil text NOT NULL CHECK (perfil IN ('patient','professional')),
    funcao text,
    crm text,
    paciente_codigo text UNIQUE,
    ficha jsonb
);

CREATE TABLE IF NOT EXISTS ficha_prototipo (
    paciente_codigo text PRIMARY KEY REFERENCES paciente (codigo),
    ficha jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS compartilhamento_prototipo (
    id text PRIMARY KEY,
    paciente_codigo text NOT NULL REFERENCES paciente (codigo),
    email_profissional text NOT NULL,
    dados jsonb NOT NULL,
    UNIQUE (paciente_codigo, email_profissional)
);

COMMIT;
