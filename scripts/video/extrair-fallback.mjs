// Gera fallback-portal.json a partir de src/data/materias-estaticas.ts do portal.
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const OK = /divulga[cç][aã]o\s*\/?\s*(furia\s+)?novorizontino|\/\s*(furia\s+)?novorizontino|portal\s+o\s+novorizontino|felipe\s+makarios|wikimedia/i;
const NAO = /reprodu|getty|(^|[^\p{L}])ge([^\p{L}]|$)|globo|espn|uol|\btv\b|televis|ag[eê]ncia|estad[aã]o|lance!?|meczyki|instagram|twitter|x\.com|youtube|captura|print|ap photo|reuters|afp|folhapress|gazeta|cbf|com ia|\bia\b/iu;
const MENOR = /sub-?\d{2}|copinha|categorias? de base|juniores|menor de idade/i;
const GEN = /jorj[aã]o|est[aá]dio|arquibancada|gramado|fachada|torcida|torcedores|escudo|ta[cç]a|coletiva|mascote|fogos|camisa[s]? (listrada|do|branca)|vista a[eé]rea/i;
const permitido = (c) => !!c && OK.test(c) && !NAO.test(c);
const capas = {}, fotos = new Map();
for (const b of src.split(/\n\s*id:\s*['"]/).slice(1)) {
  const g = (k) => (b.match(new RegExp(`\\n\\s*${k}:\\s*['"]([^'"]*)['"]`)) || [])[1];
  const slug = g('slug'); if (!slug) continue;
  const titulo = g('titulo') || '', categoria = g('categoria') || '';
  if (MENOR.test(titulo + ' ' + categoria + ' ' + slug)) continue;
  const credito = g('credito_capa');
  if (g('imagem_capa') && permitido(credito)) capas[slug] = { capa: g('imagem_capa'), mobile: g('capa_mobile') || null, credito };
  const addFoto = (src, credito, alt) => {
    if (!src || !permitido(credito) || MENOR.test(alt)) return;
    const f = fotos.get(src) || { src, credito, alt, generica: GEN.test(alt), slugs: [] };
    f.slugs.push(slug); fotos.set(src, f);
  };
  for (const m of b.matchAll(/<figure[^>]*>\s*<img src="([^"]+)" alt="([^"]*)"[\s\S]*?<figcaption>([\s\S]*?)<\/figcaption>/g)) {
    const leg = m[3].replace(/<[^>]+>/g, '');
    const cred = (leg.match(/(Fotos?|Imagem):[^·]*$/) || [leg])[0].trim();
    addFoto(m[1], cred, m[2]);
  }
  for (const m of b.matchAll(/\{\s*src:\s*'([^']+)',\s*alt:\s*'([^']*)'/g)) addFoto(m[1], 'Foto: Felipe Makarios/Portal O Novorizontino', m[2]);
}
const out = { gerado: new Date().toISOString(), capas, fotos: [...fotos.values()] };
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log(Object.keys(capas).length, 'capas;', out.fotos.length, 'fotos,', out.fotos.filter((f) => f.generica).length, 'genéricas');
