"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  BookOpenText,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  Feather,
  Layers,
  LayoutGrid,
  List,
  Maximize,
  Minimize,
  MoreHorizontal,
  Search,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { AudioController } from "@/engine/AudioController";
import { isBookAnimating } from "@/lib/stateMachine";

const ICON_BTN_CLASS =
  "relative inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent px-2 text-[#F3E2BE]/85 transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 md:h-9 md:min-w-9 md:px-1.5";

const MOBILE_BAR_BTN_CLASS =
  "relative inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE]/85 transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35";

const MOBILE_POPOVER_BTN_CLASS =
  "relative inline-flex min-h-11 w-full cursor-pointer items-center justify-start gap-2.5 rounded-lg border px-3 py-2 text-left font-display text-xs font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35";

const ACTIVE_BTN_CLASS =
  "border-[#B89551]/60 bg-[#B89551]/20 text-[#F3E2BE]";

export function BookNavigation() {
  const bookState = useBookStore((s) => s.bookState);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const lastSavedPageNumber = useBookStore((s) => s.lastSavedPageNumber);
  const hasHydratedStorage = useBookStore((s) => s.hasHydratedStorage);
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);

  const indexOpen = useBookStore((s) => s.indexOpen);
  const searchOpen = useBookStore((s) => s.searchOpen);
  const bookmarksOpen = useBookStore((s) => s.bookmarksOpen);
  const overviewOpen = useBookStore((s) => s.overviewOpen);
  const toolsOpen = useBookStore((s) => s.toolsOpen);
  const notesOpen = useBookStore((s) => s.notesOpen);
  const transcriptOpen = useBookStore((s) => s.transcriptOpen);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const zoomLevel = useBookStore((s) => s.zoomLevel);
  const zoom3D = useBookStore((s) => s.zoom3D);
  const cameraFocus = useBookStore((s) => s.cameraFocus);
  const highlightedQuery = useBookStore((s) => s.highlightedQuery);
  const controlsVisible = useBookStore((s) => s.controlsVisible);

  const bookmarks = useBookStore((s) => s.bookmarks);
  const notes = useBookStore((s) => s.notes);
  const audioEnabled = useBookStore((s) => s.audioEnabled);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const layoutMode = useBookStore((s) => s.layoutMode);

  const openBook = useBookStore((s) => s.openBook);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const closeBook = useBookStore((s) => s.closeBook);
  const completeClosing = useBookStore((s) => s.completeClosing);
  const stepPrev = useBookStore((s) => s.stepPrev);
  const stepNext = useBookStore((s) => s.stepNext);
  const adjustZoom = useBookStore((s) => s.adjustZoom);
  const resetZoom = useBookStore((s) => s.resetZoom);
  const adjustZoom3D = useBookStore((s) => s.adjustZoom3D);
  const resetZoom3D = useBookStore((s) => s.resetZoom3D);
  const setCameraFocus = useBookStore((s) => s.setCameraFocus);
  const setFocusedReading = useBookStore((s) => s.setFocusedReading);
  const setIndexOpen = useBookStore((s) => s.setIndexOpen);
  const setSearchOpen = useBookStore((s) => s.setSearchOpen);
  const setBookmarksOpen = useBookStore((s) => s.setBookmarksOpen);
  const setOverviewOpen = useBookStore((s) => s.setOverviewOpen);
  const setToolsOpen = useBookStore((s) => s.setToolsOpen);
  const setNotesOpen = useBookStore((s) => s.setNotesOpen);
  const setTranscriptOpen = useBookStore((s) => s.setTranscriptOpen);
  const setAudioEnabled = useBookStore((s) => s.setAudioEnabled);
  const setFallbackMode = useBookStore((s) => s.setFallbackMode);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const mobileContainerRef = useRef<HTMLDivElement>(null);
  const mobilePopoverRef = useRef<HTMLDivElement>(null);
  const mobileMoreBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (bookState === "CLOSED" || layoutMode !== "mobile") {
      setMobileMoreOpen(false);
    }
  }, [bookState, layoutMode]);

  useEffect(() => {
    if (!mobileMoreOpen) return;

    const firstBtn =
      mobilePopoverRef.current?.querySelector<HTMLButtonElement>(
        "button:not(:disabled)"
      );
    firstBtn?.focus();

    const handlePointerDown = (e: PointerEvent) => {
      if (
        mobileContainerRef.current &&
        !mobileContainerRef.current.contains(e.target as Node)
      ) {
        setMobileMoreOpen(false);
        const target = e.target as HTMLElement | null;
        if (!target?.closest?.("button, a, input, select, textarea, [tabindex]")) {
          mobileMoreBtnRef.current?.focus();
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setMobileMoreOpen(false);
        mobileMoreBtnRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [mobileMoreOpen]);

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    AudioController.setEnabled(next);
    setAudioEnabled(next);
  };

  const handleOpenBook = () => {
    const started = openBook();
    if (started && fallbackMode) {
      completeOpening();
    }
  };

  const handleCloseBook = () => {
    setMobileMoreOpen(false);
    const started = closeBook();
    if (started && fallbackMode) {
      completeClosing();
    }
  };

  const handleToggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  if (bookState === "CLOSED") {
    return (
      <>
        <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            data-testid="btn-toggle-audio"
            onClick={handleToggleAudio}
            aria-label={
              audioEnabled
                ? "Silenciar efeitos sonoros"
                : "Ativar efeitos sonoros"
            }
            aria-pressed={audioEnabled}
            title={audioEnabled ? "Silenciar áudio" : "Ativar áudio"}
            className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-[#B89551]/35 bg-[#090909]/80 px-3 text-[#B89551] backdrop-blur-md transition-colors duration-150 hover:border-[#B89551]/75 hover:bg-[#14100C] hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            data-testid="btn-toggle-fallback"
            onClick={() => setFallbackMode(!fallbackMode)}
            aria-label="Modo acessível sem 3D"
            aria-pressed={fallbackMode}
            title="Modo acessível sem 3D"
            className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 font-display text-xs tracking-wider backdrop-blur-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
              fallbackMode
                ? "border-[#B89551] bg-[#B89551]/20 text-[#F3E2BE]"
                : "border-[#B89551]/35 bg-[#090909]/80 text-[#B89551] hover:border-[#B89551]/75 hover:bg-[#14100C] hover:text-[#F3E2BE]"
            }`}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span aria-hidden="true">{fallbackMode ? "2D" : "3D"}</span>
          </button>
        </div>

        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex flex-col items-center gap-2 px-4">
          <button
            type="button"
            data-testid="open-book-button"
            onClick={handleOpenBook}
            className="pointer-events-auto inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#B89551]/45 bg-[#090909]/85 px-6 py-2.5 font-display text-sm tracking-[0.1em] text-[#F3E2BE] shadow-[0_14px_36px_rgba(0,0,0,0.8)] backdrop-blur-md transition-colors duration-200 hover:border-[#B89551] hover:bg-[#16110C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
          >
            <BookOpen className="h-4 w-4 text-[#B89551]" aria-hidden="true" />
            <span>Clique no livro para abri-lo</span>
          </button>

          {lastSavedPageNumber > 1 && hasHydratedStorage && (
            <button
              type="button"
              data-testid="resume-last-page-button"
              onClick={() => {
                if (openBook(lastSavedPageNumber) && fallbackMode) {
                  completeOpening();
                }
              }}
              className="pointer-events-auto cursor-pointer rounded-full px-3 py-1 font-serif text-sm tracking-wide text-[#B89551]/90 tabular-nums underline-offset-4 transition-colors hover:text-[#F3E2BE] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              Retomar última leitura: Pág.{" "}
              {String(lastSavedPageNumber).padStart(2, "0")}
            </button>
          )}
        </div>
      </>
    );
  }

  const isVisible =
    controlsVisible ||
    indexOpen ||
    searchOpen ||
    bookmarksOpen ||
    overviewOpen ||
    toolsOpen ||
    notesOpen ||
    transcriptOpen ||
    focusedReading ||
    zoomLevel > 1 ||
    zoom3D > 1.02 ||
    mobileMoreOpen;

  const isBusy = isBookAnimating(bookState) || bookState === "DRAGGING";
  const isSingleView = singlePageMode || focusedReading || bookState === "ZOOMED";
  const totalPagesStr = String(pages.length).padStart(2, "0");
  const activeSpread = spreads[currentSpread];

  let pageLabel: string;
  if (isSingleView) {
    pageLabel = `Pág. ${String(activePageNumber).padStart(2, "0")} de ${totalPagesStr}`;
  } else if (activeSpread?.leftPage && activeSpread?.rightPage) {
    pageLabel = `Pág. ${String(activeSpread.leftPage.pageNumber).padStart(2, "0")}–${String(activeSpread.rightPage.pageNumber).padStart(2, "0")} de ${totalPagesStr}`;
  } else if (activeSpread?.leftPage) {
    pageLabel = `Pág. ${String(activeSpread.leftPage.pageNumber).padStart(2, "0")} de ${totalPagesStr}`;
  } else {
    pageLabel = `Pág. ${String(activePageNumber).padStart(2, "0")} de ${totalPagesStr}`;
  }

  const isPrevDisabled =
    isBusy || (isSingleView ? activePageNumber <= 1 : currentSpread <= 0);
  const isNextDisabled =
    isBusy ||
    (isSingleView
      ? activePageNumber >= pages.length
      : currentSpread >= spreads.length - 1);

  const is3DZoomMode = !fallbackMode && !focusedReading && bookState === "OPEN";
  const activeZoom = is3DZoomMode ? zoom3D : zoomLevel;
  const zoomMax = is3DZoomMode ? 2.1 : 3.2;

  const handleZoomOut = () => {
    if (is3DZoomMode) adjustZoom3D(-0.25);
    else adjustZoom(-0.4);
  };

  const handleZoomIn = () => {
    if (is3DZoomMode) adjustZoom3D(0.25);
    else adjustZoom(0.4);
  };

  const handleZoomReset = () => {
    if (is3DZoomMode) resetZoom3D();
    else resetZoom();
  };

  const isMobileLayout = layoutMode === "mobile";
  const hasActiveOverflowTool =
    overviewOpen ||
    notesOpen ||
    toolsOpen ||
    transcriptOpen ||
    activeZoom > 1.02;

  return (
    <>
      {highlightedQuery && bookState === "OPEN" && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-20 flex justify-center px-4 sm:top-4">
          <div
            role="status"
            data-testid="highlighted-query-chip"
            className="pointer-events-auto inline-flex max-w-[min(calc(100vw-32px),420px)] items-center gap-2 rounded-full border border-[#B89551]/45 bg-[#090909]/88 py-1 pr-1.5 pl-3.5 text-xs text-[#F3E2BE] shadow-[0_10px_28px_rgba(0,0,0,0.75)] backdrop-blur-md"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#B89551]" aria-hidden="true" />
            <span className="truncate font-serif">
              Termo encontrado: &quot;{highlightedQuery}&quot;
            </span>
            <button
              type="button"
              data-testid="btn-clear-highlighted-query"
              onClick={() => useBookStore.setState({ highlightedQuery: null })}
              aria-label="Limpar destaque de termo encontrado"
              title="Fechar"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#B89551] transition-colors hover:bg-[#B89551]/20 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-2 transition-[opacity,transform] duration-300 ease-out sm:bottom-4 sm:px-4 ${
          isVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        }`}
      >
        {isMobileLayout ? (
          <div
            ref={mobileContainerRef}
            className={`relative flex w-full max-w-[min(calc(100vw-16px),420px)] flex-col items-center ${
              isVisible ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* Popover flutuante acima da barra compacta mobile */}
            {mobileMoreOpen && (
              <div
                ref={mobilePopoverRef}
                id="mobile-more-popover"
                role="dialog"
                aria-label="Mais ferramentas do grimório"
                className="animate-grimoire-modal mb-2 max-h-[calc(100dvh-132px)] w-full overflow-y-auto rounded-xl border border-[#B89551]/45 bg-[#0D0B09]/96 p-2.5 text-[#F3E2BE] shadow-[0_18px_48px_rgba(0,0,0,0.92)] backdrop-blur-md"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="btn-toggle-overview"
                    onClick={() => {
                      setOverviewOpen(!overviewOpen);
                      setMobileMoreOpen(false);
                    }}
                    disabled={isBusy}
                    aria-label="Abrir visão geral das páginas"
                    aria-expanded={overviewOpen}
                    aria-controls={overviewOpen ? "page-overview-modal" : undefined}
                    className={`${MOBILE_POPOVER_BTN_CLASS} ${
                      overviewOpen
                        ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60"
                    }`}
                  >
                    <LayoutGrid
                      className="h-4 w-4 shrink-0 text-[#B89551]"
                      aria-hidden="true"
                    />
                    <span className="truncate">Visão Geral</span>
                  </button>

                  <button
                    type="button"
                    data-testid="btn-toggle-notes"
                    onClick={() => {
                      setNotesOpen(!notesOpen);
                      setMobileMoreOpen(false);
                    }}
                    disabled={isBusy}
                    aria-label={
                      notes.length > 0
                        ? `Anotações do grimório (${notes.length})`
                        : "Anotações do grimório"
                    }
                    aria-expanded={notesOpen}
                    aria-controls={notesOpen ? "page-notes-drawer" : undefined}
                    className={`${MOBILE_POPOVER_BTN_CLASS} ${
                      notesOpen
                        ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60"
                    }`}
                  >
                    <Feather
                      className="h-4 w-4 shrink-0 text-[#B89551]"
                      aria-hidden="true"
                    />
                    <span className="truncate">Anotações</span>
                    {notes.length > 0 && (
                      <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B89551] px-1.5 font-display text-[10px] font-bold text-[#090909] tabular-nums">
                        {notes.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="btn-toggle-tools"
                    onClick={() => {
                      setToolsOpen(!toolsOpen);
                      setMobileMoreOpen(false);
                    }}
                    disabled={isBusy}
                    aria-label="Abrir dados e calculadora de mesa"
                    aria-expanded={toolsOpen}
                    aria-controls={toolsOpen ? "tabletop-tools-drawer" : undefined}
                    className={`${MOBILE_POPOVER_BTN_CLASS} ${
                      toolsOpen
                        ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60"
                    }`}
                  >
                    <Dices
                      className="h-4 w-4 shrink-0 text-[#B89551]"
                      aria-hidden="true"
                    />
                    <span className="truncate">Dados &amp; Calc</span>
                  </button>

                  <button
                    type="button"
                    data-testid="btn-transcript"
                    onClick={() => {
                      setTranscriptOpen(!transcriptOpen);
                      setMobileMoreOpen(false);
                    }}
                    disabled={isBusy}
                    aria-label="Transcrição textual acessível"
                    aria-expanded={transcriptOpen}
                    aria-pressed={transcriptOpen}
                    className={`${MOBILE_POPOVER_BTN_CLASS} ${
                      transcriptOpen
                        ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60"
                    }`}
                  >
                    <BookOpenText
                      className="h-4 w-4 shrink-0 text-[#B89551]"
                      aria-hidden="true"
                    />
                    <span className="truncate">Transcrição</span>
                  </button>

                  <button
                    type="button"
                    data-testid="btn-fullscreen"
                    onClick={() => {
                      handleToggleFullscreen();
                      setMobileMoreOpen(false);
                      mobileMoreBtnRef.current?.focus();
                    }}
                    aria-label={
                      isFullscreen
                        ? "Sair da tela cheia"
                        : "Entrar em tela cheia"
                    }
                    aria-pressed={isFullscreen}
                    className={`${MOBILE_POPOVER_BTN_CLASS} ${
                      isFullscreen
                        ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60"
                    }`}
                  >
                    {isFullscreen ? (
                      <Minimize
                        className="h-4 w-4 shrink-0 text-[#B89551]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Maximize
                        className="h-4 w-4 shrink-0 text-[#B89551]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">
                      {isFullscreen ? "Sair Tela Cheia" : "Tela Cheia"}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="btn-toggle-audio"
                    onClick={() => {
                      handleToggleAudio();
                      setMobileMoreOpen(false);
                      mobileMoreBtnRef.current?.focus();
                    }}
                    aria-label={
                      audioEnabled
                        ? "Silenciar efeitos sonoros"
                        : "Ativar efeitos sonoros"
                    }
                    aria-pressed={audioEnabled}
                    className={`${MOBILE_POPOVER_BTN_CLASS} border-[#B89551]/25 bg-[#15100B] text-[#F3E2BE]/90 hover:border-[#B89551]/60`}
                  >
                    {audioEnabled ? (
                      <Volume2
                        className="h-4 w-4 shrink-0 text-[#B89551]"
                        aria-hidden="true"
                      />
                    ) : (
                      <VolumeX
                        className="h-4 w-4 shrink-0 text-[#B89551]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">
                      {audioEnabled ? "Som Ativo" : "Som Mudo"}
                    </span>
                  </button>
                </div>

                {/* Controle de Zoom dentro do popover */}
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#B89551]/25 bg-[#15100B] px-2.5 py-1">
                  <span className="font-display text-xs font-semibold tracking-wider text-[#B89551] uppercase">
                    Zoom
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-testid="btn-zoom-out"
                      onClick={handleZoomOut}
                      disabled={isBusy || activeZoom <= 1}
                      aria-label="Diminuir zoom"
                      className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#F3E2BE] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="btn-zoom-reset"
                      onClick={handleZoomReset}
                      disabled={isBusy || activeZoom <= 1}
                      aria-label={`Redefinir zoom (${Math.round(activeZoom * 100)}%)`}
                      className="inline-flex h-11 min-w-14 cursor-pointer items-center justify-center rounded-md px-2 font-serif text-xs font-medium text-[#E5C67E] tabular-nums transition-colors hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-45"
                    >
                      {Math.round(activeZoom * 100)}%
                    </button>

                    <button
                      type="button"
                      data-testid="btn-zoom-in"
                      onClick={handleZoomIn}
                      disabled={isBusy || activeZoom >= zoomMax}
                      aria-label="Aumentar zoom"
                      className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#F3E2BE] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Barra compacta de 2 linhas para mobile */}
            <nav
              aria-label="Controles de leitura do livro"
              className="flex w-full flex-col gap-1 rounded-xl border border-[#B89551]/35 bg-[#090909]/92 px-2 py-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.88)] backdrop-blur-md"
            >
              {/* Linha superior: Paginação + Fechar */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex min-w-0 flex-1 items-center justify-between gap-1">
                  <button
                    type="button"
                    data-testid="btn-prev-page"
                    onClick={() => stepPrev()}
                    disabled={isPrevDisabled}
                    aria-label="Página anterior"
                    className="inline-flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE]/90 transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span
                    data-testid="page-indicator"
                    aria-live="polite"
                    className="truncate px-1 text-center font-serif text-sm font-medium tracking-wide text-[#F3E2BE] tabular-nums select-none"
                  >
                    {pageLabel}
                  </span>

                  <button
                    type="button"
                    data-testid="btn-next-page"
                    onClick={() => stepNext()}
                    disabled={isNextDisabled}
                    aria-label="Próxima página"
                    className="inline-flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE]/90 transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div
                  aria-hidden="true"
                  className="mx-0.5 h-5 w-px shrink-0 bg-[#B89551]/25"
                />

                <button
                  type="button"
                  data-testid="btn-close-book"
                  onClick={handleCloseBook}
                  disabled={isBusy}
                  aria-label="Fechar livro"
                  className="inline-flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE]/85 transition-colors hover:border-[#790D0D] hover:bg-[#790D0D]/35 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Linha inferior: 5 botões espaçados uniformemente */}
              <div className="grid grid-cols-5 gap-1 border-t border-[#B89551]/15 pt-1">
                <button
                  type="button"
                  data-testid="btn-toggle-index"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setIndexOpen(!indexOpen);
                  }}
                  disabled={isBusy}
                  aria-label="Abrir índice de capítulos"
                  aria-expanded={indexOpen}
                  aria-controls={indexOpen ? "interactive-index-drawer" : undefined}
                  className={`${MOBILE_BAR_BTN_CLASS} ${indexOpen ? ACTIVE_BTN_CLASS : ""}`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="btn-toggle-search"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setSearchOpen(!searchOpen);
                  }}
                  disabled={isBusy}
                  aria-label="Pesquisar regras"
                  aria-expanded={searchOpen}
                  className={`${MOBILE_BAR_BTN_CLASS} ${searchOpen ? ACTIVE_BTN_CLASS : ""}`}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="btn-toggle-bookmarks"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setBookmarksOpen(!bookmarksOpen);
                  }}
                  disabled={isBusy}
                  aria-label={
                    bookmarks.length > 0
                      ? `Marcadores (${bookmarks.length} salvos)`
                      : "Marcadores"
                  }
                  aria-expanded={bookmarksOpen}
                  aria-controls={bookmarksOpen ? "bookmarks-drawer" : undefined}
                  className={`${MOBILE_BAR_BTN_CLASS} ${bookmarksOpen ? ACTIVE_BTN_CLASS : ""}`}
                >
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  {bookmarks.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#790D0D] px-1 font-display text-[10px] font-bold text-[#F3E2BE] tabular-nums"
                    >
                      {bookmarks.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="btn-focused-reading"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setFocusedReading(!focusedReading);
                  }}
                  disabled={isBusy}
                  aria-label="Modo de leitura focada"
                  aria-pressed={focusedReading}
                  className={`${MOBILE_BAR_BTN_CLASS} ${focusedReading ? ACTIVE_BTN_CLASS : ""}`}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  ref={mobileMoreBtnRef}
                  type="button"
                  data-testid="btn-mobile-more"
                  onClick={() => setMobileMoreOpen((open) => !open)}
                  disabled={isBusy}
                  aria-label="Mais ferramentas e opções"
                  aria-expanded={mobileMoreOpen}
                  aria-controls={mobileMoreOpen ? "mobile-more-popover" : undefined}
                  className={`${MOBILE_BAR_BTN_CLASS} ${
                    mobileMoreOpen ? ACTIVE_BTN_CLASS : ""
                  }`}
                >
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  {hasActiveOverflowTool && !mobileMoreOpen && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-2.5 h-2 w-2 rounded-full bg-[#E5C67E]"
                    />
                  )}
                </button>
              </div>
            </nav>
          </div>
        ) : (
          <nav
            aria-label="Controles de leitura do livro"
            className={`flex w-auto max-w-[calc(100vw-24px)] flex-wrap items-center justify-center gap-1 rounded-xl border border-[#B89551]/35 bg-[#090909]/90 px-2 py-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.85)] backdrop-blur-md lg:flex-nowrap lg:gap-1.5 lg:px-2.5 ${
              isVisible ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* Grupo 1: Paginação principal */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                data-testid="btn-prev-page"
                onClick={() => stepPrev()}
                disabled={isPrevDisabled}
                aria-label="Página anterior"
                title="Página anterior (Seta esquerda)"
                className={ICON_BTN_CLASS}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <span
                data-testid="page-indicator"
                aria-live="polite"
                className="min-w-[104px] px-1.5 text-center font-serif text-sm font-medium tracking-wide text-[#F3E2BE] tabular-nums select-none"
              >
                {pageLabel}
              </span>

              <button
                type="button"
                data-testid="btn-next-page"
                onClick={() => stepNext()}
                disabled={isNextDisabled}
                aria-label="Próxima página"
                title="Próxima página (Seta direita)"
                className={ICON_BTN_CLASS}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-5 w-px shrink-0 bg-[#B89551]/25 lg:block"
            />

            {/* Grupo 2: Consulta & Estudo */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="btn-toggle-index"
                onClick={() => setIndexOpen(!indexOpen)}
                disabled={isBusy}
                aria-label="Abrir índice de capítulos"
                aria-expanded={indexOpen}
                aria-controls={indexOpen ? "interactive-index-drawer" : undefined}
                title="Índice (I)"
                className={`${ICON_BTN_CLASS} ${indexOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-toggle-overview"
                onClick={() => setOverviewOpen(!overviewOpen)}
                disabled={isBusy}
                aria-label="Abrir visão geral das páginas"
                aria-expanded={overviewOpen}
                aria-controls={overviewOpen ? "page-overview-modal" : undefined}
                title="Visão Geral do Grimório (G)"
                className={`${ICON_BTN_CLASS} ${overviewOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-toggle-search"
                onClick={() => setSearchOpen(!searchOpen)}
                disabled={isBusy}
                aria-label="Pesquisar regras"
                aria-expanded={searchOpen}
                title="Pesquisar regras (/)"
                className={`${ICON_BTN_CLASS} ${searchOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-toggle-bookmarks"
                onClick={() => setBookmarksOpen(!bookmarksOpen)}
                disabled={isBusy}
                aria-label={
                  bookmarks.length > 0
                    ? `Marcadores (${bookmarks.length} salvos)`
                    : "Marcadores"
                }
                aria-expanded={bookmarksOpen}
                aria-controls={bookmarksOpen ? "bookmarks-drawer" : undefined}
                title="Marcadores (B)"
                className={`${ICON_BTN_CLASS} ${bookmarksOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                {bookmarks.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#790D0D] px-1 font-display text-[10px] font-bold text-[#F3E2BE] tabular-nums"
                  >
                    {bookmarks.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="btn-toggle-notes"
                onClick={() => setNotesOpen(!notesOpen)}
                disabled={isBusy}
                aria-label={
                  notes.length > 0
                    ? `Anotações do grimório (${notes.length} salvas)`
                    : "Anotações do grimório"
                }
                aria-expanded={notesOpen}
                aria-controls={notesOpen ? "page-notes-drawer" : undefined}
                title="Anotações do Grimório (N)"
                className={`${ICON_BTN_CLASS} ${notesOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <Feather className="h-4 w-4" aria-hidden="true" />
                {notes.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B89551] px-1 font-display text-[10px] font-bold text-[#090909] tabular-nums"
                  >
                    {notes.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="btn-toggle-tools"
                onClick={() => setToolsOpen(!toolsOpen)}
                disabled={isBusy}
                aria-label="Abrir ferramentas de mesa: dados e calculadora"
                aria-expanded={toolsOpen}
                aria-controls={toolsOpen ? "tabletop-tools-drawer" : undefined}
                title="Dados de Passos e Calculadora (D)"
                className={`${ICON_BTN_CLASS} ${toolsOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-5 w-px shrink-0 bg-[#B89551]/20 lg:block"
            />

            {/* Grupo 3: Enquadramento 3D & Zoom */}
            <div className="flex items-center gap-1">
              {!singlePageMode && !fallbackMode && (
                <div
                  role="group"
                  aria-label="Enquadramento 3D de leitura"
                  className="inline-flex items-center rounded-lg border border-[#B89551]/25 bg-[#090909]/70 p-0.5"
                >
                  {(
                    [
                      {
                        id: "left",
                        label: "Esq.",
                        title: "Aproximar página esquerda em 3D (tecla 1)",
                      },
                      {
                        id: "spread",
                        label: "Duas",
                        title: "Ver duas páginas abertas (tecla 0)",
                      },
                      {
                        id: "right",
                        label: "Dir.",
                        title: "Aproximar página direita em 3D (tecla 2)",
                      },
                    ] as const
                  ).map((opt) => {
                    const active = cameraFocus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`btn-camera-focus-${opt.id}`}
                        disabled={isBusy}
                        aria-pressed={active}
                        title={opt.title}
                        onClick={() => setCameraFocus(opt.id)}
                        className={`h-8 cursor-pointer rounded-md px-2 font-display text-[10px] tracking-[0.1em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-40 ${
                          active
                            ? "bg-[#790D0D] text-[#F3E2BE]"
                            : "text-[#B89551]/80 hover:bg-[#B89551]/15 hover:text-[#F3E2BE]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                data-testid="btn-zoom-out"
                onClick={handleZoomOut}
                disabled={isBusy || activeZoom <= 1}
                aria-label="Diminuir zoom"
                title="Diminuir zoom (-)"
                className={ICON_BTN_CLASS}
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-zoom-reset"
                onClick={handleZoomReset}
                disabled={isBusy || activeZoom <= 1}
                aria-label={`Redefinir zoom (${Math.round(activeZoom * 100)}%)`}
                title="Redefinir zoom para 100%"
                className="inline-flex h-11 min-w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent px-1.5 font-serif text-xs font-medium text-[#B89551] tabular-nums transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-45 md:h-9"
              >
                {Math.round(activeZoom * 100)}%
              </button>

              <button
                type="button"
                data-testid="btn-zoom-in"
                onClick={handleZoomIn}
                disabled={isBusy || activeZoom >= zoomMax}
                aria-label="Aumentar zoom"
                title="Aumentar zoom (+)"
                className={ICON_BTN_CLASS}
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-5 w-px shrink-0 bg-[#B89551]/20 lg:block"
            />

            {/* Grupo 4: Visualização & Sistema */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="btn-focused-reading"
                onClick={() => setFocusedReading(!focusedReading)}
                disabled={isBusy}
                aria-label="Modo de leitura focada"
                aria-pressed={focusedReading}
                title="Leitura focada em alta resolução"
                className={`${ICON_BTN_CLASS} ${focusedReading ? ACTIVE_BTN_CLASS : ""}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-fullscreen"
                onClick={handleToggleFullscreen}
                aria-label={
                  isFullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"
                }
                aria-pressed={isFullscreen}
                title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
                className={`${ICON_BTN_CLASS} ${isFullscreen ? ACTIVE_BTN_CLASS : ""}`}
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Maximize className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                data-testid="btn-transcript"
                onClick={() => setTranscriptOpen(!transcriptOpen)}
                disabled={isBusy}
                aria-label="Transcrição textual acessível"
                aria-expanded={transcriptOpen}
                aria-pressed={transcriptOpen}
                title="Transcrição acessível das regras"
                className={`${ICON_BTN_CLASS} ${transcriptOpen ? ACTIVE_BTN_CLASS : ""}`}
              >
                <BookOpenText className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="btn-toggle-audio"
                onClick={handleToggleAudio}
                aria-label={
                  audioEnabled
                    ? "Silenciar efeitos sonoros"
                    : "Ativar efeitos sonoros"
                }
                aria-pressed={audioEnabled}
                title={audioEnabled ? "Silenciar áudio" : "Ativar áudio"}
                className={ICON_BTN_CLASS}
              >
                {audioEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <div
                aria-hidden="true"
                className="mx-0.5 hidden h-5 w-px shrink-0 bg-[#B89551]/20 lg:block"
              />

              <button
                type="button"
                data-testid="btn-close-book"
                onClick={handleCloseBook}
                disabled={isBusy}
                aria-label="Fechar livro"
                title="Fechar livro"
                className="relative inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-transparent px-2 font-display text-xs tracking-wider text-[#F3E2BE]/85 transition-colors duration-150 hover:border-[#790D0D] hover:bg-[#790D0D]/35 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 md:h-9 md:min-w-9"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">Fechar</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
