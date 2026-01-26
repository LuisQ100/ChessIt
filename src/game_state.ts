import { estados } from "./domain/types";

export default class GameState {
  private static _instance: GameState;

  static reyNegro : string = "e8";
  static reyBlanco : string = "e1";
  static estadoActual = estados.inicio
  static selectedPiece = "";

  static movimientosBlancas = [];
  static protectedPieces = new Set();
}
