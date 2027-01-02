// gerar-video-longo.mjs — Portal O Novorizontino
// Vídeo horizontal 1920x1080 de 4 a 5 minutos a partir de uma matéria do portal.
// Por segurança, SÓ publica no YouTube com PUBLICAR=1 (e privado se PRIVADO=1).
// Uso de teste:  SAIDA=/root/shorts-novorizontino/teste_longo.mp4 node gerar-video-longo.mjs
// Escolher matéria: SLUG=<slug-da-materia> node gerar-video-longo.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { gerarAudioTTSv2, renderizarVideoV2, creditoPermitido, imagensDoHtml } from './motor-video-v2.mjs';

const BASE = path.dirname(fileURLToPath(import.meta.url));
process.chdir(BASE);
if (fs.existsSync('.env')) process.loadEnvFile('.env');

const SITE = 'https://www.onovorizontino.com.br';
const PASTA_TEMP = path.join(BASE, 'temp_videos');
const HISTORICO = path.join(BASE, 'publicados-longo.json');
const MODELO_ROTEIRO = 'gemini-flash-latest';
const SEM_MENOR = /sub-?\d{2}|copinha|categorias? de base|juniores|menor de idade/i;

const limpar = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const lerJson = (f, padrao) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : padrao);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function baixar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ONovorizontinoVideoBot/2.0' } });
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  return r.text();
}

async function listarMaterias() {
  const xml = await baixar(`${SITE}/feed.xml`);
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const it = m[1];
    const url = (it.match(/<link>([^<]+)<\/link>/) || [])[1];
    return {
      url,
      slug: url ? url.split('/').filter(Boolean).pop() : null,
      titulo: limpar((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).replace(/^<!\[CDATA\[|\]\]>$/g, ''),
      categoria: limpar((it.match(/<category>([\s\S]*?)<\/category>/) || [])[1]),
    };
  }).filter((m) => m.slug && !SEM_MENOR.test(m.titulo + ' ' + m.categoria));
}

async function extrair(materia) {
  const html = await baixar(materia.url);
  const inicio = html.indexOf('class="materia prose');
  if (inicio < 0) throw new Error('corpo da matéria não encontrado');
  const fimMaterias = html.lastIndexOf('class="materia prose');
  let trecho = html.slice(inicio, fimMaterias + 60000);
  trecho = trecho.replace(/<aside[\s\S]*?<\/aside>/gi, ' ').replace(/<section[^>]*not-prose[\s\S]*?<\/section>/gi, ' ');
  const corte = trecho.search(/<footer|<\/article>/i);
  if (corte > 0) trecho = trecho.slice(0, corte);
  const partes = [];
  for (const m of trecho.matchAll(/<(h2|h3|p|li|blockquote)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) {
    const t = limpar(m[2]);
    if (t.length > 2) partes.push(m[1].toLowerCase().startsWith('h') ? `\n${t}:` : t);
  }
  const capa = imagensDoHtml(html)[0];
  return {
    ...materia,
    texto: partes.join('\n').slice(0, 20000),
    imagem_url: capa && creditoPermitido(capa.credito) ? capa.url : null,
    credito_imagem: capa && creditoPermitido(capa.credito) ? capa.credito : null,
  };
}

async function gerarRoteiro(materia) {
  const prompt = `Você é o roteirista dos vídeos horizontais do YouTube do Portal O Novorizontino (onovorizontino.com.br), que cobre o FURIA Novorizontino.
Transforme a matéria abaixo em um roteiro narrado de 4 a 5 minutos.

REGRAS OBRIGATÓRIAS:
1. Nunca invente dado, placar, data, valor ou declaração. Use apenas o que está no texto.
2. Especulação sempre atribuída à fonte (ex: "segundo o ge").
3. O nome atual do clube é FURIA Novorizontino (Grêmio Novorizontino só para fato histórico).
4. Nunca cite categorias de base (Sub-20, Sub-17, Copinha) nem menores de idade.
5. Negociações e patrocínios em andamento sempre no futuro ("a marca vai ser").
6. Responda APENAS com um JSON válido neste formato, sem markdown:
{
  "titulo_youtube": "Título do vídeo com até 90 caracteres, sem clickbait mentiroso",
  "hook": "Frase de impacto curta para os primeiros segundos (máx 9 palavras)",
  "script_tts": "Narração de 650 a 750 palavras em português do Brasil, em parágrafos, sem emojis e sem siglas soltas (escreva Série A, FURIA Novorizontino por extenso). Comece com um gancho forte, explore contexto, análise e o que vem pela frente, e termine convidando a ler a matéria completa no portal O Novorizontino e a se inscrever no canal.",
  "legendas": ["6 frases curtas de destaque"],
  "cenas": ["5 descrições curtas em inglês de ilustrações genéricas ligadas aos temas do roteiro (estádio, bola, gramado, torcida vista de costas, mapa, troféu, cidade do interior), sem pessoas identificáveis, sem jogadores reais, sem texto"],
  "descricao": "Descrição do YouTube com 3 a 4 frases e hashtags #FURIANovorizontino #ONovorizontino",
  "tags": ["8 a 12 tags"]
}

MATÉRIA:
Título: ${materia.titulo}
Texto: ${materia.texto}`;
  let ultimo = '';
  for (let i = 0; i < 4; i++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO_ROTEIRO}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY || '' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
    });
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (raw) {
      const r = JSON.parse(raw.replace(/```json|```/g, '').trim());
      const palavras = String(r.script_tts || '').split(/\s+/).length;
      if (palavras >= 550) return r;
      ultimo = `roteiro curto (${palavras} palavras)`;
    } else ultimo = JSON.stringify(data).slice(0, 300);
    await espera(5000 * (i + 1));
  }
  throw new Error('Gemini roteiro longo: ' + ultimo);
}

async function publicarNoYouTube(mp4, titulo, descricao, tags) {
  const tok = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.YOUTUBE_CLIENT_ID || '',
      client_secret: process.env.YOUTUBE_CLIENT_SECRET || '',
      refresh_token: process.env.YOUTUBE_REFRESH_TOKEN || '',
      grant_type: 'refresh_token',
    }),
  }).then((r) => r.json());
  if (!tok.access_token) throw new Error('Falha no token do YouTube');
  const video = fs.readFileSync(mp4);
  const meta = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tok.access_token}`,
      'Content-Type': 'application/json',
      'X-Upload-Content-Length': String(video.length),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify({
      snippet: { title: String(titulo).slice(0, 100), description: descricao, tags: (tags || []).slice(0, 15), categoryId: '17', defaultLanguage: 'pt-BR' },
      status: { privacyStatus: process.env.PRIVADO ? 'private' : 'public', selfDeclaredMadeForKids: false },
    }),
  });
  const destino = meta.headers.get('location');
  if (!destino) throw new Error('YouTube não devolveu o endereço de envio: ' + (await meta.text()).slice(0, 200));
  const up = await fetch(destino, { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: video });
  const dados = await up.json();
  if (!dados.id) throw new Error('Envio ao YouTube falhou: ' + JSON.stringify(dados).slice(0, 200));
  return `https://www.youtube.com/watch?v=${dados.id}`;
}

async function rodar() {
  fs.mkdirSync(PASTA_TEMP, { recursive: true });
  const historico = lerJson(HISTORICO, []);
  let lista = await listarMaterias();
  if (process.env.SLUG) lista = lista.filter((m) => m.slug === process.env.SLUG);
  else lista = lista.filter((m) => !historico.includes(m.slug));
  console.log(`Vídeo longo: ${lista.length} matéria(s) candidata(s).`);

  for (const m of lista.slice(0, 6)) {
    try {
      console.log(`\nProcessando (longo): ${m.titulo}`);
      const completa = await extrair(m);
      if (completa.texto.length < 2500) { console.log('-> Pulada (texto curto para 4 minutos).'); continue; }
      const roteiro = await gerarRoteiro(completa);
      const mp3 = path.join(PASTA_TEMP, `${m.slug}-longo.mp3`);
      const mp4 = process.env.SAIDA || path.join(PASTA_TEMP, `${m.slug}-longo.mp4`);
      await gerarAudioTTSv2(roteiro.script_tts, mp3);
      await renderizarVideoV2(completa, roteiro, mp3, mp4, { formato: 'horizontal' });
      const descricao = `${roteiro.descricao}\n\nMatéria completa: ${m.url}\n\nImagens: fotos com crédito indicado no vídeo e ilustrações geradas por IA identificadas na tela.`;
      fs.writeFileSync(mp4.replace(/\.mp4$/, '.json'), JSON.stringify({ titulo: roteiro.titulo_youtube, descricao, tags: roteiro.tags, slug: m.slug }, null, 2));
      if (!process.env.PUBLICAR) { console.log(`TESTE ok (não publicado): ${mp4}`); return; }
      const link = await publicarNoYouTube(mp4, roteiro.titulo_youtube || m.titulo, descricao, roteiro.tags);
      console.log(`✅ Vídeo longo publicado: ${link}`);
      historico.push(m.slug);
      fs.writeFileSync(HISTORICO, JSON.stringify(historico, null, 2));
      return;
    } catch (err) {
      console.error(`❌ Erro em ${m.slug}:`, err.message);
    }
  }
}

rodar();
