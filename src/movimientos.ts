import { columnas, estados, filas, jugadores } from "./domain/types";
import GameState from "./game_state";

export default class Movimientos {
    jugador: number;
    rival: number;

    constructor(jugador) {
        this.jugador = jugador;
        this.rival = jugador == jugadores.blancas ? jugadores.negras : jugadores.blancas;
    }

    obtenerMovimientos(tipo, casilla) {
        let movimientos = [];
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

    getRivalAtacks(tipo: string, casilla : string ) : string[] {
        let movimientos : string[] = [];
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


    movimientosCaballo(columna, fila) {
        let movimientosCaballo = [];
        let casilla, mov;
        for (let i = -2; i < 3; i++) {
            if (i === 0) {
                i++;
            }
            for (let j = -2; j < 3; j++) {
                if (j === 0) {
                    continue;
                }
                if (Math.abs(i) != Math.abs(j)) {
                    mov = columnas[columna + i] + filas[fila + j]
                    casilla = document.getElementById(mov);
                    if (this.esCasillaValida(mov)) {
                        if (casilla.style.backgroundImage !== "") {
                            if (casilla.getAttribute("data-jugador") == this.rival) {
                                movimientosCaballo.push(columnas[columna + i] + filas[fila + j]);
                            }
                        }
                        else {
                            movimientosCaballo.push(columnas[columna + i] + filas[fila + j]);
                        }

                    }

                }

            }
        }
        return movimientosCaballo;
    }

    movimientosTorre(columna, fila) {
        let movimientosTorre = [];
        let incrementosTorre = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
        ];
        let mov, casilla;

        incrementosTorre.forEach((element) => {
            for (let i = 1; filas.includes(filas[fila + (i * element[1])]) && columnas.includes(columnas[columna + (i * element[0])]); i++) {
                mov = columnas[columna + (i * element[0])] + filas[fila + (i * element[1])];
                casilla = document.getElementById(mov);

                if (casilla.style.backgroundImage !== "") {
                    if (casilla.getAttribute("data-jugador") == this.jugador) {
                        GameState.protectedPieces.add(mov);
                        break;
                    }
                    else {
                        movimientosTorre.push(mov);
                        break
                    }

                }

                movimientosTorre.push(mov);
            }
        });



        return movimientosTorre;
    }

    movimientosPeon(columna, fila) {
        let casilla, mov1, mov2, mov;
        let movimientos = [];
        let obstruccion = false;
        // let incremento = 1;
        let incremento = this.jugador == jugadores.blancas ? 1 : -1;

        mov = columnas[columna] + (filas[fila + (1 * incremento)]);
        // if(this.esMovimientoValido(mov)){

        // }
        casilla = document.getElementById(mov);
        if (this.esCasillaValida(mov)) {
            if (casilla.style.backgroundImage === "") {
                movimientos.push(mov);
            }
            else {
                obstruccion = true;

            }
        }

        if ((filas[fila] === '2' || filas[fila] === '7') && !obstruccion) {
            mov = columnas[columna] + (filas[fila + (2 * incremento)]);
            casilla = document.getElementById(mov);
            if (this.esCasillaValida(mov)) {
                if (casilla.style.backgroundImage === "") {
                    movimientos.push(mov);

                }
            }
        }

        mov = columnas[columna + (1 * incremento)] + (filas[fila + (1 * incremento)]);
        casilla = document.getElementById(mov);
        if (this.esCasillaValida(mov)) {
            if (casilla.style.backgroundImage !== "" && casilla.getAttribute("data-jugador") == this.rival) {
                movimientos.push(mov);
            }
        }
        // console.log(casilla.getAttribute("data-jugador"));


        mov = columnas[columna - (1 * incremento)] + (filas[fila + (1 * incremento)]);
        if (this.esCasillaValida(mov)) {
            casilla = document.getElementById(mov);
            if (casilla.style.backgroundImage !== "" && casilla.getAttribute("data-jugador") == this.rival) {
                movimientos.push(mov);
            }
        }


        return movimientos;

    }

    ataquesPeon(columna, fila) {
        // casilla = document.getElementById(columnas[columna] + (filas[fila + 1]));
        let mov: string;
        let movimientos : string [] = [];
        // let incremento = 1;
        let incremento = this.jugador == jugadores.blancas ? 1 : -1;

        mov = columnas[columna] + (filas[fila + (1 * incremento)]);
        // if(this.esMovimientoValido(mov)){

        // }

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

    movimientoAlfil(columna, fila) {
        let movimientos = [];

        let incrementos = [
            [-1, -1],
            [-1, 1],
            [1, 1],
            [1, -1]
        ]
        incrementos.forEach(element => {
            let mov;
            let casilla;
            for (let i = 1; filas.includes(filas[fila + (i * element[0])]) && columnas.includes(columnas[columna + (i * element[1])]); i++) {
                mov = columnas[columna + (i * element[1])] + filas[fila + (i * element[0])];
                casilla = document.getElementById(mov);
                if (casilla.style.backgroundImage !== "") {
                    if (casilla.getAttribute("data-jugador") == this.jugador) {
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


    movimientosReina(columna, fila) {
        let movimientosReina = [];
        let movimientosAlfil = this.movimientoAlfil(columna, fila);
        let movimientosTorre = this.movimientosTorre(columna, fila);

        movimientosReina = movimientosTorre.concat(movimientosAlfil);

        return movimientosReina;
    }

    movimientosRey(columna, fila) {
        let movimientosRey = [];
        let casilla, mov;
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                mov = columnas[columna + i] + filas[fila + j]
                casilla = document.getElementById(mov);
                if (this.esCasillaValida(mov)) {
                    if (casilla.style.backgroundImage !== "") {
                        if (casilla.getAttribute("data-jugador") == this.rival) {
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

        }

        return movimientosRey;

    }

    ataquesRey(columna, fila) {
        let movimientosRey = [];
        let casilla, mov;
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                mov = columnas[columna + i] + filas[fila + j]
                casilla = document.getElementById(mov);
                if (this.esCasillaValida(mov)) {
                    if (casilla.style.backgroundImage !== "") {
                        if (casilla.getAttribute("data-jugador") == this.rival) {
                            movimientosRey.push(mov);
                        }
                    }
                    else {
                        movimientosRey.push(mov);
                    }

                }
            }

        }

        return movimientosRey;

    }

    esCasillaValida(casilla) {
        let columna = columnas.indexOf(casilla[0]);
        let fila = filas.indexOf(casilla[1]);
        return filas.includes(filas[fila]) && columnas.includes(columnas[columna]);

    }

    esCasillaSegura(casilla) {
        GameState.protectedPieces.clear();
        let ataques = new Set();

        let tablero = document.getElementById("tablero").children;
        // console.log(tablero);
        let pieza: string, player;
        Object.entries(tablero).forEach((item) => {
            pieza = item[1].getAttribute("data-pieza");
            player = item[1].getAttribute("data-jugador")
            // console.log(pieza + ' ' +item[1].id);
            
            if (player == this.rival) {
                // console.log(this.getRivalAtacks(pieza, item[1].id));
                const rivalAttacks = this.getRivalAtacks(pieza, item[1].id);
                rivalAttacks.forEach(a => ataques.add(a));
                let a = document.getElementById(item[1].id);
                a.style.backgroundColor = "red";
            }

        })

        let todosMovimientos = new Set([...ataques, ...GameState.protectedPieces])
        

    
        return !todosMovimientos.has(casilla);
    }

}
