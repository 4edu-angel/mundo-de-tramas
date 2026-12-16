"use client";

import { useEffect, useRef } from "react";
import { Bookmark, X } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";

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

  let remainder = Math.max(1, Math.floor(num));
  let result = "";
  for (const [value, symbol] of numerals) {
    while (remainder >= value) {
      result += symbol;
      remainder -= value;
    }
  }
  return result;
}

function InteractiveIndexDrawer() {
  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const bookState = useBookStore((s) => s.bookState);
  const bookmarks = useBookStore((s) => s.bookmarks);
  const goToPage = useBookStore((s) => s.goToPage);
  const setIndexOpen = useBookStore((s) => s.setIndexOpen);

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

  const currentSpreadPair = spreads[currentSpread];
  const isSingleView = singlePageMode || focusedReading || bookState === "ZOOMED";

  const handleSelectPage = (pageNumber: number) => {
    goToPage(pageNumber);
    setIndexOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[45] flex">
      {/* Fundo escuro ao redor da gaveta */}
      <div
        aria-hidden="true"
        onClick={() => setIndexOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/70 backdrop-blur-[2px]"
      />

      <aside
        id="interactive-index-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interactive-index-heading"
        data-testid="interactive-index-drawer"
        className="grimoire-surface animate-grimoire-slide-left relative z-10 flex h-full w-[min(92vw,400px)] flex-col border-r border-[#B89551]/30 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[24px_0_64px_rgba(0,0,0,0.88)]"
      >
        {/* Cabeçalho do Índice */}
        <header className="relative border-b border-[#B89551]/30 px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-[0.2em] text-[#B89551] uppercase">
                {manifest.title}
              </p>
              <h2
                id="interactive-index-heading"
                className="mt-1 font-display text-xl font-semibold tracking-wide text-[#F3E2BE]"
              >
                {manifest.subtitle}
              </h2>
              <p className="mt-0.5 font-serif text-sm italic text-[#F3E2BE]/75">
                Índice completo do compêndio
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setIndexOpen(false)}
              aria-label="Fechar índice"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Lista dinâmica de capítulos e páginas agrupados por seção temática */}
        <nav
          aria-label="Capítulos e páginas do livro"
          className="medieval-scroll flex-1 space-y-2.5 overflow-y-auto px-4 py-4"
        >
          {pages.map((page, idx) => {
            const prevSection = idx > 0 ? pages[idx - 1]?.section : undefined;
            const showSectionHeader =
              Boolean(page.section) && page.section !== prevSection;

            const isActive = isSingleView
              ? page.pageNumber === activePageNumber
              : currentSpreadPair?.leftPage?.pageNumber === page.pageNumber ||
                currentSpreadPair?.rightPage?.pageNumber === page.pageNumber;

            const bookmark = bookmarks.find(
              (b) => b.pageNumber === page.pageNumber
            );
            const roman = toRomanNumeral(page.pageNumber);

            return (
              <div key={page.id} className="space-y-2">
                {showSectionHeader && (
                  <div
                    className={`flex items-center gap-2 px-1 ${
                      idx === 0 ? "pt-0.5" : "pt-2.5"
                    }`}
                  >
                    <span className="h-px flex-1 bg-[#B89551]/25" aria-hidden="true" />
                    <span className="font-display text-[10px] font-semibold tracking-[0.2em] text-[#B89551]/90 uppercase">
                      {page.section}
                    </span>
                    <span className="h-px flex-1 bg-[#B89551]/25" aria-hidden="true" />
                  </div>
                )}
              <button
                type="button"
                data-testid={`index-item-page-${page.pageNumber}`}
                onClick={() => handleSelectPage(page.pageNumber)}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                  isActive
                    ? "border-[#790D0D] bg-[#790D0D]/20 shadow-[inset_0_0_24px_rgba(121,13,13,0.18)]"
                    : "border-[#B89551]/20 bg-[#14110D]/80 hover:border-[#B89551]/55 hover:bg-[#1B1610]"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full bg-[#B89551]"
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-8 min-w-9 shrink-0 items-center justify-center rounded border px-1.5 font-display text-xs font-semibold tracking-wider ${
                    isActive
                      ? "border-[#B89551]/70 bg-[#790D0D] text-[#F3E2BE]"
                      : "border-[#B89551]/30 bg-[#090909]/70 text-[#B89551] group-hover:border-[#B89551]/60"
                  }`}
                >
                  {roman}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-sm font-semibold leading-snug text-[#F3E2BE] group-hover:text-[#F7EBD1]">
                      {page.title}
                    </span>
                    <span className="shrink-0 rounded border border-[#B89551]/30 bg-[#090909]/80 px-1.5 py-0.5 font-serif text-xs text-[#B89551] tabular-nums">
                      Pág. {String(page.pageNumber).padStart(2, "0")}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 font-serif text-sm leading-snug text-[#F3E2BE]/75">
                    {page.description}
                  </p>

                  {(isActive || bookmark) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {isActive && (
                        <span className="inline-flex items-center gap-1.5 font-display text-[11px] tracking-wider text-[#B89551] uppercase">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rotate-45 bg-[#B89551]"
                          />
                          Em leitura
                        </span>
                      )}

                      {bookmark && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-serif text-xs font-medium"
                          style={{
                            backgroundColor:
                              bookmark.color === "red"
                                ? "rgba(121, 13, 13, 0.85)"
                                : "rgba(184, 149, 81, 0.9)",
                            color:
                              bookmark.color === "red" ? "#F3E2BE" : "#090909",
                          }}
                        >
                          <Bookmark className="h-3 w-3" aria-hidden="true" />
                          Marcada
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
              </div>
            );
          })}
        </nav>

        <footer className="border-t border-[#B89551]/25 px-5 py-3 font-serif text-xs text-[#B89551]/85">
          <span>
            {pages.length} {pages.length === 1 ? "página publicada" : "páginas publicadas"} · Atalho: tecla I
          </span>
        </footer>
      </aside>
    </div>
  );
}

export function InteractiveIndex() {
  const indexOpen = useBookStore((s) => s.indexOpen);
  if (!indexOpen) return null;
  return <InteractiveIndexDrawer />;
}
