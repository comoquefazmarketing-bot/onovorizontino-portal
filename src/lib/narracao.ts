// Narração automática em português dos lances da ESPN (o texto deles vem em inglês e sem o nosso jeito).
// Só usa o que vem nos dados: tipo do lance, minuto, time, jogadores e o placar escrito no lance.
export type TipoLance = 'gol' | 'gol-contra' | 'penalti-perdido' | 'amarelo' | 'vermelho' | 'substituicao' | 'inicio' | 'intervalo' | 'segundo-tempo' | 'fim' | 'outro';
export type LanceBruto = { id: string; tipoTexto: string; texto: string; minuto: string; timeId: number | null; atletas: string[] };

export function classificar(l: LanceBruto): TipoLance {
  const t = `${l.tipoTexto} ${l.texto}`.toLowerCase();
  if (/own goal/.test(t)) return 'gol-contra';
  if (/penalty.*(missed|saved)|missed penalty/.test(t)) return 'penalti-perdido';
  if (/\bgoal\b|penalty - scored/.test(t)) return 'gol';
  if (/red card|second yellow/.test(t)) return 'vermelho';
  if (/yellow card/.test(t)) return 'amarelo';
  if (/substitution/.test(t)) return 'substituicao';
  if (/kickoff|first half begins|match begins/.test(t)) return 'inicio';
  if (/halftime|half time|first half ends/.test(t)) return 'intervalo';
  if (/start 2nd half|second half begins/.test(t)) return 'segundo-tempo';
  if (/full time|end regular time|match ends|second half ends/.test(t)) return 'fim';
  return 'outro';
}

/** Placar escrito no texto da ESPN ("Goal! Novorizontino 1, Corinthians 0."), já no formato "Tigre 1 x 0 Corinthians". */
export function placarDoTexto(texto: string, adversario: string): { nov: number; adv: number } | null {
  const m = texto.match(/([A-Za-zÀ-ú .'-]+?)\s(\d+),\s([A-Za-zÀ-ú .'-]+?)\s(\d+)\./);
  if (!m) return null;
  const a = m[1].toLowerCase().includes('novorizontino'), b = m[3].toLowerCase().includes('novorizontino');
  if (a === b) return null;
  return a ? { nov: Number(m[2]), adv: Number(m[4]) } : { nov: Number(m[4]), adv: Number(m[2]) };
}

export function narrar(l: LanceBruto, tipo: TipoLance, nosso: boolean | null, adversario: string, placar: { nov: number; adv: number } | null, mandoCasa: boolean) {
  const quem = l.atletas[0] ?? '';
  const time = nosso === null ? '' : nosso ? 'Tigre' : adversario;
  const p = placar ? (mandoCasa ? `Tigre ${placar.nov} x ${placar.adv} ${adversario}` : `${adversario} ${placar.adv} x ${placar.nov} Tigre`) : '';
  const sub = l.texto.match(/(.+?) replaces (.+?)(?:\.|$)/i);
  const pen = /penalty/i.test(`${l.tipoTexto} ${l.texto}`) ? ' de pênalti' : /header/i.test(`${l.tipoTexto} ${l.texto}`) ? ' de cabeça' : '';
  switch (tipo) {
    case 'gol': return nosso ? `⚽ GOL DO TIGRE! ${quem ? `${quem} marca${pen}` : `Bola na rede${pen}`}.${p ? ` ${p}.` : ''}` : `⚽ Gol do ${adversario}${quem ? `: ${quem} marca${pen}` : ''}.${p ? ` ${p}.` : ''}`;
    case 'gol-contra': return `⚽ Gol contra${quem ? ` de ${quem}` : ''}.${p ? ` ${p}.` : ''}`;
    case 'penalti-perdido': return `❌ Pênalti perdido${quem ? ` por ${quem}` : ''}${time ? ` (${time})` : ''}.`;
    case 'amarelo': return `🟨 Cartão amarelo${quem ? ` para ${quem}` : ''}${time ? ` (${time})` : ''}.`;
    case 'vermelho': return `🟥 Expulso!${quem ? ` ${quem}` : ''}${time ? ` (${time})` : ''} recebe o cartão vermelho.`;
    case 'substituicao': {
      const entra = sub?.[1]?.replace(/^substitution,[^.]*\.\s*/i, '').trim() || l.atletas[0] || '';
      const lesao = /injury/i.test(l.texto);
      const sai = (sub?.[2]?.replace(/\s*because of an injury/i, '').trim() || l.atletas[1] || '') + (lesao ? ' (lesionado)' : '');
      return `🔄 Substituição${time ? ` no ${time}` : ''}${entra ? `: entra ${entra}` : ''}${sai ? `, sai ${sai}` : ''}.`;
    }
    case 'inicio': return '🟢 Rola a bola! Começa o jogo.';
    case 'intervalo': return `⏸️ Fim do primeiro tempo.${p ? ` ${p}.` : ''}`;
    case 'segundo-tempo': return '▶️ Começa o segundo tempo.';
    case 'fim': return `🏁 Fim de jogo!${p ? ` ${p}.` : ''}`;
    default: return `📋 ${l.tipoTexto || 'Lance'}${quem ? `: ${quem}` : ''}${time ? ` (${time})` : ''}.`;
  }
}
