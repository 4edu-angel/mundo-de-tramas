"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { RuleSearchEngine, normalizePortuguese } from "@/lib/search";
import type { SearchResultItem } from "@/types/book";

const QUICK_SEARCH_CHIPS: readonly string[] = [
  "Mana",
  "Estamina",
  "Constituição",
  "Guerreiro",
  "Arcanista",
  "Ataque mágico",
  "Pontos de Domínio",
  "Despertar de Habilidade",
];

function HighlightedSnippet({
  text,
  terms,
}: {
  text: string;
  terms: string[];
}) {
  const cleanTerms = terms
    .map((t) => normalizePortuguese(t))
    .filter((t) => t.length >= 2);

  if (cleanTerms.length === 0) {
    return <>{text}</>;
  }

  let normStr = "";
  const startMap: number[] = [];
  const endMap: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? "";
    const normCh = ch
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    for (let k = 0; k < normCh.length; k++) {
      normStr += normCh[k] ?? "";
      startMap.push(i);
      endMap.push(i + 1);
    }
  }

  const ranges: Array<[number, number]> = [];
  for (const term of cleanTerms) {
    let from = 0;
    while (from < normStr.length) {
      const idx = normStr.indexOf(term, from);
      if (idx === -1) break;
      const origStart = startMap[idx];
      const origEnd = endMap[idx + term.length - 1];
      if (origStart !== undefined && origEnd !== undefined) {
        ranges.push([origStart, origEnd]);
      }
      from = idx + term.length;
    }
  }

  if (ranges.length === 0) {
    return <>{text}</>;
  }

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Array<[number, number]> = [];
  for (const [start, end] of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && start <= prev[1]) {
      prev[1] = Math.max(prev[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], idx) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${idx}`}
        className="rounded-xs bg-[#790D0D]/85 px-0.5 font-medium text-[#F3E2BE]"
      >
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return <>{nodes}</>;
}

function RuleSearchModal() {
  const pages = useBookStore((s) => s.pages);
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const goToPage = useBookStore((s) => s.goToPage);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const setSearchOpen = useBookStore((s) => s.setSearchOpen);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const engine = useMemo(() => new RuleSearchEngine(pages), [pages]);

  const trimmedQuery = query.trim();
  const results: SearchResultItem[] = useMemo(() => {
    if (trimmedQuery.length < 2) return [];
    return engine.search(trimmedQuery, 8);
  }, [engine, trimmedQuery]);

  const activeIndex =
    results.length > 0 ? Math.min(selectedIndex, results.length - 1) : -1;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    return () => {
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  const handleSelectResult = (item: SearchResultItem) => {
    const wasClosed = bookState === "CLOSED";
    const navigated = goToPage(item.page.pageNumber, trimmedQuery || null);
    if (navigated && wasClosed && fallbackMode) {
      completeOpening();
    }
    setSearchOpen(false);
  };

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    setSelectedIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setSearchOpen(false);
      return;
    }

    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
      return;
    }

    if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }

    if (e.key === "Enter" && results.length > 0) {
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (target) {
        e.preventDefault();
        handleSelectResult(target);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-10 pb-6 sm:px-6 sm:pt-16"
      onKeyDown={handleKeyDown}
    >
      <div
        aria-hidden="true"
        onClick={() => setSearchOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/78 backdrop-blur-xs"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="rule-search-title"
        data-testid="rule-search-modal"
        className="grimoire-surface animate-grimoire-modal relative z-10 flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#B89551]/40 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[0_28px_72px_rgba(0,0,0,0.92)]"
      >
        <header className="border-b border-[#B89551]/25 px-4 pt-4 pb-3 sm:px-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2
              id="rule-search-title"
              className="font-display text-sm font-semibold tracking-[0.16em] text-[#B89551] uppercase"
            >
              Pesquisar Regras do Tomo
            </h2>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Fechar busca"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex items-center">
            <label htmlFor="rule-search-input" className="sr-only">
              Buscar regras, classes, atributos ou termos
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#B89551]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="rule-search-input"
              data-testid="rule-search-input"
              type="text"
              role="searchbox"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Buscar regras, classes, atributos ou termos..."
              autoComplete="off"
              aria-controls="rule-search-results"
              aria-activedescendant={
                activeIndex >= 0 && results[activeIndex]
                  ? `rule-search-option-${results[activeIndex].page.id}`
                  : undefined
              }
              className="h-12 w-full rounded-lg border border-[#B89551]/35 bg-[#090909]/90 pr-11 pl-10 font-serif text-base text-[#F3E2BE] placeholder:text-[#B89551]/60 focus:border-[#B89551] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  handleQueryChange("");
                  inputRef.current?.focus();
                }}
                aria-label="Limpar busca"
                className="absolute right-1.5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#B89551] transition-colors hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <div
          id="rule-search-results"
          className="medieval-scroll flex-1 overflow-y-auto px-4 py-4 sm:px-5"
        >
          {trimmedQuery.length === 0 && (
            <div className="space-y-4">
              <div>
                <p className="font-display text-xs tracking-[0.14em] text-[#B89551] uppercase">
                  Consultas rápidas
                </p>
                <p className="mt-1 font-serif text-sm text-[#F3E2BE]/75">
                  Selecione um termo frequente ou digite para pesquisar em títulos, classes, atributos e regras.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_SEARCH_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      handleQueryChange(chip);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[#B89551]/35 bg-[#15110C] px-3.5 py-1.5 font-serif text-sm text-[#F3E2BE] transition-colors duration-150 hover:border-[#B89551] hover:bg-[#790D0D]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trimmedQuery.length === 1 && (
            <p className="py-6 text-center font-serif text-base text-[#F3E2BE]/75">
              Digite mais um caractere para iniciar a busca no grimório.
            </p>
          )}

          {trimmedQuery.length >= 2 && results.length === 0 && (
            <div className="space-y-4 py-4">
              <div className="rounded-lg border border-[#B89551]/25 bg-[#14110D]/75 p-4 text-center">
                <p className="font-display text-sm text-[#F3E2BE]">
                  Nenhuma regra encontrada para &ldquo;{trimmedQuery}&rdquo;
                </p>
                <p className="mt-1 font-serif text-sm text-[#F3E2BE]/75">
                  Verifique a ortografia ou experimente um dos termos principais abaixo.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_SEARCH_CHIPS.slice(0, 5).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      handleQueryChange(chip);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[#B89551]/30 bg-[#15110C] px-3.5 py-1.5 font-serif text-sm text-[#F3E2BE] transition-colors hover:border-[#B89551] hover:bg-[#790D0D]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trimmedQuery.length >= 2 && results.length > 0 && (
            <div
              role="listbox"
              aria-label="Resultados da busca"
              className="space-y-2.5"
            >
              {results.map((result, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={result.page.id}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    id={`rule-search-option-${result.page.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-testid={`search-result-page-${result.page.pageNumber}`}
                    onClick={() => handleSelectResult(result)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`group flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                      isSelected
                        ? "border-[#B89551] bg-[#790D0D]/25"
                        : "border-[#B89551]/20 bg-[#14110D]/80 hover:border-[#B89551]/55 hover:bg-[#1B1610]"
                    }`}
                  >
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded border border-[#B89551]/40 bg-[#090909]/85 px-2 py-1 font-display text-xs font-semibold text-[#B89551] tabular-nums">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Pág. {String(result.page.pageNumber).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[#F3E2BE]">
                          {result.page.title}
                        </span>
                        <span className="font-serif text-xs italic text-[#B89551]/90">
                          {result.page.chapter}
                        </span>
                      </div>

                      <p className="mt-1.5 font-serif text-sm leading-relaxed text-[#F3E2BE]/85">
                        <HighlightedSnippet
                          text={result.snippet}
                          terms={result.matchedTerms}
                        />
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#B89551]/25 px-4 py-2.5 font-serif text-xs text-[#B89551]/90 sm:px-5">
          <span>
            {trimmedQuery.length >= 2
              ? `${results.length} ${results.length === 1 ? "resultado encontrado" : "resultados encontrados"}`
              : "Busca tolerante a acentos e variações"}
          </span>
          <span className="hidden sm:inline">
            ↑↓ navegar · Enter abrir página · Esc fechar
          </span>
        </footer>
      </section>
    </div>
  );
}

export function RuleSearch() {
  const searchOpen = useBookStore((s) => s.searchOpen);
  if (!searchOpen) return null;
  return <RuleSearchModal />;
}
