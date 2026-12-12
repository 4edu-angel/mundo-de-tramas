import { beforeEach, describe, expect, it } from "vitest";
import {
  deleteBookmark,
  deletePageNote,
  loadBookmarks,
  loadPageNotes,
  loadReaderPreferences,
  saveBookmark,
  savePageNote,
  saveReaderPreferences,
} from "@/lib/storage";
import type { BookmarkItem, PageNoteItem } from "@/types/book";

describe("Reader Persistence (IndexedDB + localStorage fallback)", () => {
  const bookId = "test-book-mundo-de-tramas";

  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists, sorts, and deletes bookmarks across reloads", async () => {
    const bm7: BookmarkItem = {
      id: `${bookId}-bm-7`,
      bookId,
      pageNumber: 7,
      title: "Domínio de Magias e Técnicas",
      chapter: "Domínio de Magias e Técnicas",
      color: "gold",
      createdAt: 1000,
    };
    const bm2: BookmarkItem = {
      id: `${bookId}-bm-2`,
      bookId,
      pageNumber: 2,
      title: "Sistema de Perfis e Classes",
      chapter: "Perfis e Classes",
      color: "red",
      createdAt: 2000,
    };

    await saveBookmark(bm7);
    await saveBookmark(bm2);

    const loaded = await loadBookmarks(bookId);
    expect(loaded.map((b) => b.pageNumber)).toEqual([2, 7]);
    expect(loaded[0].color).toBe("red");
    expect(loaded[1].color).toBe("gold");

    await deleteBookmark(bookId, bm2.id);
    const afterDelete = await loadBookmarks(bookId);
    expect(afterDelete.map((b) => b.pageNumber)).toEqual([7]);
  });

  it("persists and restores last read page and audio preferences", async () => {
    await saveReaderPreferences({
      bookId,
      lastPageNumber: 6,
      audioEnabled: false,
      reducedMotionOverride: true,
      focusedReadingDefault: false,
      updatedAt: Date.now(),
    });

    const prefs = await loadReaderPreferences(bookId);
    expect(prefs.lastPageNumber).toBe(6);
    expect(prefs.audioEnabled).toBe(false);
    expect(prefs.reducedMotionOverride).toBe(true);
  });

  it("persists, updates, and deletes page notes across reloads", async () => {
    const note2: PageNoteItem = {
      id: `${bookId}-note-2`,
      bookId,
      pageNumber: 2,
      content: "Regra da mesa: Guerreiro começa com escudo leve.",
      updatedAt: 1000,
    };
    const note6: PageNoteItem = {
      id: `${bookId}-note-6`,
      bookId,
      pageNumber: 6,
      content: "Passos acima de 1d12 somam +1 cumulativo.",
      updatedAt: 2000,
    };

    await savePageNote(note6);
    await savePageNote(note2);

    const loaded = await loadPageNotes(bookId);
    expect(loaded.map((n) => n.pageNumber)).toEqual([2, 6]);
    expect(loaded[0].content).toContain("escudo leve");

    await deletePageNote(bookId, note2.id);
    const afterDelete = await loadPageNotes(bookId);
    expect(afterDelete.map((n) => n.pageNumber)).toEqual([6]);
  });
});
