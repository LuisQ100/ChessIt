import { estados, type Estado } from "./domain/types";

export default class GameState {
  private static _instance: GameState;

  static reyNegro : string = "e8";
  static reyBlanco : string = "e1";
  static estadoActual: Estado = estados.inicio;
  static selectedPiece: string = "";

  static movimientosBlancas: string[] = [];
  static protectedPieces: Set<string> = new Set();
}
