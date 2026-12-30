'use client';
// Se um painel do escritório falhar, só ele mostra o aviso: a página e a cena 3D continuam de pé.
import { Component, type ReactNode } from 'react';

export default class Protecao extends Component<{ children: ReactNode }, { erro: string | null }> {
  state = { erro: null as string | null };
  static getDerivedStateFromError(e: unknown) { return { erro: String((e as Error)?.message ?? e).slice(0, 160) }; }
  componentDidCatch(e: unknown) { console.error('[escritorio] painel', e); }
  render() {
    if (this.state.erro === null) return this.props.children;
    return (
      <div role="alert" className="mt-2 rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-sm text-red-900">
        <p className="font-black">Este painel não abriu.</p>
        <p className="mt-1">O resto do escritório continua funcionando. Recarregue a página para pegar a versão mais nova.</p>
        <p className="mt-1 text-xs text-red-700">{this.state.erro}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-xl bg-black px-4 text-xs font-black text-yellow-300">Recarregar</button>
          <button type="button" onClick={() => this.setState({ erro: null })} className="min-h-11 rounded-xl border-2 border-black bg-white px-4 text-xs font-black text-black">Tentar de novo</button>
        </div>
      </div>
    );
  }
}
