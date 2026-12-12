"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Feather, Save, Trash2, X } from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { AudioController } from "@/engine/AudioController";
import type { BookPageData } from "@/types/book";

const MAX_NOTE_LENGTH = 2000;

function playNoteSavedSafely() {
  (
    AudioController as unknown as { playNoteSaved?: () => void }
  ).playNoteSaved?.();
}

function PageNotesPanel() {
  const pages = useBookStore((s) => s.pages);
  const spreads = useBookStore((s) => s.spreads);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const targetSpread = useBookStore((s) => s.targetSpread);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const focusedReading = useBookStore((s) => s.focusedReading);
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const notes = useBookStore((s) => s.notes);

  const saveNote = useBookStore((s) => s.saveNote);
  const deleteNote = useBookStore((s) => s.deleteNote);
  const goToPage = useBookStore((s) => s.goToPage);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const setNotesOpen = useBookStore((s) => s.setNotesOpen);

  const isSingleView = singlePageMode || focusedReading || bookState === "ZOOMED";
  const effectiveSpreadIndex =
    targetSpread !== null &&
    (bookState === "FLIPPING" || bookState === "NAVIGATING")
      ? targetSpread
      : currentSpread;

  const visiblePages: BookPageData[] = useMemo(() => {
    if (isSingleView) {
      const active =
        pages.find((p) => p.pageNumber === activePageNumber) ?? pages[0];
      return active ? [active] : [];
    }
    const pair = spreads[effectiveSpreadIndex];
    return [pair?.leftPage, pair?.rightPage].filter(
      (p): p is BookPageData => Boolean(p)
    );
  }, [activePageNumber, effectiveSpreadIndex, isSingleView, pages, spreads]);

  const [selectedPageNumber, setSelectedPageNumber] = useState<number>(() => {
    const match = visiblePages.find((p) => p.pageNumber === activePageNumber);
    return match?.pageNumber ?? visiblePages[0]?.pageNumber ?? activePageNumber;
  });

  const existingNote = useMemo(
    () => notes.find((n) => n.pageNumber === selectedPageNumber) ?? null,
    [notes, selectedPageNumber]
  );

  const selectedPageData = useMemo(
    () => pages.find((p) => p.pageNumber === selectedPageNumber) ?? visiblePages[0],
    [pages, selectedPageNumber, visiblePages]
  );

  const [draft, setDraft] = useState<string>(existingNote?.content ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const savedTimerRef = useRef<number | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const selectedPageRef = useRef(selectedPageNumber);
  selectedPageRef.current = selectedPageNumber;
  const prevSyncedPageRef = useRef(selectedPageNumber);

  const flushPendingNote = useCallback(
    (pageNum = selectedPageRef.current, content = draftRef.current) => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      const currentSaved =
        useBookStore
          .getState()
          .notes.find((n) => n.pageNumber === pageNum)?.content ?? "";
      if (content.trim() !== currentSaved) {
        void saveNote(pageNum, content);
      }
    },
    [saveNote]
  );

  // Mantém a aba selecionada alinhada ao spread/página ativa quando o livro vira
  useEffect(() => {
    const activeMatch = visiblePages.find(
      (p) => p.pageNumber === activePageNumber
    );
    const nextPage = activeMatch
      ? activeMatch.pageNumber
      : visiblePages.some((p) => p.pageNumber === selectedPageRef.current)
        ? selectedPageRef.current
        : visiblePages[0]?.pageNumber ?? selectedPageRef.current;

    if (nextPage !== selectedPageRef.current) {
      flushPendingNote(selectedPageRef.current, draftRef.current);
      setSelectedPageNumber(nextPage);
    }
  }, [activePageNumber, visiblePages, flushPendingNote]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      flushPendingNote();
      if (savedTimerRef.current) {
        window.clearTimeout(savedTimerRef.current);
      }
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [flushPendingNote]);

  // Sincroniza o rascunho ao trocar a página selecionada ou alterar notas salvas externamente
  useEffect(() => {
    const savedContent = existingNote?.content ?? "";
    if (
      prevSyncedPageRef.current !== selectedPageNumber ||
      draftRef.current.trim() !== savedContent
    ) {
      prevSyncedPageRef.current = selectedPageNumber;
      setDraft(savedContent);
    }
  }, [selectedPageNumber, existingNote?.content]);

  useEffect(() => {
    setJustSaved(false);
  }, [selectedPageNumber]);

  // Auto-save com debounce de 550ms quando o rascunho difere da nota salva
  useEffect(() => {
    const savedContent = existingNote?.content ?? "";
    if (draft.trim() === savedContent) {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      return;
    }

    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    const pageNum = selectedPageNumber;
    const contentToSave = draft;
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null;
      void saveNote(pageNum, contentToSave).then(() => {
        setJustSaved(true);
        if (savedTimerRef.current) {
          window.clearTimeout(savedTimerRef.current);
        }
        savedTimerRef.current = window.setTimeout(() => {
          setJustSaved(false);
        }, 2400);
      });
    }, 550);

    return () => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [draft, existingNote?.content, saveNote, selectedPageNumber]);

  const handleSave = async () => {
    if (isSaving) return;
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    setIsSaving(true);
    try {
      await saveNote(selectedPageNumber, draft);
      playNoteSavedSafely();
      setJustSaved(true);
      if (savedTimerRef.current) {
        window.clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = window.setTimeout(() => {
        setJustSaved(false);
      }, 2400);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isSaving || !existingNote) return;
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    setIsSaving(true);
    try {
      await deleteNote(selectedPageNumber);
      setDraft("");
      setJustSaved(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleJumpToNotePage = (pageNumber: number) => {
    const wasClosed = bookState === "CLOSED";
    const navigated = goToPage(pageNumber);
    if (!navigated) return;
    if (wasClosed && fallbackMode) {
      completeOpening();
    }
    if (pageNumber !== selectedPageNumber) {
      flushPendingNote(selectedPageNumber, draftRef.current);
      setSelectedPageNumber(pageNumber);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setNotesOpen(false);
    }
  };

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => a.pageNumber - b.pageNumber),
    [notes]
  );

  const canSave =
    !isSaving && (draft.trim().length > 0 || Boolean(existingNote));

  return (
    <div
      className="fixed inset-0 z-[45] flex justify-end"
      onKeyDown={handleKeyDown}
    >
      <div
        aria-hidden="true"
        onClick={() => setNotesOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/70 backdrop-blur-[2px]"
      />

      <aside
        id="page-notes-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Anotações do Grimório"
        data-testid="page-notes-drawer"
        className="grimoire-surface animate-grimoire-slide-right relative z-10 flex h-full w-full max-w-[390px] flex-col border-l border-[#B89551]/30 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[-24px_0_64px_rgba(0,0,0,0.88)]"
      >
        <header className="border-b border-[#B89551]/30 px-4 pt-4 pb-3.5 sm:px-5 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-[0.2em] text-[#B89551] uppercase">
                Margens do Tomo
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-wide text-[#F3E2BE]">
                Anotações do Grimório
              </h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setNotesOpen(false)}
              aria-label="Fechar anotações"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Seletor da página visível para anotar */}
          {visiblePages.length > 1 ? (
            <div
              role="group"
              aria-label="Escolher página do spread para anotar"
              className="mt-3.5 grid grid-cols-2 gap-2"
            >
              {visiblePages.map((vp) => {
                const isSelected = vp.pageNumber === selectedPageNumber;
                const pageHasNote = notes.some(
                  (n) => n.pageNumber === vp.pageNumber
                );
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (vp.pageNumber !== selectedPageNumber) {
                        flushPendingNote(selectedPageNumber, draftRef.current);
                        setSelectedPageNumber(vp.pageNumber);
                      }
                    }}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                      isSelected
                        ? "border-[#E5C67E] bg-[#790D0D]/35 text-[#F3E2BE]"
                        : "border-[#B89551]/25 bg-[#15100B] text-[#B89551] hover:border-[#B89551]/60 hover:text-[#F3E2BE]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block font-display text-xs font-semibold tabular-nums">
                        Pág. {String(vp.pageNumber).padStart(2, "0")}
                      </span>
                      <span className="block truncate font-serif text-xs text-[#F3E2BE]/75">
                        {vp.title}
                      </span>
                    </div>
                    {pageHasNote && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-[#E5C67E]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            selectedPageData && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#B89551]/25 bg-[#15100B] px-3 py-2">
                <Feather
                  className="h-4 w-4 shrink-0 text-[#B89551]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="font-display text-xs font-semibold text-[#E5C67E] tabular-nums">
                    Pág. {String(selectedPageData.pageNumber).padStart(2, "0")}
                  </span>
                  <span className="mx-1.5 text-[#70512F]">·</span>
                  <span className="truncate font-serif text-sm text-[#F3E2BE]">
                    {selectedPageData.title}
                  </span>
                </div>
              </div>
            )
          )}
        </header>

        <div className="medieval-scroll flex-1 space-y-6 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {/* Editor de nota da página selecionada */}
          <section aria-labelledby="note-editor-label" className="space-y-3">
            <div>
              <label
                id="note-editor-label"
                htmlFor="page-note-textarea"
                className="block font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
              >
                Nota da Página {String(selectedPageNumber).padStart(2, "0")}
              </label>
              {selectedPageData && (
                <p className="mt-0.5 truncate font-serif text-sm italic text-[#F3E2BE]/75">
                  {selectedPageData.title}
                </p>
              )}
            </div>

            <textarea
              id="page-note-textarea"
              data-testid="page-note-textarea"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value.slice(0, MAX_NOTE_LENGTH));
                if (justSaved) setJustSaved(false);
              }}
              maxLength={MAX_NOTE_LENGTH}
              rows={6}
              placeholder="Escreva lembretes da mesa, regras da casa ou anotações sobre esta página..."
              className="w-full resize-y rounded-lg border border-[#B89551]/35 bg-[#15100B] p-3 font-serif text-base leading-relaxed text-[#F3E2BE] placeholder:text-[#B89551]/55 focus:border-[#B89551] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-serif text-xs text-[#B89551]/85 tabular-nums">
                  {draft.length}/{MAX_NOTE_LENGTH}
                </span>

                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1 font-serif text-xs font-medium text-[#E5C67E] transition-opacity duration-150 ${
                    justSaved ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {justSaved && (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salvo no grimório</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {existingNote && (
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={isSaving}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-[#790D0D]/80 bg-[#15100B] px-3 py-2 font-display text-xs font-semibold tracking-wider text-[#F3E2BE]/85 transition-colors hover:bg-[#790D0D]/40 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remover</span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="btn-save-note"
                  onClick={() => void handleSave()}
                  disabled={!canSave}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5C67E]/75 bg-[#790D0D] px-4 py-2 font-display text-xs font-semibold tracking-wider text-[#F3E2BE] transition-colors hover:bg-[#931313] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-40"
                >
                  <Save className="h-3.5 w-3.5 text-[#E5C67E]" aria-hidden="true" />
                  <span>Salvar Nota</span>
                </button>
              </div>
            </div>
          </section>

          {/* Lista de todas as anotações salvas */}
          <section aria-labelledby="saved-notes-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-t border-[#B89551]/20 pt-4">
              <h3
                id="saved-notes-heading"
                className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase tabular-nums"
              >
                Anotações Salvas ({sortedNotes.length})
              </h3>
            </div>

            {sortedNotes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#70512F]/60 bg-[#15100B]/55 p-4 text-center">
                <p className="font-serif text-sm leading-relaxed text-[#F3E2BE]/75">
                  Nenhuma anotação salva no grimório ainda. Escreva acima para
                  guardar lembretes vinculados a esta página.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {sortedNotes.map((note) => {
                  const pageMeta = pages.find(
                    (p) => p.pageNumber === note.pageNumber
                  );
                  const isCurrent = note.pageNumber === selectedPageNumber;

                  return (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpToNotePage(note.pageNumber)}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`w-full cursor-pointer rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                          isCurrent
                            ? "border-[#B89551] bg-[#790D0D]/20"
                            : "border-[#B89551]/25 bg-[#15100B]/85 hover:border-[#B89551]/60 hover:bg-[#1C150E]"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-xs font-semibold text-[#E5C67E] tabular-nums">
                            Pág. {String(note.pageNumber).padStart(2, "0")}
                            {pageMeta ? ` · ${pageMeta.title}` : ""}
                          </span>
                          <span className="shrink-0 font-serif text-xs italic text-[#B89551]">
                            Abrir
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 font-serif text-sm leading-snug text-[#F3E2BE]/85">
                          {note.content}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <footer className="border-t border-[#B89551]/25 px-4 py-3 font-serif text-xs text-[#B89551]/85 sm:px-5">
          <span>Salvo automaticamente neste navegador · Atalho: tecla N</span>
        </footer>
      </aside>
    </div>
  );
}

export function PageNotesDrawer() {
  const notesOpen = useBookStore((s) => s.notesOpen);
  if (!notesOpen) return null;
  return <PageNotesPanel />;
}
