"use client";

import { useRef } from "react";
import type { BookPageData } from "@/types/book";
import { useBookStore } from "@/store/useBookStore";
import { getIndexEntries } from "@/lib/pagination";
import { withBasePath } from "@/lib/assetPath";

function MedievalPageSheet({
  page,
  side,
  onSelectChapter,
  onDoubleClickPage,
}: {
  page: BookPageData;
  side: "left" | "right";
  onSelectChapter: (pageNumber: number) => void;
  onDoubleClickPage: (side: "left" | "right") => void;
}) {
  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const entries = getIndexEntries(pages);

  if (page.kind === "index") {
    return (
      <div
        onDoubleClick={() => onDoubleClickPage(side)}
        className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-sm bg-[#F3E2BE] p-6 text-[#2A150E] shadow-inner sm:p-8"
      >
        <div className="pointer-events-none absolute inset-2.5 border-2 border-[#790D0D]/85" />
        <div className="pointer-events-none absolute inset-3.5 border border-[#B89551]/70" />

        <div className="relative z-10 text-center">
          <p className="font-display text-xs tracking-[0.22em] text-[#70512F] uppercase">
            {manifest.title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#790D0D] sm:text-3xl">
            Índice Geral
          </h2>
          <p className="mt-0.5 font-serif text-sm italic text-[#4D301D]">
            {manifest.subtitle} — Selecione um capítulo
          </p>
          <div className="mx-auto mt-3 h-[2px] w-2/3 bg-gradient-to-r from-transparent via-[#790D0D] to-transparent" />
        </div>

        <nav
          aria-label="Índice interativo do livro"
          className="relative z-10 my-4 flex-1 space-y-2 overflow-y-auto px-1"
        >
          {entries.map((entry, idx) => (
            <button
              key={entry.id}
              type="button"
              data-testid={`fallback-index-page-${entry.pageNumber}`}
              onClick={() => onSelectChapter(entry.pageNumber)}
              className="group flex w-full items-center justify-between gap-3 rounded border border-[#790D0D]/25 bg-[#B89551]/10 px-3 py-2 text-left transition hover:border-[#790D0D] hover:bg-[#B89551]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#790D0D]"
            >
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[#2A150E] group-hover:text-[#790D0D]">
                  <span className="mr-2 text-[#790D0D]">{idx + 1}.</span>
                  {entry.title}
                </p>
                <p className="truncate font-serif text-xs italic text-[#5B3E26]">
                  {entry.description}
                </p>
              </div>
              <span className="shrink-0 rounded bg-[#790D0D] px-2 py-0.5 font-display text-xs font-semibold text-[#F3E2BE]">
                {String(entry.pageNumber).padStart(2, "0")}
              </span>
            </button>
          ))}
        </nav>

        <p className="relative z-10 text-center font-serif text-xs text-[#70512F]">
          — 01 —
        </p>
      </div>
    );
  }

  if (page.kind === "colophon" || !page.imagePath) {
    return (
      <div
        onDoubleClick={() => onDoubleClickPage(side)}
        className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-sm bg-[#F3E2BE] p-8 text-center text-[#2A150E]"
      >
        <div className="pointer-events-none absolute inset-2.5 border-2 border-[#790D0D]/85" />
        <div className="pointer-events-none absolute inset-3.5 border border-[#B89551]/70" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#790D0D] bg-[#B89551]/25 shadow-inner">
            <div className="h-12 w-12 rotate-45 border-2 border-[#790D0D] bg-[#790D0D]/90" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-wider text-[#790D0D]">
            {manifest.title}
          </h2>
          <p className="mt-1 font-display text-sm tracking-[0.2em] text-[#70512F] uppercase">
            {manifest.subtitle}
          </p>
          <p className="mt-4 max-w-xs font-serif text-sm italic text-[#4A2C1A]">
            Fim de {manifest.title} · {manifest.edition} (v
            {manifest.ruleVersion})
          </p>
          <p className="mt-6 rounded border border-[#790D0D]/35 bg-[#B89551]/15 px-4 py-2 font-serif text-xs text-[#5B3E26]">
            Biblioteca Digital preparada para novos tomos, bestiários e grimórios.
          </p>
        </div>
        <p className="absolute bottom-5 font-serif text-xs text-[#70512F]">
          — {String(page.pageNumber).padStart(2, "0")} —
        </p>
      </div>
    );
  }

  return (
    <div
      onDoubleClick={() => onDoubleClickPage(side)}
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-sm bg-[#F3E2BE] p-2"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath(page.imagePath)}
        alt={`Página ${page.pageNumber}: ${page.title}`}
        className="h-full w-full object-contain select-none"
        draggable={false}
      />
    </div>
  );
}

/**
 * FallbackBookReader — Alternativa acessível 2D (para dispositivos sem WebGL ou
 * preferência por leitura sem animações 3D), preservando integralmente a capa oficial,
 * as seis imagens das regras, índice clicável, fitas marcadoras, busca e zoom.
 */
export function FallbackBookReader() {
  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const bookState = useBookStore((s) => s.bookState);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const bookmarks = useBookStore((s) => s.bookmarks);
  const openBook = useBookStore((s) => s.openBook);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const stepNext = useBookStore((s) => s.stepNext);
  const stepPrev = useBookStore((s) => s.stepPrev);
  const goToPage = useBookStore((s) => s.goToPage);
  const setZoom = useBookStore((s) => s.setZoom);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleOpenClosed = () => {
    if (openBook()) {
      completeOpening();
    }
  };

  if (bookState === "CLOSED" || bookState === "CLOSING") {
    return (
      <div
        data-testid="fallback-book-closed"
        className="flex h-full w-full flex-col items-center justify-center bg-radial from-[#1A140F] via-[#090909] to-[#050505] px-4 pb-20"
      >
        <button
          type="button"
          onClick={handleOpenClosed}
          aria-label={`Abrir livro ${manifest.title}`}
          className="group relative max-h-[70vh] cursor-pointer rounded-md transition-transform duration-300 hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
          style={{
            boxShadow:
              "0 30px 70px rgba(0,0,0,0.85), 8px 8px 0 #1C150F, 12px 10px 0 #D8C297",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath(manifest.coverImage)}
            alt={`${manifest.title} — ${manifest.subtitle}`}
            className="max-h-[70vh] w-auto rounded-sm object-contain"
          />
        </button>
      </div>
    );
  }

  const spread = spreads[currentSpread];
  const activeSinglePage =
    pages.find((p) => p.pageNumber === activePageNumber) ?? pages[0];

  return (
    <div
      data-testid="fallback-book-open"
      className="relative flex h-full w-full items-center justify-center bg-radial from-[#1A140F] via-[#090909] to-[#050505] px-3 pt-10 pb-24 sm:px-8"
      onPointerDown={(e) => {
        swipeStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!swipeStartRef.current) return;
        const dx = e.clientX - swipeStartRef.current.x;
        const dy = e.clientY - swipeStartRef.current.y;
        swipeStartRef.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) stepNext();
          else stepPrev();
        }
      }}
    >
      <div className="relative flex max-h-[80vh] w-full max-w-5xl flex-col items-center">
        {/* Fitas marcadoras medievais integradas ao topo do livro */}
        {bookmarks.length > 0 && (
          <div className="mb-1 flex items-end justify-center gap-2">
            {bookmarks.map((bm) => (
              <button
                key={bm.id}
                type="button"
                title={`Ir para ${bm.title} (Pág. ${bm.pageNumber})`}
                onClick={() => goToPage(bm.pageNumber)}
                className="flex h-8 items-center rounded-t-sm px-2.5 font-display text-[11px] font-semibold text-[#F3E2BE] shadow-md transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                style={{
                  backgroundColor: bm.color === "red" ? "#790D0D" : "#B89551",
                  color: bm.color === "red" ? "#F3E2BE" : "#090909",
                }}
              >
                Pág. {String(bm.pageNumber).padStart(2, "0")}
              </button>
            ))}
          </div>
        )}

        {/* Estrutura do livro aberto em couro + pergaminho */}
        <div
          className="relative grid w-full rounded-md border-4 border-[#1B140E] bg-[#14100C] p-2 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
          style={{
            gridTemplateColumns: singlePageMode ? "1fr" : "1fr 1fr",
            aspectRatio: singlePageMode ? "0.765 / 1" : "1.53 / 1",
            maxHeight: "76vh",
            maxWidth: singlePageMode ? "min(92vw, 520px)" : "min(94vw, 1080px)",
          }}
        >
          {singlePageMode ? (
            activeSinglePage && (
              <MedievalPageSheet
                page={activeSinglePage}
                side={activeSinglePage.pageNumber % 2 === 1 ? "left" : "right"}
                onSelectChapter={(p) => goToPage(p)}
                onDoubleClickPage={(s) => setZoom(1.85, s)}
              />
            )
          ) : (
            <>
              <div className="relative h-full w-full overflow-hidden border-r border-[#70512F]/50 shadow-[inset_-14px_0_24px_rgba(40,22,8,0.22)]">
                {spread?.leftPage && (
                  <MedievalPageSheet
                    page={spread.leftPage}
                    side="left"
                    onSelectChapter={(p) => goToPage(p)}
                    onDoubleClickPage={(s) => setZoom(1.85, s)}
                  />
                )}
              </div>
              <div className="relative h-full w-full overflow-hidden shadow-[inset_14px_0_24px_rgba(40,22,8,0.22)]">
                {spread?.rightPage && (
                  <MedievalPageSheet
                    page={spread.rightPage}
                    side="right"
                    onSelectChapter={(p) => goToPage(p)}
                    onDoubleClickPage={(s) => setZoom(1.85, s)}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
