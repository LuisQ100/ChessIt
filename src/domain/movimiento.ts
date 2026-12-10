import type { Casilla, Pieza } from "./types";

export interface Movimiento {
    desde: Casilla;
    hasta: Casilla;
    promocion?: Pieza;
    enroque?: "corto" | "largo";
    alPaso?: boolean;
}
