// "Como jogar" do Tigre FC. Os números vêm das próprias regras do jogo (pontuacao.ts e progresso.ts):
// mudou a regra, a página muda junto.
import Link from 'next/link';
import { PONTOS, MAX_RESERVAS, CONQUISTAS, DIVISOES } from '@/lib/tigre-fc/pontuacao';
import { PATENTES, NIVEL_CRIAR_LIGA, ACOES, type Acao } from '@/lib/tigre-fc/progresso';

// Tabela "Como ganhar XP", gerada das regras (mudou o XP lá, muda aqui)
const GRUPOS_XP: { titulo: string; acoes: Acao[] }[] = [
  { titulo: 'Todo dia', acoes: ['login_diario', 'tigre_do_dia', 'tigre_do_dia_rapido', 'voto_mercado', 'boato_palpite', 'leitura', 'time_sonhos', 'duelo_aceito'] },
  { titulo: 'De vez em quando', acoes: ['primeiro_login', 'app_instalado', 'convite_amigo', 'convite_aceito', 'boato_acerto', 'duelo_vitoria', 'bau_semanal'] },
  { titulo: 'Com a bola rolando', acoes: ['escalou_rodada', 'cravou_placar', 'leitura_perfeita', 'sequencia_5'] },
];

const PASSOS: [string, string, string][] = [
  ['01', 'Entre com o Google', 'Um toque e pronto. Escolha seu apelido e sua foto no perfil.'],
  ['02', 'Escale o Tigre', `Monte os 11 titulares na formação que acha que o técnico vai usar e escolha até ${MAX_RESERVAS} reservas.`],
  ['03', 'Capitão e herói', 'O capitão vale o dobro. O herói é quem você acha que vai ser o melhor em campo.'],
  ['04', 'Crave o placar', 'Palpite o resultado do jogo. Acertar o placar exato vale muito.'],
  ['05', 'Trava no apito', 'Você muda o que quiser até o início do jogo. Depois, a escalação trava.'],
  ['06', 'Pontos automáticos', 'Terminou o jogo, os pontos saem sozinhos. Gere seu card e provoque a galera.'],
];

type Linha = [string, number | string, 'mais' | 'menos' | 'mult'];
const GRUPOS: { titulo: string; texto: string; linhas: Linha[] }[] = [
  {
    titulo: 'Jogadores', texto: 'Cada titular soma o que fez em campo.',
    linhas: [
      ['Gol', PONTOS.GOL, 'mais'], ['Assistência', PONTOS.ASSIST, 'mais'], ['Titular com 60+ minutos', PONTOS.TITULAR_60MIN, 'mais'],
      ['Defesa sem sofrer gol (goleiro, zagueiro e lateral, 60+ min)', PONTOS.SEM_GOL_SOFRIDO, 'mais'], ['Cartão amarelo', PONTOS.CARTAO_AMARELO, 'menos'],
      ['Cartão vermelho', PONTOS.CARTAO_VERMELHO, 'menos'], ['Capitão', '×2', 'mult'],
    ],
  },
  {
    titulo: 'Banco', texto: `Até ${MAX_RESERVAS} reservas. Quem entrar em campo soma os próprios pontos, mais o bônus.`,
    linhas: [['Reserva que entrou no jogo', PONTOS.RESERVA_ENTROU, 'mais']],
  },
  {
    titulo: 'Palpite e herói', texto: 'Quem entende de Tigre lê o jogo antes de ele começar.',
    linhas: [['Placar exato', PONTOS.PLACAR_EXATO, 'mais'], ['Só o resultado (vitória, empate ou derrota)', PONTOS.RESULTADO_CERTO, 'mais'], ['Herói foi o craque da rodada', PONTOS.HEROI, 'mais']],
  },
  {
    titulo: 'Leitura de jogo', texto: 'Comparada com a escalação oficial do técnico.',
    linhas: [['Cada titular acertado', PONTOS.ACERTOU_TITULAR, 'mais'], ['Formação acertada', PONTOS.ACERTOU_FORMACAO, 'mais'], ['Os 11 titulares certos', PONTOS.LEITURA_PERFEITA, 'mais']],
  },
];

const FAQ: [string, string][] = [
  ['É de graça?', 'Sim. O Tigre FC é recreativo: sem apostas, sem dinheiro e sem compra dentro do jogo.'],
  ['Até quando posso mudar a escalação?', 'Até o início do jogo. Quando o horário ainda não foi definido pela FPF, a escalação trava às 11h do dia do jogo, por segurança.'],
  ['Como os pontos são calculados?', 'Automaticamente, com as estatísticas oficiais do jogo. Os pontos costumam sair até duas horas depois do apito final.'],
  ['Posso jogar com meus amigos?', `Sim. Crie uma liga a partir do nível ${NIVEL_CRIAR_LIGA} e mande o código no WhatsApp. Quem tiver o código entra em qualquer nível.`],
  ['O que é XP?', 'São os pontos de torcedor. Você ganha XP escalando, jogando o Quem é o Tigre?, cravando boatos e completando as missões da semana. O XP sobe seu nível e sua patente.'],
  ['Como fico sabendo se alguém me passou?', 'Pelo sino no menu do Tigre FC. Ele avisa quando sua rodada fecha, quando alguém passa você e quando você passa alguém, no geral e nas suas ligas.'],
];

const sinal = (v: number | string, t: Linha[2]) => (t === 'mult' ? String(v) : t === 'menos' ? String(v) : `+${v}`);

export default function TigreFCSobre() {
  const patentes = [...PATENTES].reverse();
  return (
    <main className="min-h-screen bg-black pb-20 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/80 to-black" />
        <div className="relative mx-auto max-w-4xl px-6 py-16 text-center">
          <img src="/img/tigre-fc-icone-192.webp" alt="Tigre FC" className="mx-auto h-20 w-20 rounded-full shadow-[0_0_60px_rgba(245,196,0,.35)]" />
          <p className="mt-6 text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Tigre FC · Como jogar</p>
          <h1 className="mt-3 text-4xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">
            Escale, crave e <span className="text-yellow-500">prove que manja</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-zinc-400">
            O fantasy da torcida do FURIA Novorizontino. A cada jogo você escala o Tigre, palpita o placar e soma pontos com o que acontece em campo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tigre-fc/escalar" className="rounded-xl bg-yellow-500 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">Escalar agora</Link>
            <Link href="/tigre-fc/ligas" className="rounded-xl border border-white/20 px-6 py-4 text-[11px] font-black uppercase tracking-widest hover:border-yellow-500 hover:text-yellow-500">Criar liga com amigos</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4">
        {/* Passo a passo */}
        <Secao kicker="Passo a passo" titulo="Como funciona">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PASSOS.map(([n, t, x]) => (
              <li key={n} className="rounded-3xl border border-white/10 bg-zinc-950 p-5">
                <span className="text-3xl font-black italic text-yellow-500">{n}</span>
                <p className="mt-2 font-black uppercase italic">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{x}</p>
              </li>
            ))}
          </ol>
        </Secao>

        {/* Pontuação */}
        <Secao kicker="Pontuação" titulo="De onde vêm os pontos">
          <div className="grid gap-3 md:grid-cols-2">
            {GRUPOS.map((g) => (
              <div key={g.titulo} className="rounded-3xl border border-white/10 bg-zinc-950 p-5">
                <p className="font-black uppercase italic">{g.titulo}</p>
                <p className="mt-1 text-sm text-zinc-500">{g.texto}</p>
                <ul className="mt-3 divide-y divide-white/5">
                  {g.linhas.map(([rot, v, t]) => (
                    <li key={rot} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="text-zinc-300">{rot}</span>
                      <b className={`shrink-0 tabular-nums ${t === 'menos' ? 'text-red-400' : 'text-yellow-400'}`}>{sinal(v, t)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Secao>

        {/* Como ganhar XP */}
        <Secao kicker="Progresso" titulo="Como ganhar XP">
          <p className="-mt-4 mb-6 max-w-2xl text-zinc-400">Cada ação tem o seu XP. As diárias zeram à meia-noite (horário de Brasília), e o seu perfil mostra quanto ainda falta pegar hoje.</p>
          <div className="grid gap-4 lg:grid-cols-3">
            {GRUPOS_XP.map((g) => (
              <div key={g.titulo} className="rounded-3xl border border-white/10 bg-zinc-950 p-4">
                <p className="mb-3 text-[11px] font-black uppercase tracking-widest text-yellow-500">{g.titulo}</p>
                <ul className="space-y-2">
                  {g.acoes.map((a) => (
                    <li key={a} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-zinc-300">{ACOES[a].rotulo}{ACOES[a].limiteDia && ACOES[a].limiteDia! > 1 ? <span className="text-zinc-500"> · até {ACOES[a].limiteDia}×/dia</span> : null}</span>
                      <b className="shrink-0 tabular-nums text-yellow-400">+{ACOES[a].xp}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Secao>

        {/* Patentes */}
        <Secao kicker="Progresso" titulo="Patentes do torcedor">
          <p className="-mt-4 mb-6 max-w-2xl text-zinc-400">Tudo o que você faz no portal dá XP. O XP sobe seu nível, e o nível dá a patente. A partir do nível {NIVEL_CRIAR_LIGA} você pode criar ligas.</p>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
            {patentes.map((p) => (
              <div key={p.nome} className="min-w-[150px] shrink-0 rounded-3xl border bg-zinc-950 p-4 text-center" style={{ borderColor: `${p.cor}55` }}>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Nível {p.min}+</p>
                <p className="mt-2 font-black uppercase italic leading-tight" style={{ color: p.cor }}>{p.nome}</p>
              </div>
            ))}
          </div>
        </Secao>

        {/* Conquistas e divisões */}
        <Secao kicker="Para colecionar" titulo="Conquistas e divisões">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONQUISTAS.map((c) => (
              <div key={c.id} className="flex gap-3 rounded-2xl border border-white/10 bg-zinc-950 p-4">
                <span className="text-2xl" aria-hidden>{c.icone}</span>
                <div><p className="text-sm font-black uppercase italic">{c.nome}</p><p className="text-sm text-zinc-400">{c.texto}</p></div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-zinc-400">No fim de cada competição, quem jogou pelo menos 3 rodadas recebe uma divisão pela colocação:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DIVISOES.map((d) => (
              <span key={d.id} className="rounded-full border px-3 py-1.5 text-[11px] font-black uppercase tracking-widest" style={{ borderColor: `${d.cor}66`, color: d.cor }}>{d.nome}</span>
            ))}
          </div>
        </Secao>

        {/* FAQ */}
        <Secao kicker="Dúvidas" titulo="Perguntas frequentes">
          <div className="space-y-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-white/10 bg-zinc-950 px-5 py-4 open:border-yellow-500/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black uppercase italic">
                  {q}<span className="text-yellow-500 transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{a}</p>
              </details>
            ))}
          </div>
        </Secao>

        <section className="mt-14 rounded-3xl border border-yellow-500/40 bg-gradient-to-br from-yellow-500/15 via-black to-black p-8 text-center">
          <p className="text-2xl font-black uppercase italic md:text-3xl">A estreia é no Paulistão 2027</p>
          <p className="mx-auto mt-2 max-w-md text-zinc-400">Quem escalar no primeiro jogo leva o selo de Fundador, que nunca mais volta.</p>
          <Link href="/tigre-fc/escalar" className="mt-6 inline-block rounded-xl bg-yellow-500 px-8 py-4 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">Entrar em campo</Link>
          <p className="mt-6 text-xs text-zinc-500">
            Ao jogar você aceita os <Link href="/termos-de-uso" className="text-yellow-500">Termos de Uso</Link> e a{' '}
            <Link href="/politica-de-privacidade" className="text-yellow-500">Política de Privacidade</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}

function Secao({ kicker, titulo, children }: { kicker: string; titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500">{kicker}</p>
      <h2 className="mb-8 mt-2 text-3xl font-black uppercase italic tracking-tighter md:text-4xl">{titulo}</h2>
      {children}
    </section>
  );
}
