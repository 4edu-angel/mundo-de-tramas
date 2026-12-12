"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, RefreshCw, Trash2, X } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import type { BookmarkColor, BookPageData } from "@/types/book";

function MedievalRibbonGraphic({
  color,
  className = "h-8 w-5",
}: {
  color: BookmarkColor;
  className?: string;
}) {
  const fill = color === "red" ? "#790D0D" : "#B89551";
  const trim = color === "red" ? "#B89551" : "#790D0D";

  return (
    <svg
      viewBox="0 0 24 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 1.5H21V34L12 26.5L3 34V1.5Z"
        fill={fill}
        stroke={trim}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 4.5V27.2M17.5 4.5V27.2"
        stroke={trim}
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeDasharray="2 2"
      />
    </svg>
  );
}

function BookmarkManagerDrawer() {
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const lastSavedPageNumber = useBookStore((s) => s.lastSavedPageNumber);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const bookmarks = useBookStore((s) => s.bookmarks);

  const toggleBookmark = useBookStore((s) => s.toggleBookmark);
  const removeBookmarkById = useBookStore((s) => s.removeBookmarkById);
  const updateBookmarkColor = useBookStore((s) => s.updateBookmarkColor);
  const goToPage = useBookStore((s) => s.goToPage);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const setBookmarksOpen = useBookStore((s) => s.setBookmarksOpen);

  const [selectedColor, setSelectedColor] = useState<BookmarkColor>("red");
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

  const visiblePages: Array<{
    page: BookPageData;
    sideLabel: string;
    isPrimaryTarget: boolean;
  }> = [];

  if (isSingleView) {
    const activePage =
      pages.find((p) => p.pageNumber === activePageNumber) ?? pages[0];
    if (activePage) {
      visiblePages.push({
        page: activePage,
        sideLabel: "Página em leitura",
        isPrimaryTarget: true,
      });
    }
  } else if (currentSpreadPair) {
    if (currentSpreadPair.leftPage) {
      visiblePages.push({
        page: currentSpreadPair.leftPage,
        sideLabel: "Página esquerda",
        isPrimaryTarget: !currentSpreadPair.rightPage,
      });
    }
    if (currentSpreadPair.rightPage) {
      visiblePages.push({
        page: currentSpreadPair.rightPage,
        sideLabel: "Página direita",
        isPrimaryTarget: true,
      });
    }
  }

  const handleNavigate = (pageNumber: number) => {
    const wasClosed = bookState === "CLOSED";
    const navigated = goToPage(pageNumber);
    if (navigated && wasClosed && fallbackMode) {
      completeOpening();
    }
    setBookmarksOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[45] flex justify-end">
      <div
        aria-hidden="true"
        onClick={() => setBookmarksOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/70 backdrop-blur-[2px]"
      />

      <aside
        id="bookmarks-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookmarks-drawer-heading"
        data-testid="bookmarks-drawer"
        className="grimoire-surface animate-grimoire-slide-right relative z-10 flex h-full w-[min(92vw,400px)] flex-col border-l border-[#B89551]/30 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[-24px_0_64px_rgba(0,0,0,0.88)]"
      >
        <header className="border-b border-[#B89551]/30 px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-[0.2em] text-[#B89551] uppercase">
                Fitas do Grimório
              </p>
              <h2
                id="bookmarks-drawer-heading"
                className="mt-1 font-display text-xl font-semibold tracking-wide text-[#F3E2BE]"
              >
                Marcadores de Página
              </h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setBookmarksOpen(false)}
              aria-label="Fechar marcadores"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="medieval-scroll flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-5">
          {/* Seção: Páginas abertas agora */}
          <section aria-labelledby="open-pages-section-title" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3
                id="open-pages-section-title"
                className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
              >
                Páginas abertas agora
              </h3>
            </div>

            {/* Seletor de cor da fita de tecido */}
            <div
              role="radiogroup"
              aria-label="Cor da fita de tecido"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedColor === "red"}
                onClick={() => setSelectedColor("red")}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                  selectedColor === "red"
                    ? "border-[#B89551] bg-[#790D0D]/30 text-[#F3E2BE]"
                    : "border-[#B89551]/20 bg-[#14110D] text-[#F3E2BE]/80 hover:border-[#B89551]/50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-xs border border-[#B89551]/60 bg-[#790D0D]"
                />
                <span className="font-serif text-sm font-medium">
                  Vermelho Imperial
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={selectedColor === "gold"}
                onClick={() => setSelectedColor("gold")}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                  selectedColor === "gold"
                    ? "border-[#B89551] bg-[#B89551]/20 text-[#F3E2BE]"
                    : "border-[#B89551]/20 bg-[#14110D] text-[#F3E2BE]/80 hover:border-[#B89551]/50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-xs border border-[#790D0D]/60 bg-[#B89551]"
                />
                <span className="font-serif text-sm font-medium">
                  Dourado Envelhecido
                </span>
              </button>
            </div>

            {/* Botões rápidos para as páginas visíveis */}
            <div className="space-y-2">
              {visiblePages.map(({ page, sideLabel, isPrimaryTarget }) => {
                const existing = bookmarks.find(
                  (b) => b.pageNumber === page.pageNumber
                );
                const isMarked = Boolean(existing);

                return (
                  <button
                    key={page.id}
                    type="button"
                    data-testid={
                      isPrimaryTarget
                        ? "btn-bookmark-current-page"
                        : `btn-bookmark-page-${page.pageNumber}`
                    }
                    onClick={() => void toggleBookmark(page.pageNumber, selectedColor)}
                    aria-pressed={isMarked}
                    className={`flex w-full min-h-12 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                      isMarked
                        ? "border-[#790D0D] bg-[#790D0D]/20"
                        : "border-[#B89551]/25 bg-[#14110D]/80 hover:border-[#B89551]/60 hover:bg-[#1B1610]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-xs italic text-[#B89551]">
                          {sideLabel}
                        </span>
                        <span className="font-serif text-xs text-[#F3E2BE]/70 tabular-nums">
                          · Pág. {String(page.pageNumber).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="truncate font-display text-sm font-semibold text-[#F3E2BE]">
                        {page.title}
                      </p>
                    </div>

                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-display text-xs font-medium tracking-wide"
                      style={
                        isMarked
                          ? {
                              borderColor:
                                existing?.color === "red" ? "#790D0D" : "#B89551",
                              backgroundColor:
                                existing?.color === "red" ? "#790D0D" : "#B89551",
                              color:
                                existing?.color === "red" ? "#F3E2BE" : "#090909",
                            }
                          : {
                              borderColor: "rgba(184, 149, 81, 0.45)",
                              backgroundColor: "rgba(9, 9, 9, 0.75)",
                              color: "#F3E2BE",
                            }
                      }
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      {isMarked ? "Remover fita" : "Marcar"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Seção: Fitas Salvas */}
          <section aria-labelledby="saved-ribbons-section-title" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3
                id="saved-ribbons-section-title"
                className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
              >
                Fitas Salvas
              </h3>
              <span className="font-serif text-xs text-[#B89551]/90 tabular-nums">
                {bookmarks.length}{" "}
                {bookmarks.length === 1 ? "fita inserida" : "fitas inseridas"}
              </span>
            </div>

            {bookmarks.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#B89551]/30 bg-[#120F0B]/70 p-4 text-center">
                <p className="font-serif text-sm leading-relaxed text-[#F3E2BE]/80">
                  Nenhuma fita inserida no tomo ainda. Marque uma das páginas abertas acima para criar um atalho permanente no topo do livro.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {bookmarks.map((bm) => (
                  <li
                    key={bm.id}
                    className="flex items-stretch gap-2 rounded-lg border border-[#B89551]/25 bg-[#14110D]/85 p-2 transition-colors hover:border-[#B89551]/55"
                  >
                    <button
                      type="button"
                      data-testid={`bookmark-item-page-${bm.pageNumber}`}
                      onClick={() => handleNavigate(bm.pageNumber)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-[#B89551]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                    >
                      <MedievalRibbonGraphic
                        color={bm.color}
                        className="h-9 w-6 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-semibold text-[#B89551] tabular-nums">
                            Pág. {String(bm.pageNumber).padStart(2, "0")}
                          </span>
                          <span className="truncate font-serif text-xs italic text-[#F3E2BE]/70">
                            {bm.chapter}
                          </span>
                        </div>
                        <p className="truncate font-display text-sm font-semibold text-[#F3E2BE]">
                          {bm.title}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          void updateBookmarkColor(
                            bm.id,
                            bm.color === "red" ? "gold" : "red"
                          )
                        }
                        aria-label={`Alternar cor da fita da página ${bm.pageNumber} para ${
                          bm.color === "red"
                            ? "Dourado Envelhecido"
                            : "Vermelho Imperial"
                        }`}
                        title={
                          bm.color === "red"
                            ? "Mudar fita para Dourado Envelhecido"
                            : "Mudar fita para Vermelho Imperial"
                        }
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#B89551] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void removeBookmarkById(bm.id)}
                        aria-label={`Remover marcador da página ${bm.pageNumber}`}
                        title="Remover marcador"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#F3E2BE]/70 transition-colors hover:border-[#790D0D] hover:bg-[#790D0D]/30 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-[#B89551]/25 px-5 py-3 font-serif text-xs text-[#B89551]/90">
          <span className="tabular-nums">
            Última leitura salva: Pág. {String(lastSavedPageNumber).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => handleNavigate(lastSavedPageNumber)}
            className="cursor-pointer rounded px-2 py-1 font-display text-[11px] tracking-wider text-[#F3E2BE] uppercase transition-colors hover:bg-[#B89551]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
          >
            Ir para página
          </button>
        </footer>
      </aside>
    </div>
  );
}

export function BookmarkManager() {
  const bookmarksOpen = useBookStore((s) => s.bookmarksOpen);
  if (!bookmarksOpen) return null;
  return <BookmarkManagerDrawer />;
}
