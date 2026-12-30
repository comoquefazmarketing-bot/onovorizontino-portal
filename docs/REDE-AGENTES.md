# Rede de agentes do Portal O Novorizontino

O n8n, no PC da redação, é o sistema nervoso: recebe eventos, avisa e pede aprovação. Quem produz continua onde está:
Duda, Radar, Sentinela e automação na Vercel; rotinas do Claude na nuvem. **Com o PC desligado, o site e o Tigre FC seguem normais.**

Estado: **fase 1 (fundação)**. WhatsApp, aprovação por código e agentes novos entram nas próximas fases.

## Como funciona

```text
Duda · Radar · automação · suporte ──(tabelas tfc_*)──► rede_eventos (Neon)
                                                             │ GET /api/rede/eventos, a cada 2 min
                                                             ▼
                                              n8n: fila local (Postgres do PC)
                                                             │ POST /api/rede/acoes
                                                             ▼
                                Guardião: permitida · adiada · aguarda_aprovacao · vetada ──► rede_acoes (auditoria)
```

| Peça | Onde | O que faz |
|---|---|---|
| Barramento | `src/lib/rede/barramento.ts` | Transforma o que já existe em eventos. Texto e identidade de torcedor e categorias de base nunca entram |
| Guardião | `src/lib/rede/guardiao.ts` | Define o nível pelo **tipo** da ação, nunca pelo que o agente declara. Ação desconhecida é N4 |
| Interruptor | `src/lib/rede/pausa.ts` | Para X, e-mail, push, matéria de resultado e atendimento automático |
| Rede 01 · Barramento | `n8n/workflows/01-barramento.json` | Busca eventos e guarda na fila, sem repetir |
| Rede 02 · Guardião | `n8n/workflows/02-guardiao.json` | Sub-workflow que todo agente chama para agir |
| Rede 03 · Saúde da Rede | `n8n/workflows/03-saude.json` | De hora em hora: ritmo, falhas, backup e custo. Só fala quando há problema |
| Rede 04 · Falhas | `n8n/workflows/04-falhas.json` | Anota o erro de qualquer workflow |

## Níveis de autonomia

| Nível | Exemplo | O que acontece |
|---|---|---|
| N0, N1 | Ler, salvar rascunho | Livre |
| N2 | Avisar o Felipe | Livre das 7h às 23h, até 12 por hora e 60 por dia. P0 passa a qualquer hora |
| N3 | Publicar, postar, falar com terceiros, merge | Fica em `aguarda_aprovacao` |
| N4 | Apagar, gastar, mudar configuração ou dados de usuário | Idem, com confirmação dupla |

Na fase 1 não existe código que execute N3 ou N4 pela rede.

**Exceções já autorizadas pelo Felipe** (rodam fora da rede, com as regras próprias; não ampliar sem ordem dele):
matéria de anúncio oficial pelo Igor, matéria de resultado no apito final, newsletter, push e resposta automática do suporte.
O Termômetro não publica sozinho desde 23/12/2026.

**Exceção à N3, Redação Quente (30/12/2026, pedido do Felipe):** publica sozinha notícia consumada confirmada por 2 grandes portais. Regras em `src/lib/quente-regras.ts`. Freio próprio: uma pausa da rede feita antes de ligar não a segura; uma pausa nova segura.

## Pausar

- **Painel:** `/admin/tigre-fc`, bloco da Duda, botão **Pausar tudo**. Vale em até 10 segundos.
- **n8n:** `POST /api/rede/pausa` com `{"alvo":"tudo"}` ou um setor (`social`, `email`, `push`, `redacao`, `atendimento`, `instagram`).
- **Religar:** só pelo painel.

Pausado, a pontuação do jogo, o Radar e os alertas ao admin continuam. E-mail interrompido no meio continua de onde parou. Mensagem de
torcedor fica pendente. Push perdido não é reenviado. Se o Redis não responder, tudo conta como pausado.

**Fora do alcance do interruptor:** as rotinas do Claude (Igor e as demais), que se pausam em claude.ai, e os posts agendados no Metricool.

## Setor Instagram

Roda na Vercel, não no n8n: com o PC desligado, continua. Código em `src/lib/social/instagram.ts` e regras puras em `instagram-regras.ts`.

- **Liga** com `IG_ACCESS_TOKEN`. Sem a chave, nada é lido nem enviado. `IG_ROBO=off` desliga.
- **Modos**, em `/admin/tigre-fc`: resposta e convite começam em "esperam o seu ok". O automático é ligado pelo Felipe, cada um no seu botão.
- **No automático**, só comentário leve é respondido sozinho; o convite sai para leve e pergunta. Crítica, boato, assunto sensível e contas do clube ou da FURIA esperam. Ofensa não recebe nada.
- **Garantias:** uma resposta por comentário, um convite por pessoa, das 7h às 23h, até 80 envios por dia. Falha não é repetida sozinha.
- **Registro:** `ig_comentarios`, 180 dias. `ig_convidados` guarda só o código embaralhado de quem já recebeu.

## Instalar ou reinstalar no PC

1. Instale o Docker Desktop e deixe marcado "Start Docker Desktop when you sign in". Não precisa de conta.
2. `powershell -ExecutionPolicy Bypass -File n8n\preparar.ps1`
3. Abra http://localhost:5678 e crie o usuário dono.
4. Na Vercel, crie `REDE_SECRET` com o valor que está em `n8n/.env`, como *Sensitive*, e faça o deploy.
5. Só então ligue (Publish) os quatro workflows, nesta ordem: 04, 02, 01, 03. Sem o 04 ligado, nenhuma falha é anotada; sem o 02, nenhum agente consegue pedir ação.

Rodar `preparar.ps1` de novo reimporta os workflows e os deixa **desligados**: ligue outra vez.

`n8n/.env` nunca vai para o Git. Guarde o `N8N_ENCRYPTION_KEY` num gerenciador de senhas: sem ele, as credenciais do backup não abrem.

## Antivírus (Avast)

O Avast inspeciona o HTTPS e reassina os certificados dos sites. O Windows confia nele; os containers, não. `preparar.ps1` copia o certificado
público do Avast para `n8n/certificados` (fora do Git), sem desligar verificação nenhuma. Se o Avast for reinstalado e aparecer
"unable to verify the first certificate", rode `preparar.ps1` de novo. Para `npm run build` neste PC, use `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1`.

## Recuperar

- **PC desligou:** nada a fazer. O barramento continua do último evento; o que chegou com mais de 6 h entra como `vencido` e não gera ação.
- **Backup:** um por dia em `n8n/backups`, 14 dias, dos bancos `n8n` e `rede`. Para restaurar, na pasta `n8n`:
  ```
  docker compose stop n8n
  docker compose cp backups/n8n-AAAA-MM-DD.dump postgres:/tmp/b.dump
  docker compose exec postgres pg_restore -U n8n -d n8n --clean --if-exists /tmp/b.dump
  docker compose start n8n
  ```
  Os backups ficam no mesmo disco: copie a pasta para outro lugar de vez em quando.
- **Portal fora do ar:** a Saúde da Rede avisa por meio do portal, então nesta fase ela anota a falha no PC mas não consegue avisar. O WhatsApp da fase 2 resolve.
- **Workflow alterado na tela:** exporte de volta para `n8n/workflows`, porque `preparar.ps1` reimporta esses arquivos.

## Custo

Fase 1: zero de IA. `rede_acoes.custo_usd` guarda o custo por agente quando os agentes com IA entrarem.
Guarda dos dados: eventos por 60 dias, auditoria por 12 meses.

## Migrar para um servidor

Copie `n8n/` com o `.env`, suba o compose no servidor e restaure os dois backups. Coloque HTTPS na frente e desligue o n8n do PC antes,
para não haver dois rodando. `N8N_ENCRYPTION_KEY` tem de ser a mesma.

## Workflows antigos

`n8n/legado` guarda os da temporada 2026, que chamavam rotas hoje desligadas. Não importar.

## Aprendizado contínuo (n8n na Hostinger)

Três workflows na nuvem, com Gemini, separados dos da rede no PC. Os arquivos ficam em `n8n/nuvem` (fora de `n8n/workflows`, que o `preparar.ps1` importa).

| Workflow | Arquivo | O que faz |
|---|---|---|
| CFO Victor | `cfo-victor.json` | Lê o saldo em `cfo_ledger` antes de responder e grava compra feita ou receita recebida. Exige login no n8n |
| Radar 24h | `redacao-radar.json` | De hora em hora, escreve até 2 rascunhos na fila do Radar com os padrões aprendidos. **Nunca publica** |
| Loop de Machine Learning Aplicado | `motor-noturno.json` | À 1h30, lê as métricas de ontem e grava 3 padrões em `agent_learning_memory` |

- **Tabelas:** `src/lib/agents/aprendizado.ts` cria as duas e lança o saldo inicial. O saldo é sempre a soma dos lançamentos; erro se corrige com estorno.
- **Quem lê:** o chat do escritório e a Reunião Geral. Ideia aprovada na reunião também entra na memória, como decisão.
- **Victor e Clara:** a sala da Diretoria Financeira em `/admin/escritorio` mostra o saldo do `cfo_ledger`. No painel da Clara, o Felipe registra gasto, receita, vencimento e compra (`/api/admin/caderno`, tabela `cfo_agenda`). A Clara nunca grava pela conversa. A visita pública não recebe valor nenhum.
- **Cliques:** os da Bonani estão em `sponsor_events`; os da GR Imports, em `gr_imports_eventos`.
- **Credencial:** `ID_DA_CREDENCIAL` nos arquivos é a credencial Postgres do n8n, com o usuário limitado de `n8n/nuvem/permissoes.sql`.

## Fase 3 · Memória e boost (30/12/2026)

Tudo na nuvem (Vercel + Neon), sem depender do PC. Os agentes continuam os mesmos; cada um ganhou um reforço.
**Só roda em produção** (o preview usa o mesmo banco): no preview, nada é gravado e as leituras voltam vazias. `MEMORIA_FATOS=off` desliga.

| Peça | Onde | O que faz |
|---|---|---|
| Memória de Fatos | `src/lib/rede/memoria-fatos.ts`, tabela `rede_fatos` | Cada fato com texto, citados (elenco, técnico e Placar do Mercado), fontes, grau (oficial, confirmado, noticiado, especulação, desmentido) e data. Notícia igual de outra fonte junta e sobe o grau; desmentido sempre vence. Base, telefone e e-mail nunca entram. Apaga com 120 dias |
| Rita · Radar | `radar.ts` | Grava cada notícia relevante na memória, com a fonte |
| Igor · dossiê | `/api/redacao/pautas` | Cada pauta vem com o dossiê dos citados (fatos com fonte e grau) e as regras editoriais |
| Varreduras e rotinas | `GET /api/redacao/memoria?desde=` ou `?tema=` | Leitura pública do que mudou ou do dossiê de um assunto. Gravação pela rede: `POST /api/rede/fatos` (REDE_SECRET) |
| Redação Quente | `redacao-quente.ts` | Usa só os fatos oficiais ou confirmados da memória como contexto |
| Vera · revisão | `vigia-redacao.ts` | Revisa **toda** matéria publicada (automáticas, Igor e redação), até 10 min depois. Regras novas: 1.500 palavras, telefone, e-mail, print de WhatsApp, base, sem fonte, crédito da capa, especulação sem fonte, negociação escrita como fato. A IA recebe a memória e aponta dado que a contradiz. Nunca muda a matéria: só alerta |
| Teo · Termômetro | `termometro-pesos.ts`, tabela `rede_pesos` | Toda segunda propõe ajuste dos pesos por categoria (visitas da semana de cada matéria que saiu do Radar e o que o Felipe aprovou ou recusou). Passo máximo de 5 pontos, teto 30; base e boato fixos; travas nunca mudam. **Só vale depois do ok do Felipe** em `/admin/tigre-fc`, bloco Pesos do Termômetro |
| Cérebro dos agentes | `leituras.ts` | Radar, Termômetro, Vera, Igor, varreduras e Duda veem o resumo da memória na leitura da área |
