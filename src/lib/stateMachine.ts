import type { BookState } from "@/types/book";

/**
 * Grafo formal de transições válidas da máquina de estados do livro.
 * Impede movimentos simultâneos incompatíveis (ex.: arrastar durante abertura,
 * fechar durante arraste, virar página enquanto em zoom ativo).
 */
export const VALID_STATE_TRANSITIONS: Record<BookState, readonly BookState[]> = {
  CLOSED: ["OPENING"],
  OPENING: ["OPEN", "CLOSED"],
  OPEN: ["DRAGGING", "FLIPPING", "ZOOMED", "NAVIGATING", "CLOSING"],
  DRAGGING: ["FLIPPING", "OPEN"],
  FLIPPING: ["OPEN"],
  ZOOMED: ["OPEN", "CLOSING"],
  NAVIGATING: ["OPEN"],
  CLOSING: ["CLOSED"],
};

export function canTransition(from: BookState, to: BookState): boolean {
  if (from === to) return true;
  return VALID_STATE_TRANSITIONS[from].includes(to);
}

export function assertTransition(from: BookState, to: BookState): BookState {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid book state transition: ${from} -> ${to}`);
  }
  return to;
}

export function isBookInteractiveForFlip(state: BookState): boolean {
  return state === "OPEN";
}

export function isBookAnimating(state: BookState): boolean {
  return (
    state === "OPENING" ||
    state === "FLIPPING" ||
    state === "NAVIGATING" ||
    state === "CLOSING"
  );
}

export function isBookReadable(state: BookState): boolean {
  return (
    state === "OPEN" ||
    state === "DRAGGING" ||
    state === "FLIPPING" ||
    state === "ZOOMED" ||
    state === "NAVIGATING"
  );
}
