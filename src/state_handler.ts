import { estados, jugadores, type Estado, type Jugador, type Pieza } from "./domain/types";
import Movimientos from "./movimientos";
import GameState from "./game_state";
import { getEventSquare, getSquare, requireSquare } from "./dom";

export default class StateHandler {
    images : Record<Pieza, string>;
    jugador: Jugador;
    miMovimiento: Estado;
    turnoRival: Estado;

    movs: Movimientos;
    constructor(jugador: Jugador) {
        this.jugador = jugador;
        this.movs = new Movimientos(jugador);

        this.miMovimiento = jugadores.blancas === jugador ? estados.movimientoBlancas : estados.movimientoNegras
        this.turnoRival = jugadores.blancas === jugador ? estados.turnoNegras : estados.turnoBlancas

        if (jugador === jugadores.blancas) {
            this.images = {
                "Torre": "White R.ico",
                "Caballo": "White N.ico",
                "Alfil": "White B.ico",
                "Rey": "White K.ico",
                "Reina": "White Q.ico",
                "Peon": "White P.ico"
            }
        }
        else {
            this.images = {
                "Torre": "Black R.ico",
                "Caballo": "Black N.ico",
                "Alfil": "Black B.ico",
                "Rey": "Black K.ico",
                "Reina": "Black Q.ico",
                "Peon": "Black P.ico"
            };
        }

    }

    setPieces(): void {
        GameState.tablero.piezasDe(this.jugador).forEach(({ casilla, pieza }) => {
            const square = requireSquare(casilla);
            square.style.backgroundImage = 'url("' + 'img/' + this.images[pieza.tipo] + '")';
            square.style.backgroundSize = "contain";
            square.setAttribute("data-pieza", pieza.tipo);
            square.setAttribute("data-jugador", String(pieza.jugador));
        });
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

    move(from: string, to: string): void {
        let casilla: HTMLElement;
        let image: string;

        const piezaEnTablero = GameState.tablero.get(from);
        if (!piezaEnTablero) {
            return;
        }

        const { tipo: pieza, jugador } = piezaEnTablero;

        casilla = requireSquare(from);
        image = casilla.style.backgroundImage;

        casilla.removeAttribute("data-pieza");
        casilla.removeAttribute("data-jugador");
        casilla.style.backgroundImage = "";

        GameState.movimientosBlancas.forEach((mov) => {
            const casilla = getSquare(mov);
            if (casilla) {
                casilla.style.backgroundColor = "";
            }
        });
        GameState.movimientosBlancas = [];

        casilla = requireSquare(to);
        casilla.style.backgroundImage = image;
        casilla.style.backgroundSize = "contain";
        casilla.setAttribute("data-pieza", pieza);
        casilla.setAttribute("data-jugador", jugador.toString());

        GameState.tablero.mover(from, to);
    }

}
