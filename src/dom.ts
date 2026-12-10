export function getSquare(id: string): HTMLElement | null {
    return document.getElementById(id);
}

export function getBoardSquares(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>("#tablero > div"));
}

export function getEventSquare(event: MouseEvent): HTMLElement | null {
    return event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
}
