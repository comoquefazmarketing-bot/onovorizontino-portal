// Campanha Bonani Pizzas & Esfihas. Horário e contatos conferidos em bonani.foodzap.com.br (27/12/2026).
export const BONANI = {
  // Logo sem o gorro de Natal (pedido da Bonani, 28/12). Sem telefone fixo nem preço: só WhatsApp e foto do produto.
  logo: '/img/patrocinadores/bonani.webp',
  // Foto provisória (recorte da arte de lançamento da Bonani) até chegarem as fotos que ela vai mandar
  foto: '/img/patrocinadores/bonani-esfiha-furia.webp',
  produto: 'Esfiha Fúria Novo Horizontino',
  id: 'bonani', nome: 'Bonani Pizzas & Esfihas',
  whatsapp: 'https://wa.me/5517997791448?text=Ol%C3%A1%20Bonani!%20Vim%20pelo%20Portal%20O%20Novorizontino%20%2F%20Tigre%20FC%20e%20quero%20pedir%20a%20Esfiha%20F%C3%BAria%20Novo%20Horizontino!',
  cardapio: 'https://bonani.foodzap.com.br/',
} as const;

const ABRE = 18 * 60;
/** Minuto em que fecha, por dia da semana (0 = domingo). Quinta não abre. */
const FECHA: (number | null)[] = [1410, 1410, 1410, 1410, null, 1439, 1439];

/** Situação agora no horário de Brasília. `abre` diz quando abre de novo. */
export function situacaoBonani(agora = new Date()): { aberto: boolean; abre: string } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(agora).map((x) => [x.type, x.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min = Number(p.hour) * 60 + Number(p.minute), fecha = FECHA[dia];
  if (fecha !== null && min >= ABRE && min <= fecha) return { aberto: true, abre: '' };
  // Quinta fechada: da quarta depois do expediente até o fim da quinta, a próxima abertura é na sexta
  return { aberto: false, abre: dia === 4 || (dia === 3 && min > ABRE) ? 'Abre sexta às 18h' : 'Abre às 18h' };
}
