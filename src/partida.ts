import Board from "./board";
import Movimientos, { type Resultado } from "./movimientos";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";
import type { Movimiento } from "./domain/movimiento";

interface Instantanea {
    tablero: Board;
    turno: Jugador;
    contador50: number;
    clave: string;
}

export type MotivoFin = "mate" | "ahogado" | "tablas" | "rendicion" | "tablas-acordadas" | "tiempo";

export interface FinPartida {
    motivo: MotivoFin;
    ganador?: Jugador;
    rendido?: Jugador;
}

function oponente(jugador: Jugador): Jugador {
    return jugador === jugadores.blancas ? jugadores.negras : jugadores.blancas;
}

export default class Partida {
    private tableroActual: Board;
    private turnoActual: Jugador;
    private seleccionada?: Casilla;
    private movimientosPosibles: Movimiento[];
    private movimientosJugados: Movimiento[];
    private instantaneas: Instantanea[];
    private resultadoActual: Resultado;
    private contador50: number;
    private finManual?: "rendicion" | "tablas-acordadas" | "tiempo";
    private jugadorRendido?: Jugador;

    constructor(tablero: Board = Board.inicial(), turno: Jugador = jugadores.blancas, contador50: number = 0) {
        this.tableroActual = tablero;
        this.turnoActual = turno;
        this.movimientosPosibles = [];
        this.movimientosJugados = [];
        this.instantaneas = [];
        this.contador50 = contador50;
        this.resultadoActual = this.calcularResultado();
    }

    get tablero(): Board {
        return this.tableroActual;
    }

    get turno(): Jugador {
        return this.turnoActual;
    }

    get casillaSeleccionada(): Casilla | undefined {
        return this.seleccionada;
    }

    get movimientos(): readonly Casilla[] {
        return [...new Set(this.movimientosPosibles.map((movimiento) => movimiento.hasta))];
    }

    get movimientosLegales(): readonly Movimiento[] {
        return this.movimientosPosibles;
    }

    get historial(): readonly Movimiento[] {
        return this.movimientosJugados;
    }

    get resultado(): Resultado {
        return this.resultadoActual;
    }

    get terminada(): boolean {
        return this.fin !== null;
    }

    get fin(): FinPartida | null {
        if (this.finManual === "rendicion" && this.jugadorRendido !== undefined) {
            return { motivo: "rendicion", rendido: this.jugadorRendido, ganador: oponente(this.jugadorRendido) };
        }

        if (this.finManual === "tiempo" && this.jugadorRendido !== undefined) {
            return { motivo: "tiempo", rendido: this.jugadorRendido, ganador: oponente(this.jugadorRendido) };
        }

        if (this.finManual === "tablas-acordadas") {
            return { motivo: "tablas-acordadas" };
        }

        switch (this.resultadoActual) {
            case "mate": return { motivo: "mate", ganador: oponente(this.turnoActual) };
            case "ahogado": return { motivo: "ahogado" };
            case "tablas": return { motivo: "tablas" };
            default: return null;
        }
    }

    rendirse(): boolean {
        if (this.terminada) {
            return false;
        }

        this.finManual = "rendicion";
        this.jugadorRendido = this.turnoActual;
        return true;
    }

    acordarTablas(): boolean {
        if (this.terminada) {
            return false;
        }

        this.finManual = "tablas-acordadas";
        return true;
    }

    agotarTiempo(jugador: Jugador): boolean {
        if (this.terminada) {
            return false;
        }

        this.finManual = "tiempo";
        this.jugadorRendido = jugador;
        return true;
    }

    seleccionar(casilla: Casilla): boolean {
        if (this.terminada) {
            return false;
        }

        const pieza = this.tableroActual.get(casilla);
        if (!pieza || pieza.jugador !== this.turnoActual) {
            return false;
        }

        this.seleccionada = casilla;
        this.movimientosPosibles = new Movimientos(this.turnoActual, this.tableroActual)
            .obtenerMovimientos(pieza.tipo, casilla);

        return true;
    }

    mover(hasta: Casilla, promocion?: Pieza): Resultado | null {
        if (this.terminada || this.seleccionada === undefined) {
            return null;
        }

        const candidatos = this.movimientosPosibles.filter((movimiento) => movimiento.hasta === hasta);
        const movimiento = promocion
            ? candidatos.find((candidato) => candidato.promocion === promocion)
            : candidatos.find((candidato) => candidato.promocion === undefined)
                ?? candidatos.find((candidato) => candidato.promocion === "Reina")
                ?? candidatos[0];

        if (!movimiento) {
            return null;
        }

        const pieza = this.tableroActual.get(movimiento.desde);
        const capturada = this.tableroActual.get(movimiento.hasta);

        this.instantaneas.push({
            tablero: this.tableroActual.clonar(),
            turno: this.turnoActual,
            contador50: this.contador50,
            clave: this.clave(this.tableroActual, this.turnoActual)
        });
        this.movimientosJugados.push(movimiento);

        this.tableroActual.mover(movimiento);
        this.turnoActual = this.turnoActual === jugadores.blancas ? jugadores.negras : jugadores.blancas;

        if (pieza?.tipo === "Peon" || capturada !== undefined || movimiento.alPaso) {
            this.contador50 = 0;
        }
        else {
            this.contador50++;
        }

        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.resultadoActual = this.calcularResultado();

        return this.resultadoActual;
    }

    deshacer(): boolean {
        const anterior = this.instantaneas.pop();
        if (!anterior) {
            return false;
        }

        this.tableroActual = anterior.tablero;
        this.turnoActual = anterior.turno;
        this.contador50 = anterior.contador50;
        this.movimientosJugados.pop();
        this.finManual = undefined;
        this.jugadorRendido = undefined;
        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.resultadoActual = this.calcularResultado();

        return true;
    }

    reiniciar(): void {
        this.tableroActual = Board.inicial();
        this.turnoActual = jugadores.blancas;
        this.seleccionada = undefined;
        this.movimientosPosibles = [];
        this.movimientosJugados = [];
        this.instantaneas = [];
        this.contador50 = 0;
        this.resultadoActual = "normal";
        this.finManual = undefined;
        this.jugadorRendido = undefined;
    }

    private calcularResultado(): Resultado {
        const resultado = new Movimientos(this.turnoActual, this.tableroActual)
            .resultado(this.tableroActual, this.turnoActual);

        if (resultado === "mate" || resultado === "ahogado" || resultado === "tablas") {
            return resultado;
        }

        if (this.contador50 >= 100) {
            return "tablas";
        }

        if (this.hayRepeticion()) {
            return "tablas";
        }

        return resultado;
    }

    private hayRepeticion(): boolean {
        const clave = this.clave(this.tableroActual, this.turnoActual);
        return this.instantaneas.filter((instantanea) => instantanea.clave === clave).length >= 2;
    }

    private clave(tablero: Board, turno: Jugador): string {
        const piezas = tablero.piezas()
            .sort((a, b) => a.casilla.localeCompare(b.casilla))
            .map(({ casilla, pieza }) => `${casilla}:${pieza.jugador}:${pieza.tipo}`)
            .join("|");

        const derechos = tablero.derechosEnroque;
        const enroque = [
            derechos[jugadores.blancas].corto ? "K" : "",
            derechos[jugadores.blancas].largo ? "Q" : "",
            derechos[jugadores.negras].corto ? "k" : "",
            derechos[jugadores.negras].largo ? "q" : ""
        ].join("") || "-";

        return `${piezas} ${turno} ${enroque} ${this.alPasoRelevante(tablero, turno)}`;
    }

    private alPasoRelevante(tablero: Board, turno: Jugador): string {
        const alPaso = tablero.casillaAlPaso;
        if (!alPaso) {
            return "-";
        }

        const columna = alPaso.charCodeAt(0);
        const fila = Number(alPaso[1]);
        const filaPeon = turno === jugadores.blancas ? fila - 1 : fila + 1;
        const candidatas = [
            String.fromCharCode(columna - 1) + filaPeon,
            String.fromCharCode(columna + 1) + filaPeon
        ];

        const relevante = candidatas.some((casilla) => {
            const pieza = tablero.get(casilla);
            return pieza?.tipo === "Peon" && pieza.jugador === turno;
        });

        return relevante ? alPaso : "-";
    }
}
