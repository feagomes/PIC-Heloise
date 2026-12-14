BEGIN;

DO $$
DECLARE
    demo jsonb := pg_read_file('/fixtures/dados.json')::jsonb;
BEGIN
    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(demo -> 'exames') AS f(
            codigo text, paciente text, medico text, medico_no_documento text,
            consulta text, modelo text, formato text, secoes jsonb
        )
        LEFT JOIN exame e ON e.codigo = f.codigo
        LEFT JOIN paciente p ON p.id = e.paciente_id
        LEFT JOIN medico m ON m.id = e.medico_laudo_id
        LEFT JOIN consulta c ON c.id = e.consulta_id
        LEFT JOIN modelo_laudo l ON l.codigo = e.modelo_codigo
        LEFT JOIN relatorio_exame r ON r.exame_id = e.id AND r.versao = 1
        WHERE e.id IS NULL OR p.codigo IS DISTINCT FROM f.paciente
           OR m.registro IS DISTINCT FROM f.medico OR c.codigo IS DISTINCT FROM f.consulta
           OR e.medico_nome_no_documento IS DISTINCT FROM f.medico_no_documento
           OR l.codigo IS DISTINCT FROM f.modelo OR l.formato IS DISTINCT FROM f.formato
           OR e.arquivo IS DISTINCT FROM pg_read_binary_file('/fixtures/' || f.codigo || '.pdf')
           OR r.conteudo -> 'secoes' IS DISTINCT FROM f.secoes
    ) THEN
        RAISE EXCEPTION 'Carga divergente dos arquivos, vínculos ou relatórios de demonstração';
    END IF;

    BEGIN
        UPDATE exame SET consulta_id = (SELECT id FROM consulta WHERE codigo = 'CON-03')
        WHERE codigo = 'ultrassom-inicial';
        RAISE EXCEPTION 'Exame aceitou consulta de outra paciente';
    EXCEPTION WHEN foreign_key_violation THEN
        NULL;
    END;
END $$;

SELECT e.codigo, p.nome_completo AS paciente, e.medico_nome_no_documento AS medico_no_laudo,
       mc.nome_completo AS medico_da_consulta, e.data_exame, l.formato, octet_length(e.arquivo) AS bytes
FROM exame e
JOIN paciente p ON p.id = e.paciente_id
JOIN modelo_laudo l ON l.codigo = e.modelo_codigo
LEFT JOIN consulta c ON c.id = e.consulta_id
LEFT JOIN medico mc ON mc.id = c.medico_id
ORDER BY e.data_exame;

ROLLBACK;
