import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";
import type { Movimiento } from "./domain/movimiento";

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

    mover(movimiento: Movimiento): PiezaEnTablero | undefined;
    mover(desde: Casilla, hasta: Casilla, promocion?: Pieza): PiezaEnTablero | undefined;
    mover(desdeOMovimiento: Casilla | Movimiento, hasta?: Casilla, promocion?: Pieza): PiezaEnTablero | undefined {
        const movimiento: Movimiento = typeof desdeOMovimiento === "string"
            ? { desde: desdeOMovimiento, hasta: hasta as Casilla, promocion }
            : desdeOMovimiento;

        const pieza = this.casillas.get(movimiento.desde);
        if (!pieza) {
            return undefined;
        }

        const capturada = this.casillas.get(movimiento.hasta);
        this.casillas.delete(movimiento.desde);

        // Captura al paso: el peón capturado está en la misma fila que el origen.
        if (movimiento.alPaso) {
            this.casillas.delete(movimiento.hasta[0] + movimiento.desde[1]);
        }

        const esPromocion = pieza.tipo === "Peon" && (movimiento.hasta[1] === "1" || movimiento.hasta[1] === "8");
        const tipoFinal: Pieza = esPromocion ? (movimiento.promocion ?? "Reina") : pieza.tipo;
        const piezaFinal: PiezaEnTablero = { tipo: tipoFinal, jugador: pieza.jugador };
        this.casillas.set(movimiento.hasta, piezaFinal);

        if (movimiento.enroque) {
            const fila = movimiento.desde[1];
            if (movimiento.enroque === "corto") {
                this.moverTorre("h" + fila, "f" + fila);
            }
            else {
                this.moverTorre("a" + fila, "d" + fila);
            }
        }

        if (pieza.tipo === "Rey") {
            this.derechos[pieza.jugador] = { corto: false, largo: false };
        }
        else if (pieza.tipo === "Torre") {
            this.quitarDerechoTorre(movimiento.desde, pieza.jugador);
        }

        if (capturada?.tipo === "Torre") {
            this.quitarDerechoTorre(movimiento.hasta, capturada.jugador);
        }

        if (pieza.tipo === "Peon" && Math.abs(Number(movimiento.hasta[1]) - Number(movimiento.desde[1])) === 2) {
            this.alPaso = movimiento.desde[0] + String((Number(movimiento.desde[1]) + Number(movimiento.hasta[1])) / 2);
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
