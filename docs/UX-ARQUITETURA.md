# O Novorizontino — Arquitetura de UX/UI (nov/2026)

## 1. Mapa de arquitetura de informação

```
Shell global (src/components/shell/AppShell.tsx — em todas as páginas, menos /admin e /escritorio)
├── Header fixo (PortalHeader)  · 64px · z-50
│   ├── [← Voltar]  em toda rota ≠ "/" (histórico do portal; se veio de fora, sobe para a rota pai)
│   ├── Logo → Início
│   └── Desktop: Início · Notícias · Tigre TV · Escalação · Tabela · Tigre FC · Expediente
│       Mobile: menu ☰ com os mesmos itens
├── Conteúdo  (.shell-conteudo reserva o espaço da toolbar no celular)
└── Toolbar inferior (BottomNav, só celular) · 64px + safe-area · z-60
    Início · Notícias · [TIGRE FC] · Ranking · Meu time

Início (/)
├── Próximo jogo · Manchete · Nova era FURIA · Notícias · Vitrine Tigre FC · Manifesto · CT
Notícias (/noticias, /noticias/[slug])
Tigre FC (/tigre-fc)  ← carro-chefe
├── Elenco 2027 (cards de vidro; vagas com escudos Novorizontino + FURIA)
├── Time dos Sonhos (#time-dos-sonhos)  → campo 3D + gaveta EA FC
├── Mercado da Torcida (#mercado)       → votação + ranking
├── Série A 2027 · O que vem aí
└── /tigre-fc/temporada-2026 (arquivo)
```

### Camadas (z-index) — regra única

| Camada | z-index | Onde |
|---|---|---|
| Conteúdo / barras sticky internas | 0–40 | `top: var(--shell-top)` — nunca `top: 0` |
| Header global | 50 | sticky top 0 |
| Toolbar inferior | 60 | fixed bottom 0 |
| Gavetas e modais | 2000+ | cobrem header e toolbar de propósito |

### Sobreposições corrigidas

- `/noticias`: barra de filtros era `sticky top-0 z-50`, mesma camada do header → passou para `top: var(--shell-top)`, z-40.
- `/copa`, `CopaSubnav`, `CategoryNav`, Tigre FC 2026: mesma correção.
- Header duplicado em `/noticias/layout.tsx`, home e Tigre FC removido (o shell já renderiza).
- 23 páginas não tinham header nem voltar → agora todas têm.
- Toolbar inferior: conteúdo ganha `padding-bottom: var(--shell-bottom)`; banners fixos (LGPD, FAB) sobem para cima dela.
- Âncoras (#mercado) usam `scroll-padding-top` para não ficarem escondidas atrás do header.
- `viewport-fit=cover` + `env(safe-area-inset-bottom)` para iPhone com barra de gestos.

## 2. Jornada (mobile-first)

```mermaid
flowchart TD
  A[Chega pelo WhatsApp/Instagram ou Início] --> B[Toca TIGRE FC na toolbar]
  B --> C[Vê elenco 2027 e o campo]
  C --> D{Como quer montar?}
  D -- Rápido --> E[⚡ Auto-escalar com o elenco 2027]
  D -- Do meu jeito --> F[Toca numa posição do campo]
  F --> G[Gaveta EA FC: filtro já na posição]
  G --> H{Elenco ou Sonho?}
  H -- Elenco --> I[Toca o card → Escalar]
  H -- Sonho --> J[Nome + clube → card holográfico]
  E --> K[Campo com cards; arrasta para ajustar ou trocar]
  I --> K
  J --> K
  K --> L{11/11?}
  L -- Não --> F
  L -- Sim --> M[Confete + pedir capitão]
  M --> N[Salvar e compartilhar imagem]
  N --> O[Enviar reforços para o Mercado]
  O --> P[Ranking Mais pedidos]
```

Salvamento automático no aparelho a cada mudança — não existe botão "salvar" obrigatório nem cadastro nesta fase.

## 3. Componentes

| Peça | Arquivo |
|---|---|
| Shell, header com Voltar, toolbar | `src/components/shell/AppShell.tsx`, `BottomNav.tsx`, `layout/PortalHeader.tsx` |
| Projeção 3D (escala por profundidade, arraste) | `src/lib/tigre-fc/perspectiva.ts` |
| Campo 3D | `src/components/tigre-fc/pre-temporada/Campo3D.tsx` |
| Card vidro/neon por raridade | `.../pre-temporada/CardFifa.tsx` (lenda = capitão, neon = renovou, ouro = contrato, sonho = holográfico, vazio = escudos) |
| Gaveta de escolha estilo EA FC | `.../pre-temporada/SeletorFifa.tsx` |
| Orquestração (auto-escalar, troca, capitão, progresso, compartilhar) | `.../pre-temporada/TimeDosSonhos.tsx` |

## 4. Próximos passos de UX

- Contagem regressiva para a 1ª rodada quando o calendário do Paulistão 2027 sair (`ROADMAP` em `/tigre-fc`).
- Patrimônio/orçamento por atleta quando a pontuação real voltar (novo banco).
- Haptics extras e som opcional ao fechar o time.
