"use client";

import { create } from "zustand";
import type {
  ActiveDrag,
  BookGeometryMetrics,
  BookManifest,
  BookmarkColor,
  BookmarkItem,
  BookPageData,
  BookState,
  DragDirection,
  LayoutMode,
  PageNoteItem,
  PerformanceTier,
  PhysicalSheet,
  SpreadPair,
} from "@/types/book";
import { DEFAULT_BOOK_ID, getBookById } from "@/data/library";
import {
  buildPhysicalSheets,
  buildSpreads,
  calculateBookMetrics,
  getPublishedPages,
  pageNumberToSpreadIndex,
} from "@/lib/pagination";
import { canTransition, isBookAnimating } from "@/lib/stateMachine";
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

interface BookStoreState {
  manifest: BookManifest;
  pages: BookPageData[];
  spreads: SpreadPair[];
  sheets: PhysicalSheet[];
  metrics: BookGeometryMetrics;

  bookState: BookState;
  currentSpread: number;
  activePageNumber: number;
  lastSavedPageNumber: number;
  hasHydratedStorage: boolean;

  activeDrag: ActiveDrag | null;
  targetSpread: number | null;
  flipDirection: DragDirection | null;
  navigationToken: number;

  indexOpen: boolean;
  searchOpen: boolean;
  bookmarksOpen: boolean;
  overviewOpen: boolean;
  toolsOpen: boolean;
  notesOpen: boolean;
  transcriptOpen: boolean;
  focusedReading: boolean;
  zoomLevel: number;
  zoomPan: { x: number; y: number };
  zoomSide: "left" | "right";
  zoom3D: number;
  pan3D: { x: number; y: number };
  cameraFocus: "spread" | "left" | "right";
  highlightedQuery: string | null;
  controlsVisible: boolean;

  bookmarks: BookmarkItem[];
  notes: PageNoteItem[];
  audioEnabled: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
  fallbackMode: boolean;
  performanceTier: PerformanceTier;
  layoutMode: LayoutMode;
  singlePageMode: boolean;
  isDocumentHidden: boolean;

  hydrateFromStorage: () => Promise<void>;
  loadBook: (bookId: string) => Promise<void>;
  openBook: (targetPage?: number) => boolean;
  completeOpening: () => void;
  closeBook: () => boolean;
  completeClosing: () => void;

  startDrag: (
    sheetIndex: number,
    direction: DragDirection,
    dragY: number,
    pointerId: number | null
  ) => boolean;
  updateDrag: (progress: number, dragY: number, velocity: number) => void;
  releaseDrag: (shouldComplete: boolean) => void;
  stepNext: () => boolean;
  stepPrev: () => boolean;
  goToPage: (pageNumber: number, highlightQuery?: string | null) => boolean;
  completeFlip: (newSpread: number) => void;
  completeNavigation: (newSpread: number) => void;
  syncActivePageInSingleMode: (pageNumber: number) => void;

  setZoom: (level: number, side?: "left" | "right") => void;
  adjustZoom: (delta: number) => void;
  setZoomPan: (pan: { x: number; y: number }) => void;
  resetZoom: () => void;
  setZoom3D: (level: number) => void;
  adjustZoom3D: (delta: number) => void;
  setPan3D: (pan: { x: number; y: number }) => void;
  resetZoom3D: () => void;
  setCameraFocus: (focus: "spread" | "left" | "right") => void;
  setFocusedReading: (enabled: boolean, pageNumber?: number) => void;

  setIndexOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setBookmarksOpen: (open: boolean) => void;
  setOverviewOpen: (open: boolean) => void;
  setToolsOpen: (open: boolean) => void;
  setNotesOpen: (open: boolean) => void;
  setTranscriptOpen: (open: boolean) => void;
  closeAllPanels: () => void;
  setControlsVisible: (visible: boolean) => void;

  toggleBookmark: (pageNumber: number, color?: BookmarkColor) => Promise<void>;
  removeBookmarkById: (bookmarkId: string) => Promise<void>;
  updateBookmarkColor: (bookmarkId: string, color: BookmarkColor) => Promise<void>;
  saveNote: (pageNumber: number, content: string) => Promise<void>;
  deleteNote: (pageNumber: number) => Promise<void>;

  setAudioEnabled: (enabled: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
  setFallbackMode: (fallback: boolean) => void;
  setPerformanceTier: (tier: PerformanceTier) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setDocumentHidden: (hidden: boolean) => void;
}

function buildBookDerived(manifest: BookManifest) {
  const pages = getPublishedPages(manifest);
  const spreads = buildSpreads(pages);
  const sheets = buildPhysicalSheets(pages);
  const metrics = calculateBookMetrics(pages);
  return { pages, spreads, sheets, metrics };
}

const initialManifest = getBookById(DEFAULT_BOOK_ID);
const initialDerived = buildBookDerived(initialManifest);

let loadBookRequestSeq = 0;

function persistCurrentPrefs(state: BookStoreState, overridePage?: number) {
  // Evita sobrescrever progresso salvo antes da hidratação do storage concluir
  if (!state.hasHydratedStorage) return;
  const pageNum = overridePage ?? state.activePageNumber;
  void saveReaderPreferences({
    bookId: state.manifest.id,
    lastPageNumber: pageNum,
    audioEnabled: state.audioEnabled,
    reducedMotionOverride: state.reducedMotion,
    focusedReadingDefault: state.focusedReading,
    updatedAt: Date.now(),
  });
}

export const useBookStore = create<BookStoreState>((set, get) => ({
  manifest: initialManifest,
  ...initialDerived,

  bookState: "CLOSED",
  currentSpread: 0,
  activePageNumber: 1,
  lastSavedPageNumber: 1,
  hasHydratedStorage: false,

  activeDrag: null,
  targetSpread: null,
  flipDirection: null,
  navigationToken: 0,

  indexOpen: false,
  searchOpen: false,
  bookmarksOpen: false,
  overviewOpen: false,
  toolsOpen: false,
  notesOpen: false,
  transcriptOpen: false,
  focusedReading: false,
  zoomLevel: 1,
  zoomPan: { x: 0, y: 0 },
  zoomSide: "right",
  zoom3D: 1,
  pan3D: { x: 0, y: 0 },
  cameraFocus: "spread",
  highlightedQuery: null,
  controlsVisible: true,

  bookmarks: [],
  notes: [],
  audioEnabled: true,
  reducedMotion: false,
  webglSupported: true,
  fallbackMode: false,
  performanceTier: "high",
  layoutMode: "desktop",
  singlePageMode: false,
  isDocumentHidden: false,

  hydrateFromStorage: async () => {
    const bookId = get().manifest.id;
    const [bookmarks, notes, prefs] = await Promise.all([
      loadBookmarks(bookId),
      loadPageNotes(bookId),
      loadReaderPreferences(bookId),
    ]);
    const totalPages = get().pages.length;
    const validLastPage = Math.max(1, Math.min(totalPages, prefs.lastPageNumber || 1));

    set((prev) => ({
      bookmarks,
      notes,
      lastSavedPageNumber: validLastPage,
      activePageNumber: prev.bookState === "CLOSED" ? 1 : prev.activePageNumber,
      audioEnabled: prefs.audioEnabled,
      reducedMotion: prev.reducedMotion || prefs.reducedMotionOverride,
      hasHydratedStorage: true,
    }));
  },

  loadBook: async (bookId: string) => {
    const reqId = ++loadBookRequestSeq;
    const manifest = getBookById(bookId);
    const derived = buildBookDerived(manifest);
    const [bookmarks, notes, prefs] = await Promise.all([
      loadBookmarks(manifest.id),
      loadPageNotes(manifest.id),
      loadReaderPreferences(manifest.id),
    ]);
    if (reqId !== loadBookRequestSeq) return;

    const validLastPage = Math.max(
      1,
      Math.min(derived.pages.length, prefs.lastPageNumber || 1)
    );

    set((prev) => ({
      manifest,
      ...derived,
      bookState: "CLOSED",
      currentSpread: 0,
      activePageNumber: 1,
      lastSavedPageNumber: validLastPage,
      bookmarks,
      notes,
      audioEnabled: prev.audioEnabled,
      activeDrag: null,
      targetSpread: null,
      flipDirection: null,
      zoomLevel: 1,
      zoomPan: { x: 0, y: 0 },
      zoomSide: "right",
      zoom3D: 1,
      pan3D: { x: 0, y: 0 },
      cameraFocus: "spread",
      highlightedQuery: null,
      focusedReading: false,
      indexOpen: false,
      searchOpen: false,
      bookmarksOpen: false,
      overviewOpen: false,
      toolsOpen: false,
      notesOpen: false,
      transcriptOpen: false,
      controlsVisible: true,
      hasHydratedStorage: true,
    }));
  },

  openBook: (targetPage?: number) => {
    const state = get();
    if (!canTransition(state.bookState, "OPENING")) return false;

    // Ao abrir o livro normalmente, a Página 01 é sempre a primeira a aparecer
    const desiredPage = targetPage ?? 1;
    const clampedPage = Math.max(1, Math.min(state.pages.length, desiredPage));
    const spread = pageNumberToSpreadIndex(clampedPage, state.pages.length);

    // Em modo fallback 2D (sem BookAnimationController), conclui abertura de forma síncrona
    const nextBookState: BookState = state.fallbackMode ? "OPEN" : "OPENING";

    set({
      bookState: nextBookState,
      currentSpread: spread,
      activePageNumber: clampedPage,
      lastSavedPageNumber:
        targetPage !== undefined ? clampedPage : state.lastSavedPageNumber,
      zoomSide: clampedPage % 2 === 1 ? "left" : "right",
      cameraFocus: "spread",
      targetSpread: state.fallbackMode ? null : spread,
      controlsVisible: true,
      navigationToken: state.navigationToken + 1,
    });
    if (targetPage !== undefined) {
      persistCurrentPrefs(get(), clampedPage);
    }
    return true;
  },

  completeOpening: () => {
    const state = get();
    if (!canTransition(state.bookState, "OPEN")) return;
    set({
      bookState: "OPEN",
      targetSpread: null,
      controlsVisible: true,
    });
  },

  closeBook: () => {
    const state = get();
    if (state.bookState === "CLOSED" || state.bookState === "CLOSING") {
      return false;
    }

    if (state.bookState === "ZOOMED") {
      set({
        zoomLevel: 1,
        zoomPan: { x: 0, y: 0 },
        focusedReading: false,
      });
    }

    const latest = get();
    if (!canTransition(latest.bookState, "CLOSING")) return false;

    const nextBookState: BookState = latest.fallbackMode ? "CLOSED" : "CLOSING";

    set({
      bookState: nextBookState,
      indexOpen: false,
      searchOpen: false,
      bookmarksOpen: false,
      overviewOpen: false,
      toolsOpen: false,
      notesOpen: false,
      transcriptOpen: false,
      focusedReading: false,
      zoomLevel: 1,
      zoomPan: { x: 0, y: 0 },
      zoom3D: 1,
      pan3D: { x: 0, y: 0 },
      cameraFocus: "spread",
      highlightedQuery: null,
      activeDrag: null,
      targetSpread: null,
      flipDirection: null,
      navigationToken: latest.navigationToken + 1,
    });
    return true;
  },

  completeClosing: () => {
    const state = get();
    if (!canTransition(state.bookState, "CLOSED")) return;
    set({
      bookState: "CLOSED",
      activeDrag: null,
      targetSpread: null,
      flipDirection: null,
    });
  },

  startDrag: (sheetIndex, direction, dragY, pointerId) => {
    const state = get();
    if (state.bookState !== "OPEN") return false;
    if (sheetIndex < 0 || sheetIndex >= state.sheets.length) return false;
    if (!canTransition(state.bookState, "DRAGGING")) return false;

    const initialProgress = direction === "forward" ? 0.02 : 0.98;
    set({
      bookState: "DRAGGING",
      activeDrag: {
        sheetIndex,
        direction,
        progress: initialProgress,
        dragY,
        velocity: 0,
        pointerId,
      },
      flipDirection: direction,
      targetSpread:
        direction === "forward"
          ? Math.min(state.spreads.length - 1, state.currentSpread + 1)
          : Math.max(0, state.currentSpread - 1),
    });
    return true;
  },

  updateDrag: (progress, dragY, velocity) => {
    const state = get();
    if (state.bookState !== "DRAGGING" || !state.activeDrag) return;
    set({
      activeDrag: {
        ...state.activeDrag,
        progress: Math.max(0, Math.min(1, progress)),
        dragY: Math.max(-1, Math.min(1, dragY)),
        velocity,
      },
    });
  },

  releaseDrag: (shouldComplete) => {
    const state = get();
    if (state.bookState !== "DRAGGING" || !state.activeDrag) return;

    const { direction, sheetIndex } = state.activeDrag;
    const nextSpread = shouldComplete
      ? direction === "forward"
        ? sheetIndex + 1
        : sheetIndex
      : state.currentSpread;

    set({
      bookState: "FLIPPING",
      targetSpread: nextSpread,
      navigationToken: state.navigationToken + 1,
    });
  },

  stepNext: () => {
    const state = get();
    if (state.bookState === "CLOSED") {
      return state.openBook();
    }
    if (isBookAnimating(state.bookState) || state.bookState === "DRAGGING") {
      return false;
    }

    if (state.singlePageMode || state.focusedReading || state.bookState === "ZOOMED") {
      if (state.activePageNumber >= state.pages.length) return false;
      const nextPage = state.activePageNumber + 1;
      const nextSpread = pageNumberToSpreadIndex(nextPage, state.pages.length);

      if (
        state.focusedReading ||
        state.bookState === "ZOOMED" ||
        state.fallbackMode ||
        state.reducedMotion
      ) {
        set({
          currentSpread: nextSpread,
          activePageNumber: nextPage,
          lastSavedPageNumber: nextPage,
          zoomSide: nextPage % 2 === 1 ? "left" : "right",
          navigationToken: state.navigationToken + 1,
        });
        persistCurrentPrefs(get(), nextPage);
        return true;
      }

      if (nextSpread === state.currentSpread) {
        set({
          activePageNumber: nextPage,
          lastSavedPageNumber: nextPage,
          zoomSide: nextPage % 2 === 1 ? "left" : "right",
        });
        persistCurrentPrefs(get(), nextPage);
        return true;
      }

      if (!canTransition(state.bookState, "FLIPPING")) return false;
      set({
        bookState: "FLIPPING",
        targetSpread: nextSpread,
        activePageNumber: nextPage,
        lastSavedPageNumber: nextPage,
        zoomSide: nextPage % 2 === 1 ? "left" : "right",
        flipDirection: "forward",
        navigationToken: state.navigationToken + 1,
      });
      persistCurrentPrefs(get(), nextPage);
      return true;
    }

    if (state.currentSpread >= state.spreads.length - 1) return false;
    const nextSpread = state.currentSpread + 1;
    const nextPage = nextSpread * 2 + 1;

    if (state.fallbackMode || state.reducedMotion) {
      set({
        currentSpread: nextSpread,
        activePageNumber: nextPage,
        lastSavedPageNumber: nextPage,
        zoomSide: "left",
        controlsVisible: true,
        navigationToken: state.navigationToken + 1,
      });
      persistCurrentPrefs(get(), nextPage);
      return true;
    }

    if (!canTransition(state.bookState, "FLIPPING")) return false;
    set({
      bookState: "FLIPPING",
      targetSpread: nextSpread,
      flipDirection: "forward",
      navigationToken: state.navigationToken + 1,
      controlsVisible: true,
    });
    return true;
  },

  stepPrev: () => {
    const state = get();
    if (isBookAnimating(state.bookState) || state.bookState === "DRAGGING") {
      return false;
    }

    if (state.singlePageMode || state.focusedReading || state.bookState === "ZOOMED") {
      if (state.activePageNumber <= 1) return false;
      const prevPage = state.activePageNumber - 1;
      const prevSpread = pageNumberToSpreadIndex(prevPage, state.pages.length);

      if (
        state.focusedReading ||
        state.bookState === "ZOOMED" ||
        state.fallbackMode ||
        state.reducedMotion
      ) {
        set({
          currentSpread: prevSpread,
          activePageNumber: prevPage,
          lastSavedPageNumber: prevPage,
          zoomSide: prevPage % 2 === 1 ? "left" : "right",
          navigationToken: state.navigationToken + 1,
        });
        persistCurrentPrefs(get(), prevPage);
        return true;
      }

      if (prevSpread === state.currentSpread) {
        set({
          activePageNumber: prevPage,
          lastSavedPageNumber: prevPage,
          zoomSide: prevPage % 2 === 1 ? "left" : "right",
        });
        persistCurrentPrefs(get(), prevPage);
        return true;
      }

      if (!canTransition(state.bookState, "FLIPPING")) return false;
      set({
        bookState: "FLIPPING",
        targetSpread: prevSpread,
        activePageNumber: prevPage,
        lastSavedPageNumber: prevPage,
        zoomSide: prevPage % 2 === 1 ? "left" : "right",
        flipDirection: "backward",
        navigationToken: state.navigationToken + 1,
      });
      persistCurrentPrefs(get(), prevPage);
      return true;
    }

    if (state.currentSpread <= 0) return false;
    const prevSpread = state.currentSpread - 1;
    const prevPage = prevSpread * 2 + 1;

    if (state.fallbackMode || state.reducedMotion) {
      set({
        currentSpread: prevSpread,
        activePageNumber: prevPage,
        lastSavedPageNumber: prevPage,
        zoomSide: "left",
        controlsVisible: true,
        navigationToken: state.navigationToken + 1,
      });
      persistCurrentPrefs(get(), prevPage);
      return true;
    }

    if (!canTransition(state.bookState, "FLIPPING")) return false;
    set({
      bookState: "FLIPPING",
      targetSpread: prevSpread,
      flipDirection: "backward",
      navigationToken: state.navigationToken + 1,
      controlsVisible: true,
    });
    return true;
  },

  goToPage: (pageNumber, highlightQuery = null) => {
    const state = get();
    const clampedPage = Math.max(1, Math.min(state.pages.length, Math.floor(pageNumber)));
    const targetSpread = pageNumberToSpreadIndex(clampedPage, state.pages.length);

    if (state.bookState === "CLOSED") {
      set({ highlightedQuery: highlightQuery });
      return state.openBook(clampedPage);
    }

    if (isBookAnimating(state.bookState) || state.bookState === "DRAGGING") {
      return false;
    }

    if (
      state.bookState === "ZOOMED" ||
      state.focusedReading ||
      state.fallbackMode ||
      state.reducedMotion
    ) {
      set({
        currentSpread: targetSpread,
        activePageNumber: clampedPage,
        lastSavedPageNumber: clampedPage,
        zoomSide: clampedPage % 2 === 1 ? "left" : "right",
        highlightedQuery: highlightQuery,
        searchOpen: false,
        navigationToken: state.navigationToken + 1,
      });
      persistCurrentPrefs(get(), clampedPage);
      return true;
    }

    const distance = Math.abs(targetSpread - state.currentSpread);
    if (distance === 0) {
      set({
        activePageNumber: clampedPage,
        lastSavedPageNumber: clampedPage,
        zoomSide: clampedPage % 2 === 1 ? "left" : "right",
        highlightedQuery: highlightQuery,
        searchOpen: false,
      });
      persistCurrentPrefs(get(), clampedPage);
      return true;
    }

    const direction: DragDirection =
      targetSpread > state.currentSpread ? "forward" : "backward";
    const nextState: BookState = distance === 1 ? "FLIPPING" : "NAVIGATING";
    if (!canTransition(state.bookState, nextState)) return false;

    set({
      bookState: nextState,
      targetSpread,
      activePageNumber: clampedPage,
      lastSavedPageNumber: clampedPage,
      zoomSide: clampedPage % 2 === 1 ? "left" : "right",
      flipDirection: direction,
      highlightedQuery: highlightQuery,
      searchOpen: false,
      navigationToken: state.navigationToken + 1,
    });
    persistCurrentPrefs(get(), clampedPage);
    return true;
  },

  completeFlip: (newSpread) => {
    const state = get();
    const clampedSpread = Math.max(0, Math.min(state.spreads.length - 1, newSpread));
    const spreadPair = state.spreads[clampedSpread];
    const currentActiveBelongsToSpread =
      spreadPair &&
      (spreadPair.leftPage?.pageNumber === state.activePageNumber ||
        spreadPair.rightPage?.pageNumber === state.activePageNumber);

    const nextActivePage = currentActiveBelongsToSpread
      ? state.activePageNumber
      : spreadPair?.leftPage?.pageNumber ?? clampedSpread * 2 + 1;

    set({
      bookState: "OPEN",
      currentSpread: clampedSpread,
      activePageNumber: nextActivePage,
      lastSavedPageNumber: nextActivePage,
      zoomSide: nextActivePage % 2 === 1 ? "left" : "right",
      zoom3D: 1,
      pan3D: { x: 0, y: 0 },
      activeDrag: null,
      targetSpread: null,
      flipDirection: null,
    });
    persistCurrentPrefs(get(), nextActivePage);
  },

  completeNavigation: (newSpread) => {
    get().completeFlip(newSpread);
  },

  syncActivePageInSingleMode: (pageNumber) => {
    const state = get();
    const clamped = Math.max(1, Math.min(state.pages.length, pageNumber));
    set({
      activePageNumber: clamped,
      lastSavedPageNumber: clamped,
      zoomSide: clamped % 2 === 1 ? "left" : "right",
    });
    persistCurrentPrefs(get(), clamped);
  },

  setZoom: (level, side) => {
    const state = get();
    // Bloqueia transições ilegais como DRAGGING -> ZOOMED ou CLOSED -> ZOOMED
    if (state.bookState !== "OPEN" && state.bookState !== "ZOOMED") return;

    const clamped = Math.max(1, Math.min(3.2, Number(level.toFixed(2))));
    const spread = state.spreads[state.currentSpread];
    const resolvedSide: "left" | "right" =
      side ??
      (state.activePageNumber % 2 === 1 ? "left" : "right");

    const syncedPage =
      resolvedSide === "left"
        ? spread?.leftPage?.pageNumber ?? state.activePageNumber
        : spread?.rightPage?.pageNumber ??
          spread?.leftPage?.pageNumber ??
          state.activePageNumber;

    if (clamped > 1.02) {
      if (state.bookState === "OPEN" && !canTransition("OPEN", "ZOOMED")) return;
      set({
        bookState: "ZOOMED",
        zoomLevel: clamped,
        zoomSide: resolvedSide,
        activePageNumber: syncedPage,
        lastSavedPageNumber: syncedPage,
        controlsVisible: true,
      });
    } else {
      set({
        bookState: state.bookState === "ZOOMED" ? "OPEN" : state.bookState,
        zoomLevel: 1,
        zoomPan: { x: 0, y: 0 },
        zoomSide: resolvedSide,
        activePageNumber: syncedPage,
      });
    }
  },

  adjustZoom: (delta) => {
    const state = get();
    const preferredSide =
      state.bookState === "ZOOMED"
        ? state.zoomSide
        : state.activePageNumber % 2 === 1
          ? "left"
          : "right";
    state.setZoom(state.zoomLevel + delta, preferredSide);
  },

  setZoomPan: (pan) => set({ zoomPan: pan }),

  resetZoom: () => {
    const state = get();
    set({
      zoomLevel: 1,
      zoomPan: { x: 0, y: 0 },
      zoom3D: 1,
      pan3D: { x: 0, y: 0 },
      bookState: state.bookState === "ZOOMED" ? "OPEN" : state.bookState,
    });
  },

  setZoom3D: (level) => {
    const clamped = Math.max(1, Math.min(2.1, Number(level.toFixed(2))));
    set((prev) => ({
      zoom3D: clamped,
      pan3D: clamped <= 1.01 ? { x: 0, y: 0 } : prev.pan3D,
      controlsVisible: true,
    }));
  },

  adjustZoom3D: (delta) => {
    const state = get();
    state.setZoom3D(state.zoom3D + delta);
  },

  setPan3D: (pan) => {
    const z = get().zoom3D;
    const maxPanX = Math.max(0, (z - 1) * 1.45);
    const maxPanY = Math.max(0, (z - 1) * 1.15);
    set({
      pan3D: {
        x: Math.max(-maxPanX, Math.min(maxPanX, pan.x)),
        y: Math.max(-maxPanY, Math.min(maxPanY, pan.y)),
      },
    });
  },

  resetZoom3D: () => set({ zoom3D: 1, pan3D: { x: 0, y: 0 } }),

  setCameraFocus: (focus) => {
    const state = get();
    const spread = state.spreads[state.currentSpread];
    let nextActive = state.activePageNumber;
    if (focus === "left" && spread?.leftPage) {
      nextActive = spread.leftPage.pageNumber;
    } else if (focus === "right" && spread?.rightPage) {
      nextActive = spread.rightPage.pageNumber;
    }
    set({
      cameraFocus: focus,
      zoom3D: 1,
      pan3D: { x: 0, y: 0 },
      activePageNumber: nextActive,
      zoomSide: focus === "right" ? "right" : focus === "left" ? "left" : state.zoomSide,
      controlsVisible: true,
    });
  },

  setFocusedReading: (enabled, pageNumber) => {
    const initial = get();
    if (initial.bookState === "CLOSED" && enabled) {
      initial.openBook(pageNumber ?? initial.activePageNumber);
    }
    const latest = get();
    const nextPage = Math.max(
      1,
      Math.min(latest.pages.length, pageNumber ?? latest.activePageNumber)
    );
    const nextSpread = pageNumberToSpreadIndex(nextPage, latest.pages.length);

    set({
      focusedReading: enabled,
      currentSpread: nextSpread,
      activePageNumber: nextPage,
      lastSavedPageNumber: nextPage,
      zoomSide: nextPage % 2 === 1 ? "left" : "right",
      zoomLevel: enabled ? latest.zoomLevel : 1,
      zoomPan: { x: 0, y: 0 },
      bookState:
        !enabled && latest.bookState === "ZOOMED"
          ? "OPEN"
          : latest.bookState,
      controlsVisible: true,
    });
  },

  setIndexOpen: (open) =>
    set({
      indexOpen: open,
      searchOpen: open ? false : get().searchOpen,
      bookmarksOpen: open ? false : get().bookmarksOpen,
      overviewOpen: open ? false : get().overviewOpen,
      toolsOpen: open ? false : get().toolsOpen,
      notesOpen: open ? false : get().notesOpen,
      controlsVisible: true,
    }),

  setSearchOpen: (open) =>
    set({
      searchOpen: open,
      indexOpen: open ? false : get().indexOpen,
      bookmarksOpen: open ? false : get().bookmarksOpen,
      overviewOpen: open ? false : get().overviewOpen,
      toolsOpen: open ? false : get().toolsOpen,
      notesOpen: open ? false : get().notesOpen,
      controlsVisible: true,
    }),

  setBookmarksOpen: (open) =>
    set({
      bookmarksOpen: open,
      indexOpen: open ? false : get().indexOpen,
      searchOpen: open ? false : get().searchOpen,
      overviewOpen: open ? false : get().overviewOpen,
      toolsOpen: open ? false : get().toolsOpen,
      notesOpen: open ? false : get().notesOpen,
      controlsVisible: true,
    }),

  setOverviewOpen: (open) =>
    set({
      overviewOpen: open,
      indexOpen: open ? false : get().indexOpen,
      searchOpen: open ? false : get().searchOpen,
      bookmarksOpen: open ? false : get().bookmarksOpen,
      toolsOpen: open ? false : get().toolsOpen,
      notesOpen: open ? false : get().notesOpen,
      controlsVisible: true,
    }),

  setToolsOpen: (open) =>
    set({
      toolsOpen: open,
      indexOpen: open ? false : get().indexOpen,
      searchOpen: open ? false : get().searchOpen,
      bookmarksOpen: open ? false : get().bookmarksOpen,
      overviewOpen: open ? false : get().overviewOpen,
      notesOpen: open ? false : get().notesOpen,
      controlsVisible: true,
    }),

  setNotesOpen: (open) =>
    set({
      notesOpen: open,
      indexOpen: open ? false : get().indexOpen,
      searchOpen: open ? false : get().searchOpen,
      bookmarksOpen: open ? false : get().bookmarksOpen,
      overviewOpen: open ? false : get().overviewOpen,
      toolsOpen: open ? false : get().toolsOpen,
      controlsVisible: true,
    }),

  setTranscriptOpen: (open) => set({ transcriptOpen: open, controlsVisible: true }),

  closeAllPanels: () =>
    set({
      indexOpen: false,
      searchOpen: false,
      bookmarksOpen: false,
      overviewOpen: false,
      toolsOpen: false,
      notesOpen: false,
      transcriptOpen: false,
    }),

  setControlsVisible: (visible) => set({ controlsVisible: visible }),

  toggleBookmark: async (pageNumber, color = "red") => {
    const state = get();
    const existing = state.bookmarks.find((b) => b.pageNumber === pageNumber);
    if (existing) {
      const next = state.bookmarks.filter((b) => b.id !== existing.id);
      set({ bookmarks: next });
      await deleteBookmark(state.manifest.id, existing.id);
      return;
    }

    const page = state.pages.find((p) => p.pageNumber === pageNumber);
    if (!page) return;

    const item: BookmarkItem = {
      id: `${state.manifest.id}-bm-${pageNumber}`,
      bookId: state.manifest.id,
      pageNumber: page.pageNumber,
      title: page.title,
      chapter: page.chapter,
      color,
      createdAt: Date.now(),
    };

    const next = [...state.bookmarks, item].sort(
      (a, b) => a.pageNumber - b.pageNumber
    );
    set({ bookmarks: next });
    await saveBookmark(item);
  },

  removeBookmarkById: async (bookmarkId) => {
    const state = get();
    const next = state.bookmarks.filter((b) => b.id !== bookmarkId);
    set({ bookmarks: next });
    await deleteBookmark(state.manifest.id, bookmarkId);
  },

  updateBookmarkColor: async (bookmarkId, color) => {
    const state = get();
    const target = state.bookmarks.find((b) => b.id === bookmarkId);
    if (!target) return;
    const updated: BookmarkItem = { ...target, color };
    const next = state.bookmarks.map((b) => (b.id === bookmarkId ? updated : b));
    set({ bookmarks: next });
    await saveBookmark(updated);
  },

  saveNote: async (pageNumber, content) => {
    const state = get();
    const trimmed = content.trim();
    const noteId = `${state.manifest.id}-note-${pageNumber}`;
    if (!trimmed) {
      await get().deleteNote(pageNumber);
      return;
    }
    const item: PageNoteItem = {
      id: noteId,
      bookId: state.manifest.id,
      pageNumber,
      content: trimmed.slice(0, 2000),
      updatedAt: Date.now(),
    };
    const next = [
      ...state.notes.filter((n) => n.id !== noteId),
      item,
    ].sort((a, b) => a.pageNumber - b.pageNumber);
    set({ notes: next });
    await savePageNote(item);
  },

  deleteNote: async (pageNumber) => {
    const state = get();
    const noteId = `${state.manifest.id}-note-${pageNumber}`;
    const next = state.notes.filter((n) => n.id !== noteId);
    set({ notes: next });
    await deletePageNote(state.manifest.id, noteId);
  },

  setAudioEnabled: (enabled) => {
    set({ audioEnabled: enabled });
    persistCurrentPrefs(get());
  },

  setReducedMotion: (reduced) => {
    set({ reducedMotion: reduced });
    persistCurrentPrefs(get());
  },

  setWebglSupported: (supported) => {
    if (!supported) {
      get().setFallbackMode(true);
    }
    set({ webglSupported: supported });
  },

  setFallbackMode: (fallback) => {
    set((prev) => {
      let nextState = prev.bookState;
      let nextSpread = prev.currentSpread;
      // Normaliza qualquer estado transitório se alternar para 2D ou perder contexto WebGL
      if (fallback) {
        if (prev.bookState === "CLOSING") {
          nextState = "CLOSED";
        } else if (
          prev.bookState === "OPENING" ||
          prev.bookState === "DRAGGING" ||
          prev.bookState === "FLIPPING" ||
          prev.bookState === "NAVIGATING"
        ) {
          nextState = "OPEN";
          if (prev.targetSpread !== null) {
            nextSpread = prev.targetSpread;
          }
        }
      }
      return {
        fallbackMode: fallback,
        bookState: nextState,
        currentSpread: nextSpread,
        activeDrag: null,
        targetSpread: null,
        flipDirection: null,
      };
    });
  },

  setPerformanceTier: (tier) => set({ performanceTier: tier }),

  setLayoutMode: (mode) =>
    set({
      layoutMode: mode,
      singlePageMode: mode === "mobile" || mode === "tablet-portrait",
    }),

  setDocumentHidden: (hidden) => set({ isDocumentHidden: hidden }),
}));
