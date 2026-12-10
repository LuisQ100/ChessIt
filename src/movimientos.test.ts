import { describe, expect, it } from "vitest";
import Board, { type Derechos } from "./board";
import Movimientos from "./movimientos";
import { jugadores, type Casilla, type Jugador, type Pieza } from "./domain/types";

type PiezaColocada = [Casilla, Pieza, Jugador];

function derechos(cortoBlancas = false, largoBlancas = false, cortoNegras = false, largoNegras = false): Derechos {
    return {
        [jugadores.blancas]: { corto: cortoBlancas, largo: largoBlancas },
        [jugadores.negras]: { corto: cortoNegras, largo: largoNegras }
    };
}

function posicion(piezas: PiezaColocada[], derechosEnroque?: Derechos): Board {
    const board = new Board(undefined, derechosEnroque);
    piezas.forEach(([casilla, tipo, jugador]) => board.set(casilla, { tipo, jugador }));
    return board;
}

function movimientos(board: Board, jugador: Jugador, casilla: Casilla): string[] {
    const pieza = board.get(casilla);
    if (!pieza) {
        throw new Error(`Sin pieza en ${casilla}`);
    }
    return new Movimientos(jugador, board)
        .obtenerMovimientos(pieza.tipo, casilla)
        .map((movimiento) => movimiento.hasta);
}

function estaEnJaque(board: Board, jugador: Jugador): boolean {
    return new Movimientos(jugador, board).estaEnJaque(board, jugador);
}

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

    describe("legalidad", () => {
        it("una pieza clavada no puede abandonar la línea del rey", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e2", "Torre", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "e2")).toEqual(["e3", "e4", "e5", "e6", "e7", "e8"]);
        });

        it("en jaque solo permite bloquear, capturar o mover el rey", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["g1", "Caballo", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "g1")).toEqual(["e2"]);
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual(["d1", "d2", "f1", "f2"]);
        });

        it("en jaque doble solo permite mover el rey", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["g1", "Caballo", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["b4", "Alfil", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "g1")).toEqual([]);
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual(["d1", "f1", "f2"]);
        });

        it("el rey no puede capturar una pieza defendida", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e2", "Torre", jugadores.negras],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual(["d1", "f1"]);
        });

        it("el rey puede capturar una pieza no defendida", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e2", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "e1")).toEqual(["d1", "e2", "f1"]);
        });

        it("no se puede ignorar el jaque con otra pieza", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["a2", "Torre", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(movimientos(board, jugadores.blancas, "a2")).toEqual(["e2"]);
        });
    });

    describe("estaEnJaque", () => {
        it("no hay jaque en la posición inicial", () => {
            const board = Board.inicial();
            expect(estaEnJaque(board, jugadores.blancas)).toBe(false);
            expect(estaEnJaque(board, jugadores.negras)).toBe(false);
        });

        it("detecta el jaque de una torre", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(estaEnJaque(board, jugadores.blancas)).toBe(true);
            expect(estaEnJaque(board, jugadores.negras)).toBe(false);
        });

        it("calcula el ataque del peón en la dirección de su jugador", () => {
            const board = posicion([
                ["e4", "Rey", jugadores.blancas],
                ["d5", "Peon", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(estaEnJaque(board, jugadores.blancas)).toBe(true);
        });

        it("no marca jaque si el peón ataca hacia el otro lado", () => {
            const board = posicion([
                ["e4", "Rey", jugadores.negras],
                ["d5", "Peon", jugadores.blancas],
                ["a1", "Rey", jugadores.blancas]
            ]);
            expect(estaEnJaque(board, jugadores.negras)).toBe(false);
        });
    });

    describe("resultado", () => {
        it("es normal en la posición inicial", () => {
            const board = Board.inicial();
            expect(new Movimientos(jugadores.blancas, board).resultado(board, jugadores.blancas)).toBe("normal");
            expect(new Movimientos(jugadores.negras, board).resultado(board, jugadores.negras)).toBe("normal");
        });

        it("es jaque cuando todavía hay escapatoria", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ]);
            expect(new Movimientos(jugadores.blancas, board).resultado(board, jugadores.blancas)).toBe("jaque");
        });

        it("es mate en la primera fila", () => {
            const board = posicion([
                ["h8", "Rey", jugadores.negras],
                ["g7", "Peon", jugadores.negras],
                ["h7", "Peon", jugadores.negras],
                ["a8", "Torre", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas]
            ]);
            expect(new Movimientos(jugadores.negras, board).resultado(board, jugadores.negras)).toBe("mate");
        });

        it("es ahogado sin jaque y sin movimientos", () => {
            const board = posicion([
                ["h8", "Rey", jugadores.negras],
                ["f7", "Rey", jugadores.blancas],
                ["g6", "Reina", jugadores.blancas]
            ]);
            expect(new Movimientos(jugadores.negras, board).resultado(board, jugadores.negras)).toBe("ahogado");
        });

        it("detecta el mate del pastor", () => {
            const board = Board.inicial();
            board.mover("f2", "f3");
            board.mover("e7", "e5");
            board.mover("g2", "g4");
            board.mover("d8", "h4");

            expect(new Movimientos(jugadores.blancas, board).resultado(board, jugadores.blancas)).toBe("mate");
        });

        it("tieneMovimientosLegales es false en mate y ahogado", () => {
            const mate = posicion([
                ["h8", "Rey", jugadores.negras],
                ["g7", "Peon", jugadores.negras],
                ["h7", "Peon", jugadores.negras],
                ["a8", "Torre", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas]
            ]);
            const ahogado = posicion([
                ["h8", "Rey", jugadores.negras],
                ["f7", "Rey", jugadores.blancas],
                ["g6", "Reina", jugadores.blancas]
            ]);

            expect(new Movimientos(jugadores.negras, mate).tieneMovimientosLegales()).toBe(false);
            expect(new Movimientos(jugadores.negras, ahogado).tieneMovimientosLegales()).toBe(false);
            expect(new Movimientos(jugadores.blancas, Board.inicial()).tieneMovimientosLegales()).toBe(true);
        });
    });

    describe("enroque", () => {
        it("el enroque corto mueve rey y torre", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ], derechos(true));

            expect(movimientos(board, jugadores.blancas, "e1")).toContain("g1");

            board.mover({ desde: "e1", hasta: "g1", enroque: "corto" });

            expect(board.get("g1")).toEqual({ tipo: "Rey", jugador: jugadores.blancas });
            expect(board.get("f1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
            expect(board.get("h1")).toBeUndefined();
            expect(board.get("e1")).toBeUndefined();
        });

        it("el enroque largo mueve rey y torre", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["a1", "Torre", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ], derechos(false, true));

            expect(movimientos(board, jugadores.blancas, "e1")).toContain("c1");

            board.mover({ desde: "e1", hasta: "c1", enroque: "largo" });

            expect(board.get("c1")).toEqual({ tipo: "Rey", jugador: jugadores.blancas });
            expect(board.get("d1")).toEqual({ tipo: "Torre", jugador: jugadores.blancas });
            expect(board.get("a1")).toBeUndefined();
        });

        it("no enroca estando en jaque", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["e8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ], derechos(true));

            expect(movimientos(board, jugadores.blancas, "e1")).not.toContain("g1");
        });

        it("no enroca si el rey pasa por una casilla atacada", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["f8", "Torre", jugadores.negras],
                ["a8", "Rey", jugadores.negras]
            ], derechos(true));

            expect(movimientos(board, jugadores.blancas, "e1")).not.toContain("g1");
        });

        it("no enroca con una pieza entre rey y torre", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["g1", "Caballo", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ], derechos(true));

            expect(movimientos(board, jugadores.blancas, "e1")).not.toContain("g1");
        });

        it("no enroca sin derechos", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            expect(movimientos(board, jugadores.blancas, "e1")).not.toContain("g1");
        });

        it("el enroque largo exige vacía la casilla de la torre", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["a1", "Torre", jugadores.blancas],
                ["b1", "Caballo", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ], derechos(false, true));

            expect(movimientos(board, jugadores.blancas, "e1")).not.toContain("c1");
        });
    });

    describe("captura al paso", () => {
        it("captura el peón que acaba de avanzar dos casillas", () => {
            const board = posicion([
                ["e5", "Peon", jugadores.blancas],
                ["d7", "Peon", jugadores.negras],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            board.mover("d7", "d5");
            expect(board.casillaAlPaso).toBe("d6");
            expect(movimientos(board, jugadores.blancas, "e5")).toContain("d6");

            board.mover({ desde: "e5", hasta: "d6", alPaso: true });

            expect(board.get("d6")).toEqual({ tipo: "Peon", jugador: jugadores.blancas });
            expect(board.get("d5")).toBeUndefined();
        });

        it("también funciona para las negras", () => {
            const board = posicion([
                ["e4", "Peon", jugadores.negras],
                ["d2", "Peon", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            board.mover("d2", "d4");

            expect(movimientos(board, jugadores.negras, "e4")).toContain("d3");
        });

        it("solo se puede capturar al paso inmediatamente", () => {
            const board = posicion([
                ["e5", "Peon", jugadores.blancas],
                ["d7", "Peon", jugadores.negras],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            board.mover("d7", "d5");
            board.mover("e1", "f1");

            expect(board.casillaAlPaso).toBeUndefined();
            expect(movimientos(board, jugadores.blancas, "e5")).not.toContain("d6");
        });
    });

    describe("promoción", () => {
        it("el peón corona en la última fila y por defecto es reina", () => {
            const board = posicion([
                ["a7", "Peon", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            expect(movimientos(board, jugadores.blancas, "a7")).toContain("a8");

            board.mover("a7", "a8");

            expect(board.get("a8")).toEqual({ tipo: "Reina", jugador: jugadores.blancas });
        });

        it("permite elegir la pieza", () => {
            const board = posicion([
                ["a7", "Peon", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            board.mover("a7", "a8", "Caballo");

            expect(board.get("a8")).toEqual({ tipo: "Caballo", jugador: jugadores.blancas });
        });

        it("corona capturando", () => {
            const board = posicion([
                ["a7", "Peon", jugadores.blancas],
                ["b8", "Torre", jugadores.negras],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            expect(movimientos(board, jugadores.blancas, "a7")).toContain("b8");

            board.mover("a7", "b8", "Alfil");

            expect(board.get("b8")).toEqual({ tipo: "Alfil", jugador: jugadores.blancas });
        });
    });

    describe("material insuficiente", () => {
        const esInsuficiente = (board: Board): boolean =>
            new Movimientos(jugadores.blancas, board).esMaterialInsuficiente(board);

        it("rey contra rey", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]))).toBe(true);
        });

        it("rey y alfil contra rey", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["c1", "Alfil", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]))).toBe(true);
        });

        it("rey y caballo contra rey", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["b1", "Caballo", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]))).toBe(true);
        });

        it("alfiles del mismo color", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["c1", "Alfil", jugadores.blancas],
                ["e8", "Rey", jugadores.negras],
                ["f4", "Alfil", jugadores.negras]
            ]))).toBe(true);
        });

        it("alfiles de distinto color", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["c1", "Alfil", jugadores.blancas],
                ["e8", "Rey", jugadores.negras],
                ["c8", "Alfil", jugadores.negras]
            ]))).toBe(false);
        });

        it("no es insuficiente con peón", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["e2", "Peon", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]))).toBe(false);
        });

        it("no es insuficiente con dos caballos", () => {
            expect(esInsuficiente(posicion([
                ["e1", "Rey", jugadores.blancas],
                ["b1", "Caballo", jugadores.blancas],
                ["g1", "Caballo", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]))).toBe(false);
        });

        it("resultado es tablas por material insuficiente", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["c1", "Alfil", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            expect(new Movimientos(jugadores.blancas, board).resultado(board, jugadores.blancas)).toBe("tablas");
        });
    });

    describe("movimientos estructurados", () => {
        it("marca el enroque", () => {
            const board = posicion([
                ["e1", "Rey", jugadores.blancas],
                ["h1", "Torre", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ], derechos(true));

            expect(new Movimientos(jugadores.blancas, board).obtenerMovimientos("Rey", "e1"))
                .toContainEqual({ desde: "e1", hasta: "g1", enroque: "corto" });
        });

        it("marca la captura al paso", () => {
            const board = posicion([
                ["e5", "Peon", jugadores.blancas],
                ["d7", "Peon", jugadores.negras],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);
            board.mover("d7", "d5");

            expect(new Movimientos(jugadores.blancas, board).obtenerMovimientos("Peon", "e5"))
                .toContainEqual({ desde: "e5", hasta: "d6", alPaso: true });
        });

        it("genera las cuatro promociones", () => {
            const board = posicion([
                ["a7", "Peon", jugadores.blancas],
                ["e1", "Rey", jugadores.blancas],
                ["e8", "Rey", jugadores.negras]
            ]);

            const promociones = new Movimientos(jugadores.blancas, board)
                .obtenerMovimientos("Peon", "a7")
                .filter((movimiento) => movimiento.hasta === "a8")
                .map((movimiento) => movimiento.promocion)
                .sort();

            expect(promociones).toEqual(["Alfil", "Caballo", "Reina", "Torre"]);
        });
    });
});
