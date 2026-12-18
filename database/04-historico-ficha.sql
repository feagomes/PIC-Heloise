BEGIN;

CREATE TABLE IF NOT EXISTS historico_ficha_prototipo (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    paciente_codigo text NOT NULL REFERENCES paciente (codigo),
    autor text NOT NULL,
    editado_em timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX IF NOT EXISTS historico_ficha_prototipo_recente
    ON historico_ficha_prototipo (paciente_codigo, editado_em DESC, id DESC);

COMMIT;
