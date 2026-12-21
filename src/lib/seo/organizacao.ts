// Identidade do portal para o Google (JSON-LD), igual em todas as páginas.
// Antes a home dizia "Organization / O Novorizontino" e as matérias "NewsMediaOrganization / Portal O Novorizontino"
// com o mesmo @id: o Google recebia duas versões da mesma entidade. Agora é uma só, com as páginas de
// confiança que o Google Notícias e os avaliadores de qualidade procuram (política editorial, correções, expediente).
export const SITE = 'https://www.onovorizontino.com.br';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const NOME_PORTAL = 'Portal O Novorizontino';
export const LOGO = `${SITE}/assets/logos/LOGO%20-%20O%20NOVORIZONTINO.png`;

// Só perfis do próprio portal que aparecem no código (Instagram no rodapé, X na automação de posts).
const PERFIS = ['https://www.instagram.com/o_novorizontino', 'https://x.com/ONovorizontino'];

export const organizacaoLd = {
  '@type': 'NewsMediaOrganization',
  '@id': ORG_ID,
  name: NOME_PORTAL,
  alternateName: ['O Novorizontino', 'onovorizontino.com.br'],
  url: SITE,
  logo: { '@type': 'ImageObject', url: LOGO, width: 512, height: 512 },
  sameAs: PERFIS,
  description: 'Mídia independente do torcedor do FURIA Novorizontino, de Novo Horizonte (SP). Não é o site oficial do clube.',
  areaServed: { '@type': 'Place', name: 'Novo Horizonte, SP, Brasil' },
  knowsAbout: ['FURIA Novorizontino', 'Grêmio Novorizontino', 'Futebol paulista', 'Campeonato Brasileiro Série A', 'Paulistão'],
  inLanguage: 'pt-BR',
  publishingPrinciples: `${SITE}/politica-editorial`,
  correctionsPolicy: `${SITE}/correcoes`,
  masthead: `${SITE}/expediente-portal-o-novorizontino`,
  ethicsPolicy: `${SITE}/politica-editorial`,
  founder: { '@type': 'Person', '@id': `${SITE}/autor/felipe-makarios#pessoa`, name: 'Felipe Makarios', url: `${SITE}/autor/felipe-makarios` },
  contactPoint: { '@type': 'ContactPoint', contactType: 'editorial', url: `${SITE}/sobre`, availableLanguage: 'Portuguese' },
};

export const websiteLd = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: SITE,
  name: NOME_PORTAL,
  alternateName: 'O Novorizontino',
  description: 'Notícias do FURIA Novorizontino, mercado, jogos e o Tigre FC.',
  publisher: { '@id': ORG_ID },
  inLanguage: 'pt-BR',
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/busca?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

/** O time de quem o portal fala, para ligar matérias e páginas à entidade certa no Google. */
export const timeLd = {
  '@type': 'SportsTeam',
  '@id': `${SITE}/novorizontino#time`,
  name: 'FURIA Novorizontino',
  alternateName: ['Novorizontino', 'Grêmio Novorizontino', 'Tigre do Vale'],
  sport: 'Futebol',
  url: `${SITE}/novorizontino`,
  sameAs: ['https://pt.wikipedia.org/wiki/Gr%C3%AAmio_Novorizontino', 'https://www.gremionovorizontino.com.br'],
};

export const grafoSiteLd = { '@context': 'https://schema.org', '@graph': [organizacaoLd, websiteLd] };
