import { estados, jugadores } from "./domain/types";
import StateHandler from "./state_handler";
import GameState from "./game_state";
import { getBoardSquares } from "./dom";





let stateBlancas = new StateHandler(jugadores.blancas);
let stateNegras = new StateHandler(jugadores.negras);
// let negras = new Negras();

beginGame();

function beginGame(): void {
        console.log("prueba");

    stateBlancas.setPieces();
    stateNegras.setPieces();

    getBoardSquares().forEach((casilla) => {
        casilla.addEventListener("click", clickCasillas);
    });
    GameState.estadoActual = estados.turnoBlancas;
}

function clickCasillas(casilla: MouseEvent): void {
    console.log(Object.entries(estados)[GameState.estadoActual][0]);
    switch (GameState.estadoActual) {
        case estados.turnoBlancas: stateBlancas.turno(casilla); break;
        case estados.movimientoBlancas: stateBlancas.movimiento(casilla); break;
        case estados.turnoNegras: stateNegras.turno(casilla); break;
        case estados.movimientoNegras: stateNegras.movimiento(casilla); break;
        case estados.jaqueNegras: stateNegras.jaqueNegras(casilla); break;
    }
}
