import { estados, jugadores } from "./domain/types";
import Movimientos from "./movimientos"
import GameState from "./game_state";

export default class StateHandler {
    location: Record<string, string[]>;
    images : Record<string, string>;
    jugador: string;
    miTurno: number;
    miMovimiento: number;
    turnoRival: number;
    movimientoRival: number;
    jaqueRival: number;
    miJaque: number;

    reyRival : string;
    myRey : string;


    movs: Movimientos;
    constructor(jugador) {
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
    setPieces() {


        Object.entries(this.location).forEach(pieza => {
            pieza[1].forEach(ubicacion => {
                let square = document.getElementById(ubicacion);
                square.style.backgroundImage = 'url("' + 'img/' + this.images[pieza[0]] + '")';
                square.style.backgroundSize = "contain";
                square.setAttribute("data-pieza", pieza[0]);
                square.setAttribute("data-jugador", this.jugador);

            });
        });


    }

    datosJaque() {
        let tablero = document.getElementById("tablero").children;
        let pieza: string, player: string;
        let todosMovimientos = [];

        // let a = document.getElementById("tablero").children;
        // Object.entries(a).forEach((item)=>{{
        //     item[1].style.backgroundColor = ""
        //   }}); 

        Object.entries(tablero).forEach((item) => {
            pieza = item[1].getAttribute("data-pieza");
            player = item[1].getAttribute("data-jugador")

            if (player == this.jugador) {
                
                todosMovimientos = todosMovimientos.concat(this.movs.getRivalAtacks(pieza, item[1].id));

                todosMovimientos.forEach((item)=>{
                    let a = document.getElementById(item);
                    a.style.backgroundColor = "red";
                })

            }
        })
        // return false;
        return todosMovimientos.includes(this.reyRival) || todosMovimientos.includes(this.myRey);
    }

    posiblesMovimientos(siguientesMovimientos) {
        GameState.movimientosBlancas.forEach((mov) => {
            let casilla = document.getElementById(mov);
            casilla.style.backgroundColor = "";
        });

        siguientesMovimientos.forEach((movimiento) => {
            let casilla = document.getElementById(movimiento);
            casilla.style.backgroundColor = "rgb(0, 204, 102)";

        });

        GameState.movimientosBlancas = siguientesMovimientos;
    }


    turno(casilla) {
        // alert("Alerta");
        if (casilla.srcElement.style.backgroundImage !== "" && casilla.srcElement.getAttribute("data-jugador") == this.jugador) { //Es una pieza

            let siguientesMovimientos = this.movs.obtenerMovimientos(casilla.srcElement.getAttribute("data-pieza"), casilla.srcElement.id);
            this.posiblesMovimientos(siguientesMovimientos);
            GameState.selectedPiece = casilla.srcElement.id;
            // console.log(Object.keys(estados)[estadoActual]); 
            // console.log(Object.keys(estados)[this.miMovimiento]); 
            // console.log(Object.keys(jugadores)[this.jugador]); 

            GameState.estadoActual = this.miMovimiento;
            // console.log(Object.keys(estados)[estadoActual]); 

        }

    }

    movimiento(casilla) {

        if (GameState.movimientosBlancas.includes(casilla.srcElement.id)) { //Movimiento válido
            this.move(GameState.selectedPiece, casilla.srcElement.id);

            if (this.datosJaque()) {
                GameState.estadoActual = this.jaqueRival;
                alert("Jaque");
                return;
            }

            GameState.estadoActual = this.turnoRival;

        }

        else if (casilla.srcElement.style.backgroundImage !== "" && casilla.srcElement.getAttribute("data-jugador") == this.jugador) { //Es una pieza
            let siguientesMovimientos = this.movs.obtenerMovimientos(casilla.srcElement.getAttribute("data-pieza"), casilla.srcElement.id);
            this.posiblesMovimientos(siguientesMovimientos);
            GameState.selectedPiece = casilla.srcElement.id;
        }
    }

    jaqueNegras(casilla) {
        

        this.turno(casilla);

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

    move(from: string, to: string) {
        let casilla: HTMLElement;
        let image: any;
        let pieza: string;
        let jugador: number;


        casilla = document.getElementById(from);
        image = casilla.style.backgroundImage;
        pieza = casilla.getAttribute("data-pieza")
        jugador = Number(casilla.getAttribute("data-jugador"))
        casilla.removeAttribute("data-pieza");
        casilla.removeAttribute("data-jugador");
        casilla.style.backgroundImage = "";

        GameState.movimientosBlancas.forEach((mov) => {
            let casilla = document.getElementById(mov);
            casilla.style.backgroundColor = "";
        });

        casilla = document.getElementById(to);
        casilla.style.backgroundImage = image;
        casilla.style.backgroundSize = "contain";
        casilla.setAttribute("data-pieza", pieza);
        casilla.setAttribute("data-jugador", jugador.toString());

        if (pieza === "Rey") {
            if (jugadores.blancas == jugador) {
                GameState.reyBlanco = to;
            }
            else {
                GameState.reyNegro = to;

            }
        }
    }

}
