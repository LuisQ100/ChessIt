import { columnas, filas, jugadores, type Casilla, type Jugador, type Pieza } from "../domain/types";
import type { Movimiento } from "../domain/movimiento";
import type Board from "../board";

export interface Contexto {
    tablero: Board;
    jugador: Jugador;
    rival: Jugador;
}

export function crearContexto(tablero: Board, jugador: Jugador): Contexto {
    return {
        tablero,
        jugador,
        rival: jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas
    };
}

export function esCasillaValida(casilla: Casilla): boolean {
    const columna = columnas.indexOf(casilla[0]);
    const fila = filas.indexOf(casilla[1]);
    return filas.includes(filas[fila]) && columnas.includes(columnas[columna]);
}

export function generarPseudoLegales(ctx: Contexto, tipo: Pieza, casilla: Casilla): Movimiento[] {
    const columna = columnas.indexOf(casilla[0]);
    const fila = filas.indexOf(casilla[1]);
    let destinos: string[];

    switch (tipo) {
        case "Peon": destinos = movimientosPeon(ctx, columna, fila); break;
        case "Torre": destinos = movimientosTorre(ctx, columna, fila); break;
        case "Alfil": destinos = movimientoAlfil(ctx, columna, fila); break;
        case "Rey": destinos = movimientosRey(ctx, columna, fila); break;
        case "Caballo": destinos = movimientosCaballo(ctx, columna, fila); break;
        case "Reina": destinos = movimientosReina(ctx, columna, fila); break;
        default: destinos = [];
    }

    return destinos.flatMap((destino) => aMovimientos(ctx, casilla, tipo, destino));
}

function aMovimientos(ctx: Contexto, origen: Casilla, tipo: Pieza, destino: Casilla): Movimiento[] {
    const base: Movimiento = { desde: origen, hasta: destino };

    if (tipo === "Rey" && Math.abs(columnas.indexOf(destino[0]) - columnas.indexOf(origen[0])) === 2) {
        base.enroque = columnas.indexOf(destino[0]) > columnas.indexOf(origen[0]) ? "corto" : "largo";
    }

    if (
        tipo === "Peon"
        && origen[0] !== destino[0]
        && ctx.tablero.get(destino) === undefined
        && ctx.tablero.casillaAlPaso === destino
    ) {
        base.alPaso = true;
    }

    const esPromocion = tipo === "Peon" && (destino[1] === "1" || destino[1] === "8");
    if (!esPromocion) {
        return [base];
    }

    return (["Reina", "Torre", "Alfil", "Caballo"] as Pieza[]).map((promocion) => ({ ...base, promocion }));
}

export function movimientosCaballo(ctx: Contexto, columna: number, fila: number): string[] {
    const movimientosCaballo: string[] = [];
    let mov: string;
    for (let i = -2; i < 3; i++) {
        if (i === 0) {
            i++;
        }
        for (let j = -2; j < 3; j++) {
            if (j === 0) {
                continue;
            }
            if (Math.abs(i) != Math.abs(j)) {
                mov = columnas[columna + i] + filas[fila + j];
                if (!esCasillaValida(mov)) {
                    continue;
                }

                const ocupada = ctx.tablero.get(mov);
                if (ocupada) {
                    if (ocupada.jugador === ctx.rival) {
                        movimientosCaballo.push(mov);
                    }
                }
                else {
                    movimientosCaballo.push(mov);
                }

            }

        }
    }
    return movimientosCaballo;
}

export function movimientosTorre(ctx: Contexto, columna: number, fila: number): string[] {
    const movimientosTorre: string[] = [];
    const incrementosTorre = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
    ];

    incrementosTorre.forEach((element) => {
        for (let i = 1; filas.includes(filas[fila + (i * element[1])]) && columnas.includes(columnas[columna + (i * element[0])]); i++) {
            const mov = columnas[columna + (i * element[0])] + filas[fila + (i * element[1])];
            const ocupada = ctx.tablero.get(mov);

            if (ocupada) {
                if (ocupada.jugador !== ctx.jugador) {
                    movimientosTorre.push(mov);
                }
                break;
            }

            movimientosTorre.push(mov);
        }
    });

    return movimientosTorre;
}

export function movimientosPeon(ctx: Contexto, columna: number, fila: number): string[] {
    let mov: string;
    const movimientos: string[] = [];
    let obstruccion = false;
    const incremento = ctx.jugador === jugadores.blancas ? 1 : -1;

    mov = columnas[columna] + (filas[fila + (1 * incremento)]);
    if (esCasillaValida(mov)) {
        const ocupada = ctx.tablero.get(mov);
        if (!ocupada) {
            movimientos.push(mov);
        }
        else {
            obstruccion = true;
        }
    }

    if ((filas[fila] === '2' || filas[fila] === '7') && !obstruccion) {
        mov = columnas[columna] + (filas[fila + (2 * incremento)]);
        if (esCasillaValida(mov)) {
            const ocupada = ctx.tablero.get(mov);
            if (!ocupada) {
                movimientos.push(mov);
            }
        }
    }

    mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
    if (esCasillaValida(mov)) {
        const ocupada = ctx.tablero.get(mov);
        if (ocupada && ocupada.jugador === ctx.rival) {
            movimientos.push(mov);
        }
    }

    mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
    if (esCasillaValida(mov)) {
        const ocupada = ctx.tablero.get(mov);
        if (ocupada && ocupada.jugador === ctx.rival) {
            movimientos.push(mov);
        }
    }

    const alPaso = ctx.tablero.casillaAlPaso;
    if (alPaso) {
        const columnaObjetivo = columnas.indexOf(alPaso[0]);
        const filaObjetivo = filas.indexOf(alPaso[1]);
        const peonCapturado = ctx.tablero.get(columnas[columnaObjetivo] + filas[fila]);

        if (
            filaObjetivo === fila + incremento
            && Math.abs(columnaObjetivo - columna) === 1
            && peonCapturado?.tipo === "Peon"
            && peonCapturado.jugador === ctx.rival
        ) {
            movimientos.push(alPaso);
        }
    }

    return movimientos;
}

export function movimientoAlfil(ctx: Contexto, columna: number, fila: number): string[] {
    const movimientos: string[] = [];

    const incrementos = [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1]
    ];
    incrementos.forEach(element => {
        let mov: string;
        for (let i = 1; filas.includes(filas[fila + (i * element[0])]) && columnas.includes(columnas[columna + (i * element[1])]); i++) {
            mov = columnas[columna + (i * element[1])] + filas[fila + (i * element[0])];
            const ocupada = ctx.tablero.get(mov);

            if (ocupada) {
                if (ocupada.jugador !== ctx.jugador) {
                    movimientos.push(mov);
                }
                break;
            }
            movimientos.push(mov);
        }
    });

    return movimientos;
}

export function movimientosReina(ctx: Contexto, columna: number, fila: number): string[] {
    const destinosAlfil = movimientoAlfil(ctx, columna, fila);
    const destinosTorre = movimientosTorre(ctx, columna, fila);

    return destinosTorre.concat(destinosAlfil);
}

export function movimientosRey(ctx: Contexto, columna: number, fila: number): string[] {
    const movimientosRey: string[] = [];
    for (let i = -1; i < 2; i++) {
        for (let j = -1; j < 2; j++) {
            const mov = columnas[columna + i] + filas[fila + j];
            if (!esCasillaValida(mov)) {
                continue;
            }

            const ocupada = ctx.tablero.get(mov);
            if (!ocupada) {
                movimientosRey.push(mov);
            }
            else if (ocupada.jugador === ctx.rival) {
                movimientosRey.push(mov);
            }
        }
    }

    const origen = columnas[columna] + filas[fila];
    if (puedeEnrocar(ctx, origen, true)) {
        movimientosRey.push(columnas[columna + 2] + filas[fila]);
    }
    if (puedeEnrocar(ctx, origen, false)) {
        movimientosRey.push(columnas[columna - 2] + filas[fila]);
    }

    return movimientosRey;
}

function puedeEnrocar(ctx: Contexto, origen: Casilla, corto: boolean): boolean {
    const rey = ctx.tablero.get(origen);
    if (!rey || rey.tipo !== "Rey") {
        return false;
    }

    const jugador = rey.jugador;
    const filaInicial = jugador === jugadores.blancas ? "1" : "8";
    if (origen !== "e" + filaInicial) {
        return false;
    }

    const derechos = ctx.tablero.derechosEnroque[jugador];
    if (corto ? !derechos.corto : !derechos.largo) {
        return false;
    }

    const torre = ctx.tablero.get((corto ? "h" : "a") + filaInicial);
    if (!torre || torre.tipo !== "Torre" || torre.jugador !== jugador) {
        return false;
    }

    const vacias = corto ? ["f", "g"] : ["b", "c", "d"];
    return !vacias.some((columna) => ctx.tablero.get(columna + filaInicial) !== undefined);
}
