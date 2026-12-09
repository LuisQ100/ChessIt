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
});
