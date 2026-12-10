import { estados, jugadores, type Estado, type Jugador, type Pieza } from "./domain/types";
import Movimientos from "./movimientos";
import GameState from "./game_state";
import { getEventSquare, getSquare } from "./dom";
import { renderTablero } from "./render";

export default class StateHandler {
    jugador: Jugador;
    miMovimiento: Estado;
    turnoRival: Estado;

    movs: Movimientos;
    constructor(jugador: Jugador) {
        this.jugador = jugador;
        this.movs = new Movimientos(jugador);

        this.miMovimiento = jugadores.blancas === jugador ? estados.movimientoBlancas : estados.movimientoNegras
        this.turnoRival = jugadores.blancas === jugador ? estados.turnoNegras : estados.turnoBlancas
    }

    posiblesMovimientos(siguientesMovimientos: string[]): void {
        GameState.movimientosBlancas.forEach((mov) => {
            const casilla = getSquare(mov);
            if (casilla) {
                casilla.style.backgroundColor = "";
            }
        });

        siguientesMovimientos.forEach((movimiento) => {
            const casilla = getSquare(movimiento);
            if (casilla) {
                casilla.style.backgroundColor = "rgb(0, 204, 102)";
            }
        });

        GameState.movimientosBlancas = siguientesMovimientos;
    }

    turno(event: MouseEvent): void {
        const casilla = getEventSquare(event);
        if (!casilla) {
            return;
        }

        const piezaEnTablero = GameState.tablero.get(casilla.id);
        if (piezaEnTablero && piezaEnTablero.jugador === this.jugador) { //Es una pieza
            const siguientesMovimientos = this.movs.obtenerMovimientos(piezaEnTablero.tipo, casilla.id);
            this.posiblesMovimientos(siguientesMovimientos);
            GameState.selectedPiece = casilla.id;
            GameState.estadoActual = this.miMovimiento;
        }
    }

    movimiento(event: MouseEvent): void {
        const casilla = getEventSquare(event);
        if (!casilla) {
            return;
        }

        if (GameState.movimientosBlancas.includes(casilla.id)) { //Movimiento válido
            this.move(GameState.selectedPiece, casilla.id);

            const resultado = this.movs.resultado(GameState.tablero, this.movs.rival);

            if (resultado === "mate") {
                GameState.estadoActual = estados.fin;
                alert("Jaque Mate");
                return;
            }

            if (resultado === "ahogado") {
                GameState.estadoActual = estados.fin;
                alert("Tablas");
                return;
            }

            GameState.estadoActual = this.turnoRival;

            if (resultado === "jaque") {
                alert("Jaque");
            }

            return;
        }

        const piezaEnTablero = GameState.tablero.get(casilla.id);
        if (!piezaEnTablero || piezaEnTablero.jugador !== this.jugador) {
            return;
        }

        const siguientesMovimientos = this.movs.obtenerMovimientos(piezaEnTablero.tipo, casilla.id);
        this.posiblesMovimientos(siguientesMovimientos);
        GameState.selectedPiece = casilla.id;
    }

    private pedirPromocion(): Pieza {
        const eleccion = prompt("Promocionar a: Reina, Torre, Alfil o Caballo", "Reina");

        switch (eleccion?.trim().toLowerCase()) {
            case "torre": return "Torre";
            case "alfil": return "Alfil";
            case "caballo": return "Caballo";
            default: return "Reina";
        }
    }

    move(from: string, to: string): void {
        const piezaEnTablero = GameState.tablero.get(from);
        if (!piezaEnTablero) {
            return;
        }

        const esPromocion = piezaEnTablero.tipo === "Peon" && (to[1] === "1" || to[1] === "8");
        const promocion = esPromocion ? this.pedirPromocion() : undefined;

        GameState.movimientosBlancas.forEach((mov) => {
            const casilla = getSquare(mov);
            if (casilla) {
                casilla.style.backgroundColor = "";
            }
        });
        GameState.movimientosBlancas = [];

        GameState.tablero.mover(from, to, promocion);
        renderTablero();
    }

}
