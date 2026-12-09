import { columnas, estados, filas, jugadores, isPieza, type Casilla, type Jugador, type Pieza } from "./domain/types";
import { getBoardSquares, getPieceOwner, getSquare } from "./dom";
import GameState from "./game_state";

export default class Movimientos {
    jugador: Jugador;
    rival: Jugador;

    constructor(jugador: Jugador) {
        this.jugador = jugador;
        this.rival = jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
    }

    obtenerMovimientos(tipo: Pieza, casilla: Casilla): string[] {
        let movimientos: string[] = [];
        const columna = columnas.indexOf(casilla[0]);
        const fila = filas.indexOf(casilla[1]);

        if (GameState.estadoActual === estados.jaqueNegras && tipo !== "Rey") {
            // console.log(this.esJaque());
            return [];
        }

        switch (tipo) {
            case "Peon": movimientos = this.movimientosPeon(columna, fila); break;
            case "Torre": movimientos = this.movimientosTorre(columna, fila); break;
            case "Alfil": movimientos = this.movimientoAlfil(columna, fila); break;
            case "Rey": movimientos = this.movimientosRey(columna, fila); break;
            case "Caballo": movimientos = this.movimientosCaballo(columna, fila); break;
            case "Reina": movimientos = this.movimientosReina(columna, fila); break;
            default: movimientos = [];
        }
        return movimientos;
    }

    getRivalAtacks(tipo: Pieza, casilla: Casilla): string[] {
        let movimientos: string[] = [];
        const columna = columnas.indexOf(casilla[0]);
        const fila = filas.indexOf(casilla[1]);

        switch (tipo) {
            case "Peon": movimientos = this.ataquesPeon(columna, fila); break;
            case "Torre": movimientos = this.movimientosTorre(columna, fila); break;
            case "Alfil": movimientos = this.movimientoAlfil(columna, fila); break;
            case "Rey": movimientos = this.ataquesRey(columna, fila); break;
            case "Caballo": movimientos = this.movimientosCaballo(columna, fila); break;
            case "Reina": movimientos = this.movimientosReina(columna, fila); break;
            default: movimientos = [];
        }
        return movimientos;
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

                    const casilla = getSquare(mov);
                    if (!casilla) {
                        continue;
                    }

                    if (casilla.style.backgroundImage !== "") {
                        if (getPieceOwner(casilla) === this.rival) {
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
                const casilla = getSquare(mov);
                if (!casilla) {
                    break;
                }

                if (casilla.style.backgroundImage !== "") {
                    if (getPieceOwner(casilla) === this.jugador) {
                        GameState.protectedPieces.add(mov);
                        break;
                    }
                    else {
                        movimientosTorre.push(mov);
                        break;
                    }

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
        // let incremento = 1;
        const incremento = this.jugador === jugadores.blancas ? 1 : -1;

        mov = columnas[columna] + (filas[fila + (1 * incremento)]);
        // if(this.esMovimientoValido(mov)){

        // }
        if (this.esCasillaValida(mov)) {
            const casilla = getSquare(mov);
            if (casilla && casilla.style.backgroundImage === "") {
                movimientos.push(mov);
            }
            else if (casilla && casilla.style.backgroundImage !== "") {
                obstruccion = true;
            }
        }

        if ((filas[fila] === '2' || filas[fila] === '7') && !obstruccion) {
            mov = columnas[columna] + (filas[fila + (2 * incremento)]);
            if (this.esCasillaValida(mov)) {
                const casilla = getSquare(mov);
                if (casilla && casilla.style.backgroundImage === "") {
                    movimientos.push(mov);

                }
            }
        }

        mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            const casilla = getSquare(mov);
            if (casilla && casilla.style.backgroundImage !== "" && getPieceOwner(casilla) === this.rival) {
                movimientos.push(mov);
            }
        }
        // console.log(casilla.getAttribute("data-jugador"));


        mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            const casilla = getSquare(mov);
            if (casilla && casilla.style.backgroundImage !== "" && getPieceOwner(casilla) === this.rival) {
                movimientos.push(mov);
            }
        }


        return movimientos;

    }

    ataquesPeon(columna: number, fila: number): string[] {
        let mov: string;
        const movimientos: string[] = [];
        // let incremento = 1;
        const incremento = this.jugador === jugadores.blancas ? 1 : -1;

        mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            // if (casilla.style.backgroundImage !== "" && casilla.getAttribute("data-jugador") == this.rival) {
                movimientos.push(mov);
            // }
        }
        // console.log(casilla.getAttribute("data-jugador"));


        mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            // if (casilla.style.backgroundImage !== "" && casilla.getAttribute("data-jugador") == this.rival) {
                movimientos.push(mov);
            // }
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
                const casilla = getSquare(mov);
                if (!casilla) {
                    break;
                }

                if (casilla.style.backgroundImage !== "") {
                    if (getPieceOwner(casilla) === this.jugador) {
                        // console.log(mov);
                        GameState.protectedPieces.add(mov);
                        break;

                    }
                    else {
                        movimientos.push(mov);
                        break;

                    }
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

                const casilla = getSquare(mov);
                if (!casilla) {
                    continue;
                }

                if (casilla.style.backgroundImage !== "") {
                    if (getPieceOwner(casilla) === this.rival) {
                        movimientosRey.push(mov);
                    }
                }
                else {
                    if (this.esCasillaSegura(mov)) {
                        movimientosRey.push(mov);
                    }
                }

            }

        }

        return movimientosRey;

    }

    ataquesRey(columna: number, fila: number): string[] {
        const movimientosRey: string[] = [];
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                const mov = columnas[columna + i] + filas[fila + j];
                if (!this.esCasillaValida(mov)) {
                    continue;
                }

                const casilla = getSquare(mov);
                if (!casilla) {
                    continue;
                }

                if (casilla.style.backgroundImage !== "") {
                    if (getPieceOwner(casilla) === this.rival) {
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

    esCasillaSegura(casilla: Casilla): boolean {
        GameState.protectedPieces.clear();
        const ataques = new Set<string>();

        getBoardSquares().forEach((square) => {
            const pieza = square.dataset.pieza;
            if (pieza !== undefined && isPieza(pieza) && getPieceOwner(square) === this.rival) {
                const rivalAttacks = this.getRivalAtacks(pieza, square.id);
                rivalAttacks.forEach(a => ataques.add(a));
                square.style.backgroundColor = "red";
            }
        });

        const todosMovimientos = new Set([...ataques, ...GameState.protectedPieces]);

        return !todosMovimientos.has(casilla);
    }

}
