import { jugadores, type Jugador, type Pieza } from "./domain/types";
import GameState from "./game_state";
import { getBoardSquares, getSquare } from "./dom";

const imagenes: Record<Jugador, Record<Pieza, string>> = {
    [jugadores.blancas]: {
        "Torre": "White R.ico",
        "Caballo": "White N.ico",
        "Alfil": "White B.ico",
        "Rey": "White K.ico",
        "Reina": "White Q.ico",
        "Peon": "White P.ico"
    },
    [jugadores.negras]: {
        "Torre": "Black R.ico",
        "Caballo": "Black N.ico",
        "Alfil": "Black B.ico",
        "Rey": "Black K.ico",
        "Reina": "Black Q.ico",
        "Peon": "Black P.ico"
    }
};

export function renderTablero(): void {
    getBoardSquares().forEach((square) => {
        square.style.backgroundImage = "";
        square.removeAttribute("data-pieza");
        square.removeAttribute("data-jugador");
    });

    GameState.tablero.piezas().forEach(({ casilla, pieza }) => {
        const square = getSquare(casilla);
        if (!square) {
            return;
        }

        square.style.backgroundImage = 'url("' + 'img/' + imagenes[pieza.jugador][pieza.tipo] + '")';
        square.style.backgroundSize = "contain";
        square.setAttribute("data-pieza", pieza.tipo);
        square.setAttribute("data-jugador", String(pieza.jugador));
    });
}
