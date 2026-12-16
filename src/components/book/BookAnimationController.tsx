"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useBookStore } from "@/store/useBookStore";
import { AudioController } from "@/engine/AudioController";
import type { PagePhysicsController } from "@/engine/PagePhysicsController";

interface BookAnimationControllerProps {
  bookRootRef: React.RefObject<THREE.Group | null>;
  frontCoverPivotRef: React.RefObject<THREE.Group | null>;
  leftBlockRef: React.RefObject<THREE.Mesh | null>;
  rightBlockRef: React.RefObject<THREE.Mesh | null>;
  closedBlockRef: React.RefObject<THREE.Mesh | null>;
  spineGroupRef: React.RefObject<THREE.Group | null>;
  sheetMaterialsRef: React.RefObject<Map<number, THREE.ShaderMaterial>>;
  firstPageMatRef: React.RefObject<THREE.ShaderMaterial | null>;
  lastPageMatRef: React.RefObject<THREE.ShaderMaterial | null>;
  physicsRef: React.RefObject<PagePhysicsController>;
  openProgressRef: React.RefObject<number>;
  pointerNdcRef: React.RefObject<{ x: number; y: number }>;
  indexHoverRef: React.RefObject<{
    minY: number;
    maxY: number;
    strength: number;
  }>;
}

/**
 * BookAnimationController — Coreografia física e cinematográfica 3D.
 * Controla parallax na capa fechada, abertura/fechamento sem interpenetração de capa/folhas,
 * viradas com Spring-Damper Physics, cascata acelerada (NAVIGATING) e sombras projetadas.
 */
export function BookAnimationController({
  bookRootRef,
  frontCoverPivotRef,
  leftBlockRef,
  rightBlockRef,
  closedBlockRef,
  spineGroupRef,
  sheetMaterialsRef,
  firstPageMatRef,
  lastPageMatRef,
  physicsRef,
  openProgressRef,
  pointerNdcRef,
  indexHoverRef,
}: BookAnimationControllerProps) {
  const bookState = useBookStore((s) => s.bookState);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const targetSpread = useBookStore((s) => s.targetSpread);
  const navigationToken = useBookStore((s) => s.navigationToken);
  const sheets = useBookStore((s) => s.sheets);
  const metrics = useBookStore((s) => s.metrics);
  const reducedMotion = useBookStore((s) => s.reducedMotion);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const completeClosing = useBookStore((s) => s.completeClosing);
  const completeFlip = useBookStore((s) => s.completeFlip);
  const completeNavigation = useBookStore((s) => s.completeNavigation);

  const animDriverRef = useRef({
    coverAngle: 0,
    openFactor: 0,
    rootX: -metrics.coverWidth / 2,
    rootY: 0.08,
    rootZ: 0.46,
    rootRotX: 0.04,
  });

  const riffleTimersRef = useRef<number[]>([]);
  const isWaitingSettleRef = useRef<{
    mode: "flip" | "navigate" | null;
    targetSpread: number;
  }>({ mode: null, targetSpread: 0 });
  const turnDirectionRef = useRef<number>(1);

  useEffect(() => {
    physicsRef.current.resize(sheets.length, currentSpread);
  }, [sheets.length, currentSpread, physicsRef]);

  // Limpeza completa de timers e tweens GSAP ao desmontar
  useEffect(() => {
    // Garante tempo real de abertura/fechamento mesmo em GPUs mais lentas ou renderização em software
    gsap.ticker.lagSmoothing(0);
    const driver = animDriverRef.current;
    return () => {
      gsap.killTweensOf(driver);
      riffleTimersRef.current.forEach((id) => window.clearTimeout(id));
      riffleTimersRef.current = [];
    };
  }, []);

  // Reage às transições da máquina de estados e mudanças de spread em modo reducedMotion
  useEffect(() => {
    const driver = animDriverRef.current;
    const physics = physicsRef.current;

    riffleTimersRef.current.forEach((id) => window.clearTimeout(id));
    riffleTimersRef.current = [];

    if (bookState === "OPENING") {
      const destSpread = targetSpread ?? currentSpread;
      // Mantém folhas fechadas à direita enquanto a capa inicia a abertura (zero interpenetração)
      physics.snapToSpread(reducedMotion ? destSpread : 0);
      isWaitingSettleRef.current = { mode: null, targetSpread: destSpread };

      AudioController.playCoverOpen();

      gsap.killTweensOf(driver);
      const dur = reducedMotion ? 0.02 : 1.28;

      // Se abrir restaurando uma página avançada, vira as folhas somente depois que a capa passar de 90°
      if (!reducedMotion && destSpread > 0) {
        const flipDelayMs = Math.round(dur * 560);
        for (let i = 0; i < destSpread; i++) {
          const id = window.setTimeout(() => {
            physics.setSheetTarget(i, 1, -0.45);
          }, flipDelayMs + i * 75);
          riffleTimersRef.current.push(id);
        }
      }

      const tl = gsap.timeline({
        onComplete: () => {
          physics.snapToSpread(destSpread);
          openProgressRef.current = 1;
          completeOpening();
        },
      });

      tl.to(
        driver,
        {
          rootX: 0,
          rootY: 0.04,
          rootZ: 0,
          rootRotX: -0.012,
          duration: dur * 0.85,
          ease: "power3.inOut",
        },
        0
      )
        .to(
          driver,
          {
            coverAngle: -Math.PI,
            duration: dur,
            ease: "power3.inOut",
          },
          0.05
        )
        .to(
          driver,
          {
            openFactor: 1,
            duration: dur * 0.9,
            ease: "power2.out",
          },
          0.1
        );
    } else if (bookState === "CLOSING") {
      isWaitingSettleRef.current = { mode: null, targetSpread: 0 };
      AudioController.playCoverClose();

      // Recolhe folhas de volta à direita primeiro para que a capa rígida feche por cima sem cruzar
      for (let i = sheets.length - 1; i >= 0; i--) {
        if (reducedMotion) {
          physics.snapToSpread(0);
        } else {
          physics.setSheetTarget(i, 0, -0.35);
        }
      }

      gsap.killTweensOf(driver);
      const dur = reducedMotion ? 0.02 : 1.05;
      const coverDelay = reducedMotion ? 0 : currentSpread > 0 ? 0.24 : 0.04;

      const tl = gsap.timeline({
        onComplete: () => {
          physics.snapToSpread(0);
          openProgressRef.current = 0;
          completeClosing();
        },
      });

      tl.to(
        driver,
        {
          openFactor: 0,
          duration: dur * 0.72,
          ease: "power2.in",
        },
        coverDelay
      )
        .to(
          driver,
          {
            coverAngle: 0,
            duration: dur,
            ease: "power3.inOut",
          },
          coverDelay
        )
        .to(
          driver,
          {
            rootX: -metrics.coverWidth / 2,
            rootY: 0.08,
            rootZ: 0.46,
            rootRotX: 0.04,
            duration: dur * 0.95,
            ease: "power3.inOut",
          },
          coverDelay + 0.04
        );
    } else if (bookState === "FLIPPING") {
      const dest = targetSpread ?? currentSpread;
      const dir = dest >= currentSpread ? 1 : -1;
      turnDirectionRef.current = dir;
      physics.clearCornerHovers();

      if (reducedMotion) {
        physics.snapToSpread(dest);
        completeFlip(dest);
        return;
      }

      for (let i = 0; i < sheets.length; i++) {
        const target = i < dest ? 1 : 0;
        const currentSheet = physics.getSheet(i);
        physics.setSheetTarget(i, target, currentSheet.dragY || -0.58);
      }

      AudioController.playPageFlip(dest !== currentSpread ? 1.0 : 0.68);
      isWaitingSettleRef.current = { mode: "flip", targetSpread: dest };
    } else if (bookState === "NAVIGATING") {
      const dest = targetSpread ?? currentSpread;
      const dir = dest > currentSpread ? 1 : -1;
      turnDirectionRef.current = dir;
      physics.clearCornerHovers();

      if (reducedMotion) {
        physics.snapToSpread(dest);
        completeNavigation(dest);
        return;
      }

      const involvedSheets: number[] = [];
      if (dir > 0) {
        for (let i = currentSpread; i < dest; i++) involvedSheets.push(i);
      } else {
        for (let i = currentSpread - 1; i >= dest; i--) involvedSheets.push(i);
      }

      AudioController.playRiffle(involvedSheets.length);

      involvedSheets.forEach((sheetIdx, orderIdx) => {
        const id = window.setTimeout(() => {
          physics.setSheetTarget(sheetIdx, dir > 0 ? 1 : 0, -0.45);
        }, orderIdx * 105);
        riffleTimersRef.current.push(id);
      });

      const unlockId = window.setTimeout(() => {
        isWaitingSettleRef.current = { mode: "navigate", targetSpread: dest };
      }, involvedSheets.length * 105 + 40);
      riffleTimersRef.current.push(unlockId);
    } else if (bookState === "OPEN") {
      // Garante sincronização imediata inclusive em reducedMotion ou retorno de Zoom/Fallback
      driver.coverAngle = -Math.PI;
      driver.openFactor = 1;
      driver.rootX = 0;
      driver.rootY = 0.04;
      driver.rootZ = 0;
      driver.rootRotX = -0.012;
      openProgressRef.current = 1;
      physics.snapToSpread(currentSpread);
      isWaitingSettleRef.current = { mode: null, targetSpread: currentSpread };
    } else if (bookState === "CLOSED") {
      gsap.killTweensOf(driver);
      driver.coverAngle = 0;
      driver.openFactor = 0;
      driver.rootX = -metrics.coverWidth / 2;
      driver.rootY = 0.08;
      driver.rootZ = 0.46;
      driver.rootRotX = 0.04;
      openProgressRef.current = 0;
      physics.snapToSpread(0);
      isWaitingSettleRef.current = { mode: null, targetSpread: 0 };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookState, currentSpread, navigationToken, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const physicsDt = Math.min(0.25, delta);
    const driver = animDriverRef.current;
    const physics = physicsRef.current;
    const store = useBookStore.getState();

    openProgressRef.current = driver.openFactor;

    if (bookRootRef.current) {
      const parallaxActive =
        store.bookState === "CLOSED" && !store.reducedMotion;
      const targetRotY = parallaxActive
        ? THREE.MathUtils.clamp(pointerNdcRef.current.x * 0.095, -0.1, 0.1)
        : 0;
      const targetRotX = parallaxActive
        ? driver.rootRotX +
          THREE.MathUtils.clamp(-pointerNdcRef.current.y * 0.072, -0.075, 0.075)
        : driver.rootRotX;

      bookRootRef.current.position.x = driver.rootX;
      bookRootRef.current.position.y =
        driver.rootY +
        (store.bookState === "CLOSED" && !store.reducedMotion
          ? Math.sin(state.clock.elapsedTime * 1.15) * 0.025
          : 0);
      bookRootRef.current.position.z = driver.rootZ;
      bookRootRef.current.rotation.y = THREE.MathUtils.lerp(
        bookRootRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-6 * dt)
      );
      bookRootRef.current.rotation.x = THREE.MathUtils.lerp(
        bookRootRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-6 * dt)
      );
    }

    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = driver.coverAngle;
    }

    const isNearlyClosed = driver.openFactor < 0.08;
    if (closedBlockRef.current) {
      closedBlockRef.current.visible = driver.openFactor < 0.32;
      closedBlockRef.current.scale.z = THREE.MathUtils.clamp(
        1 - driver.openFactor * 2.8,
        0.001,
        1
      );
    }

    if (spineGroupRef.current) {
      spineGroupRef.current.position.z = THREE.MathUtils.lerp(
        0,
        -(metrics.blockThickness * 0.42),
        driver.openFactor
      );
    }

    // Blocos laterais mantidos rigorosamente abaixo do Z mínimo das páginas (-blockThickness/2 + 0.020)
    const totalSpreads = Math.max(1, store.spreads.length - 1);
    const leftRatio = store.currentSpread / totalSpreads;
    const rightRatio = 1 - leftRatio;
    const maxSafeBlockHeight = 0.017;

    if (leftBlockRef.current) {
      leftBlockRef.current.visible = !isNearlyClosed && leftRatio > 0.02;
      const h = Math.max(0.004, maxSafeBlockHeight * leftRatio);
      leftBlockRef.current.scale.z = h / 0.05;
      leftBlockRef.current.position.z = -metrics.blockThickness / 2 + h * 0.5;
    }
    if (rightBlockRef.current) {
      rightBlockRef.current.visible = !isNearlyClosed && rightRatio > 0.02;
      const h = Math.max(0.004, maxSafeBlockHeight * rightRatio);
      rightBlockRef.current.scale.z = h / 0.05;
      rightBlockRef.current.position.z = -metrics.blockThickness / 2 + h * 0.5;
    }

    const draggingSheetIdx =
      store.bookState === "DRAGGING" && store.activeDrag
        ? store.activeDrag.sheetIndex
        : null;
    const isRiffle = store.bookState === "NAVIGATING";

    const { allSettled } = physics.stepAll(physicsDt, draggingSheetIdx, isRiffle);

    if (store.bookState === "DRAGGING" && store.activeDrag) {
      AudioController.updateDragFriction(store.activeDrag.velocity);
    }

    let activeTurningSheet = -1;
    let activeTurningProgress = 0;
    let activeTurningHover = 0;
    for (let i = 0; i < store.sheets.length; i++) {
      const st = physics.getSheet(i);
      const mid = Math.sin(st.progress * Math.PI);
      if (mid > 0.02 || st.hoverCorner > 0.02) {
        activeTurningSheet = i;
        activeTurningProgress = st.progress;
        activeTurningHover = st.hoverCorner;
        break;
      }
    }

    const elapsed = state.clock.elapsedTime;
    const sheetMap = sheetMaterialsRef.current;

    for (let i = 0; i < store.sheets.length; i++) {
      const mat = sheetMap.get(i);
      if (!mat) continue;

      const st = physics.getSheet(i);
      mat.uniforms.uProgress.value = st.progress;
      mat.uniforms.uDragY.value = st.dragY;
      mat.uniforms.uVelocity.value = st.velocity;
      mat.uniforms.uTurnDir.value =
        store.bookState === "DRAGGING" && store.activeDrag
          ? store.activeDrag.direction === "forward"
            ? 1
            : -1
          : turnDirectionRef.current;
      mat.uniforms.uHoverCorner.value = THREE.MathUtils.lerp(
        mat.uniforms.uHoverCorner.value as number,
        st.hoverCorner,
        1 - Math.exp(-14 * dt)
      );
      mat.uniforms.uHoverSide.value = st.hoverSide;
      mat.uniforms.uOpenFactor.value = driver.openFactor;
      mat.uniforms.uTime.value = elapsed;

      let castStrength = 0;
      let castPos = 0;
      let castSide = 1;

      if (activeTurningSheet !== -1) {
        const turnArc = Math.sin(activeTurningProgress * Math.PI);
        if (i === activeTurningSheet + 1 && activeTurningProgress < 0.58) {
          castStrength = Math.max(turnArc, activeTurningHover * 0.45);
          castPos = 1 - activeTurningProgress * 1.1;
          castSide = 1;
        } else if (i === activeTurningSheet - 1 && activeTurningProgress > 0.42) {
          castStrength = turnArc;
          castPos = (activeTurningProgress - 0.35) * 1.3;
          castSide = -1;
        }
      }

      mat.uniforms.uCastShadowStrength.value = castStrength;
      mat.uniforms.uCastShadowPos.value = THREE.MathUtils.clamp(castPos, 0, 1);
      mat.uniforms.uCastShadowSide.value = castSide;
    }

    const firstMat = firstPageMatRef.current;
    if (firstMat) {
      const coverProgress = THREE.MathUtils.clamp(-driver.coverAngle / Math.PI, 0, 1);
      firstMat.uniforms.uProgress.value = coverProgress;
      firstMat.uniforms.uOpenFactor.value = driver.openFactor;
      firstMat.uniforms.uHoverCorner.value = 0;
      firstMat.uniforms.uVelocity.value = 0;
      firstMat.uniforms.uTime.value = elapsed;

      const s0 = physics.getSheet(0);
      const s0Arc = Math.sin(s0.progress * Math.PI);
      firstMat.uniforms.uCastShadowStrength.value =
        activeTurningSheet === 0 && s0.progress > 0.42 ? s0Arc : 0;
      firstMat.uniforms.uCastShadowPos.value = THREE.MathUtils.clamp(
        (s0.progress - 0.35) * 1.3,
        0,
        1
      );
      firstMat.uniforms.uCastShadowSide.value = -1;

      const idxHover = indexHoverRef.current;
      firstMat.uniforms.uIndexHoverMinY.value = idxHover.minY;
      firstMat.uniforms.uIndexHoverMaxY.value = idxHover.maxY;
      firstMat.uniforms.uIndexHoverStrength.value = THREE.MathUtils.lerp(
        firstMat.uniforms.uIndexHoverStrength.value as number,
        idxHover.strength,
        1 - Math.exp(-14 * dt)
      );
    }

    const lastMat = lastPageMatRef.current;
    if (lastMat) {
      lastMat.uniforms.uProgress.value = 0;
      lastMat.uniforms.uOpenFactor.value = driver.openFactor;
      lastMat.uniforms.uHoverCorner.value = 0;
      lastMat.uniforms.uTime.value = elapsed;

      const lastSheetIdx = store.sheets.length - 1;
      if (
        activeTurningSheet === lastSheetIdx &&
        lastSheetIdx >= 0 &&
        activeTurningProgress < 0.58
      ) {
        const sLast = physics.getSheet(lastSheetIdx);
        lastMat.uniforms.uCastShadowStrength.value = Math.max(
          Math.sin(sLast.progress * Math.PI),
          sLast.hoverCorner * 0.45
        );
        lastMat.uniforms.uCastShadowPos.value = THREE.MathUtils.clamp(
          1 - sLast.progress * 1.1,
          0,
          1
        );
        lastMat.uniforms.uCastShadowSide.value = 1;
      } else {
        lastMat.uniforms.uCastShadowStrength.value = 0;
      }
    }

    const pending = isWaitingSettleRef.current;
    if (pending.mode && allSettled) {
      const doneMode = pending.mode;
      const doneSpread = pending.targetSpread;
      isWaitingSettleRef.current = { mode: null, targetSpread: doneSpread };
      if (doneMode === "flip") {
        completeFlip(doneSpread);
      } else {
        completeNavigation(doneSpread);
      }
    }
  });

  return null;
}
