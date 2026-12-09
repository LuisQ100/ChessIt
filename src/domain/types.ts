export const jugadores = {
    blancas: 0,
    negras: 1
} as const;

export const estados = {
    inicio: 0,
    turnoBlancas: 1,
    turnoNegras: 2,
    movimientoBlancas: 3,
    movimientoNegras: 4,
    jaqueNegras: 5,
    jaqueBlancas: 6
} as const;

export const filas: string[] = ['1', '2', '3', '4', '5', '6', '7', '8'];
export const columnas: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export type Jugador = typeof jugadores[keyof typeof jugadores];
export type Estado = typeof estados[keyof typeof estados];
export type Pieza = "Peon" | "Torre" | "Caballo" | "Alfil" | "Reina" | "Rey";
export type Casilla = string;

export function isJugador(value: number): value is Jugador {
    return value === jugadores.blancas || value === jugadores.negras;
}

export function isPieza(value: string): value is Pieza {
    return value === "Peon"
        || value === "Torre"
        || value === "Caballo"
        || value === "Alfil"
        || value === "Reina"
        || value === "Rey";
}
