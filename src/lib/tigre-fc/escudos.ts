// Escudos dos adversários: buscados na TheSportsDB (base aberta, a mesma do Olheiro) e servidos pelo portal.
// Para trocar um escudo, coloque o arquivo oficial em public/img/escudos/<slug>.png e registre em LOCAIS.

export const slugClube = (nome: string) =>
  nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Arquivos locais que têm prioridade sobre a busca (slug → caminho em /public). */
export const LOCAIS: Record<string, string> = {
  novorizontino: '/img/escudo-novorizontino.png',
  'furia-novorizontino': '/img/escudo-novorizontino.png',
  'gremio-novorizontino': '/img/escudo-novorizontino.png',
};

/** Como cada clube se chama na TheSportsDB + pista de cidade para desempatar homônimos. */
export const BUSCA: Record<string, { termo: string; pista?: string; nomes?: string[] }> = {
  corinthians: { termo: 'Corinthians', pista: 'paulo', nomes: ['corinthians'] },
  palmeiras: { termo: 'Palmeiras', pista: 'paulo', nomes: ['palmeiras'] },
  santos: { termo: 'Santos', pista: 'santos', nomes: ['santos'] },
  'sao-paulo': { termo: 'Sao Paulo', nomes: ['sao paulo', 'sao paulo fc'] },
  'red-bull-bragantino': { termo: 'Bragantino', nomes: ['red bull bragantino', 'bragantino'] },
  mirassol: { termo: 'Mirassol', nomes: ['mirassol'] },
  'botafogo-sp': { termo: 'Botafogo SP', pista: 'ribeir', nomes: ['botafogo sp', 'botafogo-sp'] },
  guarani: { termo: 'Guarani', pista: 'campinas', nomes: ['guarani'] },
  noroeste: { termo: 'Noroeste', pista: 'bauru', nomes: ['noroeste'] },
  capivariano: { termo: 'Capivariano', nomes: ['capivariano'] },
  primavera: { termo: 'Primavera', pista: 'indaiatuba', nomes: ['primavera', 'ec primavera'] },
  'sao-bernardo': { termo: 'Sao Bernardo', nomes: ['sao bernardo', 'sao bernardo fc'] },
  portuguesa: { termo: 'Portuguesa', pista: 'paulo', nomes: ['portuguesa'] },
  juventus: { termo: 'Juventus', pista: 'paulo', nomes: ['juventus', 'ca juventus', 'juventus sp'] },
  ferroviaria: { termo: 'Ferroviaria', pista: 'araraquara', nomes: ['ferroviaria'] },
  juventude: { termo: 'Juventude', nomes: ['juventude'] },
  'vila-nova': { termo: 'Vila Nova', pista: 'goi', nomes: ['vila nova'] },
  fortaleza: { termo: 'Fortaleza', nomes: ['fortaleza'] },
  criciuma: { termo: 'Criciuma', nomes: ['criciuma'] },
  flamengo: { termo: 'Flamengo', pista: 'rio', nomes: ['flamengo'] },
  cruzeiro: { termo: 'Cruzeiro', pista: 'belo', nomes: ['cruzeiro'] },
  fluminense: { termo: 'Fluminense', pista: 'rio', nomes: ['fluminense'] },
  bahia: { termo: 'Bahia', pista: 'salvador', nomes: ['bahia'] },
  'atletico-mg': { termo: 'Atletico Mineiro', nomes: ['atletico mineiro'] },
  vasco: { termo: 'Vasco da Gama', nomes: ['vasco da gama'] },
  vitoria: { termo: 'Vitoria', pista: 'salvador', nomes: ['vitoria'] },
  coritiba: { termo: 'Coritiba', nomes: ['coritiba'] },
  'athletico-pr': { termo: 'Athletico Paranaense', nomes: ['athletico paranaense', 'athletico-pr'] },
  botafogo: { termo: 'Botafogo', pista: 'rio', nomes: ['botafogo'] },
  gremio: { termo: 'Gremio', pista: 'porto', nomes: ['gremio'] },
  internacional: { termo: 'Internacional', pista: 'porto', nomes: ['internacional'] },
};

const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type Time = Record<string, string | null>;

/** Escolhe o time certo entre os resultados (Brasil, futebol masculino profissional, nome e cidade batendo). */
export function escolherTime(lista: Time[], slug: string): Time | null {
  const cfg = BUSCA[slug];
  const ok = lista.filter((t) => t.strSport === 'Soccer' && norm(t.strCountry) === 'brazil'
    && norm(t.strGender) !== 'female' && !/women|femin|u-?\d{2}|sub-?\d{2}/i.test(t.strTeam ?? ''));
  if (!ok.length) return null;
  const pontua = (t: Time) => {
    let p = 0;
    const nome = norm(t.strTeam), alt = norm(t.strTeamAlternate);
    if (cfg?.nomes?.some((n) => nome === n)) p += 10;
    else if (cfg?.nomes?.some((n) => nome.includes(n) || alt.includes(n))) p += 4;
    const onde = norm(`${t.strLocation} ${t.strStadiumLocation} ${t.strStadium} ${t.strLeague}`);
    if (cfg?.pista && onde.includes(cfg.pista)) p += 5;
    if (/serie a|serie b|paulista/.test(norm(t.strLeague))) p += 2;
    return p;
  };
  return [...ok].sort((a, b) => pontua(b) - pontua(a))[0];
}
