'use client';
// Gaveta de edição do perfil: apelido + foto (Google, avatares do Tigre FC ou foto própria reduzida no navegador).
import { useRef, useState } from 'react';
import Avatar from './Avatar';
import type { Painel } from './tipos';

const PRONTOS = ['garra-ouro', 'garra-amarela', 'garra-listrada', 'garra-neon', 'garra-branca', 'garra-fogo'];

/** Recorta no centro, reduz para 256×256 e comprime (webp quando o navegador suporta, senão jpeg). */
async function prepararFoto(arquivo: File): Promise<string> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url;
    });
    const lado = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, 256, 256);
    let dado = c.toDataURL('image/webp', 0.82);
    if (!dado.startsWith('data:image/webp')) dado = c.toDataURL('image/jpeg', 0.82);
    return dado;
  } finally { URL.revokeObjectURL(url); }
}

export default function EditarPerfil({ eu, onFechar, onSalvo }: { eu: Painel; onFechar: () => void; onSalvo: () => void }) {
  const [apelido, setApelido] = useState(eu.usuario.apelido ?? '');
  const [cidade, setCidade] = useState(eu.usuario.cidade ?? '');
  const [escolha, setEscolha] = useState<string | null>(null); // 'google' | 'pronto:x' | dataURL
  const [previa, setPrevia] = useState<string | null>(eu.usuario.avatar);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  async function escolherArquivo(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setErro('Escolha um arquivo de imagem.'); return; }
    setErro(null);
    try { const d = await prepararFoto(f); setEscolha(d); setPrevia(d); }
    catch { setErro('Não consegui abrir essa imagem. Tente outra.'); }
  }

  async function salvar() {
    const corpo: { apelido?: string; avatar?: string; cidade?: string } = {};
    const ap = apelido.trim();
    if (ap && ap !== (eu.usuario.apelido ?? '')) corpo.apelido = ap;
    if (escolha) corpo.avatar = escolha;
    if (cidade !== (eu.usuario.cidade ?? '')) corpo.cidade = cidade;
    if (!corpo.apelido && !corpo.avatar && corpo.cidade === undefined) { onFechar(); return; }
    setSalvando(true); setErro(null);
    try {
      const r = await fetch('/api/tigre-fc/perfil-editar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) { setErro(d.motivo ?? 'Não deu certo agora. Tente de novo.'); setSalvando(false); return; }
      onSalvo();
    } catch { setErro('Sem conexão. Tente de novo.'); setSalvando(false); }
  }

  const opcao = (valor: string, src: string | null, rotulo: string) => {
    const ativo = escolha === valor || (!escolha && previa === src && src !== null);
    return (
      <button type="button" key={valor} aria-label={rotulo} aria-pressed={ativo}
        onClick={() => { setEscolha(valor); setPrevia(src); }}
        className={`rounded-full p-0.5 transition-transform active:scale-95 ${ativo ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-zinc-950' : 'opacity-80 hover:opacity-100'}`}>
        <Avatar src={src} nome={eu.usuario.nomeGoogle} tamanho={56} />
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-[2400] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Editar perfil"
      onClick={onFechar}>
      <div className="tfc-cartao-tutorial max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-zinc-950 p-6 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()} style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black uppercase italic">Editar perfil</h2>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="text-2xl leading-none text-zinc-500 hover:text-white">×</button>
        </div>

        <div className="mt-6 flex justify-center">
          <Avatar src={previa} nome={apelido || eu.usuario.nomeGoogle} raridade={eu.patente.raridade} tamanho={112} />
        </div>

        <label className="mt-6 block">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Apelido</span>
          <input value={apelido} onChange={(e) => setApelido(e.target.value)} maxLength={20} placeholder={eu.usuario.nomeGoogle}
            className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-lg font-bold text-white outline-none focus:border-yellow-500" />
          <span className="mt-1 flex justify-between text-xs text-zinc-500">
            <span>É o nome que aparece no ranking.</span><span>{apelido.length}/20</span>
          </span>
        </label>

        <label className="mt-6 block">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">De onde você torce</span>
          <select value={cidade} onChange={(e) => setCidade(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-base font-bold text-white outline-none focus:border-yellow-500">
            <option value="">Prefiro não dizer</option>
            {(eu.cidades ?? []).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span className="mt-1 block text-xs text-zinc-500">Vale para o ranking da sua cidade.</span>
        </label>

        <div className="mt-6">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Foto</span>
          <div className="mt-3 flex flex-wrap gap-3">
            {eu.usuario.avatarGoogle && opcao('google', eu.usuario.avatarGoogle, 'Foto do Google')}
            {PRONTOS.map((p) => opcao(`pronto:${p}`, `/tigre-fc/avatares/${p}.webp`, `Avatar ${p.replace('garra-', 'garra ')}`))}
            <button type="button" onClick={() => arquivo.current?.click()}
              className="flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full border border-dashed border-white/30 text-zinc-300 hover:border-yellow-500 hover:text-yellow-500">
              <span className="text-xl leading-none">📷</span><span className="text-[8px] font-black uppercase">Enviar</span>
            </button>
            <input ref={arquivo} type="file" accept="image/*" className="hidden" onChange={(e) => escolherArquivo(e.target.files?.[0])} />
          </div>
          <p className="mt-3 text-xs text-zinc-500">A foto aparece no ranking público. Imagens ofensivas são removidas e a conta pode ser bloqueada.</p>
        </div>

        {erro && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{erro}</p>}

        <button type="button" onClick={salvar} disabled={salvando}
          className="mt-6 w-full rounded-xl bg-yellow-500 py-4 text-[12px] font-black uppercase tracking-widest text-black hover:bg-white disabled:opacity-60">
          {salvando ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </div>
  );
}
