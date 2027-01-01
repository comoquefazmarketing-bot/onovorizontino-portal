// Fundo renderizado do escritÃ³rio (22/12): uma imagem realista como cenÃ¡rio e cada agente por cima, no lugar dele.
// Coordenadas em % da largura (x) e da altura (y) da imagem. Mapeadas olhando a imagem, cadeira por cadeira.
export type Ponto = { x: number; y: number };
export type VistaFoto = { x: number; y: number; zoom: number };

export const FUNDO = {
  src: '/img/escritorio/fundo-escritorio.jpg',
  largura: 1344,
  altura: 756,
  /** Onde cada agente trabalha (a cabeÃ§a de quem estÃ¡ sentado). */
  lugares: {
    // RedaÃ§Ã£o: o bloco de mesas do meio, com a Duda na ponta
    duda: { x: 51, y: 39.4 }, radar: { x: 54.6, y: 42.9 }, termometro: { x: 44, y: 45.8 }, redator: { x: 48.4, y: 48.8 },
    vigia: { x: 52.4, y: 50.8 }, narrador: { x: 43.5, y: 52.9 }, sentinela: { x: 40.2, y: 50.6 }, igor: { x: 47.2, y: 55.4 }, claude: { x: 47.4, y: 43.2 },
    // Tigre FC e ConteÃºdo: o bloco de mesas da frente, perto da fachada
    automacao: { x: 64.5, y: 53.3 }, conferencia: { x: 71.5, y: 60.2 }, engajamento: { x: 57.5, y: 68.2 },
    beto: { x: 68.4, y: 56.4 }, tati: { x: 64.4, y: 63 }, dani: { x: 65.3, y: 67.8 },
    canal: { x: 61, y: 55.9 }, bomdia: { x: 58, y: 60.2 }, x: { x: 61.5, y: 62.2 }, fimdesemana: { x: 54, y: 65.2 }, elenco: { x: 57.8, y: 64 },
    // ApuraÃ§Ã£o: a mesa comprida da sala de reuniÃ£o
    noite: { x: 61, y: 35.4 }, manha: { x: 60.6, y: 40.6 }, tarde: { x: 62.6, y: 43.8 }, guinegao: { x: 64.6, y: 45.9 },
    // Diretoria: a sala redonda do canto
    assessor: { x: 79.5, y: 47.9 }, helena: { x: 82, y: 47.9 }, brief: { x: 76.5, y: 50.9 }, checkins: { x: 82.4, y: 50.9 },
    // 01/01/2027: especialistas novos, cada um no bloco do seu setor, longe das cadeiras ocupadas
    seo_head: { x: 55.8, y: 47.2 }, data_bi: { x: 79.5, y: 53.8 }, qa_sre: { x: 68.2, y: 61.8 }, video_head: { x: 61.8, y: 66.6 },
    produto_visao: { x: 70.4, y: 65.2 }, seo_discover: { x: 50.6, y: 55.4 }, velocidade_escala: { x: 73.8, y: 63.4 }, ia_dados: { x: 76.4, y: 54.8 },
    // Sundar movido para dentro da Redação (ala interna)
    seo_discover: { x: 50.6, y: 46.5 },
    seo_discover: { x: 50.6, y: 55.4 },
  } as Record<string, Ponto>,
  /** Mesas vazias das vagas abertas do Tigre FC. */
  vagas: [] as Ponto[],
  destinos: {
    telao: [
      [34.5, 41.5], [36.5, 40.3], [38.5, 39.1], [40.5, 37.9], [42.5, 36.7], [44.5, 35.5],
      [36, 43.8], [38, 42.6], [40, 41.4], [42, 40.2], [44, 39], [46, 37.8],
      [37.5, 46.2], [39.5, 45], [41.5, 43.8], [43.5, 42.6], [45.5, 41.4], [35, 37.8], [33, 39], [47.5, 36.4], [31.5, 42.5],
    ].map(([x, y]) => ({ x, y })),
    reuniao: [[66, 35.3], [68, 37.3], [70, 39.3], [66.6, 48.2], [59, 38.5], [71.5, 41.5]].map(([x, y]) => ({ x, y })),
    chefe: [[48.4, 83], [51.8, 82], [47, 86.2], [50.2, 86.8], [53.4, 85.6], [44.6, 84.6], [42.5, 82.6], [55, 83.4]].map(([x, y]) => ({ x, y })),
    lounge: [[36, 62.6], [38.6, 63.8], [41, 65.2], [31, 66.8], [33.4, 68.2], [38, 28.8], [41.6, 31.4], [34.5, 66], [43.5, 63.5], [29, 64.5]].map(([x, y]) => ({ x, y })),
    cafe: [[29, 53.8], [31.5, 52.8], [33.2, 51.8], [35, 49.5], [35.8, 53.4], [27.5, 58.2], [30.5, 57.6], [33.2, 56.6], [36.6, 46.8], [24.6, 57.2]].map(([x, y]) => ({ x, y })),
  } as Record<'telao' | 'reuniao' | 'chefe' | 'lounge' | 'cafe', Ponto[]>,
  /** TelÃ£o no painel de mÃ¡rmore atrÃ¡s da recepÃ§Ã£o (desenhado por cima da imagem). */
  telao: { x: 29.6, y: 26.6, largura: 9.4, inclinacao: -19 },
  /** Sala do Felipe (a do canto da frente, com quadros). */
  salaChefe: { x: 41, y: 70, w: 15, h: 19, rotulo: { x: 46, y: 72.5 } },
  vistas: {
    geral: { x: 53, y: 55, zoom: 0.86 },
    chefe: { x: 47, y: 80, zoom: 2.6 }, frentechefe: { x: 47, y: 80, zoom: 2.2 },
    telao: { x: 34, y: 33, zoom: 2.4 }, entrada: { x: 37, y: 36, zoom: 2 }, organograma: { x: 52, y: 52, zoom: 1 },
    reuniao: { x: 64, y: 40, zoom: 2.4 }, lounge: { x: 36, y: 60, zoom: 2.3 }, copa: { x: 29, y: 52, zoom: 2.4 },
    diretoria: { x: 79, y: 51, zoom: 2.6 }, redacao: { x: 48, y: 48, zoom: 2.2 }, operacoes: { x: 63, y: 59, zoom: 2.2 },
    conteudo: { x: 60, y: 60, zoom: 2.2 }, apuracao: { x: 64, y: 40, zoom: 2.4 },
  } as Record<string, VistaFoto>,
};
