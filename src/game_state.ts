import { estados, type Estado } from "./domain/types";
import Board from "./board";

export default class GameState {
  private static _instance: GameState;

  static tablero: Board = Board.inicial();
  static estadoActual: Estado = estados.inicio;
  static selectedPiece: string = "";

  static movimientosBlancas: string[] = [];
}
