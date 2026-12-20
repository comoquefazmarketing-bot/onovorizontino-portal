// Guia Rio Preto → Novo Horizonte: aeroporto com voos diretos, estrada, aplicativo e ônibus.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import GuiaTrajeto, { type Pergunta } from '@/components/portal/GuiaTrajeto';

const URL_PAG = 'https://www.onovorizontino.com.br/novo-horizonte/saindo-de-rio-preto';
const H1 = 'De São José do Rio Preto a Novo Horizonte: carro, Uber, ônibus e aeroporto';
const TITULO = 'De Rio Preto a Novo Horizonte (SP): distância, Uber e ônibus';
const DESCRICAO = 'São cerca de 90 km entre São José do Rio Preto e Novo Horizonte. Veja tempo de carro, preço médio do Uber, ônibus via Catanduva e os voos diretos para SJP.';
export const revalidate = 3600;
export const metadata: Metadata = { title: `${TITULO} | O Novorizontino`, description: DESCRICAO, alternates: { canonical: URL_PAG }, ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: URL_PAG, imagem: 'https://www.onovorizontino.com.br/img/materias/como-chegar-novo-horizonte-jorjao-og.jpg' }) };

const FAQ: Pergunta[] = [
  ['Qual a distância de São José do Rio Preto a Novo Horizonte?', 'De 85 a 93 km, conforme a fonte e o ponto de partida. Do aeroporto ao estádio Jorjão são 93 km, segundo o ge.'],
  ['Quanto tempo leva de Rio Preto a Novo Horizonte?', 'Cerca de 1h15 a 1h30 de carro, sem trânsito.'],
  ['Quanto custa um Uber de Rio Preto a Novo Horizonte?', 'O Uber informa preço médio de R$ 183 para a rota. O valor varia com o dia, o horário e a procura.'],
  ['Tem ônibus direto de Rio Preto para Novo Horizonte?', 'O portal não encontrou linha direta. O caminho indicado pelo Rome2Rio é ir de ônibus até Catanduva e completar de táxi.'],
  ['Quais companhias voam para São José do Rio Preto?', 'Azul, Latam e Gol, segundo o FlightConnections.'],
];

export default function Page() {
  return (
    <GuiaTrajeto url={URL_PAG} origem="Rio Preto" h1={H1} descricao={DESCRICAO} data="2026-12-20T12:30:00-03:00" faq={FAQ}
      rapida="são cerca de 90 km e 1h15 a 1h30 de carro. O Uber cobra em média R$ 183. Não encontramos ônibus direto: a opção é passar por Catanduva. Quem vem de avião desce em São José do Rio Preto, que tem voos diretos de São Paulo, Campinas, Brasília e Belo Horizonte."
      outro={{ href: '/novo-horizonte/saindo-de-catanduva', texto: 'Saindo de Catanduva' }}
      fontes={<><a href="https://www.uber.com/global/en/r/routes/sao-jose-do-rio-preto-sp-br-to-novo-horizonte-sp-br/" target="_blank" rel="noopener noreferrer">Uber</a>, <a href="https://www.rome2rio.com/pt/s/Novo-Horizonte-S%C3%A3o-Paulo-Brasil/S%C3%A3o-Jos%C3%A9-do-Rio-Preto" target="_blank" rel="noopener noreferrer">Rome2Rio</a>, <a href="https://www.flightconnections.com/flights-from-s%C3%A3o-jos%C3%A9-do-rio-preto-sjp" target="_blank" rel="noopener noreferrer">FlightConnections</a>, <a href="https://www.antenadosnofutebol.com.br/campeonatos-nacionais/8b2a534c-c227-42db-a9f9-fcdbb6a125c2-aeroporto-a-93-km-e-poucas-opcoes-de-hospedagem-devem-desafiar-rivais-do-novorizontino-na-serie-a-de-2027" target="_blank" rel="noopener noreferrer">Antenados no Futebol (levantamento do ge)</a> e <a href="https://www.itamarborges.com.br/noticias/vicinal-de-novo-horizonte-a-urupes-sera-recuperada/" target="_blank" rel="noopener noreferrer">site do deputado Itamar Borges</a></>}>
      <h2>Qual opção escolher</h2>
      <table className="m-tabela">
        <thead><tr><th>Meio</th><th>Tempo</th><th>Vale para</th></tr></thead>
        <tbody>
          <tr><td><b>Carro</b></td><td>1h15 a 1h30</td><td>Quem volta no mesmo dia</td></tr>
          <tr><td><b>Uber ou táxi</b></td><td>Cerca de 1h20</td><td>Grupo dividindo a corrida. Média de R$ 183 no Uber</td></tr>
          <tr><td><b>Ônibus + táxi</b></td><td>Cerca de 2h, fora a espera</td><td>Quem viaja sozinho, via Catanduva</td></tr>
        </tbody>
      </table>
      <p>Um Uber de R$ 183 dividido por quatro sai perto de R$ 46 por pessoa, só na ida.</p>
      <div className="m-painel m-painel-nota"><h3>A volta é o ponto fraco</h3><p>O preço do aplicativo vale para quem sai de Rio Preto. À noite, em Novo Horizonte, a oferta de motoristas para uma corrida de 90 km pode ser pequena. Combine a volta antes, de preferência com o mesmo motorista.</p></div>

      <h2>De carro: vicinal ou SP-321?</h2>
      <p>Há dois caminhos. O mais rápido é pela <strong>vicinal de Urupês</strong>, a NVH-070, que tem 31 km entre Urupês e Novo Horizonte. Segundo o levantamento do ge, ela recebe muito caminhão e tem trechos difíceis para ultrapassar.</p>
      <p>O outro é ir até Catanduva e descer pela <strong>SP-321</strong>. É mais longo e o trecho final, de 52 km, também é quase todo de pista simples. A vantagem é evitar os caminhões da vicinal. Para quem não conhece a região e vai dirigir à noite, compare os dois no aplicativo de mapas antes de sair.</p>

      <h2>Voos diretos para São José do Rio Preto</h2>
      <p>É o aeroporto com voos regulares mais perto de Novo Horizonte. Estes são os principais destinos com voo direto listados pelo FlightConnections em dezembro de 2026:</p>
      <table className="m-tabela">
        <thead><tr><th>De</th><th>Duração</th><th>Voos por mês</th></tr></thead>
        <tbody>
          <tr><td>Campinas (Viracopos)</td><td>1h05</td><td>120</td></tr>
          <tr><td>São Paulo (Congonhas)</td><td>1h05</td><td>100</td></tr>
          <tr><td>São Paulo (Guarulhos)</td><td>1h20</td><td>30</td></tr>
          <tr><td>Brasília</td><td>1h15</td><td>28</td></tr>
          <tr><td>Belo Horizonte (Confins)</td><td>1h45</td><td>27</td></tr>
          <tr><td>Maceió</td><td>2h45</td><td>20</td></tr>
          <tr><td>Recife</td><td>2h55</td><td>8</td></tr>
          <tr><td>Fortaleza</td><td>3h15</td><td>4</td></tr>
        </tbody>
      </table>
      <p>Na Série A, isso interessa a quem vem ver o próprio time no Jorjão. Para torcedores de Cruzeiro e Atlético-MG, há voo direto de Belo Horizonte. Quem sai do Rio de Janeiro, de Curitiba, de Porto Alegre ou de Salvador não aparece na lista de voos diretos e deve contar com conexão, em geral por São Paulo ou Campinas.</p>

      <h2>De ônibus: por Catanduva</h2>
      <p>O portal não encontrou linha direta. O Rome2Rio indica ônibus entre Rio Preto e Catanduva e, de lá, táxi até Novo Horizonte, num total de cerca de duas horas, sem contar a espera. Veja o <a href="/novo-horizonte/saindo-de-catanduva">trecho saindo de Catanduva</a>.</p>

      <h2>Dormir em Rio Preto: vale a pena?</h2>
      <p>É a cidade com mais hotéis da região e a que costuma receber delegações visitantes, segundo o ge. A conta é simples: num jogo que termine às 23h30, quem dorme em Rio Preto chega ao hotel por volta da 1h. Em Catanduva, a 52 km, a viagem cai para perto de 50 minutos.</p>
    </GuiaTrajeto>
  );
}
