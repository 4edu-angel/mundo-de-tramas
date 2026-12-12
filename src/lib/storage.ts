import type { BookmarkItem, PageNoteItem, ReaderPreferences } from "@/types/book";

const DB_NAME = "mundo-de-tramas-reader-db";
const DB_VERSION = 2;
const BOOKMARKS_STORE = "bookmarks";
const PREFS_STORE = "preferences";
const NOTES_STORE = "notes";

const LS_BOOKMARKS_PREFIX = "mdt_bookmarks_";
const LS_PREFS_PREFIX = "mdt_prefs_";
const LS_NOTES_PREFIX = "mdt_notes_";

interface LocalBookmarkEnvelope {
  items: BookmarkItem[];
  updatedAt: number;
}

interface LocalNotesEnvelope {
  items: PageNoteItem[];
  updatedAt: number;
}

function hasIndexedDB(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDB()) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    let settled = false;
    const timer =
      typeof window !== "undefined"
        ? window.setTimeout(() => {
            if (settled) return;
            settled = true;
            reject(new Error("IndexedDB open timeout"));
          }, 1500)
        : null;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      if (timer !== null && typeof window !== "undefined") {
        window.clearTimeout(timer);
      }
      fn();
    };

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BOOKMARKS_STORE)) {
        const store = db.createObjectStore(BOOKMARKS_STORE, { keyPath: "id" });
        store.createIndex("by_bookId", "bookId", { unique: false });
      }
      if (!db.objectStoreNames.contains(PREFS_STORE)) {
        db.createObjectStore(PREFS_STORE, { keyPath: "bookId" });
      }
      if (!db.objectStoreNames.contains(NOTES_STORE)) {
        const notesStore = db.createObjectStore(NOTES_STORE, { keyPath: "id" });
        notesStore.createIndex("by_bookId", "bookId", { unique: false });
      }
    };

    request.onblocked = () => {
      finish(() => reject(new Error("IndexedDB upgrade blocked")));
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      if (settled) {
        db.close();
        return;
      }
      finish(() => resolve(db));
    };

    request.onerror = () => {
      finish(() =>
        reject(request.error ?? new Error("Failed to open IndexedDB"))
      );
    };
  });
}

function readLocalBookmarkEnvelope(bookId: string): LocalBookmarkEnvelope | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${LS_BOOKMARKS_PREFIX}${bookId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { items: parsed as BookmarkItem[], updatedAt: 1 };
    }
    if (parsed && Array.isArray(parsed.items)) {
      return {
        items: parsed.items as BookmarkItem[],
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 1,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLocalBookmarkEnvelope(bookId: string, items: BookmarkItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const envelope: LocalBookmarkEnvelope = {
      items,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(
      `${LS_BOOKMARKS_PREFIX}${bookId}`,
      JSON.stringify(envelope)
    );
  } catch {
    // Quota or private browsing mode
  }
}

function readLocalPreferences(bookId: string): ReaderPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${LS_PREFS_PREFIX}${bookId}`);
    if (!raw) return null;
    return JSON.parse(raw) as ReaderPreferences;
  } catch {
    return null;
  }
}

function writeLocalPreferences(prefs: ReaderPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${LS_PREFS_PREFIX}${prefs.bookId}`, JSON.stringify(prefs));
  } catch {
    // Quota or private browsing mode
  }
}

function readLocalNotesEnvelope(bookId: string): LocalNotesEnvelope | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${LS_NOTES_PREFIX}${bookId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) {
      return {
        items: parsed.items as PageNoteItem[],
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 1,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLocalNotesEnvelope(bookId: string, items: PageNoteItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const envelope: LocalNotesEnvelope = {
      items,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(
      `${LS_NOTES_PREFIX}${bookId}`,
      JSON.stringify(envelope)
    );
  } catch {
    // Quota or private browsing mode
  }
}

export async function loadBookmarks(bookId: string): Promise<BookmarkItem[]> {
  const localEnv = readLocalBookmarkEnvelope(bookId);

  try {
    const db = await openDatabase();
    let idbItems: BookmarkItem[];
    try {
      idbItems = await new Promise<BookmarkItem[]>((resolve, reject) => {
        const tx = db.transaction(BOOKMARKS_STORE, "readonly");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        const index = tx.objectStore(BOOKMARKS_STORE).index("by_bookId");
        const req = index.getAll(bookId);
        req.onsuccess = () => resolve((req.result as BookmarkItem[]) ?? []);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }

    const idbLatest = idbItems.reduce((max, item) => Math.max(max, item.createdAt), 0);
    if (localEnv && localEnv.updatedAt >= idbLatest) {
      return [...localEnv.items].sort((a, b) => a.pageNumber - b.pageNumber);
    }

    if (!localEnv && idbItems.length > 0) {
      writeLocalBookmarkEnvelope(bookId, idbItems);
    }

    return idbItems.sort((a, b) => a.pageNumber - b.pageNumber);
  } catch {
    return [...(localEnv?.items ?? [])].sort((a, b) => a.pageNumber - b.pageNumber);
  }
}

export async function saveBookmark(item: BookmarkItem): Promise<void> {
  const existing = (readLocalBookmarkEnvelope(item.bookId)?.items ?? []).filter(
    (b) => b.id !== item.id
  );
  writeLocalBookmarkEnvelope(item.bookId, [...existing, item]);

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(BOOKMARKS_STORE, "readwrite");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        tx.objectStore(BOOKMARKS_STORE).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Fallback localStorage já foi atualizado sincronamente
  }
}

export async function deleteBookmark(bookId: string, bookmarkId: string): Promise<void> {
  const existing = (readLocalBookmarkEnvelope(bookId)?.items ?? []).filter(
    (b) => b.id !== bookmarkId
  );
  writeLocalBookmarkEnvelope(bookId, existing);

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(BOOKMARKS_STORE, "readwrite");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        tx.objectStore(BOOKMARKS_STORE).delete(bookmarkId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Fallback localStorage já foi atualizado sincronamente
  }
}

export async function loadReaderPreferences(
  bookId: string
): Promise<ReaderPreferences> {
  const defaults: ReaderPreferences = {
    bookId,
    lastPageNumber: 1,
    audioEnabled: true,
    reducedMotionOverride: false,
    focusedReadingDefault: false,
    updatedAt: 0,
  };

  const local = readLocalPreferences(bookId);

  try {
    const db = await openDatabase();
    let record: ReaderPreferences | undefined;
    try {
      record = await new Promise<ReaderPreferences | undefined>((resolve, reject) => {
        const tx = db.transaction(PREFS_STORE, "readonly");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        const req = tx.objectStore(PREFS_STORE).get(bookId);
        req.onsuccess = () => resolve(req.result as ReaderPreferences | undefined);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }

    if (record && local) {
      return local.updatedAt >= record.updatedAt
        ? { ...defaults, ...local }
        : { ...defaults, ...record };
    }
    if (record) return { ...defaults, ...record };
    if (local) return { ...defaults, ...local };
    return defaults;
  } catch {
    return local ? { ...defaults, ...local } : defaults;
  }
}

export async function saveReaderPreferences(
  prefs: ReaderPreferences
): Promise<void> {
  const normalized: ReaderPreferences = { ...prefs, updatedAt: Date.now() };
  writeLocalPreferences(normalized);

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(PREFS_STORE, "readwrite");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        tx.objectStore(PREFS_STORE).put(normalized);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Fallback localStorage já foi atualizado sincronamente
  }
}

export async function loadPageNotes(bookId: string): Promise<PageNoteItem[]> {
  const localEnv = readLocalNotesEnvelope(bookId);

  try {
    const db = await openDatabase();
    let idbItems: PageNoteItem[];
    try {
      idbItems = await new Promise<PageNoteItem[]>((resolve, reject) => {
        const tx = db.transaction(NOTES_STORE, "readonly");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        const index = tx.objectStore(NOTES_STORE).index("by_bookId");
        const req = index.getAll(bookId);
        req.onsuccess = () => resolve((req.result as PageNoteItem[]) ?? []);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }

    const idbLatest = idbItems.reduce((max, item) => Math.max(max, item.updatedAt), 0);
    if (localEnv && localEnv.updatedAt >= idbLatest) {
      return [...localEnv.items].sort((a, b) => a.pageNumber - b.pageNumber);
    }

    if (!localEnv && idbItems.length > 0) {
      writeLocalNotesEnvelope(bookId, idbItems);
    }

    return idbItems.sort((a, b) => a.pageNumber - b.pageNumber);
  } catch {
    return [...(localEnv?.items ?? [])].sort((a, b) => a.pageNumber - b.pageNumber);
  }
}

export async function savePageNote(note: PageNoteItem): Promise<void> {
  const normalized: PageNoteItem = {
    ...note,
    content: note.content.slice(0, 2000),
    updatedAt: Date.now(),
  };
  const existing = (readLocalNotesEnvelope(note.bookId)?.items ?? []).filter(
    (n) => n.id !== normalized.id
  );
  writeLocalNotesEnvelope(note.bookId, [...existing, normalized]);

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(NOTES_STORE, "readwrite");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        tx.objectStore(NOTES_STORE).put(normalized);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Fallback localStorage já foi atualizado sincronamente
  }
}

export async function deletePageNote(bookId: string, noteId: string): Promise<void> {
  const existing = (readLocalNotesEnvelope(bookId)?.items ?? []).filter(
    (n) => n.id !== noteId
  );
  writeLocalNotesEnvelope(bookId, existing);

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(NOTES_STORE, "readwrite");
        tx.onabort = () =>
          reject(tx.error ?? new Error("IDB transaction aborted"));
        tx.objectStore(NOTES_STORE).delete(noteId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Fallback localStorage já foi atualizado sincronamente
  }
}
