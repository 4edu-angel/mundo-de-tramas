"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useBookStore } from "@/store/useBookStore";
import {
  detectLayoutMode,
  detectPerformanceTier,
  detectReducedMotion,
  detectWebGL2Support,
} from "@/engine/PerformanceManager";
import { AudioController } from "@/engine/AudioController";
import { BookNavigation } from "@/components/ui/BookNavigation";
import { InteractiveIndex } from "@/components/ui/InteractiveIndex";
import { RuleSearch } from "@/components/ui/RuleSearch";
import { BookmarkManager } from "@/components/ui/BookmarkManager";
import { PageOverviewModal } from "@/components/ui/PageOverviewModal";
import { TabletopToolsDrawer } from "@/components/ui/TabletopToolsDrawer";
import { PageNotesDrawer } from "@/components/ui/PageNotesDrawer";
import { ReadingMode } from "@/components/ui/ReadingMode";
import { FallbackBookReader } from "@/components/ui/FallbackBookReader";
import { AccessibleTranscriptPanel } from "@/components/ui/AccessibleTranscriptPanel";

const BookScene = dynamic(
  () => import("@/components/book/BookScene").then((m) => m.BookScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#090909] text-[#B89551]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#B89551]/30 border-t-[#B89551]" />
        <p className="mt-4 font-display text-xs tracking-[0.28em] uppercase">
          Despertando o Grimório…
        </p>
      </div>
    ),
  }
);

/**
 * GrimoireExperience — Componente raiz da experiência digital de Mundo de Tramas.
 * Orquestra WebGL/Fallback, áudio, responsividade, atalhos de teclado, auto-ocultação
 * dos controles durante leitura e acessibilidade.
 */
export function GrimoireExperience() {
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const audioEnabled = useBookStore((s) => s.audioEnabled);
  const indexOpen = useBookStore((s) => s.indexOpen);
  const searchOpen = useBookStore((s) => s.searchOpen);
  const bookmarksOpen = useBookStore((s) => s.bookmarksOpen);
  const overviewOpen = useBookStore((s) => s.overviewOpen);
  const toolsOpen = useBookStore((s) => s.toolsOpen);
  const notesOpen = useBookStore((s) => s.notesOpen);
  const transcriptOpen = useBookStore((s) => s.transcriptOpen);
  const zoom3D = useBookStore((s) => s.zoom3D);

  const hydrateFromStorage = useBookStore((s) => s.hydrateFromStorage);
  const setWebglSupported = useBookStore((s) => s.setWebglSupported);
  const setPerformanceTier = useBookStore((s) => s.setPerformanceTier);
  const setLayoutMode = useBookStore((s) => s.setLayoutMode);
  const setDocumentHidden = useBookStore((s) => s.setDocumentHidden);
  const setControlsVisible = useBookStore((s) => s.setControlsVisible);

  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    void hydrateFromStorage();

    const hasWebgl = detectWebGL2Support();
    setWebglSupported(hasWebgl);
    setPerformanceTier(detectPerformanceTier());
    useBookStore.setState({ reducedMotion: detectReducedMotion() });

    const updateLayout = () => {
      setLayoutMode(detectLayoutMode(window.innerWidth, window.innerHeight));
    };
    updateLayout();

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e: MediaQueryListEvent) =>
      useBookStore.setState({ reducedMotion: e.matches });
    mediaQuery.addEventListener("change", onMotionChange);

    const onVisibility = () => setDocumentHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", updateLayout);

    return () => {
      window.removeEventListener("resize", updateLayout);
      mediaQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      AudioController.dispose();
    };
  }, [
    hydrateFromStorage,
    setWebglSupported,
    setPerformanceTier,
    setLayoutMode,
    setDocumentHidden,
  ]);

  useEffect(() => {
    AudioController.setEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    const hasBlockingUi = (st: ReturnType<typeof useBookStore.getState>) =>
      st.singlePageMode ||
      st.indexOpen ||
      st.searchOpen ||
      st.bookmarksOpen ||
      st.overviewOpen ||
      st.toolsOpen ||
      st.notesOpen ||
      st.transcriptOpen ||
      st.zoom3D > 1.02;

    const bumpActivity = () => {
      const st = useBookStore.getState();
      if (!st.controlsVisible) {
        setControlsVisible(true);
      }
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
      if (st.bookState === "OPEN" && !hasBlockingUi(st)) {
        idleTimerRef.current = window.setTimeout(() => {
          const latest = useBookStore.getState();
          if (latest.bookState === "OPEN" && !hasBlockingUi(latest)) {
            setControlsVisible(false);
          }
        }, 12000);
      }
    };

    window.addEventListener("pointermove", bumpActivity, { passive: true });
    window.addEventListener("pointerdown", bumpActivity, { passive: true });
    window.addEventListener("keydown", bumpActivity);

    bumpActivity();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("pointermove", bumpActivity);
      window.removeEventListener("pointerdown", bumpActivity);
      window.removeEventListener("keydown", bumpActivity);
    };
  }, [
    bookState,
    setControlsVisible,
    indexOpen,
    searchOpen,
    bookmarksOpen,
    overviewOpen,
    toolsOpen,
    notesOpen,
    transcriptOpen,
    zoom3D,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      const st = useBookStore.getState();

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (st.bookState === "CLOSED") st.openBook();
        st.setSearchOpen(!st.searchOpen);
        return;
      }

      if (e.key === "Escape") {
        if (
          st.searchOpen ||
          st.indexOpen ||
          st.bookmarksOpen ||
          st.overviewOpen ||
          st.toolsOpen ||
          st.notesOpen ||
          st.transcriptOpen
        ) {
          st.closeAllPanels();
          return;
        }
        if (st.focusedReading || st.bookState === "ZOOMED") {
          st.setFocusedReading(false);
          st.resetZoom();
          return;
        }
        if (st.zoom3D > 1.02) {
          st.resetZoom3D();
          return;
        }
        if (st.cameraFocus !== "spread") {
          st.setCameraFocus("spread");
          return;
        }
        return;
      }

      if (isTyping) return;
      if (st.searchOpen) return;

      if (
        e.key === "/" &&
        !st.indexOpen &&
        !st.bookmarksOpen &&
        !st.overviewOpen &&
        !st.toolsOpen &&
        !st.notesOpen
      ) {
        e.preventDefault();
        if (st.bookState === "CLOSED") st.openBook();
        st.setSearchOpen(true);
        return;
      }

      if (st.bookState === "CLOSED") {
        if (e.key === "Enter" || e.key === " ") {
          if (target?.closest?.("button, a, input, select, textarea, [role='button']")) {
            return;
          }
          e.preventDefault();
          st.openBook();
        }
        return;
      }

      if (st.bookState === "DRAGGING") return;

      const keyLower = e.key.toLowerCase();
      if (keyLower === "g") {
        e.preventDefault();
        st.setOverviewOpen(!st.overviewOpen);
        return;
      }
      if (keyLower === "d") {
        e.preventDefault();
        st.setToolsOpen(!st.toolsOpen);
        return;
      }
      if (keyLower === "n") {
        e.preventDefault();
        st.setNotesOpen(!st.notesOpen);
        return;
      }

      if (
        st.indexOpen ||
        st.bookmarksOpen ||
        st.overviewOpen ||
        st.toolsOpen ||
        st.notesOpen
      ) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        st.stepNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        st.stepPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        st.goToPage(1);
      } else if (e.key === "End") {
        e.preventDefault();
        st.goToPage(st.pages.length);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        if (!st.fallbackMode && !st.focusedReading && st.bookState === "OPEN") {
          st.adjustZoom3D(0.25);
        } else {
          st.adjustZoom(0.35);
        }
      } else if (e.key === "-") {
        e.preventDefault();
        if (!st.fallbackMode && !st.focusedReading && st.bookState === "OPEN") {
          st.adjustZoom3D(-0.25);
        } else {
          st.adjustZoom(-0.35);
        }
      } else if (keyLower === "i") {
        e.preventDefault();
        st.setIndexOpen(!st.indexOpen);
      } else if (keyLower === "b") {
        e.preventDefault();
        st.setBookmarksOpen(!st.bookmarksOpen);
      } else if (e.key === "1") {
        e.preventDefault();
        st.setCameraFocus("left");
      } else if (e.key === "2") {
        e.preventDefault();
        st.setCameraFocus("right");
      } else if (e.key === "0") {
        e.preventDefault();
        st.setCameraFocus("spread");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main
      className="relative h-dvh w-screen overflow-hidden bg-[#090909] text-[#F3E2BE]"
      aria-label="Mundo de Tramas — Livro de Regras Digital Interativo"
    >
      <div className="h-full w-full">
        {fallbackMode ? <FallbackBookReader /> : <BookScene />}
      </div>

      <BookNavigation />
      <InteractiveIndex />
      <RuleSearch />
      <BookmarkManager />
      <PageOverviewModal />
      <TabletopToolsDrawer />
      <PageNotesDrawer />
      <ReadingMode />
      <AccessibleTranscriptPanel />
    </main>
  );
}
