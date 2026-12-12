import { describe, expect, it } from "vitest";
import {
  PagePhysicsController,
  shouldCommitPageTurn,
  stepSpringDamper,
} from "@/engine/PagePhysicsController";

describe("PagePhysicsController & Spring-Damper Physics", () => {
  it("cancels incomplete forward turn below threshold and commits past threshold", () => {
    expect(shouldCommitPageTurn(0.22, 0.05, "forward")).toBe(false);
    expect(shouldCommitPageTurn(0.55, 0.1, "forward")).toBe(true);
    // Impulso rápido (flick) confirma mesmo em progresso menor
    expect(shouldCommitPageTurn(0.28, 1.9, "forward")).toBe(true);
  });

  it("handles backward page turns symmetrically", () => {
    expect(shouldCommitPageTurn(0.82, -0.05, "backward")).toBe(false);
    expect(shouldCommitPageTurn(0.45, -0.1, "backward")).toBe(true);
    expect(shouldCommitPageTurn(0.72, -1.9, "backward")).toBe(true);
  });

  it("converges smoothly to target without oscillation divergence", () => {
    let state = { value: 0, target: 1, velocity: 0 };
    let settled = false;
    for (let i = 0; i < 180; i++) {
      const step = stepSpringDamper(state, 1 / 60);
      state = step.state;
      settled = step.settled;
      if (settled) break;
    }
    expect(settled).toBe(true);
    expect(state.value).toBe(1);
    expect(state.velocity).toBe(0);
  });

  it("manages multi-sheet stacks and smooth transitions", () => {
    const controller = new PagePhysicsController();
    controller.resize(3, 0);
    expect(controller.getSheet(0).progress).toBe(0);

    controller.setSheetTarget(0, 1, -0.55);
    let settled = false;
    for (let i = 0; i < 180; i++) {
      const res = controller.stepAll(1 / 60, null, false);
      if (res.allSettled) {
        settled = true;
        break;
      }
    }
    expect(settled).toBe(true);
    expect(controller.getSheet(0).progress).toBe(1);
    expect(controller.getSheet(1).progress).toBe(0);
  });
});
