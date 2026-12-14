BEGIN;

CREATE TEMP TABLE carga_demo ON COMMIT DROP AS
SELECT pg_read_file('/fixtures/dados.json')::jsonb AS dados;

INSERT INTO paciente (codigo, nome_completo, data_nascimento)
SELECT codigo, nome_completo, data_nascimento
FROM carga_demo, jsonb_to_recordset(dados -> 'pacientes') AS p(codigo text, nome_completo text, data_nascimento date)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO medico (registro, nome_completo)
SELECT registro, nome_completo
FROM carga_demo, jsonb_to_recordset(dados -> 'medicos') AS m(registro text, nome_completo text)
ON CONFLICT (registro) DO NOTHING;

INSERT INTO consulta (codigo, paciente_id, medico_id, data_consulta)
SELECT codigo, (SELECT id FROM paciente WHERE paciente.codigo = c.paciente),
       (SELECT id FROM medico WHERE registro = c.medico), data_consulta
FROM carga_demo, jsonb_to_recordset(dados -> 'consultas') AS c(codigo text, paciente text, medico text, data_consulta date)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO modelo_laudo (codigo, titulo, formato)
SELECT modelo, titulo, formato
FROM carga_demo, jsonb_to_recordset(dados -> 'exames') AS e(modelo text, titulo text, formato text)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO exame (codigo, paciente_id, medico_laudo_id, medico_nome_no_documento, consulta_id,
                   modelo_codigo, data_exame, arquivo_nome, arquivo_mime, arquivo)
SELECT e.codigo, (SELECT id FROM paciente WHERE codigo = e.paciente),
       (SELECT id FROM medico WHERE registro = e.medico), e.medico_no_documento,
       (SELECT id FROM consulta WHERE codigo = e.consulta),
       e.modelo, e.data_exame, e.codigo || '.pdf', 'application/pdf', pg_read_binary_file('/fixtures/' || e.codigo || '.pdf')
FROM carga_demo, jsonb_to_recordset(dados -> 'exames') AS e(codigo text, paciente text, medico text, medico_no_documento text,
                                                            consulta text, modelo text, data_exame date)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO relatorio_exame (exame_id, versao, origem, conteudo)
SELECT (SELECT id FROM exame WHERE exame.codigo = e.codigo), 1, 'demonstracao', jsonb_build_object('secoes', e.secoes)
FROM carga_demo, jsonb_to_recordset(dados -> 'exames') AS e(codigo text, secoes jsonb)
ON CONFLICT (exame_id, versao) DO NOTHING;

COMMIT;
