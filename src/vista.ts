import Partida, { type FinPartida } from "./partida";
import { getBoardSquares, getEventSquare, getSquare, requireElement } from "./dom";
import { renderTablero } from "./render";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

type Tema = "claro" | "oscuro";

export default class TableroUI {
    private partida: Partida;

    private botonTema: HTMLButtonElement;
    private botonDeshacer: HTMLButtonElement;
    private botonReiniciar: HTMLButtonElement;
    private botonRendirse: HTMLButtonElement;
    private botonTablas: HTMLButtonElement;

    private dialogoPromocion: HTMLDialogElement;
    private dialogoFin: HTMLDialogElement;
    private dialogoRendicion: HTMLDialogElement;
    private dialogoTablas: HTMLDialogElement;

    private finTitulo: HTMLElement;
    private finTexto: HTMLElement;
    private tablasTexto: HTMLElement;

    private resolverPromocion?: (pieza?: Pieza) => void;

    constructor(partida: Partida) {
        this.partida = partida;

        this.botonTema = requireElement<HTMLButtonElement>("tema");
        this.botonDeshacer = requireElement<HTMLButtonElement>("deshacer");
        this.botonReiniciar = requireElement<HTMLButtonElement>("reiniciar");
        this.botonRendirse = requireElement<HTMLButtonElement>("rendirse");
        this.botonTablas = requireElement<HTMLButtonElement>("tablas");

        this.dialogoPromocion = requireElement<HTMLDialogElement>("dialogo-promocion");
        this.dialogoFin = requireElement<HTMLDialogElement>("dialogo-fin");
        this.dialogoRendicion = requireElement<HTMLDialogElement>("dialogo-rendicion");
        this.dialogoTablas = requireElement<HTMLDialogElement>("dialogo-tablas");

        this.finTitulo = requireElement<HTMLElement>("fin-titulo");
        this.finTexto = requireElement<HTMLElement>("fin-texto");
        this.tablasTexto = requireElement<HTMLElement>("tablas-texto");
    }

    iniciar(): void {
        this.iniciarTema();
        this.conectarEventos();
        this.actualizar();
    }

    private conectarEventos(): void {
        getBoardSquares().forEach((casilla) => {
            casilla.addEventListener("click", (event) => void this.click(event));
        });

        this.botonTema.addEventListener("click", () => this.alternarTema());
        this.botonDeshacer.addEventListener("click", () => this.deshacer());
        this.botonReiniciar.addEventListener("click", () => this.reiniciar());
        this.botonRendirse.addEventListener("click", () => this.abrirRendicion());
        this.botonTablas.addEventListener("click", () => this.abrirOfertaTablas());

        this.dialogoPromocion.querySelectorAll<HTMLButtonElement>("[data-pieza]").forEach((boton) => {
            boton.addEventListener("click", () => this.cerrarPromocion(boton.dataset.pieza as Pieza));
        });
        requireElement<HTMLButtonElement>("promocion-cancelar")
            .addEventListener("click", () => this.cerrarPromocion());
        this.dialogoPromocion.addEventListener("cancel", (event) => {
            event.preventDefault();
            this.cerrarPromocion();
        });

        requireElement<HTMLButtonElement>("fin-reiniciar")
            .addEventListener("click", () => this.reiniciar());
        requireElement<HTMLButtonElement>("fin-cerrar")
            .addEventListener("click", () => this.dialogoFin.close());

        requireElement<HTMLButtonElement>("rendicion-cancelar")
            .addEventListener("click", () => this.dialogoRendicion.close());
        requireElement<HTMLButtonElement>("rendicion-confirmar")
            .addEventListener("click", () => this.confirmarRendicion());

        requireElement<HTMLButtonElement>("tablas-rechazar")
            .addEventListener("click", () => this.dialogoTablas.close());
        requireElement<HTMLButtonElement>("tablas-aceptar")
            .addEventListener("click", () => this.aceptarTablas());
    }

    private async click(event: MouseEvent): Promise<void> {
        const casilla = getEventSquare(event);
        if (!casilla || this.partida.terminada) {
            return;
        }

        if (this.partida.movimientos.includes(casilla.id)) {
            const promocion = this.esPromocion(casilla.id) ? await this.pedirPromocion() : undefined;
            if (this.esPromocion(casilla.id) && promocion === undefined) {
                return;
            }

            if (this.partida.mover(casilla.id, promocion) === null) {
                return;
            }

            this.actualizar();
            if (this.partida.terminada) {
                this.mostrarFin();
            }
            return;
        }

        if (this.partida.seleccionar(casilla.id)) {
            this.aplicarEstado();
        }
    }

    private esPromocion(hasta: Casilla): boolean {
        const desde = this.partida.casillaSeleccionada;
        if (!desde) {
            return false;
        }

        const pieza = this.partida.tablero.get(desde);
        return pieza?.tipo === "Peon" && (hasta[1] === "1" || hasta[1] === "8");
    }

    private pedirPromocion(): Promise<Pieza | undefined> {
        return new Promise((resolve) => {
            this.resolverPromocion = resolve;
            this.dialogoPromocion.showModal();
        });
    }

    private cerrarPromocion(pieza?: Pieza): void {
        this.dialogoPromocion.close();
        const resolver = this.resolverPromocion;
        this.resolverPromocion = undefined;
        resolver?.(pieza);
    }

    private deshacer(): void {
        if (this.partida.deshacer()) {
            this.actualizar();
        }
    }

    private reiniciar(): void {
        this.partida.reiniciar();
        if (this.dialogoFin.open) {
            this.dialogoFin.close();
        }
        this.actualizar();
    }

    private abrirRendicion(): void {
        if (!this.partida.terminada) {
            this.dialogoRendicion.showModal();
        }
    }

    private confirmarRendicion(): void {
        this.dialogoRendicion.close();
        if (this.partida.rendirse()) {
            this.actualizar();
            this.mostrarFin();
        }
    }

    private abrirOfertaTablas(): void {
        if (this.partida.terminada) {
            return;
        }

        this.tablasTexto.textContent = `¿Aceptar la oferta de tablas de ${this.lado(this.partida.turno)}?`;
        this.dialogoTablas.showModal();
    }

    private aceptarTablas(): void {
        this.dialogoTablas.close();
        if (this.partida.acordarTablas()) {
            this.actualizar();
            this.mostrarFin();
        }
    }

    private mostrarFin(): void {
        const fin = this.partida.fin;
        if (!fin) {
            return;
        }

        const [titulo, texto] = this.mensajeFin(fin);
        this.finTitulo.textContent = titulo;
        this.finTexto.textContent = texto;

        if (!this.dialogoFin.open) {
            this.dialogoFin.showModal();
        }
    }

    private mensajeFin(fin: FinPartida): [string, string] {
        switch (fin.motivo) {
            case "mate":
                return ["Jaque mate", `Ganaron ${this.lado(fin.ganador)}.`];
            case "ahogado":
                return ["Ahogado", "Tablas: el rey no tiene movimientos legales."];
            case "tablas":
                return ["Tablas", "Material insuficiente."];
            case "rendicion":
                return ["Rendición", `Se rindieron ${this.lado(fin.rendido)}. Ganaron ${this.lado(fin.ganador)}.`];
            case "tablas-acordadas":
                return ["Tablas", "Los jugadores acordaron tablas."];
        }
    }

    private lado(jugador?: Jugador): string {
        if (jugador === jugadores.blancas) {
            return "las blancas";
        }
        if (jugador === jugadores.negras) {
            return "las negras";
        }
        return "";
    }

    private actualizar(): void {
        renderTablero(this.partida.tablero);
        this.aplicarEstado();
        this.actualizarControles();
    }

    private aplicarEstado(): void {
        const clases = ["casilla--seleccionada", "casilla--destino", "casilla--captura", "casilla--ultimo", "casilla--jaque"];

        getBoardSquares().forEach((casilla) => {
            casilla.classList.remove(...clases);
        });

        const seleccionada = this.partida.casillaSeleccionada;
        if (seleccionada) {
            getSquare(seleccionada)?.classList.add("casilla--seleccionada");
        }

        this.partida.movimientos.forEach((movimiento) => {
            const casilla = getSquare(movimiento);
            if (!casilla) {
                return;
            }

            const esCaptura = this.partida.tablero.get(movimiento) !== undefined
                || this.partida.movimientosLegales.some((legal) => legal.hasta === movimiento && legal.alPaso);

            casilla.classList.add(esCaptura ? "casilla--captura" : "casilla--destino");
        });

        const ultimo = this.partida.historial[this.partida.historial.length - 1];
        if (ultimo) {
            getSquare(ultimo.desde)?.classList.add("casilla--ultimo");
            getSquare(ultimo.hasta)?.classList.add("casilla--ultimo");
        }

        if (this.partida.resultado === "jaque") {
            const rey = this.partida.tablero.rey(this.partida.turno);
            if (rey) {
                getSquare(rey)?.classList.add("casilla--jaque");
            }
        }
    }

    private actualizarControles(): void {
        const terminada = this.partida.terminada;

        this.botonDeshacer.disabled = terminada || this.partida.historial.length === 0;
        this.botonRendirse.disabled = terminada;
        this.botonTablas.disabled = terminada;
    }

    private iniciarTema(): void {
        let guardado: string | null = null;
        try {
            guardado = localStorage.getItem("chessit-tema");
        }
        catch {
            guardado = null;
        }

        const tema: Tema = guardado === "claro" || guardado === "oscuro"
            ? guardado
            : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro");

        this.aplicarTema(tema);
    }

    private alternarTema(): void {
        this.aplicarTema(document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro");
    }

    private aplicarTema(tema: Tema): void {
        document.documentElement.dataset.tema = tema;
        this.botonTema.textContent = tema === "oscuro" ? "Claro" : "Oscuro";

        try {
            localStorage.setItem("chessit-tema", tema);
        }
        catch {
            // El tema simplemente no se recuerda si el almacenamiento no está disponible.
        }
    }
}
