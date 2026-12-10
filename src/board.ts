import { columnas, jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

export interface PiezaEnTablero {
    tipo: Pieza;
    jugador: Jugador;
}

export interface CasillaOcupada {
    casilla: Casilla;
    pieza: PiezaEnTablero;
}

export interface DerechosEnroque {
    corto: boolean;
    largo: boolean;
}

export type Derechos = Record<Jugador, DerechosEnroque>;

export function sinDerechosEnroque(): Derechos {
    return {
        [jugadores.blancas]: { corto: false, largo: false },
        [jugadores.negras]: { corto: false, largo: false }
    };
}

function copiarDerechos(derechos: Derechos): Derechos {
    return {
        [jugadores.blancas]: { ...derechos[jugadores.blancas] },
        [jugadores.negras]: { ...derechos[jugadores.negras] }
    };
}

export default class Board {
    private casillas: Map<Casilla, PiezaEnTablero>;
    private derechos: Derechos;
    private alPaso?: Casilla;

    constructor(
        casillas: Map<Casilla, PiezaEnTablero> = new Map<Casilla, PiezaEnTablero>(),
        derechos: Derechos = sinDerechosEnroque(),
        alPaso?: Casilla
    ) {
        this.casillas = new Map(casillas);
        this.derechos = copiarDerechos(derechos);
        this.alPaso = alPaso;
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

        board.derechos = {
            [jugadores.blancas]: { corto: true, largo: true },
            [jugadores.negras]: { corto: true, largo: true }
        };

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

    get derechosEnroque(): Readonly<Derechos> {
        return this.derechos;
    }

    get casillaAlPaso(): Casilla | undefined {
        return this.alPaso;
    }

    mover(desde: Casilla, hasta: Casilla, promocion?: Pieza): PiezaEnTablero | undefined {
        const pieza = this.casillas.get(desde);
        if (!pieza) {
            return undefined;
        }

        const alPasoAnterior = this.alPaso;
        const capturada = this.casillas.get(hasta);
        this.casillas.delete(desde);

        // Captura al paso: el peón capturado está en la misma fila que el origen.
        if (
            pieza.tipo === "Peon"
            && desde[0] !== hasta[0]
            && capturada === undefined
            && hasta === alPasoAnterior
        ) {
            this.casillas.delete(hasta[0] + desde[1]);
        }

        const esPromocion = pieza.tipo === "Peon" && (hasta[1] === "1" || hasta[1] === "8");
        const tipoFinal: Pieza = esPromocion ? (promocion ?? "Reina") : pieza.tipo;
        const piezaFinal: PiezaEnTablero = { tipo: tipoFinal, jugador: pieza.jugador };
        this.casillas.set(hasta, piezaFinal);

        // Enroque: el rey se mueve dos columnas y la torre salta a su lado.
        if (pieza.tipo === "Rey" && Math.abs(columnas.indexOf(hasta[0]) - columnas.indexOf(desde[0])) === 2) {
            const fila = desde[1];
            if (hasta[0] === "g") {
                this.moverTorre("h" + fila, "f" + fila);
            }
            else if (hasta[0] === "c") {
                this.moverTorre("a" + fila, "d" + fila);
            }
        }

        if (pieza.tipo === "Rey") {
            this.derechos[pieza.jugador] = { corto: false, largo: false };
        }
        else if (pieza.tipo === "Torre") {
            this.quitarDerechoTorre(desde, pieza.jugador);
        }

        if (capturada?.tipo === "Torre") {
            this.quitarDerechoTorre(hasta, capturada.jugador);
        }

        if (pieza.tipo === "Peon" && Math.abs(Number(hasta[1]) - Number(desde[1])) === 2) {
            this.alPaso = desde[0] + String((Number(desde[1]) + Number(hasta[1])) / 2);
        }
        else {
            this.alPaso = undefined;
        }

        return piezaFinal;
    }

    private moverTorre(desde: Casilla, hasta: Casilla): void {
        const torre = this.casillas.get(desde);
        if (!torre || torre.tipo !== "Torre") {
            return;
        }
        this.casillas.delete(desde);
        this.casillas.set(hasta, torre);
    }

    private quitarDerechoTorre(casilla: Casilla, jugador: Jugador): void {
        const derechos = this.derechos[jugador];
        if (jugador === jugadores.blancas) {
            if (casilla === "a1") derechos.largo = false;
            if (casilla === "h1") derechos.corto = false;
        }
        else {
            if (casilla === "a8") derechos.largo = false;
            if (casilla === "h8") derechos.corto = false;
        }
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
        return new Board(this.casillas, this.derechos, this.alPaso);
    }
}
