import { beforeEach, describe, expect, it } from "vitest";
import {
  assertTransition,
  canTransition,
  isBookAnimating,
  isBookInteractiveForFlip,
} from "@/lib/stateMachine";
import { useBookStore } from "@/store/useBookStore";

describe("Book Finite State Machine & Store Guards", () => {
  beforeEach(() => {
    useBookStore.setState({
      bookState: "CLOSED",
      currentSpread: 0,
      activePageNumber: 1,
      lastSavedPageNumber: 1,
      activeDrag: null,
      targetSpread: null,
      flipDirection: null,
      zoomLevel: 1,
      focusedReading: false,
      fallbackMode: false,
      reducedMotion: false,
      singlePageMode: false,
    });
  });

  it("enforces valid and invalid transitions strictly", () => {
    expect(canTransition("CLOSED", "OPENING")).toBe(true);
    expect(canTransition("CLOSED", "DRAGGING")).toBe(false);
    expect(canTransition("CLOSED", "FLIPPING")).toBe(false);
    expect(canTransition("OPEN", "DRAGGING")).toBe(true);
    expect(canTransition("OPEN", "ZOOMED")).toBe(true);
    expect(canTransition("ZOOMED", "DRAGGING")).toBe(false);
    expect(canTransition("FLIPPING", "DRAGGING")).toBe(false);
    expect(canTransition("CLOSING", "CLOSED")).toBe(true);

    expect(() => assertTransition("CLOSED", "ZOOMED")).toThrow();
    expect(isBookAnimating("OPENING")).toBe(true);
    expect(isBookInteractiveForFlip("OPEN")).toBe(true);
    expect(isBookInteractiveForFlip("ZOOMED")).toBe(false);
  });

  it("blocks conflicting flip actions while an opening animation is running", () => {
    const store = useBookStore.getState();
    expect(store.openBook(1)).toBe(true);
    expect(useBookStore.getState().bookState).toBe("OPENING");

    // Não pode iniciar virada ou arraste enquanto abre
    expect(useBookStore.getState().stepNext()).toBe(false);
    expect(useBookStore.getState().startDrag(0, "forward", -0.5, 1)).toBe(false);

    useBookStore.getState().completeOpening();
    expect(useBookStore.getState().bookState).toBe("OPEN");
  });

  it("distinguishes nearby page flip (FLIPPING) from distant chapter jump (NAVIGATING)", () => {
    useBookStore.getState().openBook(1);
    useBookStore.getState().completeOpening();

    // Página 3 fica no spread 1 (distância = 1 -> FLIPPING)
    expect(useBookStore.getState().goToPage(3)).toBe(true);
    expect(useBookStore.getState().bookState).toBe("FLIPPING");
    useBookStore.getState().completeFlip(1);
    expect(useBookStore.getState().currentSpread).toBe(1);

    // Página 7 fica no spread 3 (distância = 2 -> NAVIGATING cascata acelerada)
    expect(useBookStore.getState().goToPage(7)).toBe(true);
    expect(useBookStore.getState().bookState).toBe("NAVIGATING");
    useBookStore.getState().completeNavigation(3);
    expect(useBookStore.getState().currentSpread).toBe(3);
    expect(useBookStore.getState().activePageNumber).toBe(7);
  });

  it("disables page drag while ZOOMED and restores OPEN on resetZoom", () => {
    useBookStore.getState().openBook(2);
    useBookStore.getState().completeOpening();

    useBookStore.getState().setZoom(2.0, "right");
    expect(useBookStore.getState().bookState).toBe("ZOOMED");
    expect(useBookStore.getState().startDrag(0, "forward", -0.5, 1)).toBe(false);

    useBookStore.getState().resetZoom();
    expect(useBookStore.getState().bookState).toBe("OPEN");
    expect(useBookStore.getState().zoomLevel).toBe(1);
  });

  it("handles drag start, cancel back to original spread, and commit to next spread", () => {
    useBookStore.getState().openBook(1);
    useBookStore.getState().completeOpening();

    expect(useBookStore.getState().startDrag(0, "forward", -0.6, 10)).toBe(true);
    expect(useBookStore.getState().bookState).toBe("DRAGGING");

    useBookStore.getState().updateDrag(0.25, -0.5, 0.1);
    // Cancelamento abaixo do limite
    useBookStore.getState().releaseDrag(false);
    expect(useBookStore.getState().bookState).toBe("FLIPPING");
    expect(useBookStore.getState().targetSpread).toBe(0);
    useBookStore.getState().completeFlip(0);
    expect(useBookStore.getState().currentSpread).toBe(0);

    // Nova tentativa confirmando virada
    expect(useBookStore.getState().startDrag(0, "forward", -0.6, 11)).toBe(true);
    useBookStore.getState().updateDrag(0.7, -0.4, 0.8);
    useBookStore.getState().releaseDrag(true);
    expect(useBookStore.getState().targetSpread).toBe(1);
    useBookStore.getState().completeFlip(1);
    expect(useBookStore.getState().currentSpread).toBe(1);
  });

  it("supports closing and reopening cleanly", () => {
    useBookStore.getState().openBook(5);
    useBookStore.getState().completeOpening();
    expect(useBookStore.getState().currentSpread).toBe(2);

    expect(useBookStore.getState().closeBook()).toBe(true);
    expect(useBookStore.getState().bookState).toBe("CLOSING");
    useBookStore.getState().completeClosing();
    expect(useBookStore.getState().bookState).toBe("CLOSED");

    expect(useBookStore.getState().openBook()).toBe(true);
    expect(useBookStore.getState().bookState).toBe("OPENING");
    // Ao reabrir sem destino explícito, sempre começa na Página 01 (spread 0)
    expect(useBookStore.getState().currentSpread).toBe(0);
    expect(useBookStore.getState().activePageNumber).toBe(1);
    // Ainda preserva a última página lida salva para retomada opcional
    expect(useBookStore.getState().lastSavedPageNumber).toBe(5);
  });

  it("completes open/close synchronously in fallbackMode and normalizes transient states on WebGL loss", () => {
    useBookStore.setState({ fallbackMode: true });
    expect(useBookStore.getState().openBook(2)).toBe(true);
    expect(useBookStore.getState().bookState).toBe("OPEN");

    expect(useBookStore.getState().closeBook()).toBe(true);
    expect(useBookStore.getState().bookState).toBe("CLOSED");

    // Simula perda de WebGL no meio de OPENING
    useBookStore.setState({ fallbackMode: false, bookState: "OPENING", targetSpread: 2 });
    useBookStore.getState().setFallbackMode(true);
    expect(useBookStore.getState().bookState).toBe("OPEN");
    expect(useBookStore.getState().currentSpread).toBe(2);
  });

  it("blocks setZoom during DRAGGING and syncs activePageNumber with chosen zoom side", () => {
    useBookStore.getState().openBook(1);
    useBookStore.getState().completeOpening();
    useBookStore.getState().startDrag(0, "forward", -0.5, 1);
    useBookStore.getState().setZoom(2.0, "right");
    expect(useBookStore.getState().bookState).toBe("DRAGGING");

    useBookStore.getState().releaseDrag(false);
    useBookStore.getState().completeFlip(0);
    useBookStore.getState().setZoom(2.0, "right");
    expect(useBookStore.getState().bookState).toBe("ZOOMED");
    expect(useBookStore.getState().activePageNumber).toBe(2);
  });
});
