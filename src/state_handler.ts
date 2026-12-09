import { estados, jugadores, type Estado, type Jugador, type Pieza } from "./domain/types";
import Movimientos from "./movimientos";
import GameState from "./game_state";
import { getBoardSquares, getEventSquare, getPieceOwner, getPieceType, getSquare, requireSquare } from "./dom";

export default class StateHandler {
    location: Record<Pieza, string[]>;
    images : Record<Pieza, string>;
    jugador: Jugador;
    miTurno: Estado;
    miMovimiento: Estado;
    turnoRival: Estado;
    movimientoRival: Estado;
    jaqueRival: Estado;
    miJaque: Estado;

    reyRival : string;
    myRey : string;


    movs: Movimientos;
    constructor(jugador: Jugador) {
        this.jugador = jugador;
        this.movs = new Movimientos(jugador);

        this.miTurno = jugadores.blancas === jugador ? estados.turnoBlancas : estados.turnoNegras
        this.miMovimiento = jugadores.blancas === jugador ? estados.movimientoBlancas : estados.movimientoNegras
        this.turnoRival = jugadores.blancas === jugador ? estados.turnoNegras : estados.turnoBlancas
        this.movimientoRival = jugadores.blancas === jugador ? estados.movimientoNegras : estados.movimientoBlancas
        this.jaqueRival = jugadores.blancas === jugador ? estados.jaqueNegras : estados.jaqueBlancas
        this.miJaque = jugadores.blancas === jugador ? estados.jaqueBlancas : estados.jaqueNegras

        this.reyRival = jugadores.blancas === jugador ? GameState.reyNegro : GameState.reyBlanco
        this.myRey = jugadores.blancas === jugador ? GameState.reyBlanco : GameState.reyNegro


        if (jugador === jugadores.blancas) {
            this.location = {
                "Torre": ["a1", "h1"],
                "Caballo": ["b1", "g1"],
                "Alfil": ["c1", "f1"],
                "Rey": ["e1",],
                "Reina": ["d1"],
                "Peon": ["a2", "b2", "c2", "d2", "e2", "f2", "g2", "h2"]
                // "Torre": ["a8", "h8"]
            }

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
            this.location = {
                "Torre": ["a8", "h8"],
                "Caballo": ["b8", "g8"],
                "Alfil": ["c8", "f8"],
                "Rey": ["e8",],
                "Reina": ["d8"],
                "Peon": ["a7", "b7", "c7", "d7", "e7", "f7", "g7", "h7"]
            };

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


        (Object.keys(this.location) as Pieza[]).forEach((pieza) => {
            this.location[pieza].forEach(ubicacion => {
                const square = requireSquare(ubicacion);
                square.style.backgroundImage = 'url("' + 'img/' + this.images[pieza] + '")';
                square.style.backgroundSize = "contain";
                square.setAttribute("data-pieza", pieza);
                square.setAttribute("data-jugador", String(this.jugador));

            });
        });


    }

    datosJaque(): boolean {
        const todosMovimientos: string[] = [];

        // let a = document.getElementById("tablero").children;
        // Object.entries(a).forEach((item)=>{{
        //     item[1].style.backgroundColor = ""
        //   }}); 

        getBoardSquares().forEach((square) => {
            const pieza = getPieceType(square);
            const player = getPieceOwner(square);

            if (player === this.jugador && pieza) {
                todosMovimientos.push(...this.movs.getRivalAtacks(pieza, square.id));

                todosMovimientos.forEach((item) => {
                    const a = getSquare(item);
                    if (a) {
                        a.style.backgroundColor = "red";
                    }
                })

            }
        })
        // return false;
        return todosMovimientos.includes(this.reyRival) || todosMovimientos.includes(this.myRey);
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

        // alert("Alerta");
        if (casilla.style.backgroundImage !== "" && getPieceOwner(casilla) === this.jugador) { //Es una pieza
            const pieza = getPieceType(casilla);
            if (!pieza) {
                return;
            }

            const siguientesMovimientos = this.movs.obtenerMovimientos(pieza, casilla.id);
            this.posiblesMovimientos(siguientesMovimientos);
            GameState.selectedPiece = casilla.id;
            // console.log(Object.keys(estados)[estadoActual]); 
            // console.log(Object.keys(estados)[this.miMovimiento]); 
            // console.log(Object.keys(jugadores)[this.jugador]); 

            GameState.estadoActual = this.miMovimiento;
            // console.log(Object.keys(estados)[estadoActual]); 

        }

    }

    movimiento(event: MouseEvent): void {
        const casilla = getEventSquare(event);
        if (!casilla) {
            return;
        }

        if (GameState.movimientosBlancas.includes(casilla.id)) { //Movimiento válido
            this.move(GameState.selectedPiece, casilla.id);

            if (this.datosJaque()) {
                GameState.estadoActual = this.jaqueRival;
                alert("Jaque");
                return;
            }

            GameState.estadoActual = this.turnoRival;

        }

        else if (casilla.style.backgroundImage !== "" && getPieceOwner(casilla) === this.jugador) { //Es una pieza
            const pieza = getPieceType(casilla);
            if (!pieza) {
                return;
            }

            const siguientesMovimientos = this.movs.obtenerMovimientos(pieza, casilla.id);
            this.posiblesMovimientos(siguientesMovimientos);
            GameState.selectedPiece = casilla.id;
        }
    }

    jaqueNegras(event: MouseEvent): void {
        

        this.turno(event);

        // if (mate){
        //     alert("Jaque Mate")
        // }
        // else{
        //     this.turno(casilla);
        // }

    }

    // esMate(casilla) {
    //     let movimientos = this.obtenerMovimientos(casilla);
    //     if (!movimientos.length === 0) {
    //         return false();
    //     }
    // }

    move(from: string, to: string): void {
        let casilla: HTMLElement;
        let image: string;
        let pieza: Pieza | null;
        let jugador: Jugador | null;


        casilla = requireSquare(from);
        image = casilla.style.backgroundImage;
        pieza = getPieceType(casilla);
        jugador = getPieceOwner(casilla);
        if (!pieza || jugador === null) {
            return;
        }

        casilla.removeAttribute("data-pieza");
        casilla.removeAttribute("data-jugador");
        casilla.style.backgroundImage = "";

        GameState.movimientosBlancas.forEach((mov) => {
            const casilla = getSquare(mov);
            if (casilla) {
                casilla.style.backgroundColor = "";
            }
        });

        casilla = requireSquare(to);
        casilla.style.backgroundImage = image;
        casilla.style.backgroundSize = "contain";
        casilla.setAttribute("data-pieza", pieza);
        casilla.setAttribute("data-jugador", jugador.toString());

        if (pieza === "Rey") {
            if (jugadores.blancas === jugador) {
                GameState.reyBlanco = to;
            }
            else {
                GameState.reyNegro = to;

            }
        }
    }

}
