import { jugadores, type Jugador, type Pieza } from "./domain/types";
import type Board from "./board";
import { getBoardSquares, getSquare } from "./dom";

export function renderTablero(board: Board): void {
    getBoardSquares().forEach((square) => {
        square.querySelectorAll(".pieza").forEach((pieza) => pieza.remove());
        square.removeAttribute("data-pieza");
        square.removeAttribute("data-jugador");
    });

    board.piezas().forEach(({ casilla, pieza }) => {
        const square = getSquare(casilla);
        if (!square) {
            return;
        }

        const elemento = document.createElement("span");
        elemento.className = "pieza pieza--tablero";
        elemento.dataset.pieza = pieza.tipo;
        elemento.dataset.jugador = String(pieza.jugador);
        elemento.setAttribute("aria-hidden", "true");
        square.appendChild(elemento);

        square.setAttribute("data-pieza", pieza.tipo);
        square.setAttribute("data-jugador", String(pieza.jugador));
    });
}
