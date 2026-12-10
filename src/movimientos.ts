import { columnas, filas, jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";
import type { Movimiento } from "./domain/movimiento";
import type Board from "./board";

export type Resultado = "normal" | "jaque" | "mate" | "ahogado" | "tablas";

export default class Movimientos {
    jugador: Jugador;
    rival: Jugador;
    private tablero: Board;

    constructor(jugador: Jugador, tablero: Board) {
        this.jugador = jugador;
        this.rival = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
        this.tablero = tablero;
    }

    obtenerMovimientos(tipo: Pieza, casilla: Casilla): Movimiento[] {
        return this.movimientosPseudoLegales(tipo, casilla).filter((movimiento) => this.esLegal(movimiento));
    }

    movimientosPseudoLegales(tipo: Pieza, casilla: Casilla): Movimiento[] {
        const columna = columnas.indexOf(casilla[0]);
        const fila = filas.indexOf(casilla[1]);
        let destinos: string[];

        switch (tipo) {
            case "Peon": destinos = this.movimientosPeon(columna, fila); break;
            case "Torre": destinos = this.movimientosTorre(columna, fila); break;
            case "Alfil": destinos = this.movimientoAlfil(columna, fila); break;
            case "Rey": destinos = this.movimientosRey(columna, fila); break;
            case "Caballo": destinos = this.movimientosCaballo(columna, fila); break;
            case "Reina": destinos = this.movimientosReina(columna, fila); break;
            default: destinos = [];
        }

        return destinos.flatMap((destino) => this.aMovimientos(casilla, tipo, destino));
    }

    private aMovimientos(origen: Casilla, tipo: Pieza, destino: Casilla): Movimiento[] {
        const base: Movimiento = { desde: origen, hasta: destino };

        if (tipo === "Rey" && Math.abs(columnas.indexOf(destino[0]) - columnas.indexOf(origen[0])) === 2) {
            base.enroque = columnas.indexOf(destino[0]) > columnas.indexOf(origen[0]) ? "corto" : "largo";
        }

        if (
            tipo === "Peon"
            && origen[0] !== destino[0]
            && this.tablero.get(destino) === undefined
            && this.tablero.casillaAlPaso === destino
        ) {
            base.alPaso = true;
        }

        const esPromocion = tipo === "Peon" && (destino[1] === "1" || destino[1] === "8");
        if (!esPromocion) {
            return [base];
        }

        return (["Reina", "Torre", "Alfil", "Caballo"] as Pieza[]).map((promocion) => ({ ...base, promocion }));
    }

    esLegal(movimiento: Movimiento): boolean {
        const copia = this.tablero.clonar();
        copia.mover(movimiento);
        return !this.estaEnJaque(copia, this.jugador);
    }

    estaEnJaque(tablero: Board, jugador: Jugador): boolean {
        const rey = tablero.rey(jugador);
        if (rey === undefined) {
            return false;
        }

        const atacante = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
        return this.esCasillaAtacada(tablero, rey, atacante);
    }

    esCasillaAtacada(tablero: Board, casilla: Casilla, por: Jugador): boolean {
        const movs = new Movimientos(por, tablero);

        return tablero.piezasDe(por).some(({ casilla: origen, pieza }) =>
            movs.getRivalAtacks(pieza.tipo, origen).includes(casilla)
        );
    }

    tieneMovimientosLegales(jugador: Jugador = this.jugador): boolean {
        const movs = new Movimientos(jugador, this.tablero);

        return this.tablero.piezasDe(jugador).some(({ casilla, pieza }) =>
            movs.obtenerMovimientos(pieza.tipo, casilla).length > 0
        );
    }

    resultado(tablero: Board, jugador: Jugador): Resultado {
        const enJaque = this.estaEnJaque(tablero, jugador);

        if (!new Movimientos(jugador, tablero).tieneMovimientosLegales(jugador)) {
            return enJaque ? "mate" : "ahogado";
        }

        if (this.esMaterialInsuficiente(tablero)) {
            return "tablas";
        }

        return enJaque ? "jaque" : "normal";
    }

    esMaterialInsuficiente(tablero: Board): boolean {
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

    getRivalAtacks(tipo: Pieza, casilla: Casilla): string[] {
        const columna = columnas.indexOf(casilla[0]);
        const fila = filas.indexOf(casilla[1]);

        switch (tipo) {
            case "Peon": return this.ataquesPeon(columna, fila);
            case "Torre": return this.movimientosTorre(columna, fila);
            case "Alfil": return this.movimientoAlfil(columna, fila);
            case "Rey": return this.ataquesRey(columna, fila);
            case "Caballo": return this.movimientosCaballo(columna, fila);
            case "Reina": return this.movimientosReina(columna, fila);
            default: return [];
        }
    }

    private piezaEn(casilla: Casilla) {
        return this.tablero.get(casilla);
    }

    movimientosCaballo(columna: number, fila: number): string[] {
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
                    if (!this.esCasillaValida(mov)) {
                        continue;
                    }

                    const ocupada = this.piezaEn(mov);
                    if (ocupada) {
                        if (ocupada.jugador === this.rival) {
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

    movimientosTorre(columna: number, fila: number): string[] {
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
                const ocupada = this.piezaEn(mov);

                if (ocupada) {
                    if (ocupada.jugador !== this.jugador) {
                        movimientosTorre.push(mov);
                    }
                    break;
                }

                movimientosTorre.push(mov);
            }
        });

        return movimientosTorre;
    }

    movimientosPeon(columna: number, fila: number): string[] {
        let mov: string;
        const movimientos: string[] = [];
        let obstruccion = false;
        const incremento = this.jugador === jugadores.blancas ? 1 : -1;

        mov = columnas[columna] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            const ocupada = this.piezaEn(mov);
            if (!ocupada) {
                movimientos.push(mov);
            }
            else {
                obstruccion = true;
            }
        }

        if ((filas[fila] === '2' || filas[fila] === '7') && !obstruccion) {
            mov = columnas[columna] + (filas[fila + (2 * incremento)]);
            if (this.esCasillaValida(mov)) {
                const ocupada = this.piezaEn(mov);
                if (!ocupada) {
                    movimientos.push(mov);
                }
            }
        }

        mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            const ocupada = this.piezaEn(mov);
            if (ocupada && ocupada.jugador === this.rival) {
                movimientos.push(mov);
            }
        }

        mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            const ocupada = this.piezaEn(mov);
            if (ocupada && ocupada.jugador === this.rival) {
                movimientos.push(mov);
            }
        }

        const alPaso = this.tablero.casillaAlPaso;
        if (alPaso) {
            const columnaObjetivo = columnas.indexOf(alPaso[0]);
            const filaObjetivo = filas.indexOf(alPaso[1]);
            const peonCapturado = this.tablero.get(columnas[columnaObjetivo] + filas[fila]);

            if (
                filaObjetivo === fila + incremento
                && Math.abs(columnaObjetivo - columna) === 1
                && peonCapturado?.tipo === "Peon"
                && peonCapturado.jugador === this.rival
            ) {
                movimientos.push(alPaso);
            }
        }

        return movimientos;
    }

    ataquesPeon(columna: number, fila: number): string[] {
        let mov: string;
        const movimientos: string[] = [];
        const incremento = this.jugador === jugadores.blancas ? 1 : -1;

        mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            movimientos.push(mov);
        }

        mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            movimientos.push(mov);
        }

        return movimientos;
    }

    movimientoAlfil(columna: number, fila: number): string[] {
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
                const ocupada = this.piezaEn(mov);

                if (ocupada) {
                    if (ocupada.jugador !== this.jugador) {
                        movimientos.push(mov);
                    }
                    break;
                }
                movimientos.push(mov);
            }
        });

        return movimientos;
    }

    movimientosReina(columna: number, fila: number): string[] {
        const movimientosAlfil = this.movimientoAlfil(columna, fila);
        const movimientosTorre = this.movimientosTorre(columna, fila);

        return movimientosTorre.concat(movimientosAlfil);
    }

    movimientosRey(columna: number, fila: number): string[] {
        const movimientosRey: string[] = [];
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                const mov = columnas[columna + i] + filas[fila + j];
                if (!this.esCasillaValida(mov)) {
                    continue;
                }

                const ocupada = this.piezaEn(mov);
                if (!ocupada) {
                    movimientosRey.push(mov);
                }
                else if (ocupada.jugador === this.rival) {
                    movimientosRey.push(mov);
                }
            }
        }

        const origen = columnas[columna] + filas[fila];
        if (this.puedeEnrocar(origen, true)) {
            movimientosRey.push(columnas[columna + 2] + filas[fila]);
        }
        if (this.puedeEnrocar(origen, false)) {
            movimientosRey.push(columnas[columna - 2] + filas[fila]);
        }

        return movimientosRey;
    }

    private puedeEnrocar(origen: Casilla, corto: boolean): boolean {
        const rey = this.tablero.get(origen);
        if (!rey || rey.tipo !== "Rey") {
            return false;
        }

        const jugador = rey.jugador;
        const filaInicial = jugador === jugadores.blancas ? "1" : "8";
        if (origen !== "e" + filaInicial) {
            return false;
        }

        const derechos = this.tablero.derechosEnroque[jugador];
        if (corto ? !derechos.corto : !derechos.largo) {
            return false;
        }

        const torre = this.tablero.get((corto ? "h" : "a") + filaInicial);
        if (!torre || torre.tipo !== "Torre" || torre.jugador !== jugador) {
            return false;
        }

        const vacias = corto ? ["f", "g"] : ["b", "c", "d"];
        if (vacias.some((columna) => this.tablero.get(columna + filaInicial) !== undefined)) {
            return false;
        }

        const rival = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
        const camino = corto ? ["e", "f", "g"] : ["e", "d", "c"];

        return camino.every((columna) => !this.esCasillaAtacada(this.tablero, columna + filaInicial, rival));
    }

    ataquesRey(columna: number, fila: number): string[] {
        const movimientosRey: string[] = [];
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                const mov = columnas[columna + i] + filas[fila + j];
                if (!this.esCasillaValida(mov)) {
                    continue;
                }

                const ocupada = this.piezaEn(mov);
                if (ocupada) {
                    if (ocupada.jugador === this.rival) {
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

    esCasillaValida(casilla: Casilla): boolean {
        const columna = columnas.indexOf(casilla[0]);
        const fila = filas.indexOf(casilla[1]);
        return filas.includes(filas[fila]) && columnas.includes(columnas[columna]);
    }
}
