// motor-video-v2.mjs — Portal O Novorizontino
// Fonética para a voz, central de imagens (portal + IA) e montagem com várias cenas.
// Usado por gerar-shorts-v2.mjs (9:16) e gerar-video-longo.mjs (16:9).
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const exec = promisify(execFile);
const BASE = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://www.onovorizontino.com.br';
const PASTA_ACERVO = path.join(BASE, 'acervo_portal');
const PASTA_BROLL = path.join(BASE, 'broll');
const AMARELO = '#FACC15';
const PRETO = '#050505';
const log = (...a) => console.log('[motor-v2]', ...a);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ============================================================================
// 1. DICIONÁRIO FONÉTICO (só no texto que vai para a voz; legendas ficam com a grafia certa)
// ============================================================================
const FONETICA = [
  [/novorizontin/giu, (m) => (m[0] === 'N' ? 'Nôvorizontín' : 'nôvorizontín')],
  [/(?<![\p{L}\d])enderson(?![\p{L}\d])/giu, 'Énderson'],
  [/(?<![\p{L}\d])perotti(?![\p{L}\d])/giu, 'Peróti'],
  [/(?<![\p{L}\d])uol(?![\p{L}\d])/giu, 'Uól'],
  [/(?<![\p{L}\d])ge(?![\p{L}\d])/gu, 'Gê É'],
  [/(?<![\p{L}\d])GE(?![\p{L}\d])/gu, 'Gê É'],
  [/(?<![\p{L}\d])jorjão(?![\p{L}\d])/giu, 'Jorjãum'],
  [/(?<![\p{L}\d])f[uú]ria(?![\p{L}\d])/giu, 'Fúria'],
];

// Para acrescentar nomes sem mexer no código: fonetica.json na pasta, ex. {"Rômulo": "Rômulo"}
function dicionarioExtra() {
  try {
    const f = path.join(BASE, 'fonetica.json');
    if (!fs.existsSync(f)) return [];
    return Object.entries(JSON.parse(fs.readFileSync(f, 'utf8'))).map(([de, para]) => [
      new RegExp(`(?<![\\p{L}\\d])${de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'giu'),
      para,
    ]);
  } catch (e) {
    log('fonetica.json ignorado:', e.message);
    return [];
  }
}

export function aplicarFonetica(texto) {
  let t = String(texto || '');
  for (const [re, troca] of [...FONETICA, ...dicionarioExtra()]) t = t.replace(re, troca);
  return t;
}

// ============================================================================
// 2. VOZ (Gemini TTS) — em partes, para aguentar o vídeo longo
// ============================================================================
async function gemini(modelo, corpo, tentativas = 4) {
  const chave = process.env.GEMINI_API_KEY || '';
  if (!chave) throw new Error('GEMINI_API_KEY ausente no .env');
  let ultimo = '';
  for (let i = 0; i < tentativas; i++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify(corpo),
    });
    const txt = await res.text();
    if (res.ok) return JSON.parse(txt);
    ultimo = `${res.status} ${txt.slice(0, 300)}`;
    if (![429, 500, 502, 503, 504].includes(res.status)) break;
    await espera(4000 * (i + 1));
  }
  throw new Error(`Gemini ${modelo}: ${ultimo}`);
}

function partesDoTexto(texto, max = 900) {
  const frases = String(texto).match(/[^.!?…]+[.!?…]*\s*/g) || [texto];
  const partes = [];
  let atual = '';
  for (const f of frases) {
    if ((atual + f).length > max && atual) {
      partes.push(atual.trim());
      atual = '';
    }
    atual += f;
  }
  if (atual.trim()) partes.push(atual.trim());
  return partes;
}

export async function gerarAudioTTSv2(texto, destinoMp3, { voz = 'Charon' } = {}) {
  const falado = aplicarFonetica(texto);
  const partes = partesDoTexto(falado);
  const buffers = [];
  for (const parte of partes) {
    const data = await gemini('gemini-2.5-flash-preview-tts', {
      contents: [{ parts: [{ text: parte }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } },
      },
    });
    const b64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (!b64) throw new Error('Gemini TTS sem áudio: ' + JSON.stringify(data).slice(0, 300));
    buffers.push(Buffer.from(b64, 'base64'));
    buffers.push(Buffer.alloc(24000 * 2 * 0.25)); // 0,25 s de respiro entre partes
  }
  const pcm = destinoMp3 + '.pcm';
  fs.writeFileSync(pcm, Buffer.concat(buffers));
  await exec('ffmpeg', ['-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', pcm, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', destinoMp3]);
  fs.unlinkSync(pcm);
  log(`voz pronta (${partes.length} parte(s)), fonética aplicada`);
}

// ============================================================================
// 3. CENTRAL DE IMAGENS — fonte 1: acervo do portal (só crédito permitido)
// ============================================================================
const CREDITO_OK = /divulga[cç][aã]o\s*\/?\s*(furia\s+)?novorizontino|portal\s+o\s+novorizontino|felipe\s+makarios|wikimedia/i;
const CREDITO_PROIBIDO = /reprodu|getty|(^|[^\p{L}])ge([^\p{L}]|$)|globo|espn|uol|\btv\b|televis|ag[eê]ncia|estad[aã]o|lance!?|meczyki|instagram|twitter|x\.com|youtube|captura|print|ap photo|reuters|afp|folhapress|gazeta/iu;
const SEM_MENOR = /sub-?\d{2}|copinha|categorias? de base|\bbase\b|juniores|infantil|menor de idade/i;
const GENERICA = /jorj[aã]o|est[aá]dio|torcida|torcedor|treino|reapresenta|elenco|coletiva|caravana|gramado|arquibancada|cidade|novo horizonte/i;

export const creditoPermitido = (c) => !!c && CREDITO_OK.test(c) && !CREDITO_PROIBIDO.test(c);

const absoluta = (src) => {
  if (!src) return null;
  let s = src.replace(/&amp;/g, '&');
  const next = s.match(/\/_next\/image\?url=([^&]+)/);
  if (next) s = decodeURIComponent(next[1]);
  if (s.startsWith('//')) s = 'https:' + s;
  if (s.startsWith('/')) s = SITE + s;
  return /^https:\/\//.test(s) ? s : null;
};
const textoLimpo = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function baixarHtml(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ONovorizontinoVideoBot/2.0' } });
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  return r.text();
}

// Imagens com legenda/crédito: a de capa (<figure> do topo) e as do corpo da matéria.
export function imagensDoHtml(html) {
  const lista = [];
  const semAsides = html.replace(/<aside[\s\S]*?<\/aside>/gi, ' ').replace(/<section[^>]*not-prose[\s\S]*?<\/section>/gi, ' ');
  for (const m of semAsides.matchAll(/<figure[\s\S]*?<\/figure>/gi)) {
    const bloco = m[0];
    const src = absoluta((bloco.match(/<img[^>]*\ssrc="([^"]+)"/i) || [])[1]);
    const legenda = textoLimpo((bloco.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i) || [])[1])
      || textoLimpo((bloco.match(/<p[^>]*absolute[^>]*>([\s\S]*?)<\/p>/i) || [])[1]);
    if (src && !lista.some((x) => x.url === src)) lista.push({ url: src, credito: legenda });
  }
  return lista;
}

async function baixarImagem(url, destinoSemExt) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ONovorizontinoVideoBot/2.0' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 8000) throw new Error('imagem pequena demais');
  const ext = (url.match(/\.(webp|jpe?g|png|avif)(\?|$)/i) || [, 'img'])[1].toLowerCase();
  const destino = `${destinoSemExt}.${ext}`;
  fs.writeFileSync(destino, buf);
  return destino;
}

const tituloDoItem = (it) => textoLimpo((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).replace(/^<!\[CDATA\[|\]\]>$/g, '');

// Lê o feed e guarda em acervo_portal/ as imagens com crédito permitido (renova a cada 6 h).
export async function atualizarAcervo({ maxMaterias = 40, forcar = false } = {}) {
  fs.mkdirSync(PASTA_ACERVO, { recursive: true });
  const arqIndice = path.join(PASTA_ACERVO, 'indice.json');
  const indice = fs.existsSync(arqIndice) ? JSON.parse(fs.readFileSync(arqIndice, 'utf8')) : { atualizado: 0, itens: [], vistos: [] };
  if (!forcar && Date.now() - indice.atualizado < 6 * 3600e3) return indice.itens;
  try {
    const xml = await baixarHtml(`${SITE}/feed.xml`);
    const itens = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]).slice(0, maxMaterias);
    for (const it of itens) {
      const link = (it.match(/<link>([^<]+)<\/link>/) || [])[1];
      const titulo = tituloDoItem(it);
      const categoria = textoLimpo((it.match(/<category>([\s\S]*?)<\/category>/) || [])[1]);
      if (!link || indice.vistos.includes(link)) continue;
      indice.vistos.push(link);
      if (SEM_MENOR.test(titulo + ' ' + categoria)) continue;
      try {
        const html = await baixarHtml(link);
        const slug = link.split('/').filter(Boolean).pop();
        const imgs = imagensDoHtml(html).filter((x) => creditoPermitido(x.credito));
        let n = 0;
        for (const img of imgs) {
          if (indice.itens.some((x) => x.url === img.url)) continue;
          try {
            const arquivo = await baixarImagem(img.url, path.join(PASTA_ACERVO, `${slug}-${n++}`));
            indice.itens.push({
              arquivo: path.basename(arquivo), url: img.url, credito: img.credito, titulo, categoria, slug,
              generica: GENERICA.test(titulo + ' ' + categoria + ' ' + img.credito),
            });
          } catch (e) { /* imagem quebrada: ignora */ }
        }
      } catch (e) {
        log('acervo: falhou', link, e.message);
      }
      await espera(300);
    }
    indice.atualizado = Date.now();
    indice.vistos = indice.vistos.slice(-500);
    fs.writeFileSync(arqIndice, JSON.stringify(indice, null, 2));
    log(`acervo: ${indice.itens.length} imagens autorizadas`);
  } catch (e) {
    log('acervo: sem atualizar agora:', e.message);
  }
  return indice.itens.filter((x) => fs.existsSync(path.join(PASTA_ACERVO, x.arquivo)));
}

// fallback-portal.json: capas e fotos do próprio portal com crédito permitido (gerado por extrair-fallback.mjs)
function fallbackPortal() {
  try { return JSON.parse(fs.readFileSync(path.join(BASE, 'fallback-portal.json'), 'utf8')); } catch (_) { return { capas: {}, fotos: [] }; }
}

const PALAVRAS_FRACAS = new Set(['furia', 'fúria', 'novorizontino', 'tigre', 'portal', 'para', 'como', 'sobre', 'mais', 'novo', 'horizonte', 'série', 'serie', 'time', 'clube', 'quem', 'que', 'com', 'dos', 'das', 'uma', 'ano']);
const chaves = (t) => new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !PALAVRAS_FRACAS.has(w)));

// Só usa foto de outra matéria se ela tiver a ver com o assunto ou for genérica (estádio, torcida, treino).
function escolherDoAcervo(acervo, materia, excluirUrls) {
  const k = chaves(materia.titulo + ' ' + (materia.texto || '').slice(0, 600));
  return acervo
    .filter((x) => !excluirUrls.has(x.url) && x.slug !== materia.slug)
    .map((x) => ({ ...x, pontos: [...chaves(x.titulo)].filter((w) => k.has(w)).length * 2 + (x.generica ? 1 : 0) }))
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || Math.random() - 0.5);
}

// ============================================================================
// 4. CENTRAL DE IMAGENS — fonte 2: cenas temáticas geradas por IA (ilustrativas)
// ============================================================================
const TEMAS_PADRAO = [
  'a football stadium at night seen from the stands, floodlights on, empty pitch',
  'a football resting on the penalty spot, wet grass, dramatic light',
  'crowd of fans seen from behind as distant silhouettes, yellow flares',
  'close-up of stadium seats in yellow and black rows',
  'a tactical board with abstract shapes and arrows, no letters',
];
const promptIA = (tema) => `${tema}. Modern sports photojournalism mood rendered as a stylized cinematic digital illustration, clearly an illustration and not a real photograph. Dominant colors deep black (${PRETO}) and bright yellow (${AMARELO}), dramatic light, shallow depth of field. Strictly no text, no letters, no numbers, no logos, no club crests, no named jerseys, no recognizable people or faces (people only as distant silhouettes or seen from behind), no real athletes, no real news event.`;

export async function gerarImagensIA(temas, pasta, { formato = 'vertical', quantidade = 4 } = {}) {
  const proporcao = formato === 'vertical' ? '9:16' : '16:9';
  const lista = (temas && temas.length ? temas : TEMAS_PADRAO).slice(0, quantidade);
  const saida = [];
  for (let i = 0; i < lista.length; i++) {
    const destino = path.join(pasta, `ia-${i}.png`);
    try {
      let b64 = null;
      try {
        const d = await gemini('gemini-2.5-flash-image', {
          contents: [{ parts: [{ text: promptIA(lista[i]) }] }],
          generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: proporcao } },
        }, 2);
        b64 = d?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
      } catch (e) {
        log('IA (flash-image) falhou, tentando Imagen:', e.message.slice(0, 160));
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY || '' },
          body: JSON.stringify({ instances: [{ prompt: promptIA(lista[i]) }], parameters: { sampleCount: 1, aspectRatio: proporcao } }),
        });
        const d = await r.json();
        b64 = d?.predictions?.[0]?.bytesBase64Encoded;
        if (!b64) throw new Error('Imagen sem imagem: ' + JSON.stringify(d).slice(0, 200));
      }
      if (!b64) throw new Error('sem imagem na resposta');
      fs.writeFileSync(destino, Buffer.from(b64, 'base64'));
      saida.push({ arquivo: destino, credito: 'Imagem ilustrativa gerada por IA', ia: true });
    } catch (e) {
      log(`IA cena ${i} não gerada:`, e.message.slice(0, 200));
    }
  }
  log(`IA: ${saida.length}/${lista.length} cenas geradas`);
  return saida;
}

// ============================================================================
// 5. MONTAGEM — cenas com movimento, xfade, legendas curtas, barra e cabeçalho
// ============================================================================
const FORMATOS = {
  vertical: { W: 1080, H: 1920, minCenas: 6, maxCenas: 8, porCena: 5.5, ia: 4 },
  horizontal: { W: 1920, H: 1080, minCenas: 16, maxCenas: 22, porCena: 13.5, ia: 5 },
};
const TRANSICOES = ['fade', 'slideright', 'smoothleft', 'fade', 'wiperight', 'slideleft', 'smoothright'];
const MOVIMENTOS = ['zoomin', 'panright', 'zoomout', 'panleft'];

function acharFonte(nomes) {
  const pastas = [path.join(BASE, 'fontes'), '/root/renderizador/fontes', '/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/opentype/inter'];
  for (const p of pastas) for (const n of nomes) if (fs.existsSync(path.join(p, n))) return path.join(p, n);
  return null;
}

async function duracaoDe(arquivo) {
  const { stdout } = await exec('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', arquivo]);
  return parseFloat(stdout.trim());
}
async function dimensoesDe(arquivo) {
  const { stdout } = await exec('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', arquivo]);
  const [w, h] = stdout.trim().split('x').map(Number);
  return { w, h };
}

// Prepara a imagem em 2x do tamanho final (movimento mais suave). Foto com outra proporção ganha fundo desfocado.
async function prepararBase(imagem, destino, W, H) {
  const W2 = W * 2, H2 = H * 2;
  let { w, h } = await dimensoesDe(imagem).catch(() => ({ w: W, h: H }));
  const razaoImg = w / h, razaoAlvo = W / H;
  let filtro;
  if (Math.abs(Math.log(razaoImg / razaoAlvo)) < 0.25) {
    filtro = `scale=${W2}:${H2}:force_original_aspect_ratio=increase,crop=${W2}:${H2},setsar=1`;
  } else {
    // primeiro plano: preenche ao menos 60% da altura (vertical) / largura (horizontal), cortando um pouco as laterais
    const fgH = razaoAlvo < 1 ? Math.min(H2, Math.max(Math.round(W2 / razaoImg), Math.round(H2 * 0.6))) : H2;
    filtro = `split[a][b];[a]scale=${W2}:${H2}:force_original_aspect_ratio=increase,crop=${W2}:${H2},gblur=sigma=40,eq=brightness=-0.18:saturation=0.8[fundo];` +
      `[b]scale=-2:${fgH},crop='min(iw,${W2})':ih[frente];[fundo][frente]overlay=(W-w)/2:(H-h)/2,setsar=1`;
  }
  await exec('ffmpeg', ['-y', '-i', imagem, '-frames:v', '1', '-filter_complex', filtro, destino]);
  return destino;
}

async function cartaoDaMarca(destino, frase, W, H, fonte) {
  const txt = destino + '.txt';
  fs.writeFileSync(txt, quebrar(String(frase || 'O NOVORIZONTINO').toUpperCase(), W > H ? 26 : 14));
  const W2 = W * 2, H2 = H * 2;
  const f = `color=c=${PRETO}:s=${W2}x${H2}:d=1,drawbox=x=0:y=0:w=${W2}:h=${Math.round(H2 * 0.012)}:color=${AMARELO}:t=fill,` +
    `drawbox=x=0:y=${H2 - Math.round(H2 * 0.012)}:w=${W2}:h=${Math.round(H2 * 0.012)}:color=${AMARELO}:t=fill,` +
    `drawtext=fontfile=${fonte}:textfile=${txt}:fontcolor=${AMARELO}:fontsize=${Math.round(W2 / (W > H ? 18 : 9))}:line_spacing=20:x=(w-text_w)/2:y=(h-text_h)/2`;
  await exec('ffmpeg', ['-y', '-f', 'lavfi', '-i', f, '-frames:v', '1', destino]);
  return destino;
}

function quebrar(texto, max) {
  const linhas = [];
  let atual = '';
  for (const p of texto.split(/\s+/)) {
    if ((atual + ' ' + p).trim().length > max && atual) { linhas.push(atual.trim()); atual = p; } else atual += ' ' + p;
  }
  if (atual.trim()) linhas.push(atual.trim());
  return linhas.join('\n');
}

function movimento(tipo, frames, W, H) {
  const D = frames;
  const z = { zoomin: `1+0.15*on/${D}`, zoomout: `1.15-0.15*on/${D}`, panright: '1.15', panleft: '1.15' }[tipo];
  const x = { zoomin: 'iw/2-(iw/zoom/2)', zoomout: 'iw/2-(iw/zoom/2)', panright: `(iw-iw/zoom)*on/${D}`, panleft: `(iw-iw/zoom)*(1-on/${D})` }[tipo];
  return `zoompan=z='${z}':x='${x}':y='ih/2-(ih/zoom/2)':d=${D}:s=${W}x${H}:fps=30`;
}

// Legendas: blocos de 3 a 5 palavras, palavra-chave em amarelo (ASS)
function blocosDeLegenda(texto) {
  const palavras = String(texto).replace(/\s+/g, ' ').trim().split(' ');
  const blocos = [];
  let atual = [];
  for (const p of palavras) {
    atual.push(p);
    const fimFrase = /[.!?…;:,]$/.test(p);
    if (atual.length >= 5 || (atual.length >= 3 && fimFrase)) { blocos.push(atual); atual = []; }
  }
  if (atual.length) {
    if (atual.length < 3 && blocos.length) blocos[blocos.length - 1].push(...atual); else blocos.push(atual);
  }
  return blocos;
}
function palavraChave(bloco) {
  const limpa = (w) => w.replace(/[^\p{L}\d%º°-]/gu, '');
  let idx = bloco.findIndex((w) => /\d/.test(w));
  if (idx < 0) idx = bloco.findIndex((w, i) => i > 0 && /^\p{Lu}/u.test(limpa(w)) && limpa(w).length > 2);
  if (idx < 0) {
    let maior = -1;
    bloco.forEach((w, i) => { if (limpa(w).length > 4 && limpa(w).length > maior) { maior = limpa(w).length; idx = i; } });
  }
  return idx;
}
const tempoAss = (s) => {
  const t = Math.max(0, s);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), seg = (t % 60).toFixed(2).padStart(5, '0');
  return `${h}:${String(m).padStart(2, '0')}:${seg}`;
};
const escAss = (t) => String(t).replace(/[{}\\]/g, '').replace(/\n/g, ' ');

function montarAss({ texto, hook, duracao, W, H, fonteNome }) {
  const vertical = H > W;
  const tamLeg = vertical ? 82 : 60, margemLeg = vertical ? 480 : 120;
  const tamHook = vertical ? 84 : 66;
  const cab = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n` +
    `[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n` +
    `Style: Leg,${fonteNome},${tamLeg},&H00FFFFFF,&H00FFFFFF,&H40000000,&H40000000,0,0,0,0,100,100,1,0,3,18,0,2,80,80,${margemLeg},1\n` +
    `Style: Titulo,${fonteNome},${vertical ? 68 : 52},&H00FFFFFF,&H00FFFFFF,&H33050505,&H33050505,0,0,0,0,100,100,1,0,3,16,0,8,70,70,${vertical ? 130 : 80},1\n` +
    `Style: Hook,${fonteNome},${tamHook},&H00FFFFFF,&H00FFFFFF,&H26050505,&H26050505,0,0,0,0,100,100,1,0,3,22,0,8,70,70,${vertical ? 200 : 110},1\n\n` +
    `[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const blocos = blocosDeLegenda(texto);
  const pesos = blocos.map((b) => b.join(' ').length + 6);
  const total = pesos.reduce((a, b) => a + b, 0);
  const ini0 = 0.15, util = Math.max(1, duracao - 0.35);
  let t = ini0;
  const linhas = [];
  blocos.forEach((b, i) => {
    const d = (pesos[i] / total) * util;
    const k = palavraChave(b);
    const txt = b.map((w, j) => (j === k ? `{\\c&H15CCFA&}${escAss(w.toUpperCase())}{\\c&HFFFFFF&}` : escAss(w.toUpperCase()))).join(' ');
    linhas.push(`Dialogue: 0,${tempoAss(t)},${tempoAss(t + d - 0.02)},Leg,,0,0,0,,{\\fad(60,40)}${txt}`);
    t += d;
  });
  if (hook) {
    linhas.push(`Dialogue: 1,${tempoAss(0)},${tempoAss(Math.min(5, duracao))},Hook,,0,0,0,,{\\fad(150,200)\\c&H15CCFA&}${escAss(String(hook).toUpperCase())}`);
    if (duracao > 5) linhas.push(`Dialogue: 1,${tempoAss(5)},${tempoAss(duracao)},Titulo,,0,0,0,,{\\fad(200,0)}${escAss(String(hook).toUpperCase())}`);
  }
  return cab + linhas.join('\n') + '\n';
}

/**
 * Renderiza o vídeo final.
 * materia: { slug, titulo, url, texto, imagem_url?, credito_imagem? }
 * roteiro: { hook, script_tts, legendas?, cenas? }
 */
export async function renderizarVideoV2(materia, roteiro, audioPath, destino, { formato = 'vertical' } = {}) {
  const F = FORMATOS[formato];
  const { W, H } = F;
  const inicio = Date.now();
  const pasta = path.join(path.dirname(destino), `cenas-${materia.slug || 'teste'}-${formato}`);
  fs.rmSync(pasta, { recursive: true, force: true });
  fs.mkdirSync(pasta, { recursive: true });
  const fonteTitulo = acharFonte(['Anton-Regular.ttf', 'DejaVuSans-Bold.ttf']);
  const fonteTexto = acharFonte(['Inter-Bold.otf', 'DejaVuSans-Bold.ttf']);
  const fonteNomeAss = fonteTitulo && /Anton/.test(fonteTitulo) ? 'Anton' : 'DejaVu Sans';

  const duracao = await duracaoDe(audioPath);
  const T = 0.4;
  const N = Math.max(F.minCenas, Math.min(F.maxCenas, Math.round(duracao / F.porCena)));
  const L = (duracao + (N - 1) * T) / N;

  // ---------- 1) Reunir imagens ----------
  const reais = [];
  const usados = new Set();
  const addReal = (arquivo, credito, url) => { if (url) usados.add(url); reais.push({ arquivo, credito, ia: false }); };
  const fb = fallbackPortal();
  const capaPortal = fb.capas?.[materia.slug];
  if (capaPortal) {
    const src = formato === 'vertical' ? (capaPortal.mobile || capaPortal.capa) : capaPortal.capa;
    try { addReal(await baixarImagem(SITE + src, path.join(pasta, 'capa-portal')), capaPortal.credito, SITE + capaPortal.capa); } catch (e) { log('capa do portal:', e.message); }
  }
  if (materia.imagem_url && !usados.has(materia.imagem_url) && creditoPermitido(materia.credito_imagem || '')) {
    try { addReal(await baixarImagem(materia.imagem_url, path.join(pasta, 'capa')), materia.credito_imagem, materia.imagem_url); } catch (e) { log('capa:', e.message); }
  }
  try {
    const html = await baixarHtml(materia.url);
    let n = 0;
    for (const img of imagensDoHtml(html)) {
      if (usados.has(img.url) || !creditoPermitido(img.credito)) continue;
      try { addReal(await baixarImagem(img.url, path.join(pasta, `corpo-${n++}`)), img.credito, img.url); } catch (_) {}
    }
  } catch (e) { log('corpo da matéria:', e.message); }
  const acervo = await atualizarAcervo();
  const alvoReais = Math.max(2, N - F.ia);
  for (const x of escolherDoAcervo(acervo, materia, usados)) {
    if (reais.length >= alvoReais) break;
    addReal(path.join(PASTA_ACERVO, x.arquivo), x.credito, x.url);
  }
  // b-roll próprio do Felipe (pasta broll/, crédito no nome do arquivo: "Foto Felipe Makarios - jorjao.jpg")
  if (fs.existsSync(PASTA_BROLL)) {
    const fotos = fs.readdirSync(PASTA_BROLL).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort(() => Math.random() - 0.5);
    for (const f of fotos) {
      if (reais.length >= alvoReais) break;
      reais.push({ arquivo: path.join(PASTA_BROLL, f), credito: 'Foto: arquivo Portal O Novorizontino', ia: false });
    }
  }
  // fotos reais do próprio portal (Jorjão, etc.) quando ainda faltar imagem real
  let nfb = 0;
  for (const f of (fb.fotos || []).filter((x) => x.generica).sort(() => Math.random() - 0.5)) {
    if (reais.length >= alvoReais) break;
    if (usados.has(SITE + f.src)) continue;
    try { addReal(await baixarImagem(SITE + f.src, path.join(pasta, `portal-${nfb++}`)), f.credito, SITE + f.src); } catch (_) {}
  }
  if (!reais.length) {
    try { addReal(await baixarImagem(`${SITE}/img/escudo-furia-novorizontino.webp`, path.join(pasta, 'escudo')), 'Escudo: FURIA Novorizontino', 'escudo'); } catch (_) {}
  }
  const qtdIA = Math.min(F.ia, Math.max(3, N - reais.length));
  const ia = await gerarImagensIA(roteiro.cenas, pasta, { formato, quantidade: qtdIA });

  // ---------- 2) Ordem das cenas: real e IA alternadas, sem repetir lado a lado ----------
  const fila = [];
  const r = [...reais], a = [...ia];
  while (fila.length < N && (r.length || a.length)) {
    if (r.length) fila.push(r.shift());
    if (fila.length < N && a.length) fila.push(a.shift());
  }
  const todas = [...reais, ...ia];
  let c = 0;
  while (fila.length < N) {
    if (todas.length >= 2) {
      const cand = todas[c++ % todas.length];
      if (cand !== fila[fila.length - 1]) fila.push(cand);
    } else {
      const frase = (roteiro.legendas || [])[fila.length % Math.max(1, (roteiro.legendas || []).length)] || materia.titulo;
      fila.push({ arquivo: await cartaoDaMarca(path.join(pasta, `cartao-${fila.length}.png`), frase, W, H, fonteTitulo), credito: '', ia: false });
    }
  }
  log(`${N} cenas de ${L.toFixed(1)} s | reais ${reais.length} (portal/acervo/broll), IA ${ia.length}`);

  // ---------- 3) Cada cena com movimento ----------
  const frames = Math.round(L * 30);
  const clipes = [];
  const bases = new Map();
  for (let i = 0; i < N; i++) {
    const cena = fila[i];
    if (!bases.has(cena.arquivo)) bases.set(cena.arquivo, await prepararBase(cena.arquivo, path.join(pasta, `base-${bases.size}.png`), W, H));
    const clipe = path.join(pasta, `cena-${String(i).padStart(2, '0')}.mp4`);
    await exec('ffmpeg', ['-y', '-i', bases.get(cena.arquivo), '-vf', `${movimento(MOVIMENTOS[i % MOVIMENTOS.length], frames, W, H)},format=yuv420p`,
      '-frames:v', String(frames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-an', clipe], { maxBuffer: 1 << 26 });
    clipes.push(clipe);
  }

  // ---------- 4) Juntar com xfade + legendas + barra + cabeçalho + créditos ----------
  const ass = path.join(pasta, 'legendas.ass');
  fs.writeFileSync(ass, montarAss({ texto: roteiro.script_tts, hook: roteiro.hook, duracao, W, H, fonteNome: fonteNomeAss }));
  const partes = [];
  let anterior = '0:v';
  for (let i = 1; i < N; i++) {
    const saida = `x${i}`;
    partes.push(`[${anterior}][${i}:v]xfade=transition=${TRANSICOES[i % TRANSICOES.length]}:duration=${T}:offset=${(i * (L - T)).toFixed(3)}[${saida}]`);
    anterior = saida;
  }
  const cabTxt = path.join(pasta, 'cab.txt');
  fs.writeFileSync(cabTxt, 'O NOVORIZONTINO');
  const vertical = H > W;
  const fs1 = vertical ? 34 : 28;
  let pos = `[${anterior}]ass=${ass}:fontsdir=${path.dirname(fonteTitulo || '/')}`;
  pos += `[comlegenda];color=c=${AMARELO}:s=${W}x${vertical ? 12 : 8}:r=30:d=${(duracao + 1).toFixed(3)}[barra];` +
    `[comlegenda][barra]overlay=x='-w+w*t/${duracao.toFixed(3)}':y=0:eof_action=pass`;
  pos += `,drawtext=fontfile=${fonteTexto}:textfile=${cabTxt}:fontcolor=${AMARELO}:fontsize=${fs1}:box=1:boxcolor=${PRETO}@0.85:boxborderw=14:x=${vertical ? 44 : 40}:y=${vertical ? 56 : 36}`;
  // crédito de cada cena no rodapé, só enquanto a cena aparece
  fila.forEach((cena, i) => {
    if (!cena.credito) return;
    const txt = path.join(pasta, `credito-${i}.txt`);
    const credito = cena.ia ? 'Imagem ilustrativa gerada por IA' : (/^(foto|fotos|imagem)/i.test(cena.credito) ? cena.credito : `Foto: ${cena.credito}`);
    fs.writeFileSync(txt, credito.slice(0, 90));
    const ini = i === 0 ? 0 : i * (L - T) + T / 2;
    const fim = i === N - 1 ? duracao + 1 : (i + 1) * (L - T) + T / 2;
    pos += `,drawtext=fontfile=${fonteTexto}:textfile=${txt}:fontcolor=white@0.9:fontsize=${vertical ? 26 : 22}:box=1:boxcolor=black@0.45:boxborderw=8:x=${vertical ? 44 : 40}:y=h-${vertical ? 110 : 60}:enable='between(t,${ini.toFixed(2)},${fim.toFixed(2)})'`;
  });
  pos += ',format=yuv420p[v]';
  partes.push(pos);
  const script = path.join(pasta, 'filtro.txt');
  fs.writeFileSync(script, partes.join(';\n'));
  const args = ['-y'];
  clipes.forEach((cl) => args.push('-i', cl));
  args.push('-i', audioPath, '-filter_complex_script', script, '-map', '[v]', '-map', `${N}:a`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30',
    '-c:a', 'aac', '-b:a', '160k', '-t', duracao.toFixed(3), '-movflags', '+faststart', destino);
  await exec('ffmpeg', args, { maxBuffer: 1 << 26 });
  if (!process.env.MANTER_CENAS) fs.rmSync(pasta, { recursive: true, force: true });
  log(`vídeo pronto: ${destino} (${duracao.toFixed(1)} s, ${N} cenas, render ${((Date.now() - inicio) / 1000).toFixed(0)} s)`);
  return { duracao, cenas: N, reais: reais.length, ia: ia.length };
}
