#!/bin/sh
# Roda só na primeira vez: banco "rede" (fila local do barramento) com usuário próprio, sem acesso ao banco do n8n.
set -e
psql -v ON_ERROR_STOP=1 -v senha="$REDE_DB_PASSWORD" -U "$POSTGRES_USER" -d postgres <<'SQL'
CREATE ROLE rede LOGIN PASSWORD :'senha';
CREATE DATABASE rede OWNER rede;
REVOKE CONNECT ON DATABASE n8n FROM PUBLIC;
SQL
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d rede <<'SQL'
SET ROLE rede;
CREATE TABLE config (chave text PRIMARY KEY, valor text NOT NULL);
INSERT INTO config VALUES ('portal_url', 'https://www.onovorizontino.com.br'), ('cursor', '0');
-- situacao: novo (a tratar), vencido (chegou velho, só registro), tratado
CREATE TABLE fila (
  seq bigint PRIMARY KEY, id uuid UNIQUE NOT NULL, tipo text NOT NULL, origem text NOT NULL, prioridade text NOT NULL,
  dados jsonb NOT NULL, criado_em timestamptz NOT NULL, recebido_em timestamptz NOT NULL DEFAULT now(),
  situacao text NOT NULL DEFAULT 'novo');
CREATE INDEX fila_situacao ON fila (situacao, prioridade, seq);
CREATE TABLE batimentos (agente text PRIMARY KEY, em timestamptz NOT NULL DEFAULT now());
CREATE TABLE falhas (id bigserial PRIMARY KEY, workflow text NOT NULL, no text, erro text, em timestamptz NOT NULL DEFAULT now());
SQL
