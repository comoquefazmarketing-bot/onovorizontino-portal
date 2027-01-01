'use client';
// Botão do topo do escritório: passa a fila da mesa do Felipe para Guto + Helena.
import { useState } from 'react';

type Item = { id: string; texto: string; resultado: string; motivo: string };
const ROTULO: Record<string, string> = { executada: 'Executada', reprovada: 'Reprovada', fica_com_felipe: 'Fica com você', falhou: 'Falhou', ia_indisponivel: 'IA indisponível, tente de novo' };

export default function SubmeterFila({ previa }: { previa: boolean }) {
  const [rodando, setRodando] = useState(false);
  const [msg, setMsg] = useState('');
  const [itens, setItens] = useState<Item[]>([]);

  async function enviar() {
    setRodando(true); setMsg('Guto e Helena estão deliberando…'); setItens([]);
    try {
      const r = await fetch('/api/admin/escritorio/submeter-fila', { method: 'POST', credentials: 'same-origin' });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; motivo?: string; itens?: Item[] };
      const lista = j.itens ?? [];
      setItens(lista);
      setMsg(j.motivo ?? (lista.length ? `${lista.filter((i) => i.resultado === 'executada').length} de ${lista.length} aprovadas e executadas.` : 'Nada pendente.'));
    } catch { setMsg('Não consegui falar com o servidor.'); }
    setRodando(false);
  }

  return (
    <div style={{ padding: '10px 16px', background: '#0b0b0b', borderBottom: '1px solid #222', color: '#eee', fontFamily: 'inherit' }}>
      <button type="button" onClick={enviar} disabled={rodando || previa}
        title={previa ? 'Indisponível na prévia' : 'Guto + Helena aprovam e executam o que não envolve dinheiro ou contrato'}
        style={{ background: '#F5C400', color: '#111', fontWeight: 700, border: 0, borderRadius: 8, padding: '8px 14px', cursor: rodando || previa ? 'not-allowed' : 'pointer', opacity: rodando || previa ? 0.6 : 1 }}>
        {rodando ? 'Deliberando…' : 'Submeter Fila aos Diretores'}
      </button>
      {msg && <span style={{ marginLeft: 12, fontSize: 14 }}>{msg}</span>}
      {itens.length > 0 && (
        <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13 }}>
          {itens.map((i) => <li key={i.id}><b>{ROTULO[i.resultado] ?? i.resultado}:</b> {i.texto} <span style={{ color: '#aaa' }}>({i.motivo})</span></li>)}
        </ul>
      )}
    </div>
  );
}
