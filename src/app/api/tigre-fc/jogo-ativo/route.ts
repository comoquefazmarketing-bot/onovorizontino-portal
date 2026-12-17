// Rota antiga do próximo jogo. O banco que ela consultava foi desligado e nenhuma página usa mais esta rota;
// ela responde vazio para não gerar erro em quem ainda a chamar. A rodada do Tigre FC vem de /api/tigre-fc/rodada.
import { NextResponse } from 'next/server';

export const revalidate = 3600;

export function GET() {
  return NextResponse.json(null);
}
