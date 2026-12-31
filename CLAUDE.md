# CLAUDE.md

Este arquivo orienta o Claude Code (claude.ai/code) ao trabalhar com o código deste repositório.

## Comandos

```bash
npm run dev      # Inicia o servidor de desenvolvimento (localhost:3000)
npm run build    # Build de produção (executa type-check implicitamente)
npm run lint     # ESLint
npm run start    # Serve o build de produção
```

Não há testes automatizados. Verifique as alterações rodando `dev` e testando manualmente no browser.

## Visão Geral da Arquitetura

**Portal O Novorizontino** é um portal de notícias para torcedores do FURIA Novorizontino (antigo Grêmio Novorizontino; novo nome a partir de 2027, pela parceria com a FURIA), construído com Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS 4 e Supabase.

O projeto tem dois pilares principais:
1. **Portal de notícias** — artigos buscados do Supabase (tabela `postagens`), com conteúdo gerado por IA via sistema de agentes.
2. **Tigre FC** — jogo de fantasy football (`/tigre-fc`) onde torcedores montam escalações, apostam no placar e competem num ranking. Sem dinheiro envolvido; puramente recreativo.

### Nome do clube

Use `CLUBE` de `src/data/clube.ts` ("FURIA Novorizontino") para o time atual. Textos históricos (Série B 2026,
notícias antigas) mantêm o nome da época; o portal continua "O Novorizontino".

### Clientes Supabase — dois clientes distintos

| Arquivo | Chave usada | Quando usar |
|---------|-------------|-------------|
| `src/lib/supabase.ts` | `ANON_KEY` | Client components (`'use client'`) |
| `src/utils/supabase/server.ts` | SSR cookie client | Server components e Route Handlers que precisam de sessão do usuário |
| Route handlers com bypass | `SERVICE_ROLE_KEY` | Operações admin, cálculo de pontos, webhook handlers |

### Tabelas principais do Supabase

- `postagens` — artigos de notícias (`status`, `titulo`, `slug`, `categoria`, `imagem_capa`, `conteudo`, `autor_ia`)
- `jogos` — calendário de partidas (`rodada`, `competicao`, `mandante_slug`, `visitante_slug`, `placar_*`, `finalizado`, `data_hora`)

As tabelas `tigre_fc_*` do Supabase são da temporada 2026 (arquivo em `/tigre-fc/temporada-2026`).

### Tigre FC 2027 (Neon Postgres + Upstash Redis)

O jogo atual não usa Supabase. Banco Neon via HTTP em `src/lib/db.ts` (`DATABASE_URL`); o schema é criado
de forma idempotente por `garantirSchema()`. Redis (Upstash REST) em `src/lib/kv.ts` para ranking de XP,
limites e cache.

- Tabelas `tfc_*`: usuários, XP (`tfc_xp_eventos`), partidas, escalações, scouts, eventos de pontos,
  ligas, conquistas, divisões, boatos, avisos (`tfc_avisos`), duelos (`tfc_duelos`), notificações (`tfc_push`).
- Regras puras: `src/lib/tigre-fc/progresso.ts` (XP, níveis, patentes e divisões I/II/III, missões) e
  `src/lib/tigre-fc/pontuacao.ts` (pontuação, conquistas, divisões de fim de competição).
- Rodadas e rankings: `rodada.ts` · social/avisos: `social.ts` · duelos 1×1: `duelos.ts` · push: `push.ts`
  · automação (ESPN, a cada 10 min pelo GitHub Actions): `automacao.ts` + `fontes.ts`.
- Duda (agente de operação e suporte, roda junto com a automação): `duda.ts` (vigia com alertas em `tfc_alertas`
  que abrem e fecham sozinhos, auto-correção, boletins pré/pós-jogo, resumo diário ao admin), `suporte.ts`
  ("Fale com a gente" em `/tigre-fc/ajuda`, tabela `tfc_suporte`; regras geradas das constantes; assuntos
  sensíveis nunca passam pela IA), `ia.ts` (Gemini com faixa grátis ou Claude, opcional, teto diário) e `whatsapp.ts` (Evolution API, opcional).
- Radar da Redação: `radar.ts` (Google Notícias + site do clube a cada ~10 min, dentro da rotina da Duda; classifica com a IA,
  avisa furos e notícias quentes ao admin, gera rascunho de nota que cita a fonte; nunca publica sozinho; tabela `tfc_radar`).
  Redação Quente: `src/lib/redacao-quente.ts` + `src/lib/quente-regras.ts` (cron a cada 15 min, tabela `tfc_quente`): fato consumado, interesse 4+, 2+ grandes portais, 1.500 palavras;
  modos desligada/rascunhos/sozinha (padrão: sozinha) no painel do Radar; freio próprio (`freioQuente`): só para com pausa da rede feita depois de escolher o modo. X e newsletter esperam 30 min; "Tirar do ar" no mesmo painel.
  Sentinela: `sentinela.ts` + `components/shell/Sentinela.tsx` (layout vazando, erros, imagens e páginas fora do ar viram alertas da Duda).
- Torcedor conectado: `src/lib/contatos.ts` (tabela `tfc_contatos`: celular com aceite separado para SMS e WhatsApp, 18+,
  versão do texto aceito; número só no servidor, telas recebem mascarado). Missões únicas `celular_cadastrado` e `bomdia_email`
  (100 XP cada, ref 'v1', só o servidor concede). Folha/convite em `components/tigre-fc/conectado/`. Ainda não há envio de SMS/WhatsApp.
- Convite 2.0 (`creditarConvite` + `ativarConvite` em jogador.ts): 25 XP na entrada e 75 quando o amigo joga; 30/mês. Sequência com
  uma folga por semana (`calcularSequencia` em progresso.ts) e marcos seq_3/7/14/30 pagos em `premiarSequencia`.
- Quadro de pedidos do Felipe: `src/lib/quadro.ts` (cron `/api/cron/quadro`): a Duda responde, entrega documento, executa ação interna ou pergunta; nunca publica, envia, gasta ou apaga.
- Minijogos do Jorjão (Pênaltis, Faltas, Goleiro): motor em `penalti3d.ts`, `falta3d.ts` e `defesa3d.ts`; tela única `penaltis/Penaltis.tsx`; recorde de acertos seguidos no
  aparelho e medição por abertura (partidas, placa legível, FPS) em `minijogo.ts` + `/api/tigre-fc/minijogo`, vista no admin. A GR Imports não entra nos jogos sem o ok do Felipe.
- Simulação com bots (admin): `simulacao.ts`; partidas/ligas com `simulacao = true` e usuários com `bot = true`
  ficam fora de XP, conquistas, rankings reais e da contagem regressiva.

### Reunião Executiva (`src/lib/board-meeting.ts`)

Quatro líderes (`src/data/board-lideres.ts`) deliberam com dados reais e gravam a ata em `board_meetings` (Neon). Crons: diária às 9h
(`/api/cron/daily-board-meeting`) e pauta quente a cada 10 min (`/api/cron/hot-board-meeting`, máx. 1 reunião a cada 4 h), ambos com `CRON_SECRET`.
3 rodadas (pitches, debate cruzado, ata final), 7 chamadas de IA por reunião (a 7ª é o parecer obrigatório do CFO Victor); sem IA não há ata. Tela: Sala de Reunião em `/admin/escritorio`.
Chat com o Marketing (Maya, Léo, Breno) e o Game Studio (Kenji, Chloe, Marcus): `src/lib/marketing-chat.ts` + `/api/admin/marketing-chat` (não grava nada).
Como cada especialista pensa: `src/lib/agents/elite-personas.ts`, fonte única do chat e da reunião.

### Rede de agentes (`src/lib/rede/`, `n8n/`)

n8n no PC da redação orquestra; o site guarda eventos e auditoria (`rede_*` no Neon) e decide pelo Guardião. Rotas `/api/rede/*` exigem `REDE_SECRET`.
Memória da equipe (`agent_learning_memory`) e livro-caixa do CFO (`cfo_ledger`): `src/lib/agents/aprendizado.ts`; quem grava é o n8n da Hostinger (`n8n/nuvem`).
**Toda saída nova** (post, e-mail, push, publicação) precisa checar `pausado(setor)` de `src/lib/rede/pausa.ts` antes de enviar. Ver docs/REDE-AGENTES.md.
Memória de Fatos (Fase 3, `src/lib/rede/memoria-fatos.ts`, tabela `rede_fatos`, só em produção): Radar grava, Igor recebe dossiê em `/api/redacao/pautas`, Vera revisa toda publicada; pesos do Termômetro aprendem com a audiência só com o ok do Felipe (`src/lib/termometro-pesos.ts`).

### Cérebro dos agentes do escritório (`src/lib/agents/cerebro.ts`)

Cada agente com ficha em `src/data/agentes-fichas.ts` tem dados próprios (`src/lib/agents/leituras.ts`), memória, conversa, iniciativas, meta e nível
(Treino, Titular, Elite, Hard). Tabelas `agente_*` no Neon. Autoavaliação às 5h em `/api/cron/avaliacao-agentes` (8h completa quem faltou); painel em `/api/admin/agente`.
O número vem do banco, nunca da IA; nível não dá autonomia; iniciativa só vira tarefa com o ok do Felipe. No ar: os 29 do organograma e os 8 especialistas (Marketing, Game Studio e Financeiro, que conversam pelo chat do setor, `marketing-chat.ts`). Dado do Financeiro só vai ao Gemini e não chega aos outros agentes nem, em valores, ao quadro de tarefas. Desenho em docs/superpowers/specs/.

### Sistema de agentes de IA (`src/lib/agents/`)

Seis agentes nomeados exportados de `src/lib/agents/index.ts` como `Equipe`:

| Variável | Classe do agente | Função |
|----------|------------------|--------|
| `ana` | `AnaAgent` | Inteligência de escalação — sugere XI, analisa formações, ranking de jogadores |
| `gabi` | `GabiAgent` | Gera automaticamente posts de resultado de partida na tabela `postagens` |
| `leo` | `MarketAgent` | Copy para redes sociais / scripts de hype / conteúdo VoxSports |
| `carlos` | `AuditorAgent` | Integridade de dados — valida escalações, sincroniza status de jogadores |
| `bruno` | `DealerAgent` | Retenção — detecta usuários inativos, gera push notifications |
| `rafael` | `RafaelAgent` | Relatórios semanais de métricas |

Cada agente tem uma rota de API correspondente em `src/app/api/agents/[agent]/route.ts`. Rotas protegidas pelas variáveis de ambiente `AGENTS_SECRET` ou `WEBHOOK_SECRET`. Sem a variável, a rota fica desligada (falha fechada). Ver docs/SEGURANCA.md.

### Constantes de pontuação do Tigre FC (fonte canônica)

Definidas em `src/lib/tigre-fc/pontuacao.ts` (`PONTOS`):

```
GOL: 8 | ASSIST: 5 | TITULAR_60MIN: 2 | SEM_GOL_SOFRIDO: 5
PLACAR_EXATO: 15 | RESULTADO_CERTO: 5 | HEROI: 10 | RESERVA_ENTROU: 3
CARTAO_AMARELO: -2 | CARTAO_VERMELHO: -5
```

Mais: capitão ×2, leitura de jogo (+1 por titular, +3 formação, +15 com os 11). Os pontos saem em
`processarPartida()` (`rodada.ts`), chamada pela automação depois do jogo ou pelo admin; ela também gera
os avisos, fecha os duelos e manda as notificações.

### Convenções de diretório de componentes

```
src/components/
  layout/        # Chrome global: PortalHeader, Footer
  shell/         # AppShell e barra inferior do app
  home/          # Específicos da home
  portal/        # Peças do portal de notícias
  sections/      # Seções da home: Manifesto, CTSection, TigreFCShowcase, NovaEraFuria
  ads/           # Anúncios: banners de patrocinador e blocos do Google AdSense (desligado por padrão, src/lib/adsense.ts)
  tigre-fc/      # O jogo: jogador/ (perfil, ranking, emblemas), rodada/ (escalação, cards), ligas/,
                 # duelo/, subida/ (comemoração de nível), pre-temporada/ (campo 3D, cards), admin/
```

Em 29/11/2026 o código antigo sem uso (componentes soltos da raiz, UI da temporada 2026, hooks e rotas da era
Supabase/SofaScore) foi removido; o histórico do git guarda tudo. Antes de criar componente novo, procure um
equivalente nessas pastas.

### Roteamento

- `src/app/page.tsx` — home (grade de notícias, artigo CT, seções de vídeo)
- `src/app/noticias/[slug]/page.tsx` — artigo individual
- `src/app/tigre-fc/*` — páginas do jogo fantasy (login, escalação, resultado, ranking, perfil, ligas)
- `src/app/admin/*` — ferramentas admin (limpeza de posts, entrada de scout, admin do tigre-fc)
- `src/app/api/*` — todas as rotas de API

### Dados estáticos de fallback

`src/lib/data.ts` contém artigos `DB_NOTICIAS` hardcoded usados quando o Supabase está indisponível. É conteúdo legado que não será alterado.

### Fluxo de autenticação

Tigre FC 2027: Google OAuth próprio em `src/lib/tigre-fc/sessao.ts` (cookie `tfc_sessao` assinado com HMAC;
admins por e-mail em `TIGRE_FC_ADMINS`). O Supabase Auth só aparece no arquivo da temporada 2026.

### Variáveis de ambiente necessárias

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
AGENTS_SECRET          # Opcional: protege as rotas de API dos agentes
WEBHOOK_SECRET         # Opcional: alternativa ao AGENTS_SECRET
REDE_SECRET            # Opcional: liga as rotas /api/rede/* para o n8n (mín. 16 caracteres)
TIGRE_FC_ADMIN_SECRET  # Protege rotas de admin do portal (limpeza de posts; mín. 16 caracteres)
DATABASE_URL           # Neon (Tigre FC 2027)
UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN  # (ou KV_REST_API_*) ranking e limites
AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET / AUTH_SECRET  # login do Tigre FC; AUTH_SECRET também gera as chaves de push
TIGRE_FC_ADMINS        # e-mails de admin do Tigre FC (recebem os alertas da Duda)
GEMINI_API_KEY         # Opcional: respostas da Duda escritas pela IA (Google AI Studio, faixa grátis; GEMINI_MODEL, IA_LIMITE_DIA=400)
ANTHROPIC_API_KEY      # Opcional, pago: alternativa ao Gemini (usada só sem GEMINI_API_KEY)
EVOLUTION_API_URL / EVOLUTION_API_KEY / EVOLUTION_INSTANCE / DUDA_WHATSAPP  # Opcional: alertas no WhatsApp
CLAUDE_DIRECOES_URL / CLAUDE_DIRECOES_TOKEN  # Opcional: executa na hora as direções do escritório (tarefa sob demanda do Claude), src/lib/escritorio-fila.ts
X_CLIENT_ID / X_CLIENT_SECRET / X_REFRESH_TOKEN  # Opcional: post automático das matérias no X (@ONovorizontino, OAuth 2.0), src/lib/social/x.ts; X_AUTOPOST=off pausa, X_LIMITE_DIA=10 (matérias); a IA escreve a chamada; rotina: bom dia 8h–10h com contagem regressiva, escalação e lances do jogo (X_LIMITE_ROTINA=30)
IG_ACCESS_TOKEN        # Opcional: liga o setor Instagram (comentários e direct), src/lib/social/instagram.ts; IG_ROBO=off desliga; IG_LIMITE_DIA=80; IG_EQUIPE=contas que nunca recebem convite
NEXT_PUBLIC_ADSENSE    # Opcional: 'on' liga o Google AdSense (padrão desligado; exige novo deploy). Ver src/lib/adsense.ts
NEXT_PUBLIC_ADSENSE_SLOT_MATERIA / _SLOT_MATERIA_FIM / _SLOT_LISTA  # IDs dos blocos criados no painel do AdSense
```

### Domínios de imagem do Next.js

Hosts de imagem remota permitidos em `next.config.ts`: `placehold.co`, `whoglnpvqjbaczgnebbn.supabase.co`, `www.gremionovorizontino.com.br`. Adicione novos hosts aqui antes de usar `<Image>` com URLs externas.

### Assinatura das matérias (pedido do Felipe, 31/12/2026)

Matéria nova que o Felipe revisou e aprovou sai com `autor_ia: 'Felipe Makarios'`. "Redação O Novorizontino" fica só para o que é publicado de forma automática (lance a lance, resultado, notas automáticas). Nunca troque a assinatura de matéria já publicada. Enquanto `PAUSA_ADSENSE` (src/lib/pausa-adsense.ts) estiver ligada, nenhuma nota sai sozinha.
