export function getSquare(id: string): HTMLElement | null {
    return document.getElementById(id);
}

export function requireElement<T extends Element>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Falta el elemento #${id}`);
    }
    return element as unknown as T;
}

export function getBoardSquares(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>("#tablero > div"));
}

export function getEventSquare(event: MouseEvent): HTMLElement | null {
    return event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
}
