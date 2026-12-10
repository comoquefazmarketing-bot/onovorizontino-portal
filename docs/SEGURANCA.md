# Segurança do Portal O Novorizontino e do Tigre FC

Auditoria de 29/11/2026. O repositório é **público**: tudo que está no código pode ser lido por qualquer pessoa.
Segredos ficam **só** nas variáveis da Vercel.

## O que foi corrigido

| # | Gravidade | Problema | Correção |
|---|---|---|---|
| 1 | Crítica | Rotas legadas de admin (`calcular-pontos`, `processar-resultado`) aceitavam a senha padrão `tigre2026`, publicada no próprio repositório | Sem senha padrão; sem `TIGRE_FC_ADMIN_SECRET` (mín. 16 caracteres) a rota fica desligada |
| 2 | Alta | Webhook, VoxSports, agentes Gabi/Rafael/Ana-rodada/Audit/Campanha ficavam **abertos** quando a variável de segredo não existia | Falha fechada: sem segredo, desligadas |
| 3 | Alta | Sem proteção contra requisição forjada vinda de outro site (CSRF) | `src/proxy.ts` barra POST/PUT/DELETE com `Origin` de fora ou `Sec-Fetch-Site: cross-site` |
| 4 | Alta | "Quem é o Tigre?": dava para chutar os 35 nomes pela API dizendo "tentativa 1" e levar XP | Tentativas contadas no servidor (Redis) para quem está logado; limite por cliente |
| 5 | Média | Host da requisição usado em redirecionamentos e buscas internas sem validação | `origemDe` só aceita domínios da lista; o resto cai no domínio oficial |
| 6 | Média | HTML de matéria (banco/agentes de IA) injetado sem filtro: XSS armazenado | `htmlSeguro()` remove script, iframe, eventos `on*`, `javascript:`; JSON-LD escapado |
| 7 | Média | Sem limite de taxa em login, ligas, perfil, XP, escalação, boatos | Limites por usuário/cliente via Redis (`src/lib/seguranca.ts`) |
| 8 | Média | Cabeçalhos: faltavam HSTS, CSP de base, COOP | HSTS 2 anos, `frame-ancestors 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action` restrito |
| 9 | LGPD | Torcedor não conseguia apagar a própria conta | "Excluir minha conta e meus dados" no perfil (`/api/tigre-fc/conta`) |

## O que já estava certo
- Sessão assinada (HMAC-SHA256) em cookie `httpOnly`, `secure`, `SameSite=Lax`; login Google com `state` assinado + nonce.
- Admin novo exige sessão com e-mail em `TIGRE_FC_ADMINS`; nada de senha compartilhada.
- Pontos e XP calculados só no servidor; trava da escalação pelo relógio do servidor; chaves únicas no banco evitam XP duplicado.
- Upload de foto: tipo conferido pela assinatura do arquivo, limite de 120 KB, servido com `nosniff`.
- Proxy de imagens só aceita hosts da TheSportsDB (sem SSRF).
- Ranking público mostra só apelido ou primeiro nome + inicial; e-mail nunca sai do servidor.
- No histórico do Git só existe a chave **anon** do Supabase (pública por natureza); a `service_role` nunca foi commitada.

## Pendências com o dono do portal (fora do código)
1. **Trocar as chaves que passaram pelo chat**: token do Upstash e chave secreta do Google OAuth. Gere novas e cole só na Vercel.
2. Se for usar as rotas legadas/agentes, criar `AGENTS_SECRET`, `WEBHOOK_SECRET`, `CRON_SECRET` e `TIGRE_FC_ADMIN_SECRET` com 32+ caracteres aleatórios.
3. Ativar no GitHub: **Dependabot alerts**, **secret scanning** e **push protection** (Settings → Code security).
4. Ativar **2FA** nas contas do GitHub, Vercel, Google Cloud, Neon e Upstash.
5. Na Vercel, ligar **Deployment Protection** nos previews se não quiser que fiquem públicos.
6. Para derrubar todas as sessões de uma vez (ex.: suspeita de vazamento), troque `AUTH_SECRET` e faça redeploy.

## Próximos passos possíveis
- CSP completa com `script-src` (exige mapear AdSense/YouTube/Analytics; fazer em modo report-only primeiro).
- Fila de moderação de apelidos, fotos e ligas no admin.
- Desligar de vez as rotas legadas do Supabase quando o backend antigo for abandonado.

## Automação (29/11/2026)
- `/api/tigre-fc/auto` é pública **de propósito** (o agendador do GitHub chama sem segredo): é idempotente,
  tem trava global no Redis, intervalos mínimos por tarefa e limite por cliente. O pior que alguém consegue é
  pedir para o robô checar mais cedo — e ele recusa.
- Moderação pela torcida: denúncia só conta de quem tem nível 2+, uma por pessoa; 3 denúncias → foto padrão e sem apelido.

## Revisão de 09/12/2026
- Vercel: nenhuma anomalia de ataque; firewall padrão (sem regras próprias).
- O projeto Supabase antigo não existe mais (DNS não resolve). Rotas da era Supabase que gravavam com a chave de admin
  foram **desligadas no `src/proxy.ts`** (respondem 410): `agents/*`, `webhook/jogo`, `voxsports/*`, `escritorio`,
  `cron/sync-jogos`, `cron/processar-rodada`, `admin/limpar-posts`, `admin/auditoria-posts`. O cron `sync-jogos` saiu do
  `vercel.json`. A consulta a `slugs_removidos` em toda abertura de matéria também saiu do proxy.
- Pendências no painel (com o dono do portal): a Vercel marca como legíveis `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`,
  `ADMIN_SECRET`, `CRON_SECRET` e `SUPABASE_SERVICE_ROLE_KEY` → apagar as sobras e recriar as usadas como *Sensitive*;
  confirmar a troca do token do Upstash; ligar Dependabot, secret scanning e push protection no GitHub.
