// Goleiro no Jorjão: o papel invertido. O jogo cobra o pênalti e o torcedor toca no gol para voar na bola.
import { Penalti, MEIA, ALT, type Chute } from './penalti3d';
import { carregarGoleiro, type Goleiro } from './goleiro3d';
import type { Arena3D } from './arena3d';

/** Alcance das luvas em volta do ponto tocado, em metros, e até onde do voo ainda dá tempo. */
const ALCANCE = 1.6, PRAZO = .75;

export class Defesa extends Penalti {
  private pulou = false;
  static async criar(arena: Arena3D) { return new Defesa(arena, await carregarGoleiro()); }
  private constructor(arena: Arena3D, gk: Goleiro) { super(arena, gk); }

  repor() { this.pulou = false; this.pulo = { x: 0, y: 1, espera: 0, olha: true }; super.repor(); }

  /** Cobrança do jogo: canto sorteado, um pouco mais forte a cada uma. */
  bater() {
    const lado = Math.random() < .5 ? -1 : 1;
    this.chutar({ x: lado * (1 + Math.random() * 3), y: .4 + Math.random() * 2, curva: Math.random() * 2 - 1, kmh: 50 + this.indice * 3 + Math.random() * 6, q: 'verde' });
  }
  /** O goleiro espera o toque de quem está jogando. */
  protected decidir(_c: Chute) { this.pulo = { x: 0, y: 1, espera: 0, olha: true }; }
  pular(x: number, y: number) {
    if (this.fase !== 'voo' || this.pulou) return false;
    this.pulou = true;
    const px = Math.max(-MEIA, Math.min(MEIA, x)), py = Math.min(ALT, y);
    this.defende = this.t / this.dur <= PRAZO && Math.hypot(px - this.chute.x, py - this.chute.y) < ALCANCE;
    this.pulo = { x: this.defende ? this.chute.x : px, y: this.defende ? this.chute.y : py, espera: 0, olha: false };
    return true;
  }
  /** Voo da bola um pouco mais lento, para dar tempo de reagir. */
  quadro(t: number, real: number) { super.quadro(t, this.fase === 'voo' ? real * .7 : real); }
}
