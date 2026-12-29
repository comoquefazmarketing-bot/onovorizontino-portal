// Recortes com fundo transparente dos jogadores (public/tigre-fc/recortes/<id>.webp), feitos a partir das fotos de
// divulgação do clube para a capa "Raio-X do elenco". Usados no botão "Escale ele no Tigre FC" das matérias.
// Crédito: Divulgação/FURIA Novorizontino.
const IDS = new Set<string>(['arthur-barbosa','carlos-eduardo','cesar-augusto','dedo','diego-galo','eduardo-brock','eduardo','gabriel-bahia','hector-bianchi','jardiel','jefferson-maciel','joao-scapin','jordi','juninho','kauan-alemao','leleti','leo-naldi','lucas-ribeiro-zagueiro','lucas-ribeiro','luis-oyama','madson','marcelo-hermes','matheus-bianqui','miguel-contiero','neto-moura','paulo-henrique','perotti','reidiney','ronald-barcellos','sander','tavinho','vinicius']);

export function recorteJogador(id: string): string | null {
  return IDS.has(id) ? `/tigre-fc/recortes/${id}.webp` : null;
}
