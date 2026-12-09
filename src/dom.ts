import { isJugador, isPieza, type Jugador, type Pieza } from "./domain/types";

export function getSquare(id: string): HTMLElement | null {
    return document.getElementById(id);
}

export function requireSquare(id: string): HTMLElement {
    const square = getSquare(id);
    if (!square) {
        throw new Error(`Missing board square: ${id}`);
    }
    return square;
}

export function getBoardSquares(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>("#tablero > div"));
}

export function getPieceType(square: HTMLElement): Pieza | null {
    const pieza = square.dataset.pieza;
    return pieza !== undefined && isPieza(pieza) ? pieza : null;
}

export function getPieceOwner(square: HTMLElement): Jugador | null {
    const jugador = square.dataset.jugador;
    if (jugador === undefined || jugador === "") {
        return null;
    }

    const parsed = Number(jugador);
    return isJugador(parsed) ? parsed : null;
}

export function getEventSquare(event: MouseEvent): HTMLElement | null {
    return event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
}
