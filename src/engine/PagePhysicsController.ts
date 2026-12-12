import type { DragDirection } from "@/types/book";

export interface SpringState {
  value: number;
  target: number;
  velocity: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
  precision: number;
}

export const PAGE_SPRING_SETTLE: SpringConfig = {
  stiffness: 155,
  damping: 22,
  mass: 1.0,
  precision: 0.0018,
};

export const PAGE_SPRING_DRAG: SpringConfig = {
  stiffness: 340,
  damping: 32,
  mass: 0.9,
  precision: 0.001,
};

export const PAGE_SPRING_RIFFLE: SpringConfig = {
  stiffness: 260,
  damping: 26,
  mass: 0.85,
  precision: 0.004,
};

/**
 * Avança um integrador semi-implícito de Euler (Spring-Damper Physics)
 * com sub-passos fixos (~60Hz) para garantir estabilidade numérica e tempo real
 * consistente tanto em GPUs 144Hz quanto em dispositivos de menor taxa de quadros.
 */
export function stepSpringDamper(
  state: SpringState,
  dt: number,
  config: SpringConfig = PAGE_SPRING_SETTLE
): { state: SpringState; settled: boolean } {
  const totalDt = Math.min(0.25, Math.max(0.001, dt));
  const maxStep = 1 / 60;
  const subSteps = Math.max(1, Math.ceil(totalDt / maxStep));
  const stepDt = totalDt / subSteps;

  let value = state.value;
  let velocity = state.velocity;

  for (let i = 0; i < subSteps; i++) {
    const displacement = value - state.target;
    const springForce = -config.stiffness * displacement;
    const dampingForce = -config.damping * velocity;
    const acceleration = (springForce + dampingForce) / config.mass;

    velocity += acceleration * stepDt;
    value += velocity * stepDt;
  }

  const isSettled =
    Math.abs(value - state.target) < config.precision &&
    Math.abs(velocity) < config.precision * 6;

  if (isSettled) {
    return {
      state: {
        value: state.target,
        target: state.target,
        velocity: 0,
      },
      settled: true,
    };
  }

  return {
    state: {
      value,
      target: state.target,
      velocity,
    },
    settled: false,
  };
}

/**
 * Decide se o arraste manual de uma folha ultrapassou o limite de confirmação
 * considerando tanto o progresso espacial quanto o impulso inercial (flick velocity).
 */
export function shouldCommitPageTurn(
  progress: number,
  velocity: number,
  direction: DragDirection,
  threshold = 0.42
): boolean {
  const flickBonus = 0.16;
  if (direction === "forward") {
    // Avançando: 0 -> 1
    if (velocity > 1.35 && progress > 0.18) return true;
    if (velocity < -1.35 && progress < 0.78) return false;
    return progress + Math.max(0, Math.min(flickBonus, velocity * 0.08)) >= threshold;
  }

  // Retornando: 1 -> 0
  const reversedProgress = 1 - progress;
  const reversedVelocity = -velocity;
  if (reversedVelocity > 1.35 && reversedProgress > 0.18) return true;
  if (reversedVelocity < -1.35 && reversedProgress < 0.78) return false;
  return (
    reversedProgress + Math.max(0, Math.min(flickBonus, reversedVelocity * 0.08)) >=
    threshold
  );
}

/**
 * Curva de Bézier cúbica para interpolações orgânicas de curvatura de folha.
 */
export function cubicBezier(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

/**
 * Controlador stateful das molas de todas as folhas físicas do livro.
 * Mantém valores, alvos, velocidades e pontos de pega (dragY) fora do ciclo React
 * para rodar a 60 FPS contínuos dentro do loop `useFrame`.
 */
export class PagePhysicsController {
  private springs: SpringState[] = [];
  private dragYs: number[] = [];
  private hoverCorners: number[] = [];
  private hoverCornerSides: number[] = []; // +1 bottom-right, -1 bottom-left

  public resize(sheetCount: number, currentSpread: number): void {
    const nextSprings: SpringState[] = [];
    const nextDragYs: number[] = [];
    const nextHovers: number[] = [];
    const nextSides: number[] = [];

    for (let i = 0; i < sheetCount; i++) {
      const resting = i < currentSpread ? 1 : 0;
      nextSprings.push(
        this.springs[i] ?? { value: resting, target: resting, velocity: 0 }
      );
      nextDragYs.push(this.dragYs[i] ?? -0.55);
      nextHovers.push(this.hoverCorners[i] ?? 0);
      nextSides.push(this.hoverCornerSides[i] ?? 1);
    }

    this.springs = nextSprings;
    this.dragYs = nextDragYs;
    this.hoverCorners = nextHovers;
    this.hoverCornerSides = nextSides;
  }

  public snapToSpread(spread: number): void {
    for (let i = 0; i < this.springs.length; i++) {
      const resting = i < spread ? 1 : 0;
      this.springs[i] = { value: resting, target: resting, velocity: 0 };
      this.hoverCorners[i] = 0;
    }
  }

  public setSheetTarget(sheetIndex: number, target: number, dragY = -0.55): void {
    if (!this.springs[sheetIndex]) return;
    this.springs[sheetIndex].target = Math.max(0, Math.min(1, target));
    this.dragYs[sheetIndex] = Math.max(-1, Math.min(1, dragY));
  }

  public setSheetDrag(
    sheetIndex: number,
    progress: number,
    dragY: number,
    velocity: number
  ): void {
    if (!this.springs[sheetIndex]) return;
    this.springs[sheetIndex].target = Math.max(0, Math.min(1, progress));
    this.springs[sheetIndex].velocity = velocity;
    this.dragYs[sheetIndex] = Math.max(-1, Math.min(1, dragY));
  }

  public setCornerHover(sheetIndex: number, intensity: number, side: number): void {
    for (let i = 0; i < this.hoverCorners.length; i++) {
      this.hoverCorners[i] = i === sheetIndex ? Math.max(0, Math.min(1, intensity)) : 0;
      if (i === sheetIndex) {
        this.hoverCornerSides[i] = side;
      }
    }
  }

  public clearCornerHovers(): void {
    for (let i = 0; i < this.hoverCorners.length; i++) {
      this.hoverCorners[i] = 0;
    }
  }

  public getSheet(sheetIndex: number): {
    progress: number;
    target: number;
    velocity: number;
    dragY: number;
    hoverCorner: number;
    hoverSide: number;
  } {
    const s = this.springs[sheetIndex] ?? { value: 0, target: 0, velocity: 0 };
    return {
      progress: Math.max(0, Math.min(1, s.value)),
      target: s.target,
      velocity: s.velocity,
      dragY: this.dragYs[sheetIndex] ?? -0.55,
      hoverCorner: this.hoverCorners[sheetIndex] ?? 0,
      hoverSide: this.hoverCornerSides[sheetIndex] ?? 1,
    };
  }

  public stepAll(
    dt: number,
    draggingSheetIndex: number | null,
    isRiffle: boolean
  ): { allSettled: boolean; maxVelocity: number } {
    let allSettled = true;
    let maxVelocity = 0;

    for (let i = 0; i < this.springs.length; i++) {
      const cfg =
        i === draggingSheetIndex
          ? PAGE_SPRING_DRAG
          : isRiffle
            ? PAGE_SPRING_RIFFLE
            : PAGE_SPRING_SETTLE;
      const { state, settled } = stepSpringDamper(this.springs[i], dt, cfg);
      this.springs[i] = state;
      if (!settled) allSettled = false;
      maxVelocity = Math.max(maxVelocity, Math.abs(state.velocity));
    }

    return { allSettled, maxVelocity };
  }
}
