// Guia Catanduva → Novo Horizonte: a base mais usada por quem vem ver jogo no Jorjão.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import GuiaTrajeto, { type Pergunta } from '@/components/portal/GuiaTrajeto';

const URL_PAG = 'https://www.onovorizontino.com.br/novo-horizonte/saindo-de-catanduva';
const H1 = 'De Catanduva a Novo Horizonte: distância, estrada e onde dormir para ver o jogo';
const TITULO = 'De Catanduva a Novo Horizonte (SP): distância e como ir';
const DESCRICAO = 'Catanduva fica a 52 km de Novo Horizonte, cerca de 50 minutos pela SP-321. Veja a estrada, hotel, ônibus e como organizar a ida e a volta em dia de jogo.';
export const revalidate = 3600;
export const metadata: Metadata = { title: `${TITULO} | O Novorizontino`, description: DESCRICAO, alternates: { canonical: URL_PAG }, ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: URL_PAG, imagem: 'https://www.onovorizontino.com.br/img/materias/como-chegar-novo-horizonte-jorjao-og.jpg' }) };

const FAQ: Pergunta[] = [
  ['Qual a distância de Catanduva a Novo Horizonte?', 'Cerca de 52 km por estrada, pela SP-321.'],
  ['Quanto tempo leva de Catanduva a Novo Horizonte?', 'Cerca de 50 minutos, segundo o ge. Em dia de jogo, saia com folga.'],
  ['Tem ônibus de Catanduva para Novo Horizonte?', 'Sites de passagem listam o trecho, mas o portal não conseguiu confirmar horários nem preços. Confirme na rodoviária de Catanduva antes de contar com ele.'],
  ['Onde os times visitantes ficam quando jogam em Novo Horizonte?', 'Em geral em Catanduva ou em São José do Rio Preto, segundo o ge. O Palmeiras ficou em Catanduva antes da final do Paulistão de 2026.'],
];

export default function Page() {
  return (
    <GuiaTrajeto url={URL_PAG} origem="Catanduva" h1={H1} descricao={DESCRICAO} data="2026-12-20T12:30:00-03:00" faq={FAQ}
      rapida="são 52 km, cerca de 50 minutos de carro pela SP-321. Catanduva é a cidade com estrutura de hotel mais próxima de Novo Horizonte, e por isso costuma ser a base de times visitantes em dia de jogo no Jorjão."
      outro={{ href: '/novo-horizonte/saindo-de-rio-preto', texto: 'Saindo de São José do Rio Preto' }}
      fontes={<><a href="https://www.antenadosnofutebol.com.br/campeonatos-nacionais/8b2a534c-c227-42db-a9f9-fcdbb6a125c2-aeroporto-a-93-km-e-poucas-opcoes-de-hospedagem-devem-desafiar-rivais-do-novorizontino-na-serie-a-de-2027" target="_blank" rel="noopener noreferrer">Antenados no Futebol (levantamento do ge)</a>, <a href="https://www.achedistancia.com.br/distancia-de-catanduva-a-novo-horizonte-sp.html" target="_blank" rel="noopener noreferrer">Ache Distância</a> e <a href="https://all.accor.com/hotel/9314/index.en.shtml" target="_blank" rel="noopener noreferrer">Accor</a></>}>
      <h2>A estrada: SP-321</h2>
      <p>A ligação é pela <strong>Rodovia Cezário José de Castilho (SP-321)</strong>. Segundo o levantamento do ge, o trecho é quase todo de <strong>pista simples</strong>. Em dia de jogo grande, com ônibus de torcida e carros no mesmo sentido, ultrapassar fica mais difícil, e 50 minutos podem virar bem mais.</p>
      <div className="m-painel m-painel-nota"><h3>Quem vem da Washington Luís</h3><p>Catanduva fica na beira da rodovia, entre Araraquara e Rio Preto. Quem sobe da capital e prefere dormir antes do jogo pode seguir direto até Catanduva e fazer os últimos 52 km no dia seguinte, descansado.</p></div>

      <h2>Por que tanta gente dorme em Catanduva</h2>
      <p>Novo Horizonte tem apenas quatro hospedagens no cadastro da cidade, e a maior recebe a concentração do time da casa. Catanduva tem cerca de 119 mil habitantes, três vezes a população de Novo Horizonte, e mais leitos. O Palmeiras escolheu a cidade antes da final do Paulistão de 2026.</p>
      <h3>ibis Catanduva</h3>
      <ul>
        <li><strong>Endereço:</strong> Avenida Comendador Antonio Stocco, 949.</li>
        <li><strong>Telefone:</strong> (17) 3311-2100.</li>
        <li><strong>Entrada e saída:</strong> a partir das 15h e até as 12h.</li>
        <li><strong>Serviços:</strong> estacionamento e café da manhã. Confirme se são cobrados à parte.</li>
        <li><strong>Acesso:</strong> 8 minutos de carro da Washington Luís e 13 minutos da rodoviária, segundo o hotel.</li>
      </ul>
      <p>O portal não recebe nada por esta indicação. Em jogos contra clubes grandes, a delegação visitante pode ocupar parte dos quartos: reserve cedo.</p>

      <h2>Planeje a ida e a volta no dia do jogo</h2>
      <table className="m-tabela">
        <thead><tr><th>Momento</th><th>Sugestão</th></tr></thead>
        <tbody>
          <tr><td><b>3h antes</b></td><td>Sair de Catanduva</td></tr>
          <tr><td><b>2h antes</b></td><td>Chegar a Novo Horizonte e estacionar com calma</td></tr>
          <tr><td><b>1h antes</b></td><td>Entrar no Jorjão</td></tr>
          <tr><td><b>Depois do apito</b></td><td>Esperar o primeiro fluxo sair antes de pegar a SP-321</td></tr>
        </tbody>
      </table>
      <p>É uma sugestão do portal, não uma orientação oficial. Portões, estacionamento e ingressos são definidos pelo clube a cada jogo.</p>

      <h2>Sem carro: táxi, aplicativo ou ônibus</h2>
      <p>O Uber anunciou a chegada a Catanduva, Novo Horizonte e região em 2019. Para voltar à noite, combine a corrida antes: a oferta em Novo Horizonte pode ser pequena depois do jogo.</p>
      <p>Sites de passagem listam o ônibus entre as duas cidades, mas o portal não conseguiu confirmar horários. Se for a sua opção, ligue para a rodoviária e confira também a última volta.</p>
    </GuiaTrajeto>
  );
}
