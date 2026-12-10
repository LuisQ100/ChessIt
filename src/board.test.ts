import { describe, expect, it } from "vitest";
import Board from "./board";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

function posicion(piezas: Array<[Casilla, Pieza, Jugador]>): Board {
    const board = new Board();
    piezas.forEach(([casilla, tipo, jugador]) => board.set(casilla, { tipo, jugador }));
    return board;
}

describe("Board", () => {
    it("inicia con 32 piezas y los reyes en su lugar", () => {
        const board = Board.inicial();

        expect(board.piezas()).toHaveLength(32);
        expect(board.piezasDe(jugadores.blancas)).toHaveLength(16);
        expect(board.piezasDe(jugadores.negras)).toHaveLength(16);
        expect(board.rey(jugadores.blancas)).toBe("e1");
        expect(board.rey(jugadores.negras)).toBe("e8");
    });

    it("mover limpia el origen y coloca la pieza en el destino", () => {
        const board = Board.inicial();

        const pieza = board.mover("e2", "e4");

        expect(pieza).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(board.get("e2")).toBeUndefined();
        expect(board.get("e4")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
    });

    it("mover devuelve undefined si el origen está vacío", () => {
        const board = Board.inicial();

        expect(board.mover("e3", "e4")).toBeUndefined();
        expect(board.get("e4")).toBeUndefined();
    });

    it("capturar reemplaza la pieza del destino", () => {
        const board = posicion([
            ["e4", "Peon", jugadores.blancas],
            ["d5", "Peon", jugadores.negras]
        ]);

        board.mover("e4", "d5");

        expect(board.get("d5")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(board.get("e4")).toBeUndefined();
    });

    it("clonar es independiente del tablero original", () => {
        const board = Board.inicial();
        const copia = board.clonar();

        copia.mover("e2", "e4");
        copia.set("a1", { tipo: "Reina", jugador: jugadores.negras });

        expect(board.get("e2")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
        expect(board.get("e4")).toBeUndefined();
        expect(board.get("a1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
    });

    it("rey encuentra al rey después de moverlo", () => {
        const board = posicion([
            ["e1", "Rey", jugadores.blancas],
            ["e8", "Rey", jugadores.negras]
        ]);

        board.mover("e1", "e2");

        expect(board.rey(jugadores.blancas)).toBe("e2");
        expect(board.rey(jugadores.negras)).toBe("e8");
    });

    it("rey devuelve undefined si el rey no está en el tablero", () => {
        const board = posicion([["a1", "Torre", jugadores.blancas]]);

        expect(board.rey(jugadores.blancas)).toBeUndefined();
    });

    it("inicia con derechos de enroque y sin captura al paso", () => {
        const board = Board.inicial();

        expect(board.derechosEnroque[jugadores.blancas]).toEqual({ corto: true, largo: true });
        expect(board.derechosEnroque[jugadores.negras]).toEqual({ corto: true, largo: true });
        expect(board.casillaAlPaso).toBeUndefined();
    });

    it("un avance doble de peón habilita la captura al paso y el siguiente movimiento la borra", () => {
        const board = Board.inicial();

        board.mover("e2", "e4");
        expect(board.casillaAlPaso).toBe("e3");

        board.mover("g8", "f6");
        expect(board.casillaAlPaso).toBeUndefined();
    });

    it("mover el rey quita sus derechos de enroque", () => {
        const board = Board.inicial();
        board.mover("e2", "e4");
        board.mover("e1", "e2");

        expect(board.derechosEnroque[jugadores.blancas]).toEqual({ corto: false, largo: false });
        expect(board.derechosEnroque[jugadores.negras]).toEqual({ corto: true, largo: true });
    });

    it("mover una torre quita su derecho de enroque", () => {
        const board = Board.inicial();
        board.mover("h1", "h3");

        expect(board.derechosEnroque[jugadores.blancas]).toEqual({ corto: false, largo: true });
    });

    it("capturar una torre quita el derecho de enroque de su dueño", () => {
        const board = Board.inicial();
        board.mover("a1", "a8");

        expect(board.derechosEnroque[jugadores.blancas]).toEqual({ corto: true, largo: false });
        expect(board.derechosEnroque[jugadores.negras]).toEqual({ corto: true, largo: false });
    });

    it("enrocar mueve también la torre", () => {
        const board = posicion([
            ["e1", "Rey", jugadores.blancas],
            ["h1", "Torre", jugadores.blancas]
        ]);

        board.mover({ desde: "e1", hasta: "g1", enroque: "corto" });

        expect(board.get("g1")).toEqual({ tipo: "Rey", jugador: jugadores.blancas });
        expect(board.get("f1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
        expect(board.get("h1")).toBeUndefined();
        expect(board.get("e1")).toBeUndefined();
    });

    it("clonar copia derechos y captura al paso", () => {
        const board = Board.inicial();
        board.mover("e2", "e4");
        const copia = board.clonar();

        copia.mover("e1", "e2");

        expect(board.derechosEnroque[jugadores.blancas].corto).toBe(true);
        expect(copia.derechosEnroque[jugadores.blancas].corto).toBe(false);
        expect(board.casillaAlPaso).toBe("e3");
        expect(copia.casillaAlPaso).toBeUndefined();
    });
});
