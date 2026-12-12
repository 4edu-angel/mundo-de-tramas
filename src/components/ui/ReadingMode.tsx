"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpenText,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { getIndexEntries } from "@/lib/pagination";
import { withBasePath } from "@/lib/assetPath";
import { isBookAnimating } from "@/lib/stateMachine";
import type { BookManifest, BookPageData } from "@/types/book";

function toRomanNumeral(num: number): string {
  const numerals: ReadonlyArray<readonly [number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rem = Math.max(1, Math.floor(num));
  let out = "";
  for (const [val, sym] of numerals) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

function ColophonSunEmblem() {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const innerR = 34;
    const outerR = i % 2 === 0 ? 64 : 50;
    const spread = (Math.PI / 16) * 0.48;
    const x1 = 72 + Math.cos(angle - spread) * innerR;
    const y1 = 72 + Math.sin(angle - spread) * innerR;
    const x2 = 72 + Math.cos(angle) * outerR;
    const y2 = 72 + Math.sin(angle) * outerR;
    const x3 = 72 + Math.cos(angle + spread) * innerR;
    const y3 = 72 + Math.sin(angle + spread) * innerR;
    return {
      id: i,
      points: `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`,
      fill: i % 2 === 0 ? "#B89551" : "#790D0D",
    };
  });

  return (
    <svg
      viewBox="0 0 144 144"
      aria-hidden="true"
      className="h-24 w-24 sm:h-28 sm:w-28"
    >
      {rays.map((ray) => (
        <polygon
          key={ray.id}
          points={ray.points}
          fill={ray.fill}
          stroke="#70512F"
          strokeWidth="0.9"
        />
      ))}
      <circle
        cx="72"
        cy="72"
        r="34"
        fill="#F3E2BE"
        stroke="#790D0D"
        strokeWidth="3"
      />
      <circle
        cx="72"
        cy="72"
        r="25"
        fill="none"
        stroke="#B89551"
        strokeWidth="1.5"
      />
      <circle cx="72" cy="72" r="14" fill="#790D0D" />
    </svg>
  );
}

function ReadingPageSheet({
  page,
  manifest,
  pages,
  onSelectIndexPage,
}: {
  page: BookPageData;
  manifest: BookManifest;
  pages: BookPageData[];
  onSelectIndexPage: (pageNumber: number) => void;
}) {
  if (page.kind === "index") {
    const entries = getIndexEntries(pages);

    return (
      <div className="parchment-surface relative flex h-full w-full flex-col justify-between overflow-hidden rounded-sm p-5 text-[#2A150E] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border-2 border-[#790D0D]/85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 border border-[#B89551]/75"
        />

        <header className="relative z-10 text-center">
          <p className="font-display text-[11px] font-semibold tracking-[0.22em] text-[#70512F] uppercase sm:text-xs">
            {manifest.title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#790D0D] sm:text-3xl">
            Índice Geral
          </h2>
          <p className="mt-0.5 font-serif text-sm italic text-[#4A2C1A]">
            {manifest.subtitle} — Selecione um capítulo para consultar
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 flex items-center justify-center gap-2"
          >
            <span className="h-px w-20 bg-[#790D0D]/70" />
            <span className="h-2.5 w-2.5 rotate-45 border border-[#790D0D] bg-[#B89551]" />
            <span className="h-px w-20 bg-[#790D0D]/70" />
          </div>
        </header>

        <nav
          aria-label="Capítulos no Índice Geral"
          className="medieval-scroll relative z-10 my-3 flex-1 space-y-2 overflow-y-auto px-1"
        >
          {entries.map((entry, idx) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onSelectIndexPage(entry.pageNumber)}
              onDoubleClick={(e) => e.stopPropagation()}
              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded border border-[#790D0D]/25 bg-[#B89551]/10 px-3 py-2 text-left transition-colors duration-150 hover:border-[#790D0D] hover:bg-[#B89551]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#790D0D]"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xs font-bold text-[#2A150E] group-hover:text-[#790D0D] sm:text-sm">
                  <span className="mr-2 text-[#790D0D]">
                    {toRomanNumeral(idx + 1)}.
                  </span>
                  {entry.title}
                </p>
                <p className="truncate font-serif text-xs italic text-[#5B3E26]">
                  {entry.description}
                </p>
              </div>
              <span className="shrink-0 rounded bg-[#790D0D] px-2 py-0.5 font-display text-xs font-semibold text-[#F3E2BE] tabular-nums">
                {String(entry.pageNumber).padStart(2, "0")}
              </span>
            </button>
          ))}
        </nav>

        <p className="relative z-10 text-center font-serif text-xs font-semibold text-[#70512F] tabular-nums">
          — {String(page.pageNumber).padStart(2, "0")} —
        </p>
      </div>
    );
  }

  if (page.kind === "colophon" || !page.imagePath) {
    return (
      <div className="parchment-surface relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-sm p-6 text-center text-[#2A150E] sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border-2 border-[#790D0D]/85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 border border-[#B89551]/75"
        />

        <div aria-hidden="true" className="h-2" />

        <div className="relative z-10 flex flex-col items-center">
          <ColophonSunEmblem />

          <h2 className="mt-4 font-display text-2xl font-bold tracking-wider text-[#790D0D] sm:text-3xl">
            {manifest.title}
          </h2>
          <p className="mt-1 font-display text-xs font-semibold tracking-[0.22em] text-[#70512F] uppercase sm:text-sm">
            {manifest.subtitle}
          </p>

          <div
            aria-hidden="true"
            className="my-4 flex items-center justify-center gap-2"
          >
            <span className="h-px w-16 bg-[#790D0D]/70" />
            <span className="h-2.5 w-2.5 rotate-45 border border-[#790D0D] bg-[#B89551]" />
            <span className="h-px w-16 bg-[#790D0D]/70" />
          </div>

          <p className="max-w-xs font-serif text-sm italic text-[#3E2616] sm:text-base">
            Fim de {manifest.title}
          </p>
          <p className="mt-1 font-serif text-xs text-[#5B3E26] sm:text-sm">
            {manifest.edition} · Versão das Regras {manifest.ruleVersion}
          </p>

          <div className="mt-5 max-w-sm rounded-lg border border-[#790D0D]/35 bg-[#B89551]/15 px-4 py-3">
            <p className="font-display text-xs font-semibold text-[#4A2C1A]">
              Biblioteca Digital de Mundo de Tramas
            </p>
            <p className="mt-1 font-serif text-xs italic text-[#70512F]">
              Preparado para receber novos capítulos, bestiários, grimórios e tomos.
            </p>
          </div>
        </div>

        <p className="relative z-10 font-serif text-xs font-semibold text-[#70512F] tabular-nums">
          — {String(page.pageNumber).padStart(2, "0")} —
        </p>
      </div>
    );
  }

  return (
    <div className="parchment-surface relative flex h-full w-full items-center justify-center overflow-hidden rounded-sm p-1.5 sm:p-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath(page.imagePath)}
        alt={`Página ${page.pageNumber}: ${page.title}`}
        loading="eager"
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain select-none"
      />
    </div>
  );
}

function ReadingModeOverlay() {
  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const bookState = useBookStore((s) => s.bookState);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const zoomLevel = useBookStore((s) => s.zoomLevel);
  const zoomPan = useBookStore((s) => s.zoomPan);
  const zoomSide = useBookStore((s) => s.zoomSide);
  const bookmarks = useBookStore((s) => s.bookmarks);
  const transcriptOpen = useBookStore((s) => s.transcriptOpen);
  const reducedMotion = useBookStore((s) => s.reducedMotion);

  const stepPrev = useBookStore((s) => s.stepPrev);
  const stepNext = useBookStore((s) => s.stepNext);
  const goToPage = useBookStore((s) => s.goToPage);
  const syncActivePageInSingleMode = useBookStore(
    (s) => s.syncActivePageInSingleMode
  );
  const setZoom = useBookStore((s) => s.setZoom);
  const adjustZoom = useBookStore((s) => s.adjustZoom);
  const setZoomPan = useBookStore((s) => s.setZoomPan);
  const resetZoom = useBookStore((s) => s.resetZoom);
  const setFocusedReading = useBookStore((s) => s.setFocusedReading);
  const toggleBookmark = useBookStore((s) => s.toggleBookmark);
  const setTranscriptOpen = useBookStore((s) => s.setTranscriptOpen);

  const stageRef = useRef<HTMLDivElement>(null);
  const exitButtonRef = useRef<HTMLButtonElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; initialZoom: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  const activeSpread = spreads[currentSpread];
  const sidePage =
    zoomSide === "left" ? activeSpread?.leftPage : activeSpread?.rightPage;
  const pageByNumber =
    pages.find((p) => p.pageNumber === activePageNumber) ?? pages[0];

  const currentPage =
    !singlePageMode && !focusedReading && activeSpread && sidePage
      ? sidePage
      : pageByNumber;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    exitButtonRef.current?.focus();

    return () => {
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => {
    if (currentPage && currentPage.pageNumber !== activePageNumber) {
      syncActivePageInSingleMode(currentPage.pageNumber);
    }
  }, [currentPage, activePageNumber, syncActivePageInSingleMode]);

  const clampPan = useCallback(
    (rawX: number, rawY: number, scale: number) => {
      const rect = stageRef.current?.getBoundingClientRect();
      const width = rect?.width ?? 800;
      const height = rect?.height ?? 900;
      const maxX = Math.max(0, ((width * (scale - 1)) / 2) + 96);
      const maxY = Math.max(0, ((height * (scale - 1)) / 2) + 96);
      return {
        x: Math.max(-maxX, Math.min(maxX, rawX)),
        y: Math.max(-maxY, Math.min(maxY, rawY)),
      };
    },
    []
  );

  if (!currentPage) return null;

  const isBusy = isBookAnimating(bookState);
  const isBookmarked = bookmarks.some(
    (b) => b.pageNumber === currentPage.pageNumber
  );

  const canGoPrev = currentPage.pageNumber > 1 && !isBusy;
  const canGoNext = currentPage.pageNumber < pages.length && !isBusy;

  const handleExitReadingMode = () => {
    setFocusedReading(false);
    resetZoom();
  };

  const handleSwitchSide = (pageNumber: number) => {
    syncActivePageInSingleMode(pageNumber);
    setZoomPan({ x: 0, y: 0 });
  };

  const handlePrevPage = () => {
    if (!canGoPrev) return;
    if (currentPage.pageNumber !== activePageNumber) {
      syncActivePageInSingleMode(currentPage.pageNumber);
    }
    if (stepPrev()) {
      setZoomPan({ x: 0, y: 0 });
    }
  };

  const handleNextPage = () => {
    if (!canGoNext) return;
    if (currentPage.pageNumber !== activePageNumber) {
      syncActivePageInSingleMode(currentPage.pageNumber);
    }
    if (stepNext()) {
      setZoomPan({ x: 0, y: 0 });
    }
  };

  const handleSelectIndexPage = (pageNumber: number) => {
    goToPage(pageNumber);
    setZoomPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.22 : -0.22;
    const nextLevel = Math.max(1, Math.min(3.2, zoomLevel + delta));
    setZoom(nextLevel);
    if (nextLevel <= 1.02) {
      setZoomPan({ x: 0, y: 0 });
    } else {
      setZoomPan(clampPan(zoomPan.x, zoomPan.y, nextLevel));
    }
  };

  const handleDoubleClick = () => {
    if (zoomLevel > 1.05) {
      resetZoom();
    } else {
      const side = currentPage.pageNumber % 2 === 1 ? "left" : "right";
      setZoom(2.0, side);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest("button, a, input")) {
      return;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (zoomLevel > 1 || pointersRef.current.size >= 2) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist: Math.max(1, dist), initialZoom: zoomLevel };
      panOriginRef.current = null;
      setIsDragging(true);
      return;
    }

    if (pointersRef.current.size === 1 && zoomLevel > 1) {
      panOriginRef.current = {
        x: e.clientX - zoomPan.x,
        y: e.clientY - zoomPan.y,
      };
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / pinchStartRef.current.dist;
      const minPinchZoom = focusedReading ? 1 : 1.04;
      const nextZoom = Math.max(
        minPinchZoom,
        Math.min(3.2, pinchStartRef.current.initialZoom * ratio)
      );
      setZoom(nextZoom);
      setZoomPan(clampPan(zoomPan.x, zoomPan.y, nextZoom));
      return;
    }

    if (
      pointersRef.current.size === 1 &&
      panOriginRef.current &&
      zoomLevel > 1
    ) {
      const nextX = e.clientX - panOriginRef.current.x;
      const nextY = e.clientY - panOriginRef.current.y;
      setZoomPan(clampPan(nextX, nextY, zoomLevel));
    }
  };

  const handlePointerFinish = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    pointersRef.current.delete(e.pointerId);

    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      panOriginRef.current = null;
      setIsDragging(false);
    }
  };

  const showSpreadSwitch =
    !singlePageMode &&
    activeSpread?.leftPage &&
    activeSpread?.rightPage;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={`Leitura focada — Página ${currentPage.pageNumber}: ${currentPage.title}`}
      data-testid="reading-mode-overlay"
      className="animate-grimoire-fade fixed inset-0 z-[35] flex flex-col bg-[#090909]/96 text-[#F3E2BE] backdrop-blur-md"
    >
      {/* Barra superior discreta */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#B89551]/25 bg-[#090909]/92 px-3 py-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            ref={exitButtonRef}
            type="button"
            data-testid="btn-exit-reading-mode"
            onClick={handleExitReadingMode}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#B89551]/45 bg-[#15110C] px-3 py-2 font-display text-xs font-semibold tracking-wider text-[#F3E2BE] transition-colors duration-150 hover:border-[#B89551] hover:bg-[#790D0D]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] sm:min-h-9"
          >
            <ArrowLeft className="h-4 w-4 text-[#B89551]" aria-hidden="true" />
            <span>Voltar ao Livro 3D</span>
          </button>

          <div className="hidden min-w-0 md:block">
            <p className="truncate font-display text-sm font-semibold text-[#F3E2BE]">
              {currentPage.title}
            </p>
            <p className="truncate font-serif text-xs text-[#B89551]/90 tabular-nums">
              Pág. {String(currentPage.pageNumber).padStart(2, "0")} de{" "}
              {String(pages.length).padStart(2, "0")} · {currentPage.chapter}
            </p>
          </div>
        </div>

        {/* Navegação e troca rápida entre páginas do spread */}
        <div className="flex items-center gap-1.5">
          {showSpreadSwitch && activeSpread.leftPage && activeSpread.rightPage && (
            <div
              role="group"
              aria-label="Alternar página do spread"
              className="hidden items-center rounded-lg border border-[#B89551]/25 bg-[#120E0A] p-0.5 md:flex"
            >
              <button
                type="button"
                onClick={() => handleSwitchSide(activeSpread.leftPage!.pageNumber)}
                aria-pressed={
                  currentPage.pageNumber === activeSpread.leftPage.pageNumber
                }
                className={`cursor-pointer rounded-md px-2.5 py-1 font-serif text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                  currentPage.pageNumber === activeSpread.leftPage.pageNumber
                    ? "bg-[#790D0D] font-semibold text-[#F3E2BE]"
                    : "text-[#B89551] hover:text-[#F3E2BE]"
                }`}
              >
                Esq. {String(activeSpread.leftPage.pageNumber).padStart(2, "0")}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchSide(activeSpread.rightPage!.pageNumber)}
                aria-pressed={
                  currentPage.pageNumber === activeSpread.rightPage.pageNumber
                }
                className={`cursor-pointer rounded-md px-2.5 py-1 font-serif text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                  currentPage.pageNumber === activeSpread.rightPage.pageNumber
                    ? "bg-[#790D0D] font-semibold text-[#F3E2BE]"
                    : "text-[#B89551] hover:text-[#F3E2BE]"
                }`}
              >
                Dir. {String(activeSpread.rightPage.pageNumber).padStart(2, "0")}
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={!canGoPrev}
              aria-label="Página anterior"
              title="Página anterior"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="min-w-[74px] text-center font-serif text-xs text-[#F3E2BE]/90 tabular-nums md:hidden">
              {String(currentPage.pageNumber).padStart(2, "0")} /{" "}
              {String(pages.length).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={!canGoNext}
              aria-label="Próxima página"
              title="Próxima página"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#F3E2BE] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Ferramentas de marcador, zoom e transcrição */}
        <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => {
              if (currentPage.pageNumber !== activePageNumber) {
                syncActivePageInSingleMode(currentPage.pageNumber);
              }
              void toggleBookmark(currentPage.pageNumber, "red");
            }}
            aria-label={
              isBookmarked
                ? `Remover marcador da página ${currentPage.pageNumber}`
                : `Marcar página ${currentPage.pageNumber}`
            }
            aria-pressed={isBookmarked}
            title={isBookmarked ? "Remover fita marcadora" : "Inserir fita marcadora"}
            className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-display transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] sm:h-9 sm:min-w-9 ${
              isBookmarked
                ? "border-[#790D0D] bg-[#790D0D] text-[#F3E2BE]"
                : "border-[#B89551]/30 bg-[#14110D] text-[#B89551] hover:border-[#B89551]/70 hover:text-[#F3E2BE]"
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">
              {isBookmarked ? "Marcada" : "Marcar"}
            </span>
          </button>

          <div className="flex items-center rounded-lg border border-[#B89551]/25 bg-[#120E0A] p-0.5">
            <button
              type="button"
              onClick={() => {
                const next = Math.max(1, zoomLevel - 0.4);
                adjustZoom(-0.4);
                if (next <= 1.02) {
                  setZoomPan({ x: 0, y: 0 });
                } else {
                  setZoomPan(clampPan(zoomPan.x, zoomPan.y, next));
                }
              }}
              disabled={zoomLevel <= 1}
              aria-label="Diminuir zoom"
              title="Diminuir zoom"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#F3E2BE] transition-colors hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 sm:h-8 sm:w-8"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => resetZoom()}
              disabled={zoomLevel <= 1}
              aria-label={`Redefinir zoom (${Math.round(zoomLevel * 100)}%)`}
              title="Redefinir zoom"
              className="inline-flex h-10 min-w-14 cursor-pointer items-center justify-center gap-1 rounded-md px-2 font-serif text-xs font-medium text-[#B89551] tabular-nums transition-colors hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-50 sm:h-8"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{Math.round(zoomLevel * 100)}%</span>
            </button>

            <button
              type="button"
              onClick={() => adjustZoom(0.4)}
              disabled={zoomLevel >= 3.2}
              aria-label="Aumentar zoom"
              title="Aumentar zoom"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#F3E2BE] transition-colors hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35 sm:h-8 sm:w-8"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTranscriptOpen(!transcriptOpen)}
            aria-label="Ver transcrição textual da página"
            aria-pressed={transcriptOpen}
            aria-expanded={transcriptOpen}
            title="Transcrição acessível"
            className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-display transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] sm:h-9 sm:min-w-9 ${
              transcriptOpen
                ? "border-[#B89551] bg-[#B89551]/20 text-[#F3E2BE]"
                : "border-[#B89551]/30 bg-[#14110D] text-[#B89551] hover:border-[#B89551]/70 hover:text-[#F3E2BE]"
            }`}
          >
            <BookOpenText className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">Transcrição</span>
          </button>
        </div>
      </header>

      {/* Mesa de leitura com zoom e pan suaves */}
      <div
        ref={stageRef}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerFinish}
        onPointerCancel={handlePointerFinish}
        className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-5 ${
          zoomLevel > 1
            ? isDragging
              ? "touch-none cursor-grabbing"
              : "touch-none cursor-grab"
            : "touch-pan-y cursor-zoom-in"
        }`}
      >
        <div
          style={{
            transform: `translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0) scale(${zoomLevel})`,
            transformOrigin: "center center",
          }}
          className={`aspect-[2.34/3.06] w-[min(94vw,calc((100dvh-132px)*0.7647))] max-w-full rounded-sm shadow-[0_28px_80px_rgba(0,0,0,0.9)] ${
            !isDragging && !reducedMotion
              ? "transition-transform duration-200 ease-out"
              : ""
          }`}
        >
          <ReadingPageSheet
            page={currentPage}
            manifest={manifest}
            pages={pages}
            onSelectIndexPage={handleSelectIndexPage}
          />
        </div>
      </div>
    </section>
  );
}

export function ReadingMode() {
  const bookState = useBookStore((s) => s.bookState);
  const focusedReading = useBookStore((s) => s.focusedReading);

  if (bookState !== "ZOOMED" && !focusedReading) {
    return null;
  }

  return <ReadingModeOverlay />;
}
