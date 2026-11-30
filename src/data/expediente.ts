// Jornalista responsável pelo portal (registro profissional no Ministério do Trabalho e Emprego).
// Só dados públicos de expediente: nome, função e número do registro. Nunca CPF, processo ou código de autenticação.
export const JORNALISTA_RESPONSAVEL = {
  nome: 'Felipe Makarios',
  nomeRegistro: 'Felipe Tadeu da Motta',
  funcao: 'Jornalista',
  registro: '0100721/SP',
  registradoEm: '29/06/2026',
} as const;

export const LINHA_JORNALISTA = `Jornalista responsável: ${JORNALISTA_RESPONSAVEL.nome} · Registro Profissional MTE ${JORNALISTA_RESPONSAVEL.registro}`;
