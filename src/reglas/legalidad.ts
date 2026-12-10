import { columnas, filas, type Casilla, type Jugador, type Pieza } from "../domain/types";
import type Board from "../board";
import type { Movimiento } from "../domain/movimiento";
import { crearContexto, generarPseudoLegales, type Contexto } from "./generacion";
import { esCasillaAtacada, estaEnJaque } from "./ataques";

export type Resultado = "normal" | "jaque" | "mate" | "ahogado" | "tablas";

export function esLegal(ctx: Contexto, movimiento: Movimiento): boolean {
    if (movimiento.enroque) {
        const fila = movimiento.desde[1];
        const camino = movimiento.enroque === "corto" ? ["e", "f", "g"] : ["e", "d", "c"];

        if (camino.some((columna) => esCasillaAtacada(ctx.tablero, columna + fila, ctx.rival))) {
            return false;
        }
    }

    const copia = ctx.tablero.clonar();
    copia.mover(movimiento);
    return !estaEnJaque(copia, ctx.jugador);
}

export function obtenerMovimientos(ctx: Contexto, tipo: Pieza, casilla: Casilla): Movimiento[] {
    return generarPseudoLegales(ctx, tipo, casilla).filter((movimiento) => esLegal(ctx, movimiento));
}

export function tieneMovimientosLegales(ctx: Contexto): boolean {
    return ctx.tablero.piezasDe(ctx.jugador).some(({ casilla, pieza }) =>
        obtenerMovimientos(ctx, pieza.tipo, casilla).length > 0
    );
}

export function resultado(tablero: Board, jugador: Jugador): Resultado {
    const enJaque = estaEnJaque(tablero, jugador);

    if (!tieneMovimientosLegales(crearContexto(tablero, jugador))) {
        return enJaque ? "mate" : "ahogado";
    }

    if (esMaterialInsuficiente(tablero)) {
        return "tablas";
    }

    return enJaque ? "jaque" : "normal";
}

export function esMaterialInsuficiente(tablero: Board): boolean {
    const noReyes = tablero.piezas()
        .filter(({ pieza }) => pieza.tipo !== "Rey")
        .map(({ casilla, pieza }) => ({ casilla, ...pieza }));

    if (noReyes.some(({ tipo }) => tipo === "Peon" || tipo === "Torre" || tipo === "Reina")) {
        return false;
    }

    if (noReyes.length === 0) {
        return true;
    }

    if (noReyes.length === 1) {
        return noReyes[0].tipo === "Alfil" || noReyes[0].tipo === "Caballo";
    }

    if (noReyes.length === 2 && noReyes.every(({ tipo }) => tipo === "Alfil")) {
        const [primero, segundo] = noReyes;
        if (primero.jugador === segundo.jugador) {
            return false;
        }

        const colorCasilla = (casilla: Casilla): number =>
            (columnas.indexOf(casilla[0]) + filas.indexOf(casilla[1])) % 2;

        return colorCasilla(primero.casilla) === colorCasilla(segundo.casilla);
    }

    return false;
}
