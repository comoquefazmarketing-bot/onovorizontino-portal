// Manchete fixada na home: uma matéria importante fica no topo até a data marcada,
// mesmo que saiam matérias mais novas (elas seguem aparecendo logo abaixo, nas últimas).
// Sem manchete fixada (ou depois da data), a home volta a mostrar a matéria mais recente.
export const MANCHETE_FIXA: { slug: string; ate: string; selo: string } | null = {
  slug: 'carlos-eduardo-oficial-furia-novorizontino-atacante',
  ate: '2026-12-15T08:00:00-03:00',
  selo: 'Oficial · 2º reforço de 2027 anunciado hoje',
};
