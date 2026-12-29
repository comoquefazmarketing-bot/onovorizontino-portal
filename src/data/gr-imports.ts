// GR Imports, 2º Patrocinador Oficial do portal (fechado em 28/12/2026). Endereço, contatos e links de orçamento conferidos em
// grimportsnh.com.br (29/12/2026). Espaços só dela: nada que a Bonani ocupa (capa da Home, Escalação, Estádio 3D, Pênaltis).
// Horário de funcionamento ainda não confirmado pela loja: nada de "aberta agora" até confirmar.
const SITE = 'https://grimportsnh.com.br';
const UTM = 'utm_source=onovorizontino&utm_medium=patrocinio';
export const GR = {
  id: 'grimports', nome: 'GR Imports',
  logo: '/img/patrocinadores/gr-imports-horizontal.webp',
  leao: '/img/patrocinadores/gr-imports-leao.webp',
  site: SITE,
  orcamento: (local: string) => `${SITE}/?${UTM}&utm_content=${local}#orcamento`,
  assistencia: (local: string) => `${SITE}/?interesse=assistencia&${UTM}&utm_content=${local}#orcamento`,
  catalogo: (local: string) => `${SITE}/?${UTM}&utm_content=${local}#modelos`,
  whatsapp: 'https://wa.me/5517997644952?text=Ol%C3%A1%20GR%20Imports!%20Vim%20pelo%20Portal%20O%20Novorizontino%20e%20quero%20um%20or%C3%A7amento.',
  rota: 'https://www.google.com/maps/search/?api=1&query=Av.%20da%20Saudade%2C%20223%2F1%2C%20Novo%20Horizonte%20-%20SP%2C%2014965-038',
  endereco: 'Av. da Saudade, 223/1 · IV Centenário · Novo Horizonte-SP',
  instagram: 'https://www.instagram.com/grimportsnh/',
} as const;
