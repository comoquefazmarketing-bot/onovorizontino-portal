# Tigre FC 2027: arquitetura de ranking, gamificação e ligas

> Versão 1 · 28/11/2026 · Escrito para a pré-temporada. O sistema precisa estar no ar antes da estreia no Paulistão (meados de janeiro; confirmar a tabela da FPF).

---

## 0. A ideia em uma frase

O Tigre FC é **o fantasy de um time só**. Toda rodada é um jogo do Novorizontino. O torcedor escala os 11 do próprio clube, crava o placar e tenta **adivinhar o time que o Enderson vai mandar a campo**. Ele compete em três camadas:

| Camada | O que mede | Zera? | Para que serve |
|---|---|---|---|
| **Pontos** | Desempenho na rodada (scouts + palpites) | A cada competição | Ranking, ligas, prêmios |
| **XP / Nível** | Engajamento (escalar, votar, compartilhar, ler) | Nunca | Patente, perfil, retenção |
| **Divisão** | Posição percentual no fim da competição | A cada competição | Status, "elo", motivo para voltar |

Separar **pontos** (habilidade) de **XP** (dedicação) é a decisão mais importante. Quem entende de futebol ganha o ranking. Quem aparece todo dia sobe de patente. As duas coisas viram métricas para patrocinador.

---

## 1. O problema do fantasy de um time só e como resolver

Num elenco de 35 jogadores, metade da torcida vai escalar o mesmo XI. Sem mais camadas de decisão, todo mundo empata. Por isso a pontuação tem **quatro eixos independentes**:

### 1.1 Scouts dos jogadores (já existe; constantes canônicas mantidas)

```
GOL 8 · ASSIST 5 · TITULAR_60MIN 2 · SEM_GOL_SOFRIDO 5 (GOL/ZAG/LAT)
RESERVA_ENTROU 3 · CARTAO_AMARELO -2 · CARTAO_VERMELHO -5
CAPITÃO: pontos do jogador ×2   (novo)
```

### 1.2 Palpite de placar (já existe)

```
PLACAR_EXATO 15 · RESULTADO_CERTO 5
```

### 1.3 Herói da rodada (já existe; regra fechada aqui)

O usuário aponta um jogador como herói. Ganha `HEROI 10` se esse jogador for o **Craque da Rodada**: o maior número de pontos de scout entre os atletas do Novorizontino naquela partida. Em caso de empate, todos os empatados contam.

### 1.4 Leitura de jogo (NOVO: o diferencial do Tigre FC)

É o "desafio de escalar o time certo" que o popup já promete.

```
ACERTOU_TITULAR      +1 por jogador escalado que foi titular de verdade
ACERTOU_FORMACAO     +3 se a formação bate com a oficial
LEITURA_PERFEITA     +15 bônus se acertar os 11 titulares
```

Esse eixo premia quem acompanha treino, coletiva e notícia, ou seja, **quem consome o portal**. Ele liga o conteúdo ao jogo e espalha o ranking.

### 1.5 Desempate (nesta ordem)

1. Total de pontos
2. Nº de placares exatos
3. Nº de "Leitura perfeita"
4. Nº de rodadas jogadas
5. Quem salvou a escalação primeiro (timestamp)

No Redis, o desempate vai embutido no score do sorted set:
`score = pontos·10⁶ + exatos·10⁴ + perfeitas·10² + rodadas`.
Esse valor fica abaixo de 2⁵³ para qualquer pontuação realista. O critério 5 entra como desempate final na listagem.

---

## 2. Gamificação

### 2.1 XP: o que dá e quanto

| Ação | XP | Limite |
|---|---|---|
| Escalar na rodada | 50 | 1 por partida |
| Escalar 5 rodadas seguidas (sequência) | +100 | a cada 5 |
| Cravar placar | 40 | — |
| Leitura perfeita | 80 | — |
| Votar no Mercado da Torcida | 10 | 3/dia |
| Montar/compartilhar Time dos Sonhos | 20 | 1/dia |
| Ler matéria até o fim | 5 | 5/dia |
| Convidar amigo que escala pela 1ª vez | 100 | 10/temporada |
| Login diário (check-in) | 5 | 1/dia |

Toda XP é um **evento num ledger** (§4). O limite diário é aplicado no servidor com chave Redis `xp:cap:{user}:{acao}:{dia}`. O cliente nunca informa quanto ganhou.

### 2.2 Níveis e patentes (identidade própria, sem copiar nome de jogo)

A curva é `XP para o nível n = 100·n^1.5`. O nível 10 sai em ~3 semanas de uso; o 50 exige uma temporada inteira.

| Níveis | Patente | Visual do card de perfil |
|---|---|---|
| 1–4 | Filhote | Prata fosco |
| 5–9 | Tigre de Várzea | Bronze |
| 10–19 | Tigre da Arquibancada | Ouro |
| 20–29 | Garra Aurinegra | Ouro + brilho neon |
| 30–39 | Fera do Jorjão | Holográfico |
| 40–49 | Lenda de Novo Horizonte | Holográfico animado |
| 50+ | **Imortal** | Card "lenda" (raridade do CardFifa) |

As raridades do `CardFifa.tsx` já existem e **viram a moldura do avatar** do usuário. Tudo isso é reaproveitamento.

### 2.3 Divisões por competição (o "elo")

No fim de cada competição, as divisões são distribuídas por **percentil**. É percentil, e não pontos absolutos, para continuar justo com 50 ou com 50 mil jogadores:

| Divisão | Faixa |
|---|---|
| **Elite Aurinegra** | Top 1% (mín. top 10) |
| Diamante | até 5% |
| Platina | até 15% |
| Ouro | até 35% |
| Prata | até 65% |
| Bronze | restante, com ≥ 3 rodadas jogadas |

A divisão aparece no perfil como insígnia daquela competição ("Ouro · Paulistão 27"). Elas se acumulam e formam o histórico.

### 2.4 Conquistas (badges)

O catálogo fica estático em `src/data/tigre-fc-conquistas.ts`, e a regra de cada uma é uma função pura avaliada após cada rodada processada. Lançamento com cerca de 20:

- **Primeiro passo**: primeira escalação
- **Vidente**: cravou um placar · **Nostradamus**: cravou 3
- **Olho de olheiro**: Leitura perfeita
- **Capitão certeiro**: capitão fez gol
- **Faixa no braço**: capitão foi o Craque da Rodada
- **Invicto**: 10 rodadas seguidas escaladas
- **Pé quente**: escalou todas as vitórias de um mês
- **Fundador**: escalou na estreia do nome FURIA Novorizontino (edição única, nunca mais se obtém)
- **Cartola da torcida**: criou uma liga com 10+ membros
- **Recrutador**: 3 amigos convidados que escalaram
- **Mercado aberto**: votou em 10 reforços diferentes
- Conquistas **patrocinadas** (§6): "Desafio [Marca]"

Badge raro com data é o melhor gatilho de compartilhamento. Cada conquista ganha arte própria no formato do `PosterTime`.

### 2.5 Missões semanais (pré-temporada e entre jogos)

Na pré-temporada não há jogo, então as missões mantêm a turma ativa. O ciclo é de segunda a domingo, com 3 missões por semana sorteadas de um catálogo. Exemplos: "Vote em 3 reforços", "Monte o time dos sonhos no 3-5-2", "Leia a matéria da semana". Completar as 3 dá **baú de XP**. Depois de janeiro, as missões passam a girar em torno da rodada.

### 2.6 Sequência (streak)

O contador conta rodadas seguidas escaladas e aparece com 🔥 no header do Tigre FC. Perder a sequência dói, e esse é o ponto. Cada usuário tem **1 "proteção de sequência" por competição**: se esquecer uma rodada, ela não quebra.

---

## 3. Ligas

### 3.1 Tipos

| Tipo | Quem cria | Entrada | Ranking |
|---|---|---|---|
| **Oficial · Geral** | Sistema | Automática | Todos |
| **Oficial · Cidades** | Sistema | Usuário escolhe a cidade no perfil | Novo Horizonte, Rio Preto, Catanduva, Itápolis… |
| **Privada** | Usuário | Código/link de convite | Membros |
| **Patrocinada** | Admin | Aberta ou com código | Marca no topo, prêmio da marca |
| **Mata-mata** (fase 3) | Usuário/admin | Inscrição até uma data | Confrontos diretos por rodada |

### 3.2 Regras das ligas privadas

- Até **5 ligas criadas** e **20 participações** por usuário.
- Até **500 membros** por liga. Isso limita o fan-out de atualização (§4.3).
- Código de 6 caracteres sem ambiguidade (sem 0/O/1/I) e link `onovorizontino.com.br/tigre-fc/ligas/entrar/ABC123`.
- **Ponto de partida**: a liga conta pontos a partir da rodada em que foi criada. Quem entra depois soma tudo o que fez desde a criação da liga, porque os pontos são da pessoa e não da liga.
- O dono pode renomear, trocar o escudo (um dos 6 presets) e remover membros. Se o dono sair, a liga passa para o membro mais antigo.
- Moderação: o nome passa por um filtro de palavrões e o admin pode ocultar qualquer liga.

### 3.3 Cidades

A liga regional é **o maior ativo comercial local**. "Ranking de Catanduva apresentado por [loja de Catanduva]" é patrocínio que comércio pequeno consegue comprar.

---

## 4. Arquitetura técnica

### 4.1 Peças

```
                ┌──────────────────────────────────────────┐
  Navegador ───▶│ Next.js (Vercel) · App Router            │
                │  /tigre-fc/*  páginas                    │
                │  /api/tigre-fc/*  rotas (server-only)    │
                └───────┬──────────────────────┬───────────┘
                        │                      │
                  Auth.js (Google)        Cron Vercel
                        │                (processa rodada)
          ┌─────────────┴───────┐              │
          ▼                     ▼              ▼
   Neon Postgres          Upstash Redis   Admin de scouts
   (fonte da verdade)     (velocidade)    (/admin/tigre-fc)
   usuários, escalações,  rankings ZSET,
   scouts, ledger de      limites, cache,
   pontos e XP, ligas     contadores
```

- **Neon Postgres** é a fonte da verdade. Qualquer ranking pode ser **reconstruído do zero** a partir do ledger. É isso que nos salva se o Redis for perdido, e foi o que faltou quando o Supabase caiu.
- **Upstash Redis** (já configurado e funcionando no Mercado) guarda os rankings como sorted sets, os limites de XP, rate limit e cache do perfil. Tudo nele é descartável.
- **Auth.js v5 + Google** substitui o Supabase Auth. Usa sessão JWT em cookie, sem adapter, e faz upsert do usuário no Neon no primeiro login.
- **Dependências novas** (o build da Vercel instala; aqui no container não dá para instalar): `next-auth@5`, `@neondatabase/serverless`. Para o SQL, uso queries escritas à mão com tipos TS, sem ORM, para manter o bundle leve.
- **Backups**: export diário do Neon (branch automático) e um `pg_dump` semanal para o seu Drive. Nunca mais um único ponto de falha.

### 4.2 Modelo de dados (Postgres)

```sql
usuarios          (id uuid pk, google_sub text unique, nome, apelido unique, avatar_url,
                   cidade, criado_em, xp_total int, nivel int, banido bool,
                   aceitou_termos_em timestamptz)            -- LGPD
competicoes       (id text pk 'paulistao-2027', nome, temporada int, inicio, fim, status)
partidas          (id text pk, competicao_id fk, rodada int, mandante, visitante,
                   inicio timestamptz, trava_em timestamptz,  -- = início do jogo
                   placar_nov int, placar_adv int, formacao_oficial text,
                   status 'agendada'|'travada'|'encerrada'|'processada')
atletas           (id text pk, nome, posicao, numero, foto, ativo bool)   -- semente: ELENCO_2027
escalacoes        (usuario_id, partida_id, formacao, capitao_id, heroi_id,
                   palpite_nov, palpite_adv, salva_em, pk(usuario_id, partida_id))
escalacao_atletas (usuario_id, partida_id, atleta_id, slot, reserva bool)
scouts            (partida_id, atleta_id, titular bool, minutos, gols, assist,
                   amarelo, vermelho, gol_sofrido_equipe int, pk(partida_id, atleta_id))
pontos_eventos    (id bigserial, usuario_id, partida_id, tipo text, atleta_id null,
                   pontos int, unique(usuario_id, partida_id, tipo, atleta_id))  -- LEDGER
xp_eventos        (id bigserial, usuario_id, acao text, xp int, ref text, criado_em,
                   unique(usuario_id, acao, ref))                                 -- LEDGER
conquistas_usuario(usuario_id, conquista_id, obtida_em, ref, pk(usuario_id, conquista_id))
divisoes_usuario  (usuario_id, competicao_id, divisao, posicao, percentil)
ligas             (id uuid, nome, codigo unique, tipo, dono_id, patrocinador_id null,
                   escudo, criada_em, rodada_inicio_partida_id, oculta bool)
liga_membros      (liga_id, usuario_id, entrou_em, pk(liga_id, usuario_id))
patrocinadores    (id, nome, logo, link, ativo)
```

A **unique key nos ledgers** é o que torna o processamento **idempotente**: rodar o cálculo de uma partida duas vezes não duplica ponto. Para corrigir um scout errado, apago os eventos daquela partida e reprocesso.

### 4.3 Ciclo de uma rodada

```
T-7d    partida criada pelo admin → status agendada; popup "PARTIDA ENCONTRADA" passa a usar ela
...     torcida escala; cada salvamento revalida no servidor (11 atletas, formação válida,
        capitão/herói ∈ XI, atletas ativos, now < trava_em)
T0      trava_em atingido → API recusa salvamento (checagem por relógio do servidor, não do cliente)
T0      admin registra a escalação oficial (11 + formação) → pontos de "Leitura de jogo" já
        podem ser calculados e mostrados ao vivo ("você acertou 9 de 11")
T+2h    admin lança scouts em /admin/tigre-fc/scouts (formulário de 1 tela, ~5 min)
        → POST /api/tigre-fc/processar-partida (TIGRE_FC_ADMIN_SECRET)
          1. transação Postgres: apaga e regrava pontos_eventos da partida
          2. calcula Craque da Rodada → evento HEROI
          3. agrega total por usuário
          4. Redis pipeline (lotes de 500):
               ZADD rank:{comp}:rodada:{partida}  score  user
               ZINCRBY rank:{comp}:geral           Δ      user
               ZINCRBY rank:{comp}:mes:{aaaa-mm}   Δ      user
               ZINCRBY rank:{comp}:cidade:{cidade} Δ      user
               ZINCRBY rank:liga:{ligaId}          Δ      user   (para cada liga do usuário)
          5. avalia conquistas e XP → ledgers
          6. status = processada · revalidatePath das páginas de ranking
T+2h+   notificação "Seus pontos saíram" (Web Push, fase 2) + arte de resultado compartilhável
```

O **cron da Vercel** (já existe a pasta `cron-processar`) roda a cada 15 minutos. Ele trava partidas que passaram do horário e reprocessa as que ficaram com status `encerrada` por falha. Assim nada depende de alguém lembrar.

**Reconstrução**: `POST /api/tigre-fc/admin/reconstruir-rankings` apaga as chaves `rank:*` e as recria a partir do `pontos_eventos`. Rodar isso deve ser rotina, não emergência.

### 4.4 Leitura dos rankings

- Top 100: `ZREVRANGE rank:… 0 99 WITHSCORES`, depois busca de nome e avatar em lote, com cache de 60 s.
- "Minha posição": `ZREVRANK` + `ZSCORE`. Responde em 1 ms, mesmo com 100 mil usuários.
- "Ao meu redor": `ZREVRANGE` de posição −5 a +5, para mostrar quem você precisa passar.
- As páginas de ranking são Server Components com `revalidate: 60`. A parte "você" é buscada no cliente.

### 4.5 Rotas de API

| Rota | Método | Auth |
|---|---|---|
| `/api/auth/[...nextauth]` | — | Auth.js |
| `/api/tigre-fc/eu` | GET | usuário: perfil, XP, nível, sequência, ligas |
| `/api/tigre-fc/partida-atual` | GET | público |
| `/api/tigre-fc/escalacao` | GET/PUT | usuário |
| `/api/tigre-fc/ranking?escopo=geral\|rodada\|mes\|cidade\|liga&id=` | GET | público (+ "você" se logado) |
| `/api/tigre-fc/ligas` | GET/POST | usuário |
| `/api/tigre-fc/ligas/entrar` | POST `{codigo}` | usuário |
| `/api/tigre-fc/ligas/[id]` | GET/PATCH/DELETE | membro / dono |
| `/api/tigre-fc/xp` | POST `{acao, ref}` | usuário: só ações client-side (ler matéria, compartilhar), com limite |
| `/api/tigre-fc/admin/partidas`, `/scouts`, `/processar`, `/reconstruir` | POST | `TIGRE_FC_ADMIN_SECRET` + e-mail admin na sessão |

As rotas antigas que dependiam do Supabase (`minha-escalacao`, `salvar-escalacao`, `perfil`, `ligas`, `calcular-pontos`, `processar-resultado`) são substituídas. A RPC `processar_jogo_completo` vira código TypeScript versionado no repositório, e não mais função escondida no banco.

### 4.6 Telas

```
/tigre-fc                 hub (já existe) + card "Próxima rodada" quando houver partida
/tigre-fc/entrar          login Google (1 botão, termos LGPD)
/tigre-fc/escalar         campo 3D (já existe) + capitão/herói/placar + contador até trava
/tigre-fc/rodada/[id]     resultado: pontos por eixo, Craque da Rodada, arte para compartilhar
/tigre-fc/ranking         abas Geral · Rodada · Mês · Cidade, com "você" fixado no rodapé
/tigre-fc/ligas           minhas ligas + criar + entrar por código
/tigre-fc/ligas/[id]      ranking da liga, convite, configurações (dono)
/tigre-fc/perfil/[apelido] card de jogador do usuário: patente, divisões, conquistas, histórico
/admin/tigre-fc           partidas, escalação oficial, scouts, processar, moderação de ligas
```

### 4.7 Segurança e antitrapaça

- Uma conta por Google. Os cálculos rodam todos no servidor. A trava usa o relógio do servidor.
- Rate limit por usuário e IP nas rotas de escrita (padrão que o Mercado já usa).
- Uma escalação feita depois da trava é recusada e registrada em log.
- Contas novas com padrão de farm de convites (mesmo IP, criadas na mesma hora) não geram XP de convite.
- Apelido com filtro. A denúncia de perfil ou liga vai para a fila de moderação do admin.

---

## 5. Cuidados legais (ler antes de anunciar prêmio)

- **Sem dinheiro e sem compra** continua sendo a regra. Pontos e XP nunca são comprados.
- **Prêmio físico** (camisa, ingresso, produto de patrocinador): no Brasil, distribuição gratuita de prêmios ligada a marca pode exigir autorização da SPA/Ministério da Fazenda (Lei 5.768/71). Prêmio por mérito em jogo de conhecimento pode se enquadrar como concurso, mas isso **precisa ser confirmado com um advogado** antes da primeira liga patrocinada com prêmio. Não sou advogado; é um alerta.
- **Casas de apostas** como patrocinadoras de liga: o setor tem regras próprias de publicidade e proibição para menores. Evite ou consulte antes, e combine com a FURIA.
- **LGPD**: o aceite dos termos fica registrado (`aceitou_termos_em`), a pessoa pode excluir a conta e os dados por conta própria, e a cidade é opcional.
- **Uso da marca FURIA** nas ligas e conquistas patrocinadas: alinhar com o contato da FURIA, como já combinado para o escudo.

---

## 6. Onde isso vira patrocínio (o argumento para a FURIA)

O sistema já nasce **medindo o que patrocinador compra**:

| Métrica | Fonte |
|---|---|
| Usuários ativos por rodada | `escalacoes` por partida |
| Retenção (sequência média, % que volta na rodada seguinte) | ledger de XP |
| Alcance orgânico | compartilhamentos de arte + convites convertidos |
| Distribuição regional | ranking por cidade |
| Tempo no portal vindo do jogo | XP de leitura |

**Inventário vendável**, todos com espaço de logo previsto nos componentes:

1. **Liga patrocinada**: "Liga [Marca]", com escudo da marca e prêmio da marca.
2. **Craque da Rodada apresentado por…**: arte compartilhada toda rodada.
3. **Ranking da cidade apresentado por…**: comércio regional.
4. **Conquista patrocinada**: "Desafio [Marca]: crave o placar do clássico".
5. **Missão da semana patrocinada** na pré-temporada.
6. Slot do **Mercado da Torcida**, que já existe.

Um painel `/admin/tigre-fc/metricas` reúne esses números num PDF mensal de media kit.

---

## 7. Plano de entrega

| Fase | Quando | Entrega |
|---|---|---|
| **0 · Pré-temporada** (no ar) | agora | Time dos Sonhos, Mercado da Torcida, elenco 2027, popup |
| **1 · Base** | até ~10/dez | Neon + Auth.js Google, perfil, XP + níveis + missões semanais (pré-temporada ganha "vida") |
| **2 · Rodada** | até a estreia no Paulistão | Partidas, escalação com trava, capitão/herói/placar/Leitura de jogo, admin de scouts, processamento, ranking Geral/Rodada/Cidade, ligas privadas, arte de resultado |
| **3 · Temporada** | durante o Paulistão | Conquistas, divisões no fim do Paulistão, ligas patrocinadas, Web Push, painel de métricas |
| **4 · Série A** | abril | Mata-mata, temporada nova, Hall da Fama, "Fundador" vira peça de colecionador |

**O que preciso de você para a fase 1:**

1. **Criar o banco no Neon** pela integração da Vercel (Storage → Neon). O caminho é igual ao do Upstash, e as variáveis entram sozinhas.
2. **Criar o OAuth do Google** no Google Cloud Console, com o redirect `https://www.onovorizontino.com.br/api/auth/callback/google` e o dos previews. Coloque `AUTH_GOOGLE_ID` e `AUTH_GOOGLE_SECRET` direto nas variáveis da Vercel, **nunca no chat**.
3. Definir **quem é admin** (e-mail Google) para lançar scouts.
4. Confirmar a **tabela do Paulistão 2027** quando a FPF divulgar.

## 8. Decisões em aberto

- ~~**Banco de reservas**~~ **Decidido (29/11):** 5 reservas. Cada reserva escolhido que entrar em campo soma os próprios scouts (inclui `RESERVA_ENTROU` +3). Capitão e herói só entre os 11.
- **Capitão ×2 em pontos negativos?** *Sugestão: sim, o risco faz parte.*
- **Copa do Brasil 2027** entra como competição separada ou soma ao geral da temporada? *Sugestão: separada, com ranking próprio, e um "Geral 2027" que soma tudo.*
- Prêmios para o top da temporada: depende do §5.
