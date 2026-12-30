-- Usuário do n8n no Neon, só com o que os 3 workflows usam. Rode no SQL Editor do Neon, no banco do portal.
-- Troque a senha ANTES de rodar e nunca grave a senha neste arquivo (o repositório é público).
CREATE ROLE n8n_portal LOGIN PASSWORD 'TROQUE_ESTA_SENHA';
GRANT USAGE ON SCHEMA public TO n8n_portal;
GRANT SELECT, INSERT ON cfo_ledger, agent_learning_memory TO n8n_portal;
GRANT USAGE ON SEQUENCE cfo_ledger_id_seq, agent_learning_memory_id_seq TO n8n_portal;
GRANT SELECT ON tfc_radar, sponsor_events, gr_imports_eventos, tfc_visitas, tfc_visitas_paginas, tfc_visitas_entradas, tfc_escalacoes, tfc_xp_eventos TO n8n_portal;
GRANT UPDATE (rascunho) ON tfc_radar TO n8n_portal;
-- Sem e-mail, nome nem foto de torcedor
GRANT SELECT (id, bot, criado_em, ultimo_acesso) ON tfc_usuarios TO n8n_portal;
