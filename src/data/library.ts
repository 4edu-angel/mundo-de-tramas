import type { BookManifest } from "@/types/book";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";

/**
 * Registro central da Biblioteca Digital de Mundo de Tramas.
 * Novos tomos (Livro de Classes, Livro de Magias, Bestiário, Livro de Equipamentos,
 * Livro do Mestre, Livro de Raças, Atlas do Mundo, Grimórios, Livros de Aventuras)
 * podem ser registrados aqui reutilizando integralmente a engine 3D.
 */
export const LIBRARY_BOOKS: Record<string, BookManifest> = {
  [LIVRO_DE_REGRAS_MANIFEST.id]: LIVRO_DE_REGRAS_MANIFEST,
};

export const DEFAULT_BOOK_ID = LIVRO_DE_REGRAS_MANIFEST.id;

export function getBookById(bookId: string): BookManifest {
  return LIBRARY_BOOKS[bookId] ?? LIVRO_DE_REGRAS_MANIFEST;
}

export function getAvailableBooks(): BookManifest[] {
  return Object.values(LIBRARY_BOOKS).filter((b) => b.status === "available");
}
