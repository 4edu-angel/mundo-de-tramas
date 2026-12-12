"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useBookStore } from "@/store/useBookStore";
import { getPageSide } from "@/lib/pagination";

/**
 * BookCameraController — Enquadramento teleobjetivo cinematográfico (FOV 28°)
 * minimizando distorção de perspectiva para máxima legibilidade das regras em 3D.
 * Suporta:
 * - Livro fechado centralizado
 * - Spread de 2 páginas amplo e frontal no desktop com respiro limpo
 * - Foco 3D aproximado na página esquerda ou direita
 * - Página única adaptativa em smartphones e tablets portrait acima da barra móvel
 * - Zoom 3D direto e pan suave diretamente no espaço 3D
 */
export function BookCameraController() {
  const { camera, size } = useThree();
  const bookState = useBookStore((s) => s.bookState);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const cameraFocus = useBookStore((s) => s.cameraFocus);
  const activePageNumber = useBookStore((s) => s.activePageNumber);
  const zoom3D = useBookStore((s) => s.zoom3D);
  const pan3D = useBookStore((s) => s.pan3D);
  const metrics = useBookStore((s) => s.metrics);
  const reducedMotion = useBookStore((s) => s.reducedMotion);

  const lookTargetRef = useRef(new THREE.Vector3(0, -0.07, 0));
  const prevStateRef = useRef({
    bookState,
    singlePageMode,
    cameraFocus,
    activePageNumber,
  });

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const vFovRad = THREE.MathUtils.degToRad(persp.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

    let targetX = 0;
    let targetY = -0.07;
    let targetZ = 7.4;
    let lookX = 0;
    let lookY = -0.07;

    if (bookState === "CLOSED" || bookState === "CLOSING") {
      const neededW = metrics.coverWidth * 1.42;
      const neededH = metrics.coverHeight * 1.34;
      const distV = neededH / (2 * Math.tan(vFovRad / 2));
      const distH = neededW / (2 * Math.tan(hFovRad / 2));
      targetZ = Math.max(distV, distH, 5.8);
      targetY = 0.04;
      lookY = -0.1;
    } else if (singlePageMode) {
      // Mobile / Tablet portrait: centraliza limpo na página ativa acima da barra inferior compacta
      const side = getPageSide(activePageNumber);
      const pageCenterX =
        side === "left" ? -metrics.pageWidth * 0.5 : metrics.pageWidth * 0.5;
      const neededW = metrics.pageWidth * 1.1;
      const neededH = metrics.pageHeight * 1.3;
      const distV = neededH / (2 * Math.tan(vFovRad / 2));
      const distH = neededW / (2 * Math.tan(hFovRad / 2));
      const baseY = -0.15;
      targetX = pageCenterX;
      lookX = pageCenterX;
      targetY = baseY;
      lookY = baseY;
      targetZ = Math.max(distV, distH, 5.0);
    } else if (cameraFocus === "left" || cameraFocus === "right") {
      // Foco 3D de leitura aproximada em uma única página viva no desktop
      const pageCenterX =
        cameraFocus === "left"
          ? -metrics.pageWidth * 0.5
          : metrics.pageWidth * 0.5;
      const neededW = metrics.pageWidth * 1.18;
      const neededH = metrics.pageHeight * 1.18;
      const distV = neededH / (2 * Math.tan(vFovRad / 2));
      const distH = neededW / (2 * Math.tan(hFovRad / 2));
      const baseY = -0.08;
      targetX = pageCenterX;
      lookX = pageCenterX;
      targetY = baseY;
      lookY = baseY;
      targetZ = Math.max(distV, distH, 5.1);
    } else {
      // Desktop / Tablet landscape: spread de 2 páginas com respiro acima do topo e da barra inferior
      const spreadWidth = metrics.pageWidth * 2.14;
      const spreadHeight = metrics.pageHeight * 1.24;
      const distV = spreadHeight / (2 * Math.tan(vFovRad / 2));
      const distH = spreadWidth / (2 * Math.tan(hFovRad / 2));
      const baseY = -0.07;
      targetX = 0;
      lookX = 0;
      targetY = baseY;
      lookY = baseY;
      targetZ = Math.max(distV, distH, 6.8);
    }

    // Aplica Zoom 3D direto e Pan livre somente quando o livro está aberto em leitura interativa
    if (bookState === "OPEN") {
      targetZ = Math.max(2.4, targetZ / Math.max(1, zoom3D));
      targetX += pan3D.x;
      lookX += pan3D.x;
      targetY += pan3D.y;
      lookY += pan3D.y;
    }

    const prev = prevStateRef.current;
    const hasStateTransition =
      prev.bookState !== bookState ||
      prev.singlePageMode !== singlePageMode ||
      prev.cameraFocus !== cameraFocus ||
      (singlePageMode && prev.activePageNumber !== activePageNumber);
    prevStateRef.current = {
      bookState,
      singlePageMode,
      cameraFocus,
      activePageNumber,
    };

    const isDirectZoomOrPan = !hasStateTransition && bookState === "OPEN";

    const duration = reducedMotion
      ? 0.01
      : isDirectZoomOrPan
        ? 0.24
        : bookState === "OPENING"
          ? 1.25
          : bookState === "CLOSING"
            ? 1.05
            : 0.62;
    const ease = isDirectZoomOrPan ? "power2.out" : "power3.inOut";

    gsap.to(camera.position, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration,
      ease,
      overwrite: "auto",
    });

    const lookTarget = lookTargetRef.current;
    gsap.to(lookTarget, {
      x: lookX,
      y: lookY,
      z: 0,
      duration,
      ease,
      overwrite: "auto",
    });

    return () => {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(lookTarget);
    };
  }, [
    bookState,
    singlePageMode,
    cameraFocus,
    activePageNumber,
    zoom3D,
    pan3D.x,
    pan3D.y,
    size.width,
    size.height,
    metrics.coverWidth,
    metrics.coverHeight,
    metrics.pageWidth,
    metrics.pageHeight,
    camera,
    reducedMotion,
  ]);

  useFrame(() => {
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}
