import Partida from "./partida";
import type { Resultado } from "./movimientos";
import { getBoardSquares, getEventSquare } from "./dom";
import { renderTablero, resaltarMovimientos } from "./render";
import type { Casilla, Pieza } from "./domain/types";

export default class TableroUI {
    private partida: Partida;

    constructor(partida: Partida) {
        this.partida = partida;
    }

    iniciar(): void {
        renderTablero(this.partida.tablero);
        getBoardSquares().forEach((casilla) => {
            casilla.addEventListener("click", (event) => this.click(event));
        });
    }

    private click(event: MouseEvent): void {
        const casilla = getEventSquare(event);
        if (!casilla) {
            return;
        }

        if (this.partida.movimientos.includes(casilla.id)) {
            const resultado = this.partida.mover(casilla.id, this.pedirPromocion(casilla.id));
            if (resultado === null) {
                return;
            }

            renderTablero(this.partida.tablero);
            resaltarMovimientos(this.partida.movimientos);
            this.mostrarResultado(resultado);
            return;
        }

        if (this.partida.seleccionar(casilla.id)) {
            resaltarMovimientos(this.partida.movimientos);
        }
    }

    private pedirPromocion(hasta: Casilla): Pieza | undefined {
        const desde = this.partida.casillaSeleccionada;
        if (!desde) {
            return undefined;
        }

        const pieza = this.partida.tablero.get(desde);
        if (pieza?.tipo !== "Peon" || (hasta[1] !== "1" && hasta[1] !== "8")) {
            return undefined;
        }

        const eleccion = prompt("Promocionar a: Reina, Torre, Alfil o Caballo", "Reina");
        switch (eleccion?.trim().toLowerCase()) {
            case "torre": return "Torre";
            case "alfil": return "Alfil";
            case "caballo": return "Caballo";
            default: return "Reina";
        }
    }

    private mostrarResultado(resultado: Resultado): void {
        switch (resultado) {
            case "mate": alert("Jaque Mate"); break;
            case "ahogado": alert("Tablas"); break;
            case "tablas": alert("Tablas"); break;
            case "jaque": alert("Jaque"); break;
        }
    }
}
