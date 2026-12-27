// src/app/politica-de-privacidade/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Política de Privacidade | Portal O Novorizontino',
  description:
    'Política de Privacidade do Portal O Novorizontino e do jogo Tigre FC: como tratamos cookies, dados da conta, do jogo, do atendimento e publicidade, em conformidade com a LGPD.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/politica-de-privacidade' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

const ATUALIZADO_EM = '27 de dezembro de 2026';

export default function PoliticaPrivacidadePage() {
  return (
    <main
      className="min-h-screen bg-black text-white selection:bg-yellow-500 selection:text-black"
      style={{ fontFamily: "'Barlow Condensed', system-ui, sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,700;0,900;1,700;1,900&display=swap');`}</style>

      {/* Botão voltar */}
      <div className="fixed top-6 left-5 z-50">
        <Link
          href="/"
          className="flex items-center gap-2 bg-black/50 hover:bg-yellow-500 border border-white/15 hover:border-yellow-500 backdrop-blur-md px-4 py-2 rounded-full text-white hover:text-black text-[10px] font-black uppercase tracking-widest transition-all duration-300 no-underline"
        >
          ← Início
        </Link>
      </div>

      {/* Hero */}
      <header className="relative overflow-hidden pt-28 pb-16 px-6 text-center border-b border-white/5">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-yellow-500/8 blur-[80px] rounded-full" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] block mb-5">
            Transparência & Privacidade
          </span>
          <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-[0.9] mb-5">
            Política de <span className="text-yellow-500">Privacidade</span>
          </h1>
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">
            Última atualização: {ATUALIZADO_EM}
          </p>
        </div>
      </header>

      <article className="max-w-3xl mx-auto px-5 py-16 space-y-12 text-zinc-300 text-base md:text-lg leading-relaxed">
        {/* 1 */}
        <Secao titulo="1. Quem somos">
          <p>
            O <strong className="text-white">Portal O Novorizontino</strong> (acessível em www.onovorizontino.com.br) é um veículo de jornalismo digital independente mantido pela <strong className="text-white">Como Que Faz Marketing Digital LTDA</strong>, inscrita no CNPJ <strong className="text-white">43.945.464/0001-83</strong>, com sede em Novo Horizonte – SP, Brasil. Para os fins da Lei Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD), somos o <strong className="text-white">controlador</strong> dos dados pessoais tratados neste site.
          </p>
          <p>
            Esta Política explica quais dados coletamos, como os utilizamos, com quem os compartilhamos e quais são os seus direitos. Ao continuar navegando, você reconhece estar ciente das práticas aqui descritas.
          </p>
        </Secao>

        {/* 2 */}
        <Secao titulo="2. Dados que coletamos">
          <p>Coletamos dados em duas situações:</p>
          <p>
            <strong className="text-white">Automaticamente</strong>, durante a navegação: endereço IP, tipo e versão do navegador, dispositivo, sistema operacional, páginas visitadas, tempo de permanência, site de origem e dados aproximados de localização, por meio de cookies e tecnologias semelhantes.
          </p>
          <p>
            <strong className="text-white">De forma voluntária</strong>, quando você nos envia uma mensagem ou entra em contato — por exemplo, seu nome e e-mail. Não exigimos cadastro para a leitura do conteúdo editorial.
          </p>
          <p>
            <strong className="text-white">Ao jogar o Tigre FC</strong>, conforme descrito nas seções 3 a 5 abaixo.
          </p>
        </Secao>

        <Secao titulo="3. Tigre FC: conta e dados do jogo">
          <p>
            Para jogar o Tigre FC você entra com sua <strong className="text-white">conta Google</strong>. Recebemos do Google apenas seu <strong className="text-white">nome, e-mail, foto de perfil</strong> e um identificador da conta. Não recebemos nem armazenamos sua senha.
          </p>
          <p>
            Durante o jogo guardamos: apelido, foto e cidade que você escolher; escalações, palpites, pontos, XP, nível, patente, troféus e posição nos rankings; ligas e duelos dos quais participa; respostas nos mini-jogos; o que você monta no aparelho com a conta conectada (Time dos Sonhos, progresso do Quem é o Tigre e pedidos do Mercado), para você não perder ao trocar de celular; e registros técnicos de acesso (data e hora), usados para segurança e para evitar fraudes, como contas múltiplas. O site também envia relatórios técnicos de falha, sem identificar você (endereço da página, largura da tela e um trecho do elemento que quebrou ou da imagem que não carregou), guardados por até 30 dias para corrigirmos problemas.
          </p>
          <p>
            <strong className="text-white">O que é público:</strong> seu apelido (ou primeiro nome e inicial do sobrenome, se não tiver apelido), foto, cidade, nível, patente, troféus, pontos e posição nos rankings podem ser vistos por outros jogadores. Os comentários que você publica nas matérias ficam visíveis para qualquer visitante, junto com seu apelido, foto e patente, e são apagados se você excluir a conta. <strong className="text-white">Seu e-mail nunca é exibido.</strong>
          </p>
          <p>
            <strong className="text-white">Excluir a conta:</strong> você pode apagar sua conta e os dados do jogo a qualquer momento em <em>Tigre FC → Perfil → Excluir minha conta e meus dados</em>. A exclusão é definitiva.
          </p>
        </Secao>

        <Secao titulo="4. Atendimento pela Duda e uso de inteligência artificial">
          <p>
            No <em>Fale com a gente</em> do Tigre FC, as mensagens são respondidas automaticamente pela <strong className="text-white">Duda, uma assistente virtual com inteligência artificial</strong>. Para responder, ela usa as regras oficiais do jogo e os seus dados do jogo (por exemplo, apelido, nível e os pontos da sua última rodada).
          </p>
          <p>
            A mensagem e esses dados do jogo podem ser processados pelo <strong className="text-white">Google Gemini</strong>, serviço de IA de terceiros. <strong className="text-white">Seu e-mail não é enviado</strong> ao serviço de IA. Assuntos de parceria, imprensa ou questões jurídicas não passam pela IA e são encaminhados diretamente à equipe. As mensagens ficam guardadas para que a equipe possa acompanhar o atendimento e melhorar o jogo.
          </p>
          <p>
            As respostas automáticas são informativas e podem conter erros. Elas não alteram pontos, contas ou rankings. <strong className="text-white">Não envie senhas, documentos nem dados pessoais sensíveis</strong> pelo atendimento.
          </p>
        </Secao>

        <div id="trilha" className="scroll-mt-24">
        <Secao titulo="5. Notificações, lembretes e personalização">
          <p>
            Se você ativar as notificações, guardamos o endereço técnico de notificação do seu navegador para avisar sobre a rodada, o ranking e os duelos. As notificações não carregam o conteúdo da mensagem: o aparelho busca o aviso no portal ao recebê-la. Você pode desativar a qualquer momento nas configurações do navegador ou do celular.
          </p>
          <p>
            <strong className="text-white">Lembretes do jogo.</strong> Para ajudar você a jogar, usamos os dados do próprio jogo (se você já escalou para a rodada, os desafios da semana, o baú de XP e os primeiros passos) para mandar no máximo um lembrete por dia, pelo sino do Tigre FC e, se você ativou, no celular. Por e-mail, só se você se inscreveu no Bom dia, Tigre, e no máximo três e-mails por dia contando o resumo diário. Você desliga em <em>Tigre FC → Perfil → Avisos no celular → Lembretes do jogo</em>, e o e-mail pelo link de cancelamento em qualquer mensagem.
          </p>
          <p>
            <strong className="text-white">Páginas que você abre no portal.</strong> Quando você está logado no Tigre FC, registramos quais páginas do próprio portal você abriu e quando (só o endereço da página e a hora), para personalizar os lembretes, por exemplo avisar de uma matéria nova que você ainda não leu, e para entender, de forma agregada, como o portal é usado. É um registro do próprio portal: não usamos pixels de redes sociais ou de anunciantes para isso e não acompanhamos o que você faz em outros sites. Esses registros são apagados depois de 90 dias. Você pode desligar a qualquer momento em <em>Tigre FC → Perfil → Privacidade</em>, e o histórico já gravado é apagado na hora. Quem não está logado entra apenas na contagem geral de visitas, sem identificação.
          </p>
        </Secao>
        </div>

        {/* 3 */}
        <Secao titulo="6. Cookies e tecnologias de rastreamento">
          <p>
            Cookies são pequenos arquivos armazenados no seu navegador. Utilizamos cookies <strong className="text-white">essenciais</strong> (necessários ao funcionamento do site), <strong className="text-white">de medição</strong> (para entender como o site é usado) e <strong className="text-white">de publicidade</strong> (para exibir anúncios). Você pode gerenciar ou bloquear cookies nas configurações do seu navegador, ciente de que isso pode afetar partes da experiência.
          </p>
        </Secao>

        {/* 4 — AdSense (cláusula obrigatória) */}
        <Secao titulo="7. Publicidade e Google AdSense">
          <p>
            Este site utiliza o <strong className="text-white">Google AdSense</strong>, serviço de publicidade fornecido pela Google, para exibir anúncios e sustentar o jornalismo independente.
          </p>
          <p>
            Fornecedores terceiros, <strong className="text-white">incluindo o Google, utilizam cookies para veicular anúncios</strong> com base em visitas anteriores do usuário a este site ou a outros sites na internet. O uso desses cookies de publicidade permite que o Google e seus parceiros exibam anúncios mais relevantes para você.
          </p>
          <p>
            Você pode <strong className="text-white">desativar a publicidade personalizada</strong> a qualquer momento, acessando as Configurações de anúncios do Google em{' '}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-yellow-500 underline">
              adssettings.google.com
            </a>
            . Para desativar cookies de publicidade de outros fornecedores terceiros, visite{' '}
            <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-yellow-500 underline">
              aboutads.info
            </a>{' '}
            ou{' '}
            <a href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer" className="text-yellow-500 underline">
              youronlinechoices.com
            </a>
            .
          </p>
          <p>
            Para saber como o Google trata os dados quando você utiliza sites e aplicativos de seus parceiros, consulte:{' '}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-yellow-500 underline">
              Como o Google usa informações de sites ou apps que utilizam seus serviços
            </a>
            .
          </p>
        </Secao>

        {/* 5 */}
        <Secao titulo="8. Medição de audiência">
          <p>
            Podemos utilizar ferramentas de análise (como o Google Analytics) para medir audiência e melhorar o conteúdo. Esses serviços coletam dados de navegação de forma agregada e pseudonimizada, por meio de cookies próprios. As informações ajudam a entender quais conteúdos são mais relevantes para os leitores.
          </p>
          <p className="mt-3">
            Nos espaços de patrocinadores, contamos quantas vezes cada marca apareceu na tela, por quanto tempo e quantas vezes foi clicada, para prestar contas aos anunciantes. Essa contagem não usa cookies: o visitante vira um código embaralhado que muda todo dia, não guardamos o endereço IP e não é possível identificar quem viu ou clicou. Ao clicar em uma marca, você vai para o site dela, que segue a política de privacidade própria.
          </p>
          <p className="mt-3">
            No Tigre FC, cada torcedor tem um perfil público com apelido (ou primeiro nome e inicial do sobrenome), foto escolhida, cidade (se informada), patente, XP, conquistas e as reações recebidas. E-mail e nome completo nunca aparecem. Seguir, mandar uma reação ou desafiar alguém avisa o outro torcedor. O número de visitas ao perfil é contado do mesmo jeito: sem cookies e sem guardar o IP.
          </p>
          <p className="mt-3">
            Quem se inscreve no Bom dia, Tigre informa só o e-mail, com consentimento marcado, e pode cancelar pelo link em cada envio. Os inscritos recebem até três e-mails por dia, entre 7h e 22h: o resumo da manhã, um aviso quando sai matéria nova no portal e o resumo da noite, que também lembra datas do clube (como reapresentação e jogos). Os e-mails trazem links com marcação de campanha, para sabermos quais conteúdos interessam mais; não usamos esses dados para outro fim. Quem tem conta no Tigre FC pode receber um único convite por e-mail para o Bom dia, Tigre; sem clicar em “Quero receber”, o e-mail não entra na lista. Quem entra na lista de espera do Apoiador informa o plano escolhido e, sem login, o e-mail. Votos em enquetes e notas da torcida contam um por torcedor (pela conta) ou por aparelho, com um código embaralhado, sem guardar o IP. Nenhum desses dados é vendido ou repassado a patrocinadores.
          </p>
          <p id="celular" className="mt-3 scroll-mt-24">
            <strong className="text-white">Celular para SMS e WhatsApp (missão &ldquo;Torcedor conectado&rdquo;).</strong> Quem quiser pode cadastrar o número do celular no Tigre FC ou pelo link do e-mail do Bom dia, Tigre, para receber avisos do portal e do jogo, como escalação, gol e contratação, no máximo duas mensagens por semana. Cada canal (SMS e WhatsApp) tem seu próprio aceite, que vem desligado e só liga se você ligar, e o cadastro é só para maiores de 18 anos. Guardamos o número, os canais escolhidos, a data e a versão do texto que você aceitou, e de onde veio o cadastro. O número nunca aparece em perfil, ranking ou cartão de compartilhar, não é vendido e não é passado a patrocinadores nem a terceiros; quando houver envio, ele vai só para o serviço de mensagens contratado pelo portal, para essa finalidade. Ainda não enviamos SMS nem WhatsApp: antes do primeiro envio, cada número recebe uma confirmação, e o número que não for confirmado sai da lista e perde os 100 XP da missão. Para sair, responda SAIR, use o link da mensagem ou desligue em <em>Tigre FC → Perfil → Avisos por SMS e WhatsApp</em>; quem sai continua com os pontos. Quem não cadastra joga normalmente, sem perder nada.
          </p>
        </Secao>

        {/* 6 */}
        <Secao titulo="9. Finalidades e base legal (LGPD)">
          <p>Tratamos seus dados para as seguintes finalidades:</p>
          <p>
            Operar e proteger o site; medir e melhorar a experiência e o conteúdo; exibir publicidade que sustenta o veículo; responder a contatos; oferecer o Tigre FC (conta, rankings, notificações e atendimento); enviar o Bom dia, Tigre por e-mail a quem se inscreveu; e processar o apoio mensal ao portal. As bases legais aplicáveis são a <strong className="text-white">execução do serviço</strong> que você solicitou ao criar a conta do Tigre FC, o <strong className="text-white">consentimento</strong> (para cookies não essenciais, publicidade personalizada, notificações, e-mails do Bom dia, Tigre e avisos por SMS e WhatsApp, que podem ser cancelados a qualquer momento), o <strong className="text-white">legítimo interesse</strong> (para segurança, prevenção a fraudes, medição e melhoria do atendimento) e o <strong className="text-white">cumprimento de obrigação legal</strong>, quando aplicável.
          </p>
        </Secao>

        {/* 7 */}
        <Secao titulo="10. Compartilhamento de dados">
          <p>
            Não vendemos seus dados pessoais. Compartilhamos dados apenas com fornecedores que viabilizam o funcionamento do portal e do jogo, sempre limitados às finalidades desta Política: <strong className="text-white">Vercel</strong> (hospedagem), <strong className="text-white">Neon</strong> (banco de dados), <strong className="text-white">Upstash</strong> (cache e rankings), <strong className="text-white">Supabase</strong> (conteúdo do portal), <strong className="text-white">Resend</strong> (envio dos e-mails do Bom dia, Tigre), <strong className="text-white">Mercado Pago</strong> (pagamento do apoio mensal: os dados de pagamento ficam com o Mercado Pago e não passam pelo portal) e <strong className="text-white">Google</strong> (login, AdSense, Analytics, o serviço de IA Gemini e o Reader Revenue Manager, que permite se inscrever no Bom dia, Tigre com a conta Google: nesse caso o Google compartilha com o portal o nome e o e-mail de quem escolher se inscrever, sempre com o consentimento da pessoa). Esses fornecedores tratam os dados conforme seus próprios termos e políticas de privacidade.
          </p>
          <p>
            Alguns desses fornecedores mantêm servidores fora do Brasil. Nesses casos, a transferência internacional ocorre para viabilizar o serviço que você utiliza, com fornecedores que adotam padrões de segurança reconhecidos, nos termos do art. 33 da LGPD.
          </p>
          <p>
            Em ligas patrocinadas ou ações com parceiros comerciais, <strong className="text-white">não repassamos seus dados pessoais ao patrocinador</strong> sem o seu consentimento específico; eventualmente compartilhamos apenas números agregados, sem identificar ninguém.
          </p>
        </Secao>

        {/* 8 */}
        <Secao titulo="11. Seus direitos">
          <p>
            Nos termos da LGPD, você pode, a qualquer momento, solicitar: confirmação da existência de tratamento; acesso aos seus dados; correção de dados incompletos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários; portabilidade; informação sobre compartilhamento; e revogação do consentimento. Para exercer esses direitos, entre em contato pelo e-mail informado ao final desta Política.
          </p>
        </Secao>

        {/* 9 */}
        <Secao titulo="12. Gerenciamento de cookies">
          <p>
            Você controla os cookies pelo seu navegador, podendo aceitá-los, recusá-los ou apagá-los. A recusa de cookies de publicidade não impede a exibição de anúncios, mas estes deixarão de ser personalizados. Instruções específicas estão disponíveis na central de ajuda do navegador que você utiliza.
          </p>
        </Secao>

        {/* 10 */}
        <Secao titulo="13. Por quanto tempo guardamos os dados">
          <p>
            Os dados da conta e do jogo ficam guardados enquanto a conta existir e são apagados quando você a exclui. Mensagens do atendimento e registros técnicos de segurança podem ser mantidos por até 12 meses, ou pelo prazo exigido por lei (por exemplo, registros de acesso previstos no Marco Civil da Internet).
          </p>
        </Secao>

        <Secao titulo="14. Segurança">
          <p>
            Adotamos medidas técnicas e organizacionais razoáveis para proteger os dados contra acesso não autorizado, perda ou uso indevido. Nenhum método de transmissão pela internet é 100% seguro, mas trabalhamos para preservar a integridade das informações.
          </p>
        </Secao>

        {/* 11 */}
        <Secao titulo="15. Menores de idade">
          <p>
            O conteúdo deste site e o Tigre FC não são direcionados a crianças menores de 13 anos, e não coletamos intencionalmente dados pessoais desse público. Adolescentes devem jogar com o conhecimento de seus pais ou responsáveis. Caso identifiquemos dados de crianças, eles serão eliminados; responsáveis podem pedir a exclusão pelo contato abaixo.
          </p>
        </Secao>

        {/* 12 */}
        <Secao titulo="16. Links para sites de terceiros">
          <p>
            Nosso conteúdo pode conter links para sites externos. Não nos responsabilizamos pelas práticas de privacidade desses sites e recomendamos a leitura das respectivas políticas.
          </p>
        </Secao>

        {/* 13 */}
        <Secao titulo="17. Alterações nesta Política">
          <p>
            Esta Política pode ser atualizada periodicamente. A data da última revisão está indicada no topo desta página. Recomendamos a consulta regular para acompanhar eventuais mudanças.
          </p>
        </Secao>

        {/* 14 */}
        <Secao titulo="18. Contato">
          <p>
            Para dúvidas, solicitações relativas a dados pessoais ou exercício de direitos previstos na LGPD, fale conosco:
          </p>
          <p>
            <a href="mailto:comoquefazmarketing@gmail.com" className="text-yellow-500 underline font-black">
              comoquefazmarketing@gmail.com
            </a>
            <br />
            <span className="text-zinc-500">
              Como Que Faz Marketing Digital LTDA · CNPJ 43.945.464/0001-83 · Novo Horizonte – SP, Brasil
            </span>
          </p>
        </Secao>
      </article>

      {/* Footer */}
      <footer className="max-w-3xl mx-auto px-5 pb-16 pt-6 border-t border-white/5">
        <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">
          © {new Date().getFullYear()} Portal O Novorizontino · CNPJ 43.945.464/0001-83
        </p>
        <Link
          href="/"
          className="text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest transition-colors no-underline mt-2 inline-block"
        >
          ← Voltar ao Portal
        </Link>
      </footer>
    </main>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tight text-white flex items-center gap-3">
        <span className="w-1 h-6 bg-yellow-500 rounded-full shrink-0" />
        {titulo}
      </h2>
      {children}
    </section>
  );
}
