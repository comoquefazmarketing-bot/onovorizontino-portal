# Vídeos automáticos (Shorts 9:16 e vídeo longo 16:9)

Estes arquivos rodam na VPS, em `/root/shorts-novorizontino` (não fazem parte do site).

- `motor-video-v2.mjs`: fonética só na voz; imagens reais sempre que houver (capa vertical da própria matéria em tela cheia, fotos do corpo com crédito permitido, `acervo_portal/`, fotos reais do portal em `fallback-portal.json`, pasta `broll/`), mais 3 a 5 ilustrações por IA marcadas na tela. 6 a 8 cenas no Short, 16 a 22 no longo, com zoom/pan e xfade. Título grande no topo (gancho nos 5 primeiros segundos, depois fixo), legendas de 3 a 5 palavras embaixo, barra de progresso amarela, crédito de cada cena no rodapé. Sem fundo preto com logo pequeno: se faltar foto, usa fotos reais do portal; o cartão de texto só aparece se nenhuma imagem baixar.
- `aplicar-v2.mjs`: cria `gerar-shorts-v2.mjs` a partir do `gerar-shorts.mjs` da VPS (o original fica intacto), com 3 tentativas no roteiro quando o Gemini responde 503.
- `gerar-video-longo.mjs`: 1920x1080, 650–750 palavras; só publica com `PUBLICAR=1`.
- `fallback-portal.json`: gerado com `node extrair-fallback.mjs src/data/materias-estaticas.ts fallback-portal.json` (só crédito permitido, sem base/menores). Rodar de novo quando entrarem matérias novas.

## Instalar e testar na VPS (sem publicar)
    cd /root/shorts-novorizontino
    # copiar para cá: motor-video-v2.mjs aplicar-v2.mjs gerar-video-longo.mjs fallback-portal.json
    node aplicar-v2.mjs && node --check gerar-shorts-v2.mjs
    TESTE=1 PRIVADO=1 SAIDA=/root/shorts-novorizontino/teste_novo_visual.mp4 node gerar-shorts-v2.mjs
    SAIDA=/root/shorts-novorizontino/teste_novo_visual_longo.mp4 node gerar-video-longo.mjs

## Agendamento (08h, 13h e 19h de Brasília)
O crontab da VPS roda `0 11,16,22 * * *`, que é 08h/13h/19h só se o relógio do servidor estiver em UTC (`timedatectl` mostra). Para conferir um dia sem publicação:

    tail -50 /root/shorts-novorizontino/shorts.log
    grep CRON /var/log/syslog | tail

Causas já vistas no log: Gemini 503 no roteiro (a v2 tenta 3 vezes) e nenhuma matéria nova (todas já em `publicados.json`). Depois do teste aprovado, trocar no crontab `gerar-shorts.mjs` por `gerar-shorts-v2.mjs`.
