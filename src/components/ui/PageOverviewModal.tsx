"use client";

import { useEffect, useRef } from "react";
import { Bookmark, Feather, X } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { getIndexEntries } from "@/lib/pagination";
import { withBasePath } from "@/lib/assetPath";
import type { BookPageData } from "@/types/book";

function MiniSunEmblem() {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2;
    const innerR = 12;
    const outerR = i % 2 === 0 ? 26 : 21;
    const spread = (Math.PI / 8) * 0.48;
    const x1 = 32 + Math.cos(angle - spread) * innerR;
    const y1 = 32 + Math.sin(angle - spread) * innerR;
    const x2 = 32 + Math.cos(angle) * outerR;
    const y2 = 32 + Math.sin(angle) * outerR;
    const x3 = 32 + Math.cos(angle + spread) * innerR;
    const y3 = 32 + Math.sin(angle + spread) * innerR;
    return {
      id: i,
      points: `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`,
      fill: i % 2 === 0 ? "#B89551" : "#790D0D",
    };
  });

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-12 w-12">
      {rays.map((ray) => (
        <polygon
          key={ray.id}
          points={ray.points}
          fill={ray.fill}
          stroke="#70512F"
          strokeWidth="0.7"
        />
      ))}
      <circle
        cx="32"
        cy="32"
        r="12"
        fill="#F3E2BE"
        stroke="#790D0D"
        strokeWidth="1.6"
      />
      <circle
        cx="32"
        cy="32"
        r="8.5"
        fill="none"
        stroke="#B89551"
        strokeWidth="1"
      />
      <circle cx="32" cy="32" r="4.5" fill="#790D0D" />
    </svg>
  );
}

function PageMiniature({
  page,
  pages,
  title,
}: {
  page: BookPageData;
  pages: BookPageData[];
  title: string;
}) {
  if (page.imagePath) {
    return (
      <div className="relative h-full w-full overflow-hidden border border-[#B89551]/45 bg-[#F3E2BE]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath(page.imagePath)}
          alt={page.title}
          className="h-full w-full object-cover object-top"
          loading="lazy"
        />
      </div>
    );
  }

  if (page.kind === "index") {
    const entries = getIndexEntries(pages).slice(0, 6);
    return (
      <div className="parchment-surface relative flex h-full w-full flex-col justify-between overflow-hidden border border-[#B89551]/45 p-2.5 text-[#2A150E]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 border border-[#790D0D]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 border border-[#B89551]/70"
        />

        <div className="relative z-10 pt-1 text-center">
          <p className="font-display text-[9px] font-bold tracking-[0.14em] text-[#790D0D] uppercase">
            ÍNDICE GERAL
          </p>
          <div className="mx-auto mt-1 h-[1.5px] w-12 bg-[#790D0D]/80" />
        </div>

        <div aria-hidden="true" className="relative z-10 my-1.5 space-y-1.5 px-1.5">
          {entries.map((entry, idx) => (
            <div key={entry.id} className="flex items-center gap-1.5">
              <span className="h-1.5 w-2.5 shrink-0 rounded-[1px] bg-[#790D0D]" />
              <span
                className="h-1.5 rounded-full bg-[#70512F]/45"
                style={{ width: `${72 - (idx % 3) * 11}%` }}
              />
            </div>
          ))}
        </div>

        <p
          aria-hidden="true"
          className="relative z-10 pb-0.5 text-center font-serif text-[9px] font-semibold text-[#70512F] tabular-nums"
        >
          — {String(page.pageNumber).padStart(2, "0")} —
        </p>
      </div>
    );
  }

  return (
    <div className="parchment-surface relative flex h-full w-full flex-col items-center justify-between overflow-hidden border border-[#B89551]/45 p-2.5 text-center text-[#2A150E]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 border border-[#790D0D]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-[#B89551]/70"
      />

      <div aria-hidden="true" className="h-1" />

      <div className="relative z-10 flex flex-col items-center px-1">
        <MiniSunEmblem />
        <p className="mt-2 font-display text-[8px] font-bold tracking-[0.14em] text-[#790D0D] uppercase">
          {title}
        </p>
        <div
          aria-hidden="true"
          className="mt-1.5 h-[1.5px] w-10 bg-[#B89551]"
        />
      </div>

      <p
        aria-hidden="true"
        className="relative z-10 pb-0.5 font-serif text-[9px] font-semibold text-[#70512F] tabular-nums"
      >
        — {String(page.pageNumber).padStart(2, "0")} —
      </p>
    </div>
  );
}

function PageOverviewDialog() {
  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const bookmarks = useBookStore((s) => s.bookmarks);
  const notes = useBookStore((s) => s.notes);

  const goToPage = useBookStore((s) => s.goToPage);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const setOverviewOpen = useBookStore((s) => s.setOverviewOpen);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  const isSingleView = singlePageMode || focusedReading || bookState === "ZOOMED";
  const currentSpreadPair = spreads[currentSpread];
  const totalPagesStr = String(pages.length).padStart(2, "0");

  const handleSelectPage = (pageNumber: number) => {
    const wasClosed = bookState === "CLOSED";
    const navigated = goToPage(pageNumber);
    if (navigated && wasClosed && fallbackMode) {
      completeOpening();
    }
    setOverviewOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOverviewOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      onKeyDown={handleKeyDown}
    >
      <div
        aria-hidden="true"
        onClick={() => setOverviewOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/80 backdrop-blur-xs"
      />

      <section
        id="page-overview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="page-overview-title"
        data-testid="page-overview-modal"
        className="grimoire-surface animate-grimoire-modal relative z-10 flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#B89551]/40 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[0_28px_72px_rgba(0,0,0,0.92)]"
      >
        <header className="border-b border-[#B89551]/25 px-4 pt-4 pb-3.5 sm:px-6 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-[0.2em] text-[#B89551] uppercase">
                {manifest.title}
              </p>
              <h2
                id="page-overview-title"
                className="mt-1 font-display text-lg font-semibold tracking-wide text-[#F3E2BE] sm:text-xl"
              >
                Visão Geral do Grimório
              </h2>
              <p className="mt-0.5 font-serif text-sm text-[#B89551]/90 tabular-nums">
                {totalPagesStr}{" "}
                {pages.length === 1 ? "página" : "páginas"} · Selecione uma
                lâmina para abrir diretamente
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOverviewOpen(false)}
              aria-label="Fechar visão geral"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="medieval-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {pages.map((page) => {
              const isActive = isSingleView
                ? page.pageNumber === activePageNumber
                : currentSpreadPair?.leftPage?.pageNumber === page.pageNumber ||
                  currentSpreadPair?.rightPage?.pageNumber === page.pageNumber;

              const bookmark = bookmarks.find(
                (b) => b.pageNumber === page.pageNumber
              );
              const hasNote = notes.some(
                (n) => n.pageNumber === page.pageNumber
              );
              const pageCode = String(page.pageNumber).padStart(2, "0");

              return (
                <button
                  key={page.id}
                  type="button"
                  data-testid={`overview-card-page-${page.pageNumber}`}
                  onClick={() => handleSelectPage(page.pageNumber)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={`Ir para Página ${pageCode}: ${page.title}`}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-lg border p-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                    isActive
                      ? "border-[#790D0D] bg-[#790D0D]/22 ring-1 ring-[#B89551]/60"
                      : "border-[#B89551]/25 bg-[#15100B] hover:border-[#B89551]/70 hover:bg-[#1C150E]"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm">
                    <PageMiniature
                      page={page}
                      pages={pages}
                      title={manifest.title}
                    />

                    {/* Número da página no canto superior esquerdo */}
                    <span
                      className={`absolute top-1.5 left-1.5 inline-flex h-6 min-w-7 items-center justify-center rounded border px-1.5 font-display text-[11px] font-semibold tabular-nums shadow-sm ${
                        isActive
                          ? "border-[#E5C67E]/80 bg-[#790D0D] text-[#F3E2BE]"
                          : "border-[#B89551]/55 bg-[#0E0A07]/92 text-[#E5C67E]"
                      }`}
                    >
                      {pageCode}
                    </span>

                    {/* Indicadores de marcador e anotação no canto superior direito */}
                    {(bookmark || hasNote) && (
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                        {bookmark && (
                          <span
                            title={`Marcada com fita ${
                              bookmark.color === "red" ? "vermelha" : "dourada"
                            }`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border shadow-sm"
                            style={{
                              borderColor:
                                bookmark.color === "red"
                                  ? "rgba(229, 198, 126, 0.7)"
                                  : "rgba(121, 13, 13, 0.7)",
                              backgroundColor:
                                bookmark.color === "red" ? "#790D0D" : "#B89551",
                              color:
                                bookmark.color === "red" ? "#F3E2BE" : "#090909",
                            }}
                          >
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}

                        {hasNote && (
                          <span
                            title="Página com anotação salva"
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#E5C67E]/70 bg-[#0E0A07]/92 text-[#E5C67E] shadow-sm"
                          >
                            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-2 min-w-0 px-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="truncate font-display text-xs font-semibold text-[#F3E2BE] group-hover:text-[#E5C67E]">
                        {page.title}
                      </p>
                      {isActive && (
                        <span className="shrink-0 font-display text-[10px] tracking-wider text-[#E5C67E] uppercase">
                          Ativa
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-1 font-serif text-xs text-[#F3E2BE]/70">
                      {page.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#B89551]/25 px-4 py-2.5 font-serif text-xs text-[#B89551]/90 sm:px-6">
          <span>
            Clique em qualquer página para virar o grimório até ela
          </span>
          <span className="hidden sm:inline">Atalho: tecla G · Esc para fechar</span>
        </footer>
      </section>
    </div>
  );
}

export function PageOverviewModal() {
  const overviewOpen = useBookStore((s) => s.overviewOpen);
  if (!overviewOpen) return null;
  return <PageOverviewDialog />;
}
