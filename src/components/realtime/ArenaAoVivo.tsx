'use client';
import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase';

const REACOES = [
  { id: 'vai', label: '🐯 Vai Tigre!' },
  { id: 'gol', label: '⚽ Gooool!' },
  { id: 'fervendo', label: '🔥 Jorjão Fervendo' },
  { id: 'defesa', label: '👏 Boa Defesa' },
];

export default function ArenaAoVivo() {
  const [online, setOnline] = useState(0);
  const [supa, setSupa] = useState<any>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;
    setSupa(client);

    const channel = client.channel('arena-torcida-tigre');
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnline(Object.keys(state).length);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user: 'anon' });
        }
      });

    return () => { channel.unsubscribe(); };
  }, []);

  const enviarReacao = (id: string) => {
    if (!supa) return;
    supa.channel('arena-torcida-tigre').send({
      type: 'broadcast',
      event: 'reacao',
      payload: { id },
    });
  };

  return (
    <div className="bg-zinc-900 p-6 rounded-3xl border border-white/10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-black uppercase italic">Arena Ao Vivo</h2>
        <span className="text-green-500 font-black text-sm">{online} conectados agora</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {REACOES.map(r => (
          <button key={r.id} onClick={() => enviarReacao(r.id)} 
            className="bg-zinc-800 hover:bg-yellow-500 hover:text-black transition p-4 rounded-xl font-bold uppercase text-xs">
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
