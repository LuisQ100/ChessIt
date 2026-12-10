import Board from "./board";
import Movimientos, { type Resultado } from "./movimientos";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

interface Instantanea {
    tablero: Board;
    turno: Jugador;
}

export default class Partida {
    private tableroActual: Board;
    private turnoActual: Jugador;
    private seleccionada?: Casilla;
    private movimientosPosibles: Casilla[];
    private historial: Instantanea[];
    private resultadoActual: Resultado;

    constructor(tablero: Board = Board.inicial(), turno: Jugador = jugadores.blancas) {
        this.tableroActual = tablero;
        this.turnoActual = turno;
        this.movimientosPosibles = [];
        this.historial = [];
        this.resultadoActual = new Movimientos(turno, tablero).resultado(tablero, turno);
    }

    get tablero(): Board {
        return this.tableroActual;
    }

    get turno(): Jugador {
        return this.turnoActual;
    }

    get casillaSeleccionada(): Casilla | undefined {
        return this.seleccionada;
    }

    get movimientos(): readonly Casilla[] {
        return this.movimientosPosibles;
    }

    get resultado(): Resultado {
        return this.resultadoActual;
    }

    get terminada(): boolean {
        return this.resultadoActual === "mate" || this.resultadoActual === "ahogado";
    }

    seleccionar(casilla: Casilla): boolean {
        if (this.terminada) {
            return false;
        }

        const pieza = this.tableroActual.get(casilla);
        if (!pieza || pieza.jugador !== this.turnoActual) {
            return false;
        }

        this.seleccionada = casilla;
        this.movimientosPosibles = new Movimientos(this.turnoActual, this.tableroActual)
            .obtenerMovimientos(pieza.tipo, casilla);

        return true;
    }

    mover(hasta: Casilla, promocion?: Pieza): Resultado | null {
        if (this.terminada || this.seleccionada === undefined || !this.movimientosPosibles.includes(hasta)) {
            return null;
        }

        this.historial.push({
            tablero: this.tableroActual.clonar(),
            turno: this.turnoActual
        });

        this.tableroActual.mover(this.seleccionada, hasta, promocion);
        this.turnoActual = this.turnoActual === jugadores.blancas ? jugadores.negras : jugadores.blancas;
        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.resultadoActual = new Movimientos(this.turnoActual, this.tableroActual)
            .resultado(this.tableroActual, this.turnoActual);

        return this.resultadoActual;
    }

    deshacer(): boolean {
        const anterior = this.historial.pop();
        if (!anterior) {
            return false;
        }

        this.tableroActual = anterior.tablero;
        this.turnoActual = anterior.turno;
        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.resultadoActual = new Movimientos(this.turnoActual, this.tableroActual)
            .resultado(this.tableroActual, this.turnoActual);

        return true;
    }

    reiniciar(): void {
        this.tableroActual = Board.inicial();
        this.turnoActual = jugadores.blancas;
        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.historial = [];
        this.resultadoActual = "normal";
    }
}
