// Jogos do FURIA Novorizontino na Série A 2027: tabela básica da CBF (19/12/2026). Datas são as previstas para a rodada;
// dia, horário e transmissão saem na tabela detalhada. Conferido em Flashscore, Portal Cambé e SóEsporte (20/12/2026).
export interface JogoSerieA { rodada: number; /** primeiro dia previsto da rodada */ data: string; previsao: string; adversario: string; mando: 'casa' | 'fora' }
const j = (rodada: number, data: string, previsao: string, adversario: string, mando: 'casa' | 'fora'): JogoSerieA => ({ rodada, data, previsao, adversario, mando });
export const JOGOS_SERIE_A_2027: JogoSerieA[] = [
  j(1, '2027-01-27', '27 ou 28/01', 'Coritiba', 'casa'), j(2, '2027-02-03', '03 ou 04/02', 'Bahia', 'fora'), j(3, '2027-02-10', '10 ou 11/02', 'Santos', 'casa'),
  j(4, '2027-02-17', '17 ou 18/02', 'Vasco', 'fora'), j(5, '2027-03-10', '10 ou 11/03', 'Red Bull Bragantino', 'casa'), j(6, '2027-03-13', '13 a 15/03', 'Corinthians', 'fora'),
  j(7, '2027-03-20', '20 ou 21/03', 'Vitória', 'casa'), j(8, '2027-03-31', '31/03 ou 01/04', 'Athletico-PR', 'fora'), j(9, '2027-04-03', '03 a 05/04', 'Mirassol', 'casa'),
  j(10, '2027-04-10', '10 a 12/04', 'São Paulo', 'fora'), j(11, '2027-04-17', '17 a 19/04', 'Palmeiras', 'casa'), j(12, '2027-04-24', '24 a 26/04', 'Fortaleza', 'fora'),
  j(13, '2027-05-01', '01 a 03/05', 'Fluminense', 'casa'), j(14, '2027-05-08', '08 a 10/05', 'Vila Nova', 'casa'), j(15, '2027-05-15', '15 a 17/05', 'Flamengo', 'fora'),
  j(16, '2027-05-22', '22 a 24/05', 'Grêmio', 'fora'), j(17, '2027-05-29', '29 a 31/05', 'Atlético-MG', 'casa'), j(18, '2027-06-05', '05 ou 06/06', 'Cruzeiro', 'fora'),
  j(19, '2027-06-16', '16 ou 17/06', 'Juventude', 'casa'), j(20, '2027-07-28', '28 ou 29/07', 'Coritiba', 'fora'), j(21, '2027-07-31', '31/07 a 02/08', 'Bahia', 'casa'),
  j(22, '2027-08-04', '04 ou 05/08', 'Santos', 'fora'), j(23, '2027-08-07', '07 a 09/08', 'Vasco', 'casa'), j(24, '2027-08-14', '14 a 16/08', 'Red Bull Bragantino', 'fora'),
  j(25, '2027-08-25', '25 ou 26/08', 'Corinthians', 'casa'), j(26, '2027-09-01', '01 ou 02/09', 'Vitória', 'fora'), j(27, '2027-09-04', '04 a 06/09', 'Athletico-PR', 'casa'),
  j(28, '2027-09-11', '11 a 13/09', 'Mirassol', 'fora'), j(29, '2027-09-18', '18 ou 19/09', 'São Paulo', 'casa'), j(30, '2027-10-06', '06 ou 07/10', 'Palmeiras', 'fora'),
  j(31, '2027-10-09', '09 a 11/10', 'Fortaleza', 'casa'), j(32, '2027-10-16', '16 a 18/10', 'Fluminense', 'fora'), j(33, '2027-10-23', '23 a 25/10', 'Vila Nova', 'fora'),
  j(34, '2027-10-27', '27 ou 28/10', 'Flamengo', 'casa'), j(35, '2027-11-03', '03 ou 04/11', 'Grêmio', 'casa'), j(36, '2027-11-20', '20 a 22/11', 'Atlético-MG', 'fora'),
  j(37, '2027-11-27', '27 ou 28/11', 'Cruzeiro', 'casa'), j(38, '2027-12-01', '01/12', 'Juventude', 'fora'),
];

export interface ProximoJogo { data: string; quando: string; competicao: string; adversario: string; mando: 'casa' | 'fora' }
