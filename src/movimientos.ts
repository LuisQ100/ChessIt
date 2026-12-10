import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";
import type Board from "./board";
import type { Movimiento } from "./domain/movimiento";
import { crearContexto, generarPseudoLegales, type Contexto } from "./reglas/generacion";
import {
    esCasillaAtacada as casillaAtacada,
    estaEnJaque as reyEnJaque
} from "./reglas/ataques";
import {
    esLegal as movimientoLegal,
    esMaterialInsuficiente as materialInsuficiente,
    obtenerMovimientos as movimientosLegales,
    resultado as resultadoDe,
    tieneMovimientosLegales as hayMovimientosLegales,
    type Resultado
} from "./reglas/legalidad";

export type { Resultado };

export default class Movimientos {
    jugador: Jugador;
    rival: Jugador;
    private ctx: Contexto;

    constructor(jugador: Jugador, tablero: Board) {
        this.jugador = jugador;
        this.rival = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
        this.ctx = crearContexto(tablero, jugador);
    }

    obtenerMovimientos(tipo: Pieza, casilla: Casilla): Movimiento[] {
        return movimientosLegales(this.ctx, tipo, casilla);
    }

    movimientosPseudoLegales(tipo: Pieza, casilla: Casilla): Movimiento[] {
        return generarPseudoLegales(this.ctx, tipo, casilla);
    }

    esLegal(movimiento: Movimiento): boolean {
        return movimientoLegal(this.ctx, movimiento);
    }

    estaEnJaque(tablero: Board, jugador: Jugador): boolean {
        return reyEnJaque(tablero, jugador);
    }

    esCasillaAtacada(tablero: Board, casilla: Casilla, por: Jugador): boolean {
        return casillaAtacada(tablero, casilla, por);
    }

    tieneMovimientosLegales(jugador: Jugador = this.jugador): boolean {
        return hayMovimientosLegales(crearContexto(this.ctx.tablero, jugador));
    }

    resultado(tablero: Board, jugador: Jugador): Resultado {
        return resultadoDe(tablero, jugador);
    }

    esMaterialInsuficiente(tablero: Board): boolean {
        return materialInsuficiente(tablero);
    }
}
