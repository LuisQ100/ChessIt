export const jugadores = {
    blancas: 0,
    negras: 1
} as const;

export const filas: string[] = ['1', '2', '3', '4', '5', '6', '7', '8'];
export const columnas: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export type Jugador = typeof jugadores[keyof typeof jugadores];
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
