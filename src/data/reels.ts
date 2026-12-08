// Carrossel de Reels da home. Para incluir um Reels novo, cole o link do Instagram no topo da lista.
// Só o código do post importa (ex.: https://www.instagram.com/reel/DgnIGSNInEc/ → 'DgnIGSNInEc').
// O vídeo aparece pelo player oficial do Instagram (incorporação permitida pela plataforma).

export interface ReelInsta {
  id: string;          // código do post no Instagram
  titulo: string;      // legenda curta exibida no card
  perfil: string;      // @ de quem publicou
  materia?: string;    // slug da matéria relacionada no portal
}

export const PERFIL_PORTAL = 'o_novorizontino';

export const REELS: ReelInsta[] = [
  { id: 'DgqWP3wpHGc', titulo: 'O suspense do novo manto', perfil: 'oficialnovorizontino', materia: 'furia-novorizontino-novo-uniforme-2027-teaser' },
  { id: 'DgnIGSNInEc', titulo: 'Exclusivo: Marcio Flores e os 10 reforços', perfil: PERFIL_PORTAL, materia: 'exclusivo-marcio-flores-novorizontino-dez-reforcos-2027' },
];
