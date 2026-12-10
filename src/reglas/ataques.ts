import { columnas, filas, jugadores, type Casilla, type Jugador, type Pieza } from "../domain/types";
import type Board from "../board";
import {
    crearContexto,
    esCasillaValida,
    movimientosCaballo,
    movimientosTorre,
    movimientoAlfil,
    movimientosReina,
    type Contexto
} from "./generacion";

export function ataqueDe(tablero: Board, tipo: Pieza, casilla: Casilla, por: Jugador): string[] {
    const ctx = crearContexto(tablero, por);
    const columna = columnas.indexOf(casilla[0]);
    const fila = filas.indexOf(casilla[1]);

    switch (tipo) {
        case "Peon": return ataquesPeon(por, columna, fila);
        case "Torre": return movimientosTorre(ctx, columna, fila);
        case "Alfil": return movimientoAlfil(ctx, columna, fila);
        case "Rey": return ataquesRey(ctx, columna, fila);
        case "Caballo": return movimientosCaballo(ctx, columna, fila);
        case "Reina": return movimientosReina(ctx, columna, fila);
        default: return [];
    }
}

export function esCasillaAtacada(tablero: Board, casilla: Casilla, por: Jugador): boolean {
    return tablero.piezasDe(por).some(({ casilla: origen, pieza }) =>
        ataqueDe(tablero, pieza.tipo, origen, por).includes(casilla)
    );
}

export function estaEnJaque(tablero: Board, jugador: Jugador): boolean {
    const rey = tablero.rey(jugador);
    if (rey === undefined) {
        return false;
    }

    const atacante = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
    return esCasillaAtacada(tablero, rey, atacante);
}

function ataquesPeon(jugador: Jugador, columna: number, fila: number): string[] {
    let mov: string;
    const movimientos: string[] = [];
    const incremento = jugador === jugadores.blancas ? 1 : -1;

    mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
    if (esCasillaValida(mov)) {
        movimientos.push(mov);
    }

    mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
    if (esCasillaValida(mov)) {
        movimientos.push(mov);
    }

    return movimientos;
}

function ataquesRey(ctx: Contexto, columna: number, fila: number): string[] {
    const movimientosRey: string[] = [];
    for (let i = -1; i < 2; i++) {
        for (let j = -1; j < 2; j++) {
            const mov = columnas[columna + i] + filas[fila + j];
            if (!esCasillaValida(mov)) {
                continue;
            }

            const ocupada = ctx.tablero.get(mov);
            if (ocupada) {
                if (ocupada.jugador === ctx.rival) {
                    movimientosRey.push(mov);
                }
            }
            else {
                movimientosRey.push(mov);
            }
        }
    }

    return movimientosRey;
}
