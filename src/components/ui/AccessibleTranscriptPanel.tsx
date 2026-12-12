"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X, BookOpenText } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";

function normalizeFold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function renderHighlightedText(text: string, query: string | null): ReactNode {
  const trimmed = query?.trim();
  if (!trimmed) return text;

  const normQuery = normalizeFold(trimmed);
  if (!normQuery) return text;

  const normChars: string[] = [];
  const origStarts: number[] = [];
  const origEnds: number[] = [];

  for (let i = 0; i < text.length; ) {
    const cp = text.codePointAt(i) ?? text.charCodeAt(i);
    const charLen = cp > 0xffff ? 2 : 1;
    const rawChar = text.slice(i, i + charLen);
    const folded = normalizeFold(rawChar);

    if (folded.length === 0) {
      if (origEnds.length > 0) {
        origEnds[origEnds.length - 1] = i + charLen;
      }
    } else {
      for (const nc of folded) {
        normChars.push(nc);
        origStarts.push(i);
        origEnds.push(i + charLen);
      }
    }
    i += charLen;
  }

  const normText = normChars.join("");
  const parts: ReactNode[] = [];
  let lastOrigIdx = 0;
  let searchFrom = 0;
  let keyIdx = 0;

  while (searchFrom <= normText.length - normQuery.length) {
    const matchIdx = normText.indexOf(normQuery, searchFrom);
    if (matchIdx === -1) break;

    const matchOrigStart = origStarts[matchIdx];
    const matchOrigEnd = origEnds[matchIdx + normQuery.length - 1];

    if (matchOrigStart > lastOrigIdx) {
      parts.push(text.slice(lastOrigIdx, matchOrigStart));
    }
    parts.push(
      <mark
        key={`hl-${keyIdx++}`}
        className="rounded-xs bg-[#B89551]/35 px-0.5 text-[#F3E2BE] ring-1 ring-[#B89551]/50"
      >
        {text.slice(matchOrigStart, matchOrigEnd)}
      </mark>
    );
    lastOrigIdx = matchOrigEnd;
    searchFrom = matchIdx + normQuery.length;
  }

  if (parts.length === 0) return text;
  if (lastOrigIdx < text.length) {
    parts.push(text.slice(lastOrigIdx));
  }
  return parts;
}

/**
 * Painel acessível contendo a transcrição fiel do conteúdo da(s) página(s) ativa(s)
 * para leitores de tela, consulta textual e acessibilidade plena.
 */
export function AccessibleTranscriptPanel() {
  const transcriptOpen = useBookStore((s) => s.transcriptOpen);
  const setTranscriptOpen = useBookStore((s) => s.setTranscriptOpen);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const bookState = useBookStore((s) => s.bookState);
  const pages = useBookStore((s) => s.pages);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const highlightedQuery = useBookStore((s) => s.highlightedQuery);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!transcriptOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [transcriptOpen]);

  const spread = spreads[currentSpread];
  const activePages =
    singlePageMode || focusedReading || bookState === "ZOOMED"
      ? pages.filter((p) => p.pageNumber === activePageNumber)
      : [spread?.leftPage, spread?.rightPage].filter(
          (p): p is NonNullable<typeof p> => Boolean(p)
        );

  return (
    <>
      {/* Região sr-only sempre atualizada para leitores de tela */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {activePages.map((page) => (
          <article key={`sr-${page.id}`}>
            <h2>
              Página {page.pageNumber} — {page.title}
            </h2>
            <p>{page.transcription}</p>
          </article>
        ))}
      </div>

      {transcriptOpen && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label="Transcrição textual acessível das regras"
          data-testid="accessible-transcript-panel"
          className="fixed right-4 bottom-24 z-40 flex max-h-[68vh] w-[min(92vw,440px)] flex-col overflow-hidden rounded-xl border border-[#B89551]/40 bg-[#0C0A08]/95 text-[#F3E2BE] shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-[#B89551]/25 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpenText className="h-4 w-4 text-[#B89551]" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold tracking-wider text-[#B89551] uppercase">
                Texto Acessível das Regras
              </h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setTranscriptOpen(false)}
              aria-label="Fechar transcrição acessível"
              className="rounded-md p-1.5 text-[#B89551]/80 transition hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="medieval-scroll space-y-5 overflow-y-auto p-4 text-sm leading-relaxed">
            {activePages.map((page) => (
              <section
                key={page.id}
                className="rounded-lg border border-[#70512F]/40 bg-[#15110D]/80 p-3.5"
              >
                <div className="mb-1.5 flex items-baseline justify-between gap-2 border-b border-[#B89551]/20 pb-1.5">
                  <h3 className="font-display text-sm font-semibold text-[#F3E2BE]">
                    {page.title}
                  </h3>
                  <span className="shrink-0 text-xs text-[#B89551]">
                    Pág. {String(page.pageNumber).padStart(2, "0")}
                  </span>
                </div>
                <div className="space-y-2 whitespace-pre-line font-serif text-[15px] text-[#F3E2BE]/90">
                  {renderHighlightedText(page.transcription, highlightedQuery)}
                </div>
              </section>
            ))}
          </div>
        </aside>
      )}
    </>
  );
}
