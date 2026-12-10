import { describe, expect, it } from "vitest";
import Board from "./board";
import { elegirMovimiento, generarLegales } from "./ia";
import { jugadores } from "./domain/types";

describe("ia", () => {
    it("genera movimientos legales para una posición simple", () => {
        const tablero = Board.inicial();
        const movimientos = generarLegales(tablero, jugadores.blancas);

        // 20 jugadas iniciales (16 de peón + 4 de caballo).
        expect(movimientos).toHaveLength(20);
    });

    it("elige una captura de material obvia", () => {
        const tablero = new Board();
        tablero.set("a1", { tipo: "Rey", jugador: jugadores.blancas });
        tablero.set("d4", { tipo: "Reina", jugador: jugadores.blancas });
        tablero.set("h8", { tipo: "Rey", jugador: jugadores.negras });
        tablero.set("d7", { tipo: "Torre", jugador: jugadores.negras });

        const movimiento = elegirMovimiento(tablero, jugadores.blancas, 3);

        expect(movimiento).not.toBeNull();
        expect(movimiento?.desde).toBe("d4");
        expect(movimiento?.hasta).toBe("d7");
    });

    it("encuentra mate en 1", () => {
        // Dama da mate en h6 apoyada por el rey.
        const tablero = new Board();
        tablero.set("f7", { tipo: "Rey", jugador: jugadores.blancas });
        tablero.set("g6", { tipo: "Reina", jugador: jugadores.blancas });
        tablero.set("h8", { tipo: "Rey", jugador: jugadores.negras });

        const movimiento = elegirMovimiento(tablero, jugadores.blancas, 2);

        expect(movimiento).toEqual({ desde: "g6", hasta: "h6" });
    });

    it("evita un sacrificio que pierde material al mirar hacia adelante", () => {
        // Qxd8 gana torre pero permite Kxd8 y pierde la dama. Con profundidad 3 debe evitarlo.
        const tablero = new Board();
        tablero.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        tablero.set("d4", { tipo: "Reina", jugador: jugadores.blancas });
        tablero.set("e8", { tipo: "Rey", jugador: jugadores.negras });
        tablero.set("d8", { tipo: "Torre", jugador: jugadores.negras });
        tablero.set("h7", { tipo: "Peon", jugador: jugadores.negras });
        tablero.set("g7", { tipo: "Peon", jugador: jugadores.negras });

        const movimiento = elegirMovimiento(tablero, jugadores.blancas, 3);

        expect(movimiento).not.toBeNull();
        expect(movimiento?.hasta).not.toBe("d8");
    });

    it("devuelve null cuando no hay movimientos legales", () => {
        const tablero = new Board();
        tablero.set("a1", { tipo: "Rey", jugador: jugadores.blancas });
        tablero.set("b2", { tipo: "Reina", jugador: jugadores.negras });
        tablero.set("c3", { tipo: "Rey", jugador: jugadores.negras });

        const movimiento = elegirMovimiento(tablero, jugadores.blancas, 3);

        expect(movimiento).toBeNull();
    });

    it("elige la promoción a dama cuando es lo mejor", () => {
        const tablero = new Board();
        tablero.set("e1", { tipo: "Rey", jugador: jugadores.blancas });
        tablero.set("a7", { tipo: "Peon", jugador: jugadores.blancas });
        tablero.set("h8", { tipo: "Rey", jugador: jugadores.negras });
        tablero.set("h7", { tipo: "Peon", jugador: jugadores.negras });

        const movimiento = elegirMovimiento(tablero, jugadores.blancas, 3);

        expect(movimiento).not.toBeNull();
        expect(movimiento?.desde).toBe("a7");
        expect(movimiento?.hasta).toBe("a8");
        expect(movimiento?.promocion).toBe("Reina");
    });
});
