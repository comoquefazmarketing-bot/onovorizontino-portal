import ArenaAoVivo from '@/components/realtime/ArenaAoVivo';

export default function AoVivoPage() {
  return (
    <main className="min-h-screen bg-black text-white p-6 max-w-4xl mx-auto">
      <h1 className="text-4xl font-black italic uppercase mb-8">Transmissão Ao Vivo</h1>
      <ArenaAoVivo />
    </main>
  );
}
