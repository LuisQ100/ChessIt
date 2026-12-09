import { beforeEach, describe, expect, it } from "vitest";
import Board from "./board";
import GameState from "./game_state";
import Movimientos from "./movimientos";
import { estados, jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

type PiezaColocada = [Casilla, Pieza, Jugador];

function posicion(piezas: PiezaColocada[]): Board {
    const board = new Board();
    piezas.forEach(([casilla, tipo, jugador]) => board.set(casilla, { tipo, jugador }));
    return board;
}

function movimientos(board: Board, jugador: Jugador, casilla: Casilla): string[] {
    const pieza = board.get(casilla);
    if (!pieza) {
        throw new Error(`Sin pieza en ${casilla}`);
    }
    return new Movimientos(jugador, board).obtenerMovimientos(pieza.tipo, casilla);
}

beforeEach(() => {
    GameState.tablero = Board.inicial();
    GameState.estadoActual = estados.inicio;
    GameState.protectedPieces.clear();
});

describe("Movimientos leyendo del Board", () => {
    describe("peón", () => {
        it("avanza una o dos casillas desde la posición inicial", () => {
            const board = Board.inicial();
            expect(movimientos(board, jugadores.blancas, "e2")).toEqual(["e3", "e4"]);
            expect(movimientos(board, jugadores.negras, "e7")).toEqual(["e6", "e5"]);
        });

        it("no avanza si está bloqueado", () => {
            const board = posicion([
                ["e2", "Peon", jugadores.blancas],
                ["e3", "Torre", jugadores.blancas]
            ]);
            expect(movimientos(board, jugadores.blancas, "e2")).toEqual([]);
        });

        it("captura en diagonal pero no de frente", () => {
            const board = posicion([
                ["e2", "Peon", jugadores.blancas],
                ["e3", "Peon", jugadores.negras],
                ["d3", "Torre", jugadores.negras],
                ["f3", "Caballo", jugadores.blancas]
            ]);
            expect(movimientos(board, jugadores.blancas, "e2")).toEqual(["d3"]);
        });
    });

    describe("caballo", () => {
        it("salta sobre las piezas", () => {
            const board = Board.inicial();
            expect(movimientos(board, jugadores.blancas, "b1")).toEqual(["a3", "c3"]);
        });

        it("captura una pieza rival", () => {
            const board = posicion([
                ["b1", "Caballo", jugadores.blancas],
                ["a3", "Torre", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "b1")).toContain("a3");
        });
    });

    describe("torre", () => {
        it("se detiene ante una pieza propia y captura la rival", () => {
            const board = posicion([
                ["d4", "Torre", jugadores.blancas],
                ["d6", "Peon", jugadores.blancas],
                ["d2", "Peon", jugadores.negras]
            ]);
            const movs = movimientos(board, jugadores.blancas, "d4");

            expect(movs).toContain("d5");
            expect(movs).not.toContain("d6");
            expect(movs).toContain("d2");
            expect(movs).not.toContain("d1");
            expect(movs).toContain("a4");
            expect(movs).toContain("h4");
        });
    });

    describe("alfil", () => {
        it("recorre diagonales y se detiene en el primer obstáculo", () => {
            const board = posicion([
                ["c1", "Alfil", jugadores.blancas],
                ["e3", "Peon", jugadores.blancas],
                ["b2", "Peon", jugadores.negras]
            ]);
            expect(new Set(movimientos(board, jugadores.blancas, "c1"))).toEqual(new Set(["d2", "b2"]));
        });
    });

    describe("reina", () => {
        it("combina los movimientos de torre y alfil", () => {
            const board = posicion([
                ["d4", "Reina", jugadores.blancas],
                ["d6", "Peon", jugadores.blancas],
                ["f6", "Torre", jugadores.negras]
            ]);
            const movs = movimientos(board, jugadores.blancas, "d4");

            expect(movs).toContain("d5");
            expect(movs).not.toContain("d6");
            expect(movs).toContain("f6");
        });
    });

    describe("rey", () => {
        it("no tiene movimientos en la posición inicial", () => {
            const board = Board.inicial();
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual([]);
        });

        it("no se mueve a una casilla atacada", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual(["d1", "d2", "f1", "f2"]);
        });
    });

    describe("esCasillaSegura", () => {
        it("rechaza una casilla atacada por el rival", () => {
            const board = posicion([
                ["e4", "Rey", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(new Movimientos(jugadores.blancas, board).esCasillaSegura("e4")).toBe(false);
        });

        it("acepta una casilla fuera del alcance rival", () => {
            const board = posicion([
                ["e4", "Rey", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(new Movimientos(jugadores.blancas, board).esCasillaSegura("a1")).toBe(true);
        });
    });

    it("mantiene el bloqueo actual de movimientos no-rey durante jaqueNegras", () => {
        const board = posicion([
            ["e1", "Rey", jugadores.blancas],
            ["a2", "Peon", jugadores.blancas],
            ["e8", "Torre", jugadores.negras],
            ["a8", "Rey", jugadores.negras]
        ]);
        GameState.estadoActual = estados.jaqueNegras;

        expect(movimientos(board, jugadores.blancas, "a2")).toEqual([]);
        expect(movimientos(board, jugadores.blancas, "e1")).toContain("d1");
    });
});
