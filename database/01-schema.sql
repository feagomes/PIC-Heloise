BEGIN;

CREATE TABLE paciente (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo text UNIQUE NOT NULL,
    nome_completo text NOT NULL CHECK (btrim(nome_completo) <> ''),
    data_nascimento date NOT NULL
);

CREATE TABLE medico (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    registro text UNIQUE NOT NULL,
    nome_completo text NOT NULL CHECK (btrim(nome_completo) <> '')
);

CREATE TABLE consulta (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo text UNIQUE NOT NULL,
    paciente_id bigint NOT NULL REFERENCES paciente (id),
    medico_id bigint NOT NULL REFERENCES medico (id),
    data_consulta date NOT NULL,
    UNIQUE (id, paciente_id)
);

CREATE TABLE modelo_laudo (
    codigo text PRIMARY KEY,
    titulo text NOT NULL,
    formato text NOT NULL
);

CREATE TABLE exame (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo text UNIQUE NOT NULL,
    paciente_id bigint NOT NULL REFERENCES paciente (id),
    medico_laudo_id bigint NOT NULL REFERENCES medico (id),
    medico_nome_no_documento text NOT NULL CHECK (btrim(medico_nome_no_documento) <> ''),
    consulta_id bigint,
    modelo_codigo text NOT NULL REFERENCES modelo_laudo (codigo),
    data_exame date NOT NULL,
    arquivo_nome text NOT NULL,
    arquivo_mime text NOT NULL CHECK (arquivo_mime IN ('application/pdf', 'image/png', 'image/jpeg', 'image/webp')),
    arquivo bytea NOT NULL CHECK (octet_length(arquivo) BETWEEN 1 AND 5242880),
    criado_em timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (consulta_id, paciente_id) REFERENCES consulta (id, paciente_id)
);

CREATE TABLE relatorio_exame (
    exame_id bigint NOT NULL REFERENCES exame (id) ON DELETE CASCADE,
    versao integer NOT NULL CHECK (versao > 0),
    origem text NOT NULL CHECK (origem IN ('demonstracao', 'agente', 'revisao')),
    conteudo jsonb NOT NULL CHECK (jsonb_typeof(conteudo) = 'object'),
    criado_em timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (exame_id, versao)
);

CREATE INDEX exame_paciente_data_idx ON exame (paciente_id, data_exame DESC);
CREATE INDEX exame_medico_idx ON exame (medico_laudo_id);
CREATE INDEX exame_consulta_idx ON exame (consulta_id, paciente_id);
CREATE INDEX consulta_paciente_data_idx ON consulta (paciente_id, data_consulta DESC);

COMMIT;
