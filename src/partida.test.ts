import { describe, expect, it } from "vitest";
import Board from "./board";
import Partida from "./partida";
import { jugadores } from "./domain/types";

describe("Partida", () => {
    it("empieza con blancas, sin selección y sin resultado", () => {
        const partida = new Partida();

        expect(partida.turno).toBe(jugadores.blancas);
        expect(partida.resultado).toBe("normal");
        expect(partida.terminada).toBe(false);
        expect(partida.casillaSeleccionada).toBeUndefined();
        expect(partida.movimientos).toEqual([]);
    });

    it("selecciona una pieza propia y calcula sus movimientos", () => {
        const partida = new Partida();

        expect(partida.seleccionar("e2")).toBe(true);
        expect(partida.casillaSeleccionada).toBe("e2");
        expect(partida.movimientos).toEqual(["e3", "e4"]);
    });

    it("no selecciona piezas del rival ni casillas vacías", () => {
        const partida = new Partida();

        expect(partida.seleccionar("e7")).toBe(false);
        expect(partida.seleccionar("e3")).toBe(false);
        expect(partida.casillaSeleccionada).toBeUndefined();
    });

    it("aplica un movimiento y cambia el turno", () => {
        const partida = new Partida();
        partida.seleccionar("e2");

        expect(partida.mover("e4")).toBe("normal");
        expect(partida.tablero.get("e2")).toBeUndefined();
        expect(partida.tablero.get("e4")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(partida.turno).toBe(jugadores.negras);
    });

    it("rechaza movimientos que no están entre los legales", () => {
        const partida = new Partida();
        partida.seleccionar("e2");

        expect(partida.mover("e5")).toBeNull();
        expect(partida.tablero.get("e2")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(partida.turno).toBe(jugadores.blancas);
    });

    it("detecta el mate del pastor y bloquea la partida", () => {
        const partida = new Partida();
        partida.seleccionar("f2");
        partida.mover("f3");
        partida.seleccionar("e7");
        partida.mover("e5");
        partida.seleccionar("g2");
        partida.mover("g4");
        partida.seleccionar("d8");

        expect(partida.mover("h4")).toBe("mate");
        expect(partida.resultado).toBe("mate");
        expect(partida.terminada).toBe(true);
        expect(partida.seleccionar("e1")).toBe(false);
        expect(partida.mover("e2")).toBeNull();
    });

    it("deshace el último movimiento y restaura el estado", () => {
        const partida = new Partida();
        partida.seleccionar("e2");
        partida.mover("e4");

        expect(partida.deshacer()).toBe(true);
        expect(partida.turno).toBe(jugadores.blancas);
        expect(partida.tablero.get("e2")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(partida.tablero.get("e4")).toBeUndefined();
        expect(partida.deshacer()).toBe(false);
    });

    it("deshacer tras mate devuelve el turno al lado que movió", () => {
        const partida = new Partida();
        partida.seleccionar("f2");
        partida.mover("f3");
        partida.seleccionar("e7");
        partida.mover("e5");
        partida.seleccionar("g2");
        partida.mover("g4");
        partida.seleccionar("d8");
        partida.mover("h4");

        expect(partida.deshacer()).toBe(true);
        expect(partida.terminada).toBe(false);
        expect(partida.turno).toBe(jugadores.negras);
    });

    it("reinicia la partida", () => {
        const partida = new Partida();
        partida.seleccionar("e2");
        partida.mover("e4");

        partida.reiniciar();

        expect(partida.turno).toBe(jugadores.blancas);
        expect(partida.resultado).toBe("normal");
        expect(partida.movimientos).toEqual([]);
        expect(partida.tablero.get("e2")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(partida.tablero.get("e4")).toBeUndefined();
        expect(partida.deshacer()).toBe(false);
    });

    it("promociona a la pieza elegida", () => {
        const board = new Board();
        board.set("a7", { tipo: "Peon", jugador: jugadores.blancas });
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board);

        partida.seleccionar("a7");
        partida.mover("a8", "Caballo");

        expect(partida.tablero.get("a8")).toEqual({ tipo: "Caballo", jugador: jugadores.blancas });
    });

    it("aplica el enroque con la torre incluida", () => {
        const board = new Board(undefined, {
            [jugadores.blancas]: { corto: true, largo: false },
            [jugadores.negras]: { corto: false, largo: false }
        });
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("h1", { tipo: "Torre", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board);

        partida.seleccionar("e1");
        expect(partida.movimientos).toContain("g1");

        partida.mover("g1");

        expect(partida.tablero.get("g1")).toEqual({ tipo: "Rey", jugador: jugadores.blancas });
        expect(partida.tablero.get("f1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
        expect(partida.tablero.get("h1")).toBeUndefined();
        expect(partida.historial[0]).toEqual({ desde: "e1", hasta: "g1", enroque: "corto" });
    });

    it("aplica la captura al paso", () => {
        const board = new Board();
        board.set("e5", { tipo: "Peon", jugador: jugadores.blancas });
        board.set("d7", { tipo: "Peon", jugador: jugadores.negras });
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board, jugadores.negras);

        partida.seleccionar("d7");
        partida.mover("d5");
        partida.seleccionar("e5");

        expect(partida.movimientos).toContain("d6");

        partida.mover("d6");

        expect(partida.tablero.get("d6")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(partida.tablero.get("d5")).toBeUndefined();
        expect(partida.historial).toContainEqual({ desde: "e5", hasta: "d6", alPaso: true });
    });

    it("declara tablas por material insuficiente", () => {
        const board = new Board();
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("c1", { tipo: "Alfil", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board);

        expect(partida.resultado).toBe("tablas");
        expect(partida.terminada).toBe(true);
    });

    it("declara tablas a los 100 medios movimientos sin peón ni captura", () => {
        const board = new Board();
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("a1", { tipo: "Torre", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board, jugadores.blancas, 99);

        partida.seleccionar("a1");

        expect(partida.mover("a2")).toBe("tablas");
        expect(partida.terminada).toBe(true);
    });

    it("deshacer restaura el contador de 50 movimientos", () => {
        const board = new Board();
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("a1", { tipo: "Torre", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board, jugadores.blancas, 99);

        partida.seleccionar("a1");
        partida.mover("a2");
        partida.deshacer();

        expect(partida.resultado).toBe("normal");
        expect(partida.terminada).toBe(false);
        expect(partida.turno).toBe(jugadores.blancas);
        expect(partida.tablero.get("a1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
    });

    it("un movimiento de peón reinicia el contador de 50", () => {
        const board = new Board();
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("e2", { tipo: "Peon", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board, jugadores.blancas, 99);

        partida.seleccionar("e2");

        expect(partida.mover("e3")).toBe("normal");
        expect(partida.terminada).toBe(false);
    });

    it("declara tablas por triple repetición", () => {
        const partida = new Partida();

        const ciclo = (): void => {
            partida.seleccionar("g1");
            partida.mover("f3");
            partida.seleccionar("g8");
            partida.mover("f6");
            partida.seleccionar("f3");
            partida.mover("g1");
            partida.seleccionar("f6");
            partida.mover("g8");
        };

        ciclo();
        expect(partida.terminada).toBe(false);

        ciclo();
        expect(partida.resultado).toBe("tablas");
        expect(partida.terminada).toBe(true);
    });

    it("registra el historial de movimientos y lo deshace", () => {
        const partida = new Partida();
        partida.seleccionar("e2");
        partida.mover("e4");

        expect(partida.historial).toEqual([{ desde: "e2", hasta: "e4" }]);

        partida.deshacer();
        expect(partida.historial).toEqual([]);
    });

    it("expone las cuatro promociones y elige la indicada", () => {
        const board = new Board();
        board.set("a7", { tipo: "Peon", jugador: jugadores.blancas });
        board.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        board.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        const partida = new Partida(board);

        partida.seleccionar("a7");

        expect(partida.movimientos).toEqual(["a8"]);
        expect(partida.movimientosLegales.filter((movimiento) => movimiento.hasta === "a8")).toHaveLength(4);

        partida.mover("a8", "Caballo");

        expect(partida.historial[0]).toEqual({ desde: "a7", hasta: "a8", promocion: "Caballo" });
    });

    it("termina por rendición y bloquea la partida", () => {
        const partida = new Partida();

        expect(partida.rendirse()).toBe(true);
        expect(partida.fin).toEqual({
            motivo: "rendicion",
            rendido: jugadores.blancas,
            ganador: jugadores.negras
        });
        expect(partida.terminada).toBe(true);
        expect(partida.seleccionar("e2")).toBe(false);
        expect(partida.rendirse()).toBe(false);
    });

    it("termina en tablas acordadas", () => {
        const partida = new Partida();

        expect(partida.acordarTablas()).toBe(true);
        expect(partida.fin).toEqual({ motivo: "tablas-acordadas" });
        expect(partida.terminada).toBe(true);
    });

    it("reiniciar limpia el final manual", () => {
        const partida = new Partida();
        partida.rendirse();

        partida.reiniciar();

        expect(partida.fin).toBeNull();
        expect(partida.terminada).toBe(false);
        expect(partida.turno).toBe(jugadores.blancas);
    });
});
