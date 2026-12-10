import Partida, { type FinPartida } from "./partida";
import { getBoardSquares, getEventSquare, getSquare, requireElement } from "./dom";
import { renderTablero } from "./render";
import { elegirMovimiento } from "./ia";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";
import type { Movimiento } from "./domain/movimiento";

type Tema = "claro" | "oscuro";

type PresetReloj = "sin-reloj" | "bullet-1-0" | "blitz-3-2" | "rapid-10-0" | "rapid-10-5" | "personalizado";
type ModoOponente = "humano" | "computadora";

interface ConfiguracionReloj {
    sinReloj: boolean;
    minutos: number;
    incremento: number;
}

interface NotaAjedrez {
    etiqueta: string;
    titulo: string;
    texto: string;
}

const NOMBRES_PIEZAS: Record<Pieza, string> = {
    Peon: "Peón",
    Torre: "Torre",
    Caballo: "Caballo",
    Alfil: "Alfil",
    Reina: "Reina",
    Rey: "Rey"
};

const LETRA_PIEZA: Record<Pieza, string> = {
    Peon: "",
    Torre: "T",
    Caballo: "C",
    Alfil: "A",
    Reina: "D",
    Rey: "R"
};

const APERTURAS: Array<{ secuencia: string[]; nota: NotaAjedrez }> = [
    {
        secuencia: ["e2–e4", "e7–e5", "g1–f3", "b8–c6", "f1–b5"],
        nota: { etiqueta: "APERTURA", titulo: "Ruy López", texto: "Una de las aperturas más clásicas. Las blancas presionan el caballo que defiende el peón central y buscan ventaja a largo plazo." }
    },
    {
        secuencia: ["e2–e4", "e7–e5", "g1–f3", "b8–c6", "f1–c4"],
        nota: { etiqueta: "APERTURA", titulo: "Apertura Italiana", texto: "El alfil apunta a f7, el punto más vulnerable de las negras. Es una apertura natural para aprender desarrollo y ataque." }
    },
    {
        secuencia: ["e2–e4", "c7–c5"],
        nota: { etiqueta: "APERTURA", titulo: "Defensa Siciliana", texto: "Las negras responden al centro de forma asimétrica. Es una defensa ambiciosa que busca desequilibrar la partida desde el inicio." }
    },
    {
        secuencia: ["e2–e4", "e7–e6"],
        nota: { etiqueta: "APERTURA", titulo: "Defensa Francesa", texto: "Las negras ceden espacio a cambio de una estructura sólida. El peón de e6 prepara d5 para desafiar el centro blanco." }
    },
    {
        secuencia: ["e2–e4", "c7–c6"],
        nota: { etiqueta: "APERTURA", titulo: "Defensa Caro-Kann", texto: "Una defensa firme y paciente. Las negras preparan d5 sin bloquear el alfil de c8, buscando una posición sana." }
    },
    {
        secuencia: ["d2–d4", "d7–d5", "c2–c4"],
        nota: { etiqueta: "APERTURA", titulo: "Gambito de Dama", texto: "Las blancas ofrecen un peón lateral para ganar control del centro. El objetivo no es conservarlo, sino dominar el juego." }
    },
    {
        secuencia: ["d2–d4", "g8–f6", "c2–c4", "g7–g6"],
        nota: { etiqueta: "APERTURA", titulo: "Defensa India de Rey", texto: "Las negras permiten el centro blanco para atacarlo después con piezas y rupturas de peón. Es una lucha de planes opuestos." }
    },
    {
        secuencia: ["d2–d4", "d7–d5", "g1–f3"],
        nota: { etiqueta: "APERTURA", titulo: "Sistema Londres", texto: "Un esquema sólido y flexible. Las blancas desarrollan piezas con calma, apuntando a una estructura confiable antes de atacar." }
    },
    {
        secuencia: ["c2–c4"],
        nota: { etiqueta: "APERTURA", titulo: "Apertura Inglesa", texto: "Un comienzo de flanco que controla d5 desde lejos. La partida puede tomar caminos cerrados o muy dinámicos." }
    },
    {
        secuencia: ["e2–e4", "e7–e5"],
        nota: { etiqueta: "APERTURA", titulo: "Juego Abierto", texto: "Ambos peones centrales se enfrentan. Los juegos abiertos suelen traer desarrollo rápido y tácticas tempranas." }
    },
    {
        secuencia: ["d2–d4", "d7–d5"],
        nota: { etiqueta: "APERTURA", titulo: "Juego Cerrado", texto: "El centro queda más estable. Las maniobras lentas, la estructura de peones y los planes a largo plazo ganan protagonismo." }
    },
    {
        secuencia: ["g1–f3"],
        nota: { etiqueta: "APERTURA", titulo: "Apertura Réti", texto: "El caballo se desarrolla antes de definir el centro. Las blancas mantienen flexibilidad y pueden presionar desde los flancos." }
    },
    {
        secuencia: ["e2–e4"],
        nota: { etiqueta: "APERTURA", titulo: "Apertura de Rey", texto: "1.e4 ocupa el centro y abre líneas para la dama y el alfil. Es el inicio más popular y directo." }
    },
    {
        secuencia: ["d2–d4"],
        nota: { etiqueta: "APERTURA", titulo: "Apertura de Dama", texto: "1.d4 controla el centro con apoyo del peón de c2. Suele conducir a posiciones estratégicas y sólidas." }
    }
];

const NOTAS_GENERALES: NotaAjedrez[] = [
    { etiqueta: "MOVIMIENTO", titulo: "El caballo salta", texto: "El caballo es la única pieza que puede saltar sobre otras. Su movimiento en “L” lo hace peligroso en posiciones cerradas." },
    { etiqueta: "FIGURA", titulo: "José Raúl Capablanca", texto: "Campeón mundial cubano (1921–1927), famoso por su claridad. Su estilo parecía simple, pero escondía una comprensión profunda." },
    { etiqueta: "PARTIDA", titulo: "La Inmortal (1851)", texto: "Anderssen derrotó a Kieseritzky sacrificando piezas con brillantez. Es una joya de la era romántica del ajedrez." },
    { etiqueta: "MOVIMIENTO", titulo: "El poder del alfil", texto: "El alfil domina diagonales completas. Una pareja de alfiles puede ser muy fuerte en posiciones abiertas." },
    { etiqueta: "FIGURA", titulo: "Garry Kasparov", texto: "Campeón mundial de 1985 a 2000 y referente del ajedrez moderno. Su preparación y energía cambiaron la forma de competir." },
    { etiqueta: "PARTIDA", titulo: "Kasparov vs. Deep Blue (1997)", texto: "La victoria de Deep Blue marcó un hito: por primera vez una máquina venció a un campeón mundial en un match." },
    { etiqueta: "MOVIMIENTO", titulo: "La torre necesita columnas", texto: "Las torres brillan en columnas abiertas. Duplicarlas en una misma columna puede multiplicar la presión." },
    { etiqueta: "FIGURA", titulo: "Bobby Fischer", texto: "Campeón mundial en 1972, llevó el ajedrez a la cultura popular. Su precisión y estudio del juego lo convirtieron en leyenda." },
    { etiqueta: "PARTIDA", titulo: "Fischer vs. Spassky (1972)", texto: "El “match del siglo” en Reikiavik convirtió al ajedrez en un fenómeno global durante la Guerra Fría." },
    { etiqueta: "MOVIMIENTO", titulo: "El peón decide finales", texto: "Cada peón define la estructura. Avanza solo hacia adelante, pero puede coronar y cambiar la partida por completo." },
    { etiqueta: "FIGURA", titulo: "Judit Polgár", texto: "La jugadora más fuerte de la historia. Compitió en la élite mundial absoluta y venció a varios campeones del mundo." },
    { etiqueta: "PARTIDA", titulo: "La Partida de la Ópera (1858)", texto: "Paul Morphy, en una logia de ópera en París, mostró cómo el desarrollo rápido y la iniciativa pueden decidir una partida." },
    { etiqueta: "MOVIMIENTO", titulo: "El rey en el final", texto: "En el final, el rey deja de esconderse y se vuelve una pieza activa. Acercarlo al centro puede ser decisivo." },
    { etiqueta: "FIGURA", titulo: "Magnus Carlsen", texto: "Campeón mundial desde 2013, conocido por exprimir ventajas mínimas. Demuestra que casi cualquier posición tiene vida." },
    { etiqueta: "ESTRATEGIA", titulo: "Controla el centro", texto: "Las casillas d4, e4, d5 y e5 son el corazón del tablero. Quien las controla suele tener más movilidad y opciones." },
    { etiqueta: "FIGURA", titulo: "Mijaíl Tal", texto: "El “Mago de Riga”, campeón mundial en 1960. Sus sacrificios creativos y ataques inesperados hicieron del riesgo un arte." },
    { etiqueta: "MOVIMIENTO", titulo: "La dama: fuerza y cuidado", texto: "La dama combina torre y alfil, pero sacarla demasiado pronto puede exponerla. Su poder funciona mejor con apoyo." },
    { etiqueta: "PARTIDA", titulo: "La Siempreviva (1852)", texto: "Anderssen creó otra obra maestra con sacrificios elegantes y un ataque final inolvidable. Una joya romántica." },
    { etiqueta: "ESTRATEGIA", titulo: "Desarrolla tus piezas", texto: "Mover la misma pieza muchas veces en la apertura suele regalar tiempo. Desarrollar rápido y enrocar pone al rey a salvo." },
    { etiqueta: "FIGURA", titulo: "Vera Menchik", texto: "Primera campeona mundial femenina (1927) y pionera en torneos de élite. Abrió camino en una época difícil para las mujeres en ajedrez." },
    { etiqueta: "MOVIMIENTO", titulo: "El enroque", texto: "El enroque protege al rey y activa la torre en un solo movimiento. Es una de las jugadas más importantes para la seguridad." },
    { etiqueta: "PARTIDA", titulo: "Una nueva era", texto: "Tras Deep Blue, motores y humanos empezaron a colaborar. Hoy el análisis por computadora forma parte del entrenamiento." },
    { etiqueta: "ESTRATEGIA", titulo: "Piensa en planes", texto: "Un buen movimiento responde a una idea: mejorar una pieza, abrir una columna, crear debilidad o proteger al rey." },
    { etiqueta: "FIGURA", titulo: "Paul Morphy", texto: "Genio del siglo XIX. Entendía el desarrollo y la iniciativa antes de que la teoría moderna existiera. Su juego aún se estudia." }
];

const PRESETS: Record<Exclude<PresetReloj, "personalizado">, ConfiguracionReloj> = {
    "sin-reloj": { sinReloj: true, minutos: 10, incremento: 0 },
    "bullet-1-0": { sinReloj: false, minutos: 1, incremento: 0 },
    "blitz-3-2": { sinReloj: false, minutos: 3, incremento: 2 },
    "rapid-10-0": { sinReloj: false, minutos: 10, incremento: 0 },
    "rapid-10-5": { sinReloj: false, minutos: 10, incremento: 5 }
};

const CONFIGURACION_INICIAL: ConfiguracionReloj = { ...PRESETS["sin-reloj"] };
const PROFUNDIDAD_IA = 3;

export default class TableroUI {
    private partida: Partida;

    private botonTema: HTMLButtonElement;
    private textoTema: HTMLElement;
    private botonDeshacer: HTMLButtonElement;
    private botonReiniciar: HTMLButtonElement;
    private botonRendirse: HTMLButtonElement;
    private botonTablas: HTMLButtonElement;
    private botonIniciarPartida: HTMLButtonElement;
    private selectPreset: HTMLSelectElement;
    private selectOponente: HTMLSelectElement;
    private selectLado: HTMLSelectElement;
    private campoLado: HTMLElement;
    private inputTiempo: HTMLInputElement;
    private inputIncremento: HTMLInputElement;

    private dialogoPromocion: HTMLDialogElement;
    private dialogoFin: HTMLDialogElement;
    private dialogoRendicion: HTMLDialogElement;
    private dialogoTablas: HTMLDialogElement;

    private finTitulo: HTMLElement;
    private finTexto: HTMLElement;
    private tablasTexto: HTMLElement;
    private turnoTexto: HTMLElement;
    private historial: HTMLElement;
    private capturasBlancas: HTMLElement;
    private capturasNegras: HTMLElement;
    private notaEtiqueta: HTMLElement;
    private notaTitulo: HTMLElement;
    private notaTexto: HTMLElement;
    private relojBlancas: HTMLElement;
    private relojNegras: HTMLElement;
    private subtituloBlancas: HTMLElement;
    private subtituloNegras: HTMLElement;

    private resolverPromocion?: (pieza?: Pieza) => void;
    private configuracion: ConfiguracionReloj = { ...CONFIGURACION_INICIAL };
    private tiemposRestantes: Record<Jugador, number>;
    private relojActivo: Jugador | null;
    private ultimoTick = 0;
    private intervaloReloj?: number;
    private pausadoPorDialogo = false;
    private historialRelojes: Array<{ tiempos: Record<Jugador, number>; relojActivo: Jugador | null }> = [];

    private modoOponente: ModoOponente = "humano";
    private ladoHumano: Jugador = jugadores.blancas;
    private pensando = false;
    private turnoIAProgramado = 0;

    constructor(partida: Partida) {
        this.partida = partida;

        this.botonTema = requireElement<HTMLButtonElement>("tema");
        this.textoTema = requireElement<HTMLElement>("tema-texto");
        this.botonDeshacer = requireElement<HTMLButtonElement>("deshacer");
        this.botonReiniciar = requireElement<HTMLButtonElement>("reiniciar");
        this.botonRendirse = requireElement<HTMLButtonElement>("rendirse");
        this.botonTablas = requireElement<HTMLButtonElement>("tablas");
        this.botonIniciarPartida = requireElement<HTMLButtonElement>("iniciar-partida");
        this.selectPreset = requireElement<HTMLSelectElement>("preset-tiempo");
        this.selectOponente = requireElement<HTMLSelectElement>("modo-oponente");
        this.selectLado = requireElement<HTMLSelectElement>("lado-humano");
        this.campoLado = requireElement<HTMLElement>("campo-lado-humano");
        this.inputTiempo = requireElement<HTMLInputElement>("tiempo-minutos");
        this.inputIncremento = requireElement<HTMLInputElement>("incremento-segundos");

        this.dialogoPromocion = requireElement<HTMLDialogElement>("dialogo-promocion");
        this.dialogoFin = requireElement<HTMLDialogElement>("dialogo-fin");
        this.dialogoRendicion = requireElement<HTMLDialogElement>("dialogo-rendicion");
        this.dialogoTablas = requireElement<HTMLDialogElement>("dialogo-tablas");

        this.finTitulo = requireElement<HTMLElement>("fin-titulo");
        this.finTexto = requireElement<HTMLElement>("fin-texto");
        this.tablasTexto = requireElement<HTMLElement>("tablas-texto");
        this.turnoTexto = requireElement<HTMLElement>("turno-texto");
        this.historial = requireElement<HTMLElement>("historial");
        this.capturasBlancas = requireElement<HTMLElement>("capturas-blancas");
        this.capturasNegras = requireElement<HTMLElement>("capturas-negras");
        this.notaEtiqueta = requireElement<HTMLElement>("nota-etiqueta");
        this.notaTitulo = requireElement<HTMLElement>("nota-titulo");
        this.notaTexto = requireElement<HTMLElement>("nota-texto");
        this.relojBlancas = requireElement<HTMLElement>("reloj-blancas");
        this.relojNegras = requireElement<HTMLElement>("reloj-negras");
        this.subtituloBlancas = requireElement<HTMLElement>("subtitulo-blancas");
        this.subtituloNegras = requireElement<HTMLElement>("subtitulo-negras");

        this.tiemposRestantes = this.crearTiemposIniciales();
        this.relojActivo = null;
    }

    iniciar(): void {
        this.iniciarTema();
        this.aplicarPreset("sin-reloj");
        this.actualizarOpcionesOponente();
        this.conectarEventos();
        this.actualizar();
        this.iniciarReloj();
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
        this.botonIniciarPartida.addEventListener("click", () => this.iniciarPartida());

        this.selectPreset.addEventListener("change", () => this.aplicarPreset(this.selectPreset.value as PresetReloj));
        this.selectOponente.addEventListener("change", () => this.actualizarOpcionesOponente());
        this.inputTiempo.addEventListener("input", () => this.marcarPersonalizado());
        this.inputIncremento.addEventListener("input", () => this.marcarPersonalizado());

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

    private esTurnoHumano(): boolean {
        if (this.partida.terminada) {
            return false;
        }

        return this.modoOponente === "humano" || this.partida.turno === this.ladoHumano;
    }

    private ladoComputadora(): Jugador {
        return this.ladoHumano === jugadores.blancas ? jugadores.negras : jugadores.blancas;
    }

    private async click(event: MouseEvent): Promise<void> {
        const casilla = getEventSquare(event);
        if (!casilla || this.partida.terminada || this.pensando || !this.esTurnoHumano()) {
            return;
        }

        if (this.partida.movimientos.includes(casilla.id)) {
            const jugadorQueMueve = this.partida.turno;
            const promocion = this.esPromocion(casilla.id) ? await this.pedirPromocion(jugadorQueMueve) : undefined;
            if (this.esPromocion(casilla.id) && promocion === undefined) {
                return;
            }

            this.historialRelojes.push({
                tiempos: { ...this.tiemposRestantes },
                relojActivo: this.relojActivo
            });

            if (this.partida.mover(casilla.id, promocion) === null) {
                this.historialRelojes.pop();
                return;
            }

            this.aplicarIncremento(jugadorQueMueve);
            this.actualizar();
            this.sincronizarRelojTrasJugada();
            if (this.partida.terminada) {
                this.mostrarFin();
            }
            else {
                this.programarMovimientoIA();
            }
            return;
        }

        if (this.partida.seleccionar(casilla.id)) {
            this.aplicarEstado();
        }
    }

    private programarMovimientoIA(): void {
        if (this.modoOponente !== "computadora" || this.partida.terminada || this.esTurnoHumano() || this.pensando) {
            return;
        }

        this.pensando = true;
        this.actualizarTurno();
        this.actualizarControles();

        const turnoProgramado = ++this.turnoIAProgramado;
        window.setTimeout(() => {
            if (turnoProgramado !== this.turnoIAProgramado) {
                return;
            }

            this.ejecutarMovimientoIA(turnoProgramado);
        }, 180);
    }

    private ejecutarMovimientoIA(turnoProgramado: number): void {
        if (turnoProgramado !== this.turnoIAProgramado) {
            return;
        }

        if (this.modoOponente !== "computadora" || this.partida.terminada || this.esTurnoHumano()) {
            this.pensando = false;
            this.actualizarTurno();
            this.actualizarControles();
            return;
        }

        const movimiento = elegirMovimiento(this.partida.tablero, this.partida.turno, PROFUNDIDAD_IA);
        if (!movimiento) {
            this.pensando = false;
            this.actualizarTurno();
            this.actualizarControles();
            return;
        }

        const jugadorQueMueve = this.partida.turno;

        if (!this.partida.seleccionar(movimiento.desde)) {
            this.pensando = false;
            this.actualizarTurno();
            this.actualizarControles();
            return;
        }

        this.historialRelojes.push({
            tiempos: { ...this.tiemposRestantes },
            relojActivo: this.relojActivo
        });

        if (this.partida.mover(movimiento.hasta, movimiento.promocion) === null) {
            this.historialRelojes.pop();
            this.pensando = false;
            this.actualizarTurno();
            this.actualizarControles();
            return;
        }

        this.aplicarIncremento(jugadorQueMueve);
        this.pensando = false;
        this.actualizar();
        this.sincronizarRelojTrasJugada();

        if (this.partida.terminada) {
            this.mostrarFin();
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

    private pedirPromocion(jugador: Jugador): Promise<Pieza | undefined> {
        this.dialogoPromocion.querySelectorAll<HTMLElement>("[data-pieza][data-jugador]").forEach((icono) => {
            icono.dataset.jugador = String(jugador);
        });

        this.pausadoPorDialogo = true;
        this.ultimoTick = Date.now();
        return new Promise((resolve) => {
            this.resolverPromocion = resolve;
            this.dialogoPromocion.showModal();
        });
    }

    private cerrarPromocion(pieza?: Pieza): void {
        this.dialogoPromocion.close();
        this.pausadoPorDialogo = false;
        this.ultimoTick = Date.now();
        const resolver = this.resolverPromocion;
        this.resolverPromocion = undefined;
        resolver?.(pieza);
    }

    private deshacer(): void {
        if (this.pensando) {
            return;
        }

        if (this.partida.deshacer()) {
            this.turnoIAProgramado++;
            this.pensando = false;
            const relojAnterior = this.historialRelojes.pop();
            if (relojAnterior) {
                this.tiemposRestantes = { ...relojAnterior.tiempos };
                this.relojActivo = relojAnterior.relojActivo;
                this.ultimoTick = Date.now();
            }
            if (this.dialogoFin.open) {
                this.dialogoFin.close();
            }
            this.actualizar();
            // Nota: al deshacer una sola jugada en modo computadora puede quedar turno de la IA;
            // en ese caso la IA responderá de inmediato (comportamiento intencional: deshacer = 1 jugada).
            this.programarMovimientoIA();
        }
    }

    private reiniciar(): void {
        this.turnoIAProgramado++;
        this.pensando = false;
        this.partida.reiniciar();
        if (this.dialogoFin.open) {
            this.dialogoFin.close();
        }
        this.reiniciarRelojes();
        this.actualizar();
        this.programarMovimientoIA();
    }

    private iniciarPartida(): void {
        this.configuracion = this.leerConfiguracion();
        this.modoOponente = this.selectOponente.value === "computadora" ? "computadora" : "humano";
        const lado = this.selectLado.value;
        this.ladoHumano = lado === "1" ? jugadores.negras : jugadores.blancas;
        this.turnoIAProgramado++;
        this.pensando = false;
        this.partida.reiniciar();
        if (this.dialogoFin.open) {
            this.dialogoFin.close();
        }
        this.reiniciarRelojes();
        this.actualizar();
        this.programarMovimientoIA();
    }

    private abrirRendicion(): void {
        if (!this.partida.terminada && !this.pensando) {
            this.dialogoRendicion.showModal();
        }
    }

    private confirmarRendicion(): void {
        this.dialogoRendicion.close();
        this.turnoIAProgramado++;
        this.pensando = false;
        if (this.partida.rendirse()) {
            this.actualizar();
            this.detenerReloj();
            this.actualizarRelojes();
            this.mostrarFin();
        }
    }

    private abrirOfertaTablas(): void {
        if (this.partida.terminada || this.pensando) {
            return;
        }

        this.tablasTexto.textContent = `¿Aceptar la oferta de tablas de ${this.lado(this.partida.turno)}?`;
        this.dialogoTablas.showModal();
    }

    private aceptarTablas(): void {
        this.dialogoTablas.close();
        this.turnoIAProgramado++;
        this.pensando = false;
        if (this.partida.acordarTablas()) {
            this.actualizar();
            this.detenerReloj();
            this.actualizarRelojes();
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
                return ["Tablas", "La partida terminó en tablas."];
            case "rendicion":
                return ["Rendición", `Se rindieron ${this.lado(fin.rendido)}. Ganaron ${this.lado(fin.ganador)}.`];
            case "tablas-acordadas":
                return ["Tablas", "Los jugadores acordaron tablas."];
            case "tiempo":
                return ["Tiempo agotado", `Se acabó el tiempo de ${this.lado(fin.rendido)}. Ganaron ${this.lado(fin.ganador)}.`];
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
        this.actualizarTurno();
        this.actualizarJugadores();
        this.actualizarHistorial();
        this.actualizarCapturas();
        this.actualizarNota();
        this.actualizarRelojes();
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

        this.botonDeshacer.disabled = terminada || this.partida.historial.length === 0 || this.pensando;
        this.botonRendirse.disabled = terminada || this.pensando;
        this.botonTablas.disabled = terminada || this.pensando;
    }

    private actualizarTurno(): void {
        if (this.partida.terminada && this.partida.fin) {
            this.turnoTexto.textContent = this.textoFinCorto(this.partida.fin);
            return;
        }

        const turno = this.partida.turno === jugadores.blancas ? "Blancas" : "Negras";
        if (this.pensando) {
            this.turnoTexto.textContent = `Turno: ${turno} · Pensando...`;
            return;
        }

        const jaque = this.partida.resultado === "jaque" ? " · Jaque" : "";
        this.turnoTexto.textContent = `Turno: ${turno}${jaque}`;
    }

    private actualizarJugadores(): void {
        if (this.modoOponente !== "computadora") {
            this.subtituloBlancas.textContent = "Jugador";
            this.subtituloNegras.textContent = "Jugador";
            return;
        }

        const ladoCpu = this.ladoComputadora();
        this.subtituloBlancas.textContent = ladoCpu === jugadores.blancas ? "Computadora" : "Tú";
        this.subtituloNegras.textContent = ladoCpu === jugadores.negras ? "Computadora" : "Tú";
    }

    private textoFinCorto(fin: FinPartida): string {
        switch (fin.motivo) {
            case "mate":
                return `Jaque mate · Ganaron ${fin.ganador === jugadores.blancas ? "las blancas" : "las negras"}`;
            case "ahogado":
                return "Tablas por ahogado";
            case "tablas":
                return "Partida en tablas";
            case "rendicion":
                return `Rendición · Ganaron ${fin.ganador === jugadores.blancas ? "las blancas" : "las negras"}`;
            case "tablas-acordadas":
                return "Tablas acordadas";
            case "tiempo":
                return `Tiempo · Ganaron ${fin.ganador === jugadores.blancas ? "las blancas" : "las negras"}`;
        }
    }

    private actualizarHistorial(): void {
        const movimientos = this.partida.historial;
        if (movimientos.length === 0) {
            this.historial.innerHTML = '<p class="panel__historial-vacio">La partida está por comenzar.</p>';
            return;
        }

        const filas: string[] = [];
        for (let i = 0; i < movimientos.length; i += 2) {
            const numero = Math.floor(i / 2) + 1;
            const blanca = this.notacion(movimientos[i]);
            const negra = movimientos[i + 1] ? this.notacion(movimientos[i + 1]) : "";
            const ultimaBlanca = i === movimientos.length - 1;
            const ultimaNegra = i + 1 === movimientos.length - 1;

            filas.push(
                '<li class="panel__historial-item">' +
                    '<span class="panel__historial-numero">' + numero + '.</span>' +
                    '<span class="panel__historial-jugada' + (ultimaBlanca ? ' panel__historial-jugada--ultima' : '') + '">' + blanca + '</span>' +
                    '<span class="panel__historial-jugada' + (ultimaNegra ? ' panel__historial-jugada--ultima' : '') + '">' + negra + '</span>' +
                '</li>'
            );
        }

        this.historial.innerHTML = '<ol class="panel__historial-lista">' + filas.join("") + '</ol>';
        this.historial.scrollTop = this.historial.scrollHeight;
    }

    private notacion(movimiento: Movimiento): string {
        if (movimiento.enroque === "corto") {
            return "O-O";
        }
        if (movimiento.enroque === "largo") {
            return "O-O-O";
        }

        const promo = movimiento.promocion ? "=" + LETRA_PIEZA[movimiento.promocion] : "";
        return movimiento.desde + "–" + movimiento.hasta + promo;
    }

    private actualizarCapturas(): void {
        const capturadas = this.calcularCapturas();
        this.renderCapturas(this.capturasBlancas, capturadas[jugadores.blancas], jugadores.blancas);
        this.renderCapturas(this.capturasNegras, capturadas[jugadores.negras], jugadores.negras);
    }

    private calcularCapturas(): Record<Jugador, Pieza[]> {
        const inicial: Record<Pieza, number> = {
            Peon: 8,
            Caballo: 2,
            Alfil: 2,
            Torre: 2,
            Reina: 1,
            Rey: 1
        };

        const restantes: Record<Jugador, Record<Pieza, number>> = {
            [jugadores.blancas]: { ...inicial },
            [jugadores.negras]: { ...inicial }
        };

        this.partida.tablero.piezas().forEach(({ pieza }) => {
            restantes[pieza.jugador][pieza.tipo] = Math.max(0, restantes[pieza.jugador][pieza.tipo] - 1);
        });

        const orden: Pieza[] = ["Reina", "Torre", "Alfil", "Caballo", "Peon"];

        const resultado: Record<Jugador, Pieza[]> = {
            [jugadores.blancas]: [],
            [jugadores.negras]: []
        };

        (Object.values(jugadores) as Jugador[]).forEach((jugador) => {
            orden.forEach((tipo) => {
                for (let i = 0; i < restantes[jugador][tipo]; i++) {
                    resultado[jugador].push(tipo);
                }
            });
        });

        return resultado;
    }

    private renderCapturas(contenedor: HTMLElement, piezas: Pieza[], jugador: Jugador): void {
        if (piezas.length === 0) {
            contenedor.innerHTML = '<span class="panel__capturas-vacio">—</span>';
            return;
        }

        contenedor.innerHTML = piezas.map((tipo) =>
            '<span class="pieza panel__captura" data-pieza="' + tipo + '" data-jugador="' + jugador + '" aria-label="' + NOMBRES_PIEZAS[tipo] + '" title="' + NOMBRES_PIEZAS[tipo] + '"></span>'
        ).join("");
    }

    private actualizarNota(): void {
        const nota = this.obtenerNota();
        this.notaEtiqueta.textContent = nota.etiqueta;
        this.notaTitulo.textContent = nota.titulo;
        this.notaTexto.textContent = nota.texto;
    }

    private obtenerNota(): NotaAjedrez {
        const historial = this.partida.historial;

        if (historial.length === 0) {
            if (this.modoOponente === "computadora") {
                const ladoCpu = this.ladoComputadora();
                const lado = ladoCpu === jugadores.blancas ? "blancas" : "negras";
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Contra la computadora",
                    texto: `Juegas con ${this.lado(this.ladoHumano)}. La computadora lleva las ${lado} y calcula 3 jugadas por delante.`
                };
            }
            return {
                etiqueta: "APERTURA",
                titulo: "El primer movimiento",
                texto: "Las blancas abren la partida. Controlar el centro con peones o piezas da espacio y libertad para el resto del juego."
            };
        }

        const ultimo = historial[historial.length - 1];

        if (this.partida.terminada && this.partida.fin) {
            return this.notaFinal(this.partida.fin);
        }

        if (ultimo.promocion) {
            return {
                etiqueta: "MOVIMIENTO",
                titulo: "Promoción",
                texto: "Un peón llegó al otro extremo del tablero y se transformó en una pieza mayor. La promoción puede decidir la partida."
            };
        }

        if (ultimo.enroque) {
            return {
                etiqueta: "MOVIMIENTO",
                titulo: "Enroque",
                texto: "El rey se pone a salvo y la torre entra en juego. Es una jugada clave para conectar piezas y proteger al monarca."
            };
        }

        if (ultimo.alPaso) {
            return {
                etiqueta: "MOVIMIENTO",
                titulo: "Captura al paso",
                texto: "Una regla especial: cuando un peón avanza dos casillas, el rival puede capturarlo como si hubiera avanzado solo una, pero solo en el momento siguiente."
            };
        }

        if (this.partida.resultado === "jaque") {
            return {
                etiqueta: "TACTICA",
                titulo: "Jaque",
                texto: "El rey está bajo amenaza. La respuesta debe ser inmediata: mover el rey, bloquear el ataque o capturar la pieza que da jaque."
            };
        }

        const secuencia = historial.map((movimiento) => this.notacion(movimiento));
        const apertura = this.aperturaActual(secuencia);
        if (apertura && historial.length <= 10) {
            return apertura;
        }

        const indice = (historial.length - 1) % NOTAS_GENERALES.length;
        return NOTAS_GENERALES[indice];
    }

    private aperturaActual(secuencia: string[]): NotaAjedrez | null {
        let mejor: NotaAjedrez | null = null;
        let mejorLongitud = 0;

        for (const apertura of APERTURAS) {
            if (apertura.secuencia.length > secuencia.length) {
                continue;
            }

            const coincide = apertura.secuencia.every((movimiento, i) => movimiento === secuencia[i]);
            if (coincide && apertura.secuencia.length > mejorLongitud) {
                mejor = apertura.nota;
                mejorLongitud = apertura.secuencia.length;
            }
        }

        return mejor;
    }

    private notaFinal(fin: FinPartida): NotaAjedrez {
        switch (fin.motivo) {
            case "mate":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Jaque mate",
                    texto: "El rey está atacado y no tiene escapatoria. El mate es el objetivo final del ajedrez: toda la partida conduce a este momento."
                };
            case "ahogado":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Rey ahogado",
                    texto: "El jugador no tiene movimientos legales, pero su rey no está en jaque. Es una tabla sorprendente que salva muchas partidas."
                };
            case "tablas":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Tablas",
                    texto: "La partida termina en equilibrio. En ajedrez, una posición igualada puede ser tan instructiva como una victoria."
                };
            case "rendicion":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Una decisión difícil",
                    texto: "Rendirse no es falta de valor: reconocer una posición perdida también forma parte del juego y del respeto al rival."
                };
            case "tablas-acordadas":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Tablas acordadas",
                    texto: "Ambos jugadores reconocen el equilibrio. Acordar tablas es un desenlace común entre posiciones donde ninguno puede progresar."
                };
            case "tiempo":
                return {
                    etiqueta: "PARTIDA",
                    titulo: "Tiempo agotado",
                    texto: "El reloj también es parte de la partida. Quedarse sin tiempo decide el resultado cuando la posición aún estaba en juego."
                };
        }
    }

    private iniciarReloj(): void {
        this.detenerReloj();
        this.relojActivo = null;
        this.ultimoTick = Date.now();
        this.intervaloReloj = window.setInterval(() => this.tickReloj(), 250);
        this.actualizarRelojes();
    }

    private tickReloj(): void {
        if (this.configuracion.sinReloj || this.relojActivo === null || this.partida.terminada || this.pausadoPorDialogo) {
            this.ultimoTick = Date.now();
            return;
        }

        const ahora = Date.now();
        const transcurrido = ahora - this.ultimoTick;
        this.ultimoTick = ahora;

        this.tiemposRestantes[this.relojActivo] = Math.max(0, this.tiemposRestantes[this.relojActivo] - transcurrido);
        this.actualizarRelojes();

        if (this.tiemposRestantes[this.relojActivo] === 0) {
            const agotado = this.relojActivo;
            this.detenerReloj();
            if (this.partida.agotarTiempo(agotado)) {
                this.actualizar();
                this.mostrarFin();
            }
        }
    }

    private sincronizarRelojTrasJugada(): void {
        if (this.configuracion.sinReloj || this.partida.terminada) {
            this.detenerReloj();
            this.actualizarRelojes();
            return;
        }

        // El reloj empieza a correr después del primer movimiento.
        this.relojActivo = this.partida.turno;
        this.ultimoTick = Date.now();
        this.actualizarRelojes();
    }

    private reiniciarRelojes(): void {
        this.tiemposRestantes = this.crearTiemposIniciales();
        this.relojActivo = null;
        this.ultimoTick = Date.now();
        this.pausadoPorDialogo = false;
        this.historialRelojes = [];
        this.actualizarRelojes();
    }

    private detenerReloj(): void {
        this.relojActivo = null;
    }

    private actualizarRelojes(): void {
        if (this.configuracion.sinReloj) {
            this.relojBlancas.textContent = "--:--";
            this.relojNegras.textContent = "--:--";
            this.relojBlancas.classList.remove("panel__reloj--agotado", "panel__reloj--activo");
            this.relojNegras.classList.remove("panel__reloj--agotado", "panel__reloj--activo");
            this.relojBlancas.classList.add("panel__reloj--inactivo");
            this.relojNegras.classList.add("panel__reloj--inactivo");
            return;
        }

        this.relojBlancas.classList.remove("panel__reloj--inactivo");
        this.relojNegras.classList.remove("panel__reloj--inactivo");
        this.relojBlancas.textContent = this.formatearTiempo(this.tiemposRestantes[jugadores.blancas]);
        this.relojNegras.textContent = this.formatearTiempo(this.tiemposRestantes[jugadores.negras]);
        this.relojBlancas.classList.toggle("panel__reloj--agotado", this.tiemposRestantes[jugadores.blancas] === 0);
        this.relojNegras.classList.toggle("panel__reloj--agotado", this.tiemposRestantes[jugadores.negras] === 0);
        this.relojBlancas.classList.toggle("panel__reloj--activo", this.relojActivo === jugadores.blancas && !this.partida.terminada);
        this.relojNegras.classList.toggle("panel__reloj--activo", this.relojActivo === jugadores.negras && !this.partida.terminada);
    }

    private formatearTiempo(ms: number): string {
        const totalSegundos = Math.ceil(ms / 1000);
        const minutos = Math.floor(totalSegundos / 60);
        const segundos = totalSegundos % 60;
        return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
    }

    private crearTiemposIniciales(): Record<Jugador, number> {
        const tiempo = this.configuracion.sinReloj ? 0 : this.configuracion.minutos * 60 * 1000;
        return {
            [jugadores.blancas]: tiempo,
            [jugadores.negras]: tiempo
        };
    }

    private aplicarIncremento(jugador: Jugador): void {
        if (this.configuracion.sinReloj || this.configuracion.incremento <= 0) {
            return;
        }

        this.tiemposRestantes[jugador] += this.configuracion.incremento * 1000;
    }

    private aplicarPreset(preset: PresetReloj): void {
        if (preset === "personalizado") {
            this.actualizarEstadoInputs();
            return;
        }

        const configuracion = PRESETS[preset];
        this.inputTiempo.value = String(configuracion.minutos);
        this.inputIncremento.value = String(configuracion.incremento);
        this.actualizarEstadoInputs();
    }

    private marcarPersonalizado(): void {
        if (this.selectPreset.value !== "sin-reloj") {
            this.selectPreset.value = "personalizado";
        }
        this.actualizarEstadoInputs();
    }

    private leerConfiguracion(): ConfiguracionReloj {
        const preset = this.selectPreset.value as PresetReloj;
        if (preset === "sin-reloj") {
            return { ...PRESETS["sin-reloj"] };
        }

        const minutos = this.leerNumero(this.inputTiempo, 1, 180, 10);
        const incremento = this.leerNumero(this.inputIncremento, 0, 60, 0);
        this.inputTiempo.value = String(minutos);
        this.inputIncremento.value = String(incremento);
        return { sinReloj: false, minutos, incremento };
    }

    private leerNumero(input: HTMLInputElement, min: number, max: number, defecto: number): number {
        const valor = Number.parseInt(input.value, 10);
        if (Number.isNaN(valor)) {
            return defecto;
        }
        return Math.min(max, Math.max(min, valor));
    }

    private actualizarEstadoInputs(): void {
        const sinReloj = this.selectPreset.value === "sin-reloj";
        this.inputTiempo.disabled = sinReloj;
        this.inputIncremento.disabled = sinReloj;
    }

    private actualizarOpcionesOponente(): void {
        const esComputadora = this.selectOponente.value === "computadora";
        this.campoLado.style.display = esComputadora ? "" : "none";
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
        this.textoTema.textContent = tema === "oscuro" ? "Claro" : "Oscuro";
        this.botonTema.setAttribute("aria-pressed", String(tema === "oscuro"));
        this.botonTema.setAttribute("aria-label", tema === "oscuro" ? "Cambiar a tema claro" : "Cambiar a tema oscuro");

        try {
            localStorage.setItem("chessit-tema", tema);
        }
        catch {
            // El tema simplemente no se recuerda si el almacenamiento no está disponible.
        }
    }
}
