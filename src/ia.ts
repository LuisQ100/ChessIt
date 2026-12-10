import Board from "./board";
import Movimientos from "./movimientos";
import { jugadores, type Jugador, type Pieza } from "./domain/types";
import type { Movimiento } from "./domain/movimiento";

const VALOR_PIEZA: Record<Pieza, number> = {
    Peon: 100,
    Caballo: 320,
    Alfil: 330,
    Torre: 500,
    Reina: 900,
    Rey: 20000
};

const MATE = 1000000;

function oponente(jugador: Jugador): Jugador {
    return jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
}

function esCapturaRey(tablero: Board, movimiento: Movimiento): boolean {
    return tablero.get(movimiento.hasta)?.tipo === "Rey";
}

export function generarLegales(tablero: Board, jugador: Jugador): Movimiento[] {
    const generador = new Movimientos(jugador, tablero);
    const movimientos: Movimiento[] = [];

    for (const { casilla, pieza } of tablero.piezasDe(jugador)) {
        for (const movimiento of generador.obtenerMovimientos(pieza.tipo, casilla)) {
            // Nunca considerar capturar el rey (no es una jugada legal en ajedrez real).
            if (!esCapturaRey(tablero, movimiento)) {
                movimientos.push(movimiento);
            }
        }
    }

    return movimientos;
}

function evaluarMaterial(tablero: Board, jugador: Jugador): number {
    let puntaje = 0;

    for (const { pieza } of tablero.piezas()) {
        const valor = VALOR_PIEZA[pieza.tipo];
        puntaje += pieza.jugador === jugador ? valor : -valor;
    }

    return puntaje;
}

function evaluar(tablero: Board, jugador: Jugador, ply: number): number {
    const reyPropio = tablero.rey(jugador);
    const reyRival = tablero.rey(oponente(jugador));
    if (!reyPropio) {
        return -MATE + ply;
    }
    if (!reyRival) {
        return MATE - ply;
    }

    const estado = new Movimientos(jugador, tablero).resultado(tablero, jugador);

    if (estado === "mate") {
        // Malo para el jugador al que le toca mover; el ply favorece mates más rápidos.
        return -MATE + ply;
    }

    if (estado === "ahogado" || estado === "tablas") {
        return 0;
    }

    const material = evaluarMaterial(tablero, jugador);

    // Pequeño incentivo a la movilidad para evitar jugadas pasivas en empates de material.
    const propios = generarLegales(tablero, jugador).length;
    const rival = generarLegales(tablero, oponente(jugador)).length;

    return material + (propios - rival) * 2;
}

function esCapturaOEspecial(tablero: Board, movimiento: Movimiento): boolean {
    if (movimiento.alPaso || movimiento.promocion !== undefined) {
        return true;
    }

    return tablero.get(movimiento.hasta) !== undefined;
}

function ordenarMovimientos(tablero: Board, movimientos: Movimiento[]): Movimiento[] {
    return [...movimientos].sort((a, b) => {
        const puntajeA = puntajeOrden(tablero, a);
        const puntajeB = puntajeOrden(tablero, b);
        return puntajeB - puntajeA;
    });
}

function puntajeOrden(tablero: Board, movimiento: Movimiento): number {
    let puntaje = 0;
    const capturada = tablero.get(movimiento.hasta);
    const pieza = tablero.get(movimiento.desde);

    if (capturada) {
        puntaje += VALOR_PIEZA[capturada.tipo] - (pieza ? VALOR_PIEZA[pieza.tipo] / 10 : 0);
    }

    if (movimiento.alPaso) {
        puntaje += VALOR_PIEZA.Peon;
    }

    if (movimiento.promocion) {
        puntaje += VALOR_PIEZA[movimiento.promocion];
    }

    return puntaje;
}

function negamax(
    tablero: Board,
    jugador: Jugador,
    profundidad: number,
    alfa: number,
    beta: number,
    ply: number
): number {
    const estado = new Movimientos(jugador, tablero).resultado(tablero, jugador);
    if (profundidad === 0 || estado === "mate" || estado === "ahogado" || estado === "tablas") {
        return evaluar(tablero, jugador, ply);
    }

    const movimientos = ordenarMovimientos(tablero, generarLegales(tablero, jugador));
    if (movimientos.length === 0) {
        return evaluar(tablero, jugador, ply);
    }

    let mejor = -Infinity;

    for (const movimiento of movimientos) {
        const copia = tablero.clonar();
        copia.mover(movimiento);
        const puntaje = -negamax(copia, oponente(jugador), profundidad - 1, -beta, -alfa, ply + 1);

        if (puntaje > mejor) {
            mejor = puntaje;
        }
        if (puntaje > alfa) {
            alfa = puntaje;
        }
        if (alfa >= beta) {
            break;
        }
    }

    return mejor;
}

export function elegirMovimiento(tablero: Board, jugador: Jugador, profundidad: number = 3): Movimiento | null {
    const movimientos = ordenarMovimientos(tablero, generarLegales(tablero, jugador));
    if (movimientos.length === 0) {
        return null;
    }

    let mejorMovimiento: Movimiento | null = null;
    let mejorPuntaje = -Infinity;
    let alfa = -Infinity;
    const beta = Infinity;

    for (const movimiento of movimientos) {
        const copia = tablero.clonar();
        copia.mover(movimiento);
        const puntaje = -negamax(copia, oponente(jugador), profundidad - 1, -beta, -alfa, 1);

        if (puntaje > mejorPuntaje) {
            mejorPuntaje = puntaje;
            mejorMovimiento = movimiento;
        }
        if (puntaje > alfa) {
            alfa = puntaje;
        }
    }

    return mejorMovimiento;
}
