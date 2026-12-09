import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

export interface PiezaEnTablero {
    tipo: Pieza;
    jugador: Jugador;
}

export interface CasillaOcupada {
    casilla: Casilla;
    pieza: PiezaEnTablero;
}

export default class Board {
    private casillas: Map<Casilla, PiezaEnTablero>;

    constructor(casillas: Map<Casilla, PiezaEnTablero> = new Map<Casilla, PiezaEnTablero>()) {
        this.casillas = new Map(casillas);
    }

    static inicial(): Board {
        const board = new Board();

        board.colocar(jugadores.blancas, {
            "Torre": ["a1", "h1"],
            "Caballo": ["b1", "g1"],
            "Alfil": ["c1", "f1"],
            "Rey": ["e1"],
            "Reina": ["d1"],
            "Peon": ["a2", "b2", "c2", "d2", "e2", "f2", "g2", "h2"]
        });

        board.colocar(jugadores.negras, {
            "Torre": ["a8", "h8"],
            "Caballo": ["b8", "g8"],
            "Alfil": ["c8", "f8"],
            "Rey": ["e8"],
            "Reina": ["d8"],
            "Peon": ["a7", "b7", "c7", "d7", "e7", "f7", "g7", "h7"]
        });

        return board;
    }

    private colocar(jugador: Jugador, ubicaciones: Record<Pieza, Casilla[]>): void {
        (Object.keys(ubicaciones) as Pieza[]).forEach((tipo) => {
            ubicaciones[tipo].forEach((casilla) => {
                this.set(casilla, { tipo, jugador });
            });
        });
    }

    get(casilla: Casilla): PiezaEnTablero | undefined {
        return this.casillas.get(casilla);
    }

    set(casilla: Casilla, pieza: PiezaEnTablero): void {
        this.casillas.set(casilla, pieza);
    }

    mover(desde: Casilla, hasta: Casilla): PiezaEnTablero | undefined {
        const pieza = this.casillas.get(desde);
        if (!pieza) {
            return undefined;
        }

        this.casillas.delete(desde);
        this.casillas.set(hasta, pieza);
        return pieza;
    }

    piezas(): CasillaOcupada[] {
        return Array.from(this.casillas.entries()).map(([casilla, pieza]) => ({
            casilla,
            pieza
        }));
    }

    piezasDe(jugador: Jugador): CasillaOcupada[] {
        return this.piezas().filter(({ pieza }) => pieza.jugador === jugador);
    }

    rey(jugador: Jugador): Casilla | undefined {
        for (const [casilla, pieza] of this.casillas) {
            if (pieza.jugador === jugador && pieza.tipo === "Rey") {
                return casilla;
            }
        }

        return undefined;
    }

    clonar(): Board {
        return new Board(this.casillas);
    }
}
