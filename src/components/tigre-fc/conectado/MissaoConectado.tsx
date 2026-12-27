'use client';
// Missão "Torcedor conectado": cadastrar o celular (SMS e/ou WhatsApp) e o Bom dia, Tigre no e-mail, 100 XP cada,
// uma vez só por conta. Tem cara de missão do jogo: um campo só, interruptores por canal (todos desligados),
// confete e card de story no fim. Sempre dá para pular, e pular não tira nada do jogo.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { prepararArte, compartilharArte, type ArteCompartilhavel } from '@/lib/tigre-fc/compartilhar-arte';
import { comOrigem } from '@/lib/origem';

export type Estado = {
  logado: boolean; xp?: number; cadastrado?: boolean; celular?: string | null; sms?: boolean; whatsapp?: boolean;
  bomdia?: boolean; xpCelular?: boolean; xpEmail?: boolean; erro?: string;
};

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const OURO = '#F5C400';

/** Máscara (17) 99999-9999 enquanto digita. */
function mascara(v: string) {
  const d = v.replace(/\D/g, '').replace(/^55(?=\d{11})/, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
const celularOk = (v: string) => /^\(\d{2}\) 9\d{4}-\d{4}$/.test(v);

export function useEstadoConectado(ligado = true) {
  const [e, setE] = useState<Estado | null>(null);
  const recarregar = useCallback(() => {
    fetch('/api/tigre-fc/contato', { cache: 'no-store' }).then((r) => r.json()).then(setE).catch(() => undefined);
  }, []);
  useEffect(() => { if (ligado) recarregar(); }, [ligado, recarregar]);
  return { estado: e, setEstado: setE, recarregar };
}

function Interruptor({ ligado, onTroca, icone, titulo, texto }: { ligado: boolean; onTroca: (v: boolean) => void; icone: string; titulo: string; texto: string }) {
  return (
    <button type="button" role="switch" aria-checked={ligado} onClick={() => onTroca(!ligado)}
      className={`flex w-full items-center gap-3 border p-3 text-left transition ${ligado ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-black/40'}`}
      style={{ clipPath: corte(8) }}>
      <span className="text-2xl" aria-hidden>{icone}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black uppercase text-white">{titulo}</span>
        <span className="block text-[11px] text-zinc-400">{texto}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${ligado ? 'bg-yellow-500' : 'bg-white/15'}`} aria-hidden>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${ligado ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

/** O formulário da missão. `link` = assinante do Bom dia vindo do e-mail (sem conta no Tigre FC). */
export function FormConectado({ estado, link, onFeito, onPular, origem = 'tigre-fc' }: {
  estado?: Estado | null; link?: { e: string; t: string }; onFeito: (ganho: number, novo?: Estado) => void; onPular?: () => void; origem?: string;
}) {
  const [cel, setCel] = useState('');
  const [sms, setSms] = useState(false);
  const [wpp, setWpp] = useState(false);
  const [email, setEmail] = useState(false);
  const [maior, setMaior] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const mostrarEmail = !link && estado?.logado && !estado.bomdia;
  const xp = estado?.xp ?? 100;
  const xpCel = estado?.xpCelular ? 0 : xp;
  const xpMail = mostrarEmail && !estado?.xpEmail ? xp : 0;
  const totalTodos = xpCel + xpMail;
  const totalEscolha = xpCel + (email ? xpMail : 0);
  const numeroPronto = celularOk(cel) && maior;

  const enviar = async (todos: boolean) => {
    if (enviando) return;
    if (!celularOk(cel)) { setErro('Digite o celular com DDD.'); campo.current?.focus(); return; }
    if (!maior) { setErro('Confirme que você tem 18 anos ou mais.'); return; }
    const c = todos ? { sms: true, whatsapp: true, bomdia: Boolean(mostrarEmail) } : { sms, whatsapp: wpp, bomdia: Boolean(mostrarEmail && email) };
    if (!c.sms && !c.whatsapp) { setErro('Ligue o SMS, o WhatsApp ou os dois.'); return; }
    if (todos) { setSms(true); setWpp(true); if (mostrarEmail) setEmail(true); }
    setEnviando(true); setErro('');
    const corpo = { celular: cel, ...c, maior18: maior, origem, ...(link ?? {}) };
    const r = await fetch(link ? '/api/newsletter/celular' : '/api/tigre-fc/contato', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
    }).then((x) => x.json()).catch(() => null) as { ok?: boolean; ganho?: number; motivo?: string; estado?: Estado } | null;
    setEnviando(false);
    if (!r?.ok) { setErro(r?.motivo ?? 'Não deu agora. Tente de novo.'); return; }
    onFeito(r.ganho ?? 0, r.estado ? { logado: true, xp, ...r.estado } : undefined);
  };

  return (
    <div>
      <label className="block">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Seu celular com DDD</span>
        <input ref={campo} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="(17) 99999-9999" value={cel}
          onChange={(ev) => setCel(mascara(ev.target.value))}
          className="mt-1 w-full border border-white/15 bg-black px-4 py-3 text-xl font-black tracking-wider text-white outline-none focus:border-yellow-500"
          style={{ clipPath: corte(8) }} />
      </label>
      <div className="mt-3 space-y-2">
        <Interruptor ligado={sms} onTroca={setSms} icone="💬" titulo="Quero receber SMS" texto="Escalação, gol e contratação. Até 2 por semana." />
        <Interruptor ligado={wpp} onTroca={setWpp} icone="🟢" titulo="Quero receber no WhatsApp" texto="Os mesmos avisos, pelo WhatsApp do portal." />
        {mostrarEmail && <Interruptor ligado={email} onTroca={setEmail} icone="☀️" titulo="Bom dia, Tigre no e-mail" texto={`O resumo da manhã no e-mail da conta${estado?.xpEmail ? '' : ` · +${xp} XP`}`} />}
      </div>
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
        <input type="checkbox" checked={maior} onChange={(ev) => setMaior(ev.target.checked)} className="h-5 w-5 accent-yellow-500" />
        Tenho 18 anos ou mais
      </label>
      {erro && <p role="alert" className="mt-3 text-sm font-bold text-red-400">{erro}</p>}
      <button type="button" disabled={enviando} onClick={() => enviar(true)}
        className={`mt-4 w-full py-4 text-[14px] font-black uppercase tracking-widest text-black shadow-[0_0_30px_rgba(245,196,0,.35)] transition ${numeroPronto ? '' : 'opacity-80'} disabled:opacity-50`}
        style={{ background: OURO, clipPath: corte(10) }}>
        {enviando ? 'Salvando…' : totalTodos ? `Aceitar todos · +${totalTodos} XP` : 'Aceitar todos'}
      </button>
      <button type="button" disabled={enviando || (!sms && !wpp)} onClick={() => enviar(false)}
        className="mt-2 w-full border border-white/15 bg-white/[.04] py-2.5 text-[12px] font-bold uppercase tracking-widest text-zinc-400 transition hover:text-white disabled:opacity-40"
        style={{ clipPath: corte(8) }}>
        {totalEscolha && (sms || wpp) ? `Salvar só o que liguei · +${totalEscolha} XP` : 'Salvar só o que liguei'}
      </button>
      {onPular && <button type="button" onClick={onPular} className="mt-1 w-full py-2.5 text-[12px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white">Agora não</button>}
      <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
        &ldquo;Aceitar todos&rdquo; liga SMS, WhatsApp{mostrarEmail ? ' e o Bom dia, Tigre' : ''}; ou ligue só o que quiser. Quem não aceitar joga normalmente. Para sair, responda SAIR, use o link da mensagem ou desligue no seu perfil, e os pontos continuam com você.
        Seu número não aparece para ninguém e não é vendido nem passado a terceiros. Número que não for confirmado mais tarde perde os {xp} XP do celular.{' '}
        <Link href="/politica-de-privacidade#celular" className="underline">Política de privacidade</Link>.
      </p>
    </div>
  );
}

/** Tela de vitória: confete, XP subindo e o card do story. */
export function VitoriaConectado({ ganho, comCard, onFechar }: { ganho: number; comCard: boolean; onFechar: () => void }) {
  const [arte, setArte] = useState<ArteCompartilhavel | null>(null);
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    import('canvas-confetti').then((m) => m.default({ particleCount: 140, spread: 80, origin: { y: 0.7 }, colors: [OURO, '#ffffff', '#000000'] })).catch(() => {});
    if (ganho) mostrarXp(ganho);
    if (!comCard) return;
    fetch('/tigre-fc/card-conectado', { cache: 'no-store' }).then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => new Promise<string>((ok, erro) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.onerror = erro; fr.readAsDataURL(b); }))
      .then((d) => prepararArte(d, 'torcedor-conectado-tigre-fc')).then(setArte).catch(() => undefined);
  }, [ganho, comCard]);
  const compartilhar = async () => {
    if (!arte) return;
    const r = await compartilharArte(arte, { titulo: 'Torcedor conectado', texto: `Sou Torcedor conectado do Tigre FC 🐯 ${comOrigem('https://www.onovorizontino.com.br/tigre-fc', 'story', 'conectado')}` });
    if (r === 'baixado') setAviso('Arte salva no aparelho. É só postar no story!');
  };
  return (
    <div className="text-center">
      <p className="text-5xl" aria-hidden>🏆</p>
      <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Missão cumprida</p>
      <h3 className="text-3xl font-black uppercase italic text-white">Torcedor conectado</h3>
      {ganho > 0 && <p className="mt-1 text-2xl font-black text-yellow-400">+{ganho} XP</p>}
      <p className="mt-2 text-sm text-zinc-400">O primeiro aviso chega no próximo dia de jogo.</p>
      {comCard && (
        <button type="button" disabled={!arte} onClick={compartilhar}
          className="mt-4 w-full py-3.5 text-[13px] font-black uppercase tracking-widest text-black disabled:opacity-50"
          style={{ background: OURO, clipPath: corte(10) }}>
          {arte ? '📸 Postar no story' : 'Preparando a arte…'}
        </button>
      )}
      {aviso && <p className="mt-2 text-xs text-zinc-400">{aviso}</p>}
      <button type="button" onClick={onFechar} className="mt-2 w-full py-2 text-[12px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white">Fechar</button>
    </div>
  );
}

/** Folha que sobe de baixo, com cara de missão. Fecha com um toque fora, no × ou no "Agora não". */
export function FolhaConectado({ aberta, onFechar, estado, onAtualizar, origem }: {
  aberta: boolean; onFechar: (pulou: boolean) => void; estado: Estado | null; onAtualizar?: (e: Estado) => void; origem?: string;
}) {
  if (!aberta) return null;
  return <ConteudoFolha onFechar={onFechar} estado={estado} onAtualizar={onAtualizar} origem={origem} />;
}

function ConteudoFolha({ onFechar, estado, onAtualizar, origem }: {
  onFechar: (pulou: boolean) => void; estado: Estado | null; onAtualizar?: (e: Estado) => void; origem?: string;
}) {
  const [ganho, setGanho] = useState<number | null>(null);
  useEffect(() => {
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') onFechar(ganho === null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [ganho, onFechar]);
  const xp = estado?.xp ?? 100;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={() => onFechar(ganho === null)}>
      <div role="dialog" aria-modal="true" aria-label="Missão Torcedor conectado" onClick={(ev) => ev.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto border-t-2 border-yellow-500 bg-[#0b0a05] p-5 pb-8 shadow-[0_-20px_60px_rgba(245,196,0,.25)]"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 28px)' }}>
        <button type="button" onClick={() => onFechar(ganho === null)} aria-label="Fechar" className="absolute right-3 top-3 px-2 text-2xl text-zinc-500 hover:text-white">×</button>
        {ganho === null ? (
          <>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Missão especial · vale uma vez</p>
            <h3 className="mt-1 text-3xl font-black uppercase italic leading-none text-white">Torcedor <span className="text-yellow-400">conectado</span></h3>
            <p className="mt-2 text-sm text-zinc-300">Ganhe <b className="text-yellow-400">+{xp} XP</b> e receba no celular o que importa do Tigre: escalação, gol e contratação.</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-1/3 animate-pulse rounded-full bg-yellow-500" /></div>
            <div className="mt-4">
              <FormConectado estado={estado} origem={origem} onPular={() => onFechar(true)}
                onFeito={(g, novo) => { setGanho(g); if (novo) onAtualizar?.(novo); }} />
            </div>
          </>
        ) : <VitoriaConectado ganho={ganho} comCard onFechar={() => onFechar(false)} />}
      </div>
    </div>
  );
}

/** Bloco do perfil: missão para quem ainda não fez; para quem fez, número mascarado, trocar e sair. */
export function CartaoConectado() {
  const { estado, setEstado, recarregar } = useEstadoConectado();
  const [aberta, setAberta] = useState(false);
  const [saindo, setSaindo] = useState(false);
  if (!estado?.logado || estado.erro) return null;
  const sair = async () => {
    setSaindo(true);
    await fetch('/api/tigre-fc/contato', { method: 'DELETE' }).catch(() => null);
    setSaindo(false); recarregar();
  };
  return (
    <div id="torcedor-conectado" className="mt-3 border border-yellow-500/40 bg-[#0b0a05] p-4" style={{ clipPath: corte(14) }}>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">📲 Avisos por SMS e WhatsApp</p>
      {estado.cadastrado ? (
        <div className="mt-1">
          <p className="text-sm text-zinc-300">✓ {estado.celular} · {[estado.sms && 'SMS', estado.whatsapp && 'WhatsApp'].filter(Boolean).join(' e ')}</p>
          <div className="mt-2 flex gap-4">
            <button type="button" onClick={() => setAberta(true)} className="text-[11px] font-bold text-zinc-400 underline">Trocar número ou canais</button>
            <button type="button" disabled={saindo} onClick={sair} className="text-[11px] font-bold text-zinc-500 underline">Parar de receber</button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-zinc-300">
            {estado.xpCelular ? 'Ligue de novo quando quiser.' : <>Missão especial: cadastre o celular e ganhe <b className="text-yellow-400">+{estado.xp} XP</b>.</>}
          </p>
          <button type="button" onClick={() => setAberta(true)} className="mt-3 w-full py-3 text-[12px] font-black uppercase tracking-widest text-black" style={{ background: OURO, clipPath: corte(8) }}>
            {estado.xpCelular ? 'Cadastrar celular' : `Pegar ${estado.xp} XP`}
          </button>
        </>
      )}
      <FolhaConectado aberta={aberta} estado={estado} origem="perfil" onAtualizar={setEstado} onFechar={() => { setAberta(false); recarregar(); }} />
    </div>
  );
}

// ── Convite depois de uma conquista ──
const CHAVE = 'tfc:convite-conectado';
const SEM_CONVITE = ['/tigre-fc/jogo', '/tigre-fc/quem-e', '/tigre-fc/duelo', '/tigre-fc/escalar', '/tigre-fc/ajuda', '/tigre-fc/temporada-2026', '/tigre-fc/entrar'];
type Memoria = { ultima?: number; vezes?: number; pulou?: number; pendente?: boolean };
const ler = (): Memoria => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '{}'); } catch { return {}; } };
const gravar = (m: Memoria) => { try { localStorage.setItem(CHAVE, JSON.stringify(m)); } catch { /* ok */ } };
const SEMANA = 7 * 24 * 3600 * 1000;
const podeConvidar = (m: Memoria) => (m.vezes ?? 0) < 3 && (m.pulou ?? 0) < 3 && Date.now() - (m.ultima ?? 0) > SEMANA;

/**
 * Sobe a folha da missão logo depois de uma conquista (quando o jogo dá XP), nunca na chegada nem no primeiro login.
 * No máximo uma vez a cada 7 dias e três vezes no total; quem pulou três vezes só vê a missão no XP do dia.
 * Em tela de jogo (escalação, Quem é o Tigre?, duelo, jogo ao vivo) fica guardado para a próxima tela comum.
 */
export function ConviteConectado() {
  const p = usePathname() ?? '';
  const bloqueado = SEM_CONVITE.some((t) => p.startsWith(t));
  const [aberta, setAberta] = useState(false);
  const [estado, setEstado] = useState<Estado | null>(null);
  const abrindo = useRef(false);

  const tentar = useCallback(async () => {
    if (abrindo.current) return;
    const m = ler();
    if (!podeConvidar(m)) return;
    abrindo.current = true;
    const e = await fetch('/api/tigre-fc/contato', { cache: 'no-store' }).then((r) => r.json()).catch(() => null) as Estado | null;
    abrindo.current = false;
    if (!e?.logado || e.erro || e.xpCelular || e.cadastrado) return;
    setEstado(e); setAberta(true);
    gravar({ ...m, ultima: Date.now(), vezes: (m.vezes ?? 0) + 1, pendente: false });
  }, []);

  useEffect(() => {
    const ouvir = () => {
      if (aberta) return;
      const m = ler();
      if (!podeConvidar(m)) return;
      if (bloqueado) { gravar({ ...m, pendente: true }); return; }
      setTimeout(tentar, 3000); // deixa o "+XP" e a subida de nível aparecerem antes
    };
    window.addEventListener('tfc:xp', ouvir);
    return () => window.removeEventListener('tfc:xp', ouvir);
  }, [aberta, bloqueado, tentar]);

  useEffect(() => {
    if (bloqueado || !ler().pendente) return;
    const t = setTimeout(tentar, 2500);
    return () => clearTimeout(t);
  }, [bloqueado, tentar]);

  return (
    <FolhaConectado aberta={aberta} estado={estado} origem="convite" onAtualizar={setEstado}
      onFechar={(pulou) => { setAberta(false); if (pulou) { const m = ler(); gravar({ ...m, pulou: (m.pulou ?? 0) + 1 }); } }} />
  );
}
