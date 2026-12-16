"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useBookStore } from "@/store/useBookStore";
import { getPerformanceProfile } from "@/engine/PerformanceManager";
import { PageTextureManager } from "@/engine/PageTextureManager";
import {
  PagePhysicsController,
  shouldCommitPageTurn,
} from "@/engine/PagePhysicsController";
import { AudioController } from "@/engine/AudioController";
import { getPageSide, getPreloadPageNumbers } from "@/lib/pagination";
import { LightingController } from "@/components/book/LightingController";
import { BookCameraController } from "@/components/book/BookCameraController";
import { BookCover } from "@/components/book/BookCover";
import { BookSpine } from "@/components/book/BookSpine";
import { BookPage, EndBookPage } from "@/components/book/BookPage";
import { BookAnimationController } from "@/components/book/BookAnimationController";

interface RibbonBookmarkMeshProps {
  pageNumber: number;
  totalPages: number;
  color: "red" | "gold";
  ribbonTexture: THREE.CanvasTexture;
  pageWidth: number;
  pageHeight: number;
  blockThickness: number;
  title: string;
  reducedMotion: boolean;
  onSelect: (pageNumber: number) => void;
  onHoverTooltip: (tooltip: string | null) => void;
  onHoverCursor: (hovered: boolean) => void;
}

function createRibbonFabricTexture(color: "red" | "gold"): THREE.CanvasTexture {
  const w = 64;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;

  // Base de cetim/seda medieval com bordas levemente sombreadas
  const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
  if (color === "red") {
    baseGrad.addColorStop(0, "#4F0707");
    baseGrad.addColorStop(0.14, "#790D0D");
    baseGrad.addColorStop(0.5, "#941414");
    baseGrad.addColorStop(0.86, "#790D0D");
    baseGrad.addColorStop(1, "#4F0707");
  } else {
    baseGrad.addColorStop(0, "#7C5E2A");
    baseGrad.addColorStop(0.14, "#B89551");
    baseGrad.addColorStop(0.5, "#CCA862");
    baseGrad.addColorStop(0.86, "#B89551");
    baseGrad.addColorStop(1, "#7C5E2A");
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Trama horizontal sutil de tecido trançado
  ctx.fillStyle = "rgba(255, 245, 220, 0.06)";
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = "rgba(18, 8, 4, 0.08)";
  for (let y = 1; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // Fio fino dourado envelhecido nas margens laterais
  ctx.fillStyle = color === "red" ? "rgba(214, 178, 102, 0.48)" : "rgba(92, 62, 24, 0.45)";
  ctx.fillRect(4, 0, 2, h);
  ctx.fillRect(w - 6, 0, 2, h);

  // Listra central vertical em ouro envelhecido
  if (color === "red") {
    ctx.fillStyle = "rgba(92, 58, 22, 0.55)";
    ctx.fillRect(w / 2 - 4, 0, 8, h);
    ctx.fillStyle = "#DFBD74";
    ctx.fillRect(w / 2 - 2.5, 0, 5, h);
  } else {
    ctx.fillStyle = "rgba(92, 58, 22, 0.62)";
    ctx.fillRect(w / 2 - 4.5, 0, 9, h);
    ctx.fillStyle = "#F0D898";
    ctx.fillRect(w / 2 - 2.5, 0, 5, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createRibbonGeometryData(): {
  geom: THREE.PlaneGeometry;
  restPositions: Float32Array;
  tFactors: Float32Array;
} {
  const width = 0.15;
  const height = 0.58;
  const geom = new THREE.PlaneGeometry(width, height, 4, 16);
  geom.translate(0, height / 2, 0);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const restPositions = new Float32Array(count * 3);
  const tFactors = new Float32Array(count);

  const halfW = width / 2;
  const notchDepth = 0.13;

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const rawY = pos.getY(i);
    const t = THREE.MathUtils.clamp(rawY / height, 0, 1);
    const centerDist = Math.abs(x) / halfW; // 0 no centro, 1 nas bordas laterais

    // Recorte swallowtail V-notch no topo preservando base reta presa ao miolo do livro
    const y = rawY - notchDepth * (1 - centerDist) * t;

    // Curva suave saindo da borda superior do livro + leve concavidade de tecido
    const zCurve = Math.sin(t * Math.PI * 0.72) * 0.055 + t * t * 0.025;
    const cup = centerDist * centerDist * 0.008 * t;
    const z = zCurve + cup;

    pos.setXYZ(i, x, y, z);
    restPositions[i * 3] = x;
    restPositions[i * 3 + 1] = y;
    restPositions[i * 3 + 2] = z;
    tFactors[i] = t;
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return { geom, restPositions, tFactors };
}

/**
 * Fita de tecido medieval 3D subdividida (vermelho imperial ou dourado envelhecido)
 * com corte em cauda de andorinha (swallowtail V-notch), listra central dourada
 * e balanço orgânico suave na brisa.
 */
function RibbonBookmark3D({
  pageNumber,
  totalPages,
  color,
  ribbonTexture,
  pageWidth,
  pageHeight,
  blockThickness,
  title,
  reducedMotion,
  onSelect,
  onHoverTooltip,
  onHoverCursor,
}: RibbonBookmarkMeshProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const [ribbonData, setRibbonData] = useState<{
    geom: THREE.PlaneGeometry;
    restPositions: Float32Array;
    tFactors: Float32Array;
  } | null>(null);

  const [ribbonMaterial, setRibbonMaterial] =
    useState<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    const data = createRibbonGeometryData();
    setRibbonData(data);
    return () => {
      data.geom.dispose();
    };
  }, []);

  useEffect(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: ribbonTexture,
      color: "#FFFFFF",
      roughness: color === "gold" ? 0.52 : 0.68,
      metalness: color === "gold" ? 0.42 : 0.16,
      side: THREE.DoubleSide,
    });
    setRibbonMaterial(mat);
    return () => {
      mat.dispose();
    };
  }, [ribbonTexture, color]);

  useEffect(() => {
    return () => {
      onHoverTooltip(null);
      onHoverCursor(false);
    };
  }, [onHoverTooltip, onHoverCursor]);

  useEffect(() => {
    if (!ribbonMaterial) return;
    ribbonMaterial.emissive.set(
      hovered ? (color === "red" ? "#3A0606" : "#4A3614") : "#000000"
    );
    ribbonMaterial.emissiveIntensity = hovered ? 0.65 : 0;
  }, [hovered, color, ribbonMaterial]);

  const ratio = (pageNumber - 1) / Math.max(1, totalPages - 1);
  const xPos = -pageWidth * 0.72 + ratio * (pageWidth * 1.44);
  const yPos = pageHeight / 2 - 0.14;
  // Posição Z acompanha o topo da pilha de páginas mesmo em livros espessos (100+ páginas)
  const zPos = Math.max(0.055, Math.min(blockThickness * 0.42, 0.22));

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const tClock = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetY = yPos + (hovered ? 0.065 : 0);
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        1 - Math.exp(-12 * dt)
      );
    }

    if (reducedMotion || !ribbonData) return;

    const { geom, restPositions, tFactors } = ribbonData;
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const phase = tClock * 1.6 + pageNumber * 1.37;
    const hoverAmp = hovered ? 1.35 : 1.0;

    for (let i = 0; i < pos.count; i++) {
      const t = tFactors[i];
      const flex = t * t;
      const swayZ =
        (Math.sin(phase - t * 2.1) * 0.022 +
          Math.sin(phase * 1.85 - t * 3.0) * 0.008) *
        flex *
        hoverAmp;
      const swayX = Math.cos(phase * 0.82 - t * 1.4) * 0.011 * flex;

      pos.setXYZ(
        i,
        restPositions[i * 3] + swayX,
        restPositions[i * 3 + 1],
        restPositions[i * 3 + 2] + swayZ
      );
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
  });

  const tooltipLabel = `Marcador: Pág. ${String(pageNumber).padStart(2, "0")} — ${title}`;

  if (!ribbonData || !ribbonMaterial) return null;

  return (
    <group
      ref={groupRef}
      position={[xPos, yPos, zPos]}
      rotation={[0.06, 0, 0]}
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onHoverTooltip(null);
        onHoverCursor(false);
        onSelect(pageNumber);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverTooltip(tooltipLabel);
        onHoverCursor(true);
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverTooltip(null);
        onHoverCursor(false);
      }}
    >
      <mesh geometry={ribbonData.geom} material={ribbonMaterial} castShadow receiveShadow />
    </group>
  );
}

/**
 * BookScene — Cenário WebGL 2.0 principal de Mundo de Tramas.
 */
export function BookScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  const manifest = useBookStore((s) => s.manifest);
  const pages = useBookStore((s) => s.pages);
  const sheets = useBookStore((s) => s.sheets);
  const metrics = useBookStore((s) => s.metrics);
  const bookState = useBookStore((s) => s.bookState);
  const currentSpread = useBookStore((s) => s.currentSpread);
  const targetSpread = useBookStore((s) => s.targetSpread);
  const bookmarks = useBookStore((s) => s.bookmarks);
  const performanceTier = useBookStore((s) => s.performanceTier);
  const singlePageMode = useBookStore((s) => s.singlePageMode);
  const isDocumentHidden = useBookStore((s) => s.isDocumentHidden);
  const reducedMotion = useBookStore((s) => s.reducedMotion);
  const zoom3D = useBookStore((s) => s.zoom3D);
  const highlightedQuery = useBookStore((s) => s.highlightedQuery);

  const openBook = useBookStore((s) => s.openBook);
  const stepNext = useBookStore((s) => s.stepNext);
  const stepPrev = useBookStore((s) => s.stepPrev);
  const goToPage = useBookStore((s) => s.goToPage);
  const startDrag = useBookStore((s) => s.startDrag);
  const updateDrag = useBookStore((s) => s.updateDrag);
  const releaseDrag = useBookStore((s) => s.releaseDrag);
  const setZoom = useBookStore((s) => s.setZoom);
  const adjustZoom3D = useBookStore((s) => s.adjustZoom3D);
  const setPan3D = useBookStore((s) => s.setPan3D);
  const resetZoom3D = useBookStore((s) => s.resetZoom3D);
  const setFallbackMode = useBookStore((s) => s.setFallbackMode);

  const profile = getPerformanceProfile(performanceTier);
  const sharpenStrength =
    performanceTier === "high" ? 0.54 : performanceTier === "medium" ? 0.42 : 0;

  const bookRootRef = useRef<THREE.Group | null>(null);
  const frontCoverPivotRef = useRef<THREE.Group | null>(null);
  const leftBlockRef = useRef<THREE.Mesh | null>(null);
  const rightBlockRef = useRef<THREE.Mesh | null>(null);
  const closedBlockRef = useRef<THREE.Mesh | null>(null);
  const spineGroupRef = useRef<THREE.Group | null>(null);
  const sheetMaterialsRef = useRef<Map<number, THREE.ShaderMaterial>>(new Map());
  const firstPageMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const lastPageMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const openProgressRef = useRef<number>(0);
  const pointerNdcRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const indexHoverRef = useRef<{ minY: number; maxY: number; strength: number }>({
    minY: 0,
    maxY: 0,
    strength: 0,
  });

  const physicsRef = useRef<PagePhysicsController>(new PagePhysicsController());

  const gestureRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    side: "left" | "right";
    dragY: number;
    isCorner: boolean;
    cornerEdge: "left" | "right" | null;
    draggingStarted: boolean;
    singlePageSwiped: boolean;
    sheetIndex: number;
    direction: "forward" | "backward";
    progress: number;
    velocity: number;
    lastClickTime: number;
    lastClickSide: "left" | "right" | null;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    side: "right",
    dragY: -0.55,
    isCorner: false,
    cornerEdge: null,
    draggingStarted: false,
    singlePageSwiped: false,
    sheetIndex: 0,
    direction: "forward",
    progress: 0,
    velocity: 0,
    lastClickTime: 0,
    lastClickSide: null,
  });

  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ startDist: number; startZoom: number } | null>(null);
  const panGestureRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
    side: "left" | "right";
    pendingIndexPage: number | null;
    pendingIndexAt: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
    side: "right",
    pendingIndexPage: null,
    pendingIndexAt: 0,
  });

  const [hoveredChapterTooltip, setHoveredChapterTooltip] = useState<string | null>(
    null
  );
  const [hoveredRibbonTooltip, setHoveredRibbonTooltip] = useState<string | null>(
    null
  );
  const [cursorMode, setCursorMode] = useState<
    "default" | "pointer" | "grab" | "grabbing"
  >("default");

  const [ribbonTextures, setRibbonTextures] = useState<{
    red: THREE.CanvasTexture;
    gold: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    const red = createRibbonFabricTexture("red");
    const gold = createRibbonFabricTexture("gold");
    setRibbonTextures({ red, gold });
    return () => {
      red.dispose();
      gold.dispose();
    };
  }, []);

  const textureManager = useMemo(
    () => new PageTextureManager(performanceTier),
    [performanceTier]
  );

  useEffect(() => {
    textureManager.resetForMount();
    return () => {
      textureManager.disposeAll();
    };
  }, [textureManager]);

  // Limpa toques órfãos e gestos sempre que sair do estado OPEN (ex.: ao abrir ReadingMode/Zoom)
  useEffect(() => {
    if (bookState !== "OPEN" && bookState !== "DRAGGING") {
      activeTouchesRef.current.clear();
      pinchRef.current = null;
      gestureRef.current.active = false;
      gestureRef.current.draggingStarted = false;
      panGestureRef.current.active = false;
      panGestureRef.current.pointerId = null;
      panGestureRef.current.pendingIndexPage = null;
      setHoveredRibbonTooltip(null);
      AudioController.stopDragFriction();
    }
  }, [bookState]);

  // Atualiza cursor imediatamente ao entrar/sair do Zoom 3D direto
  useEffect(() => {
    if (bookState === "OPEN" && zoom3D > 1.02) {
      physicsRef.current.clearCornerHovers();
      if (!panGestureRef.current.active) {
        setCursorMode("grab");
      }
    } else if (!gestureRef.current.draggingStarted && !panGestureRef.current.active) {
      setCursorMode("default");
    }
  }, [bookState, zoom3D]);

  useEffect(() => {
    if (pages[0]?.kind !== "index") {
      textureManager.clearIndexHitRegions();
    }
    if (bookState === "CLOSED" || bookState === "OPENING") {
      // Pré-carrega apenas o spread inicial (Págs. 01–02) para abertura instantânea sem travar a GPU
      const initialPages = pages.length >= 2 ? [1, 2] : [1];
      textureManager.preloadAndPrune(manifest, pages, initialPages);
      return;
    }
    const radius = performanceTier === "low" ? 1 : 2;
    const keepPages = getPreloadPageNumbers(currentSpread, pages.length, radius);
    if (!keepPages.includes(1)) keepPages.push(1);
    textureManager.preloadAndPrune(manifest, pages, keepPages);
  }, [textureManager, manifest, pages, currentSpread, bookState, performanceTier]);

  const registerSheetMaterial = useCallback(
    (sheetIndex: number, mat: THREE.ShaderMaterial | null) => {
      if (mat) {
        sheetMaterialsRef.current.set(sheetIndex, mat);
      } else {
        sheetMaterialsRef.current.delete(sheetIndex);
      }
    },
    []
  );

  const registerFirstPageMat = useCallback((mat: THREE.ShaderMaterial | null) => {
    firstPageMatRef.current = mat;
  }, []);

  const registerLastPageMat = useCallback((mat: THREE.ShaderMaterial | null) => {
    lastPageMatRef.current = mat;
  }, []);

  // Registra toques (pinch) e pan direto em 3D quando ampliado
  const handleContainerPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const store = useBookStore.getState();

      if (e.pointerType === "touch") {
        if (store.bookState !== "OPEN") return;
        activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchesRef.current.size === 2) {
          const pts = Array.from(activeTouchesRef.current.values());
          pinchRef.current = {
            startDist: Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
            startZoom: store.zoomLevel,
          };
          gestureRef.current.active = false;
          panGestureRef.current.active = false;
          return;
        }
      }

      // Pan livre em 3D ao arrastar em qualquer ponto do canvas enquanto zoom3D > 1.02
      if (store.bookState === "OPEN" && store.zoom3D > 1.02) {
        const targetEl = e.target as HTMLElement | null;
        if (targetEl?.closest("button")) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const side: "left" | "right" = store.singlePageMode
          ? getPageSide(store.activePageNumber)
          : e.clientX - rect.left < rect.width / 2
            ? "left"
            : "right";

        gestureRef.current.active = false;
        gestureRef.current.draggingStarted = false;
        physicsRef.current.clearCornerHovers();

        const now = performance.now();
        const freshIndexHit =
          now - panGestureRef.current.pendingIndexAt < 40
            ? panGestureRef.current.pendingIndexPage
            : null;

        panGestureRef.current = {
          active: true,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startPanX: store.pan3D.x,
          startPanY: store.pan3D.y,
          moved: false,
          side,
          pendingIndexPage: freshIndexHit,
          pendingIndexAt: freshIndexHit !== null ? now : 0,
        };
      }
    },
    []
  );

  const handleContainerPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerNdcRef.current = { x: nx, y: ny };

      // Pinch-to-zoom contínuo (2 dedos) apenas quando em OPEN (nunca durante DRAGGING)
      if (e.pointerType === "touch" && activeTouchesRef.current.has(e.pointerId)) {
        activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchesRef.current.size === 2 && pinchRef.current) {
          const store = useBookStore.getState();
          if (store.bookState === "OPEN" || store.bookState === "ZOOMED") {
            const pts = Array.from(activeTouchesRef.current.values());
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            const ratio = dist / pinchRef.current.startDist;
            if (Math.abs(ratio - 1) > 0.14) {
              const targetZoom = THREE.MathUtils.clamp(
                pinchRef.current.startZoom * ratio,
                1,
                3.0
              );
              const side = getPageSide(store.activePageNumber);
              setZoom(targetZoom, side);
            }
          }
          return;
        }
      }

      // Pan suave direto no espaço 3D quando ampliado
      const pan = panGestureRef.current;
      if (pan.active && pan.pointerId === e.pointerId) {
        const store = useBookStore.getState();
        if (store.bookState !== "OPEN" || store.zoom3D <= 1.02) {
          pan.active = false;
          pan.pointerId = null;
          pan.pendingIndexPage = null;
          return;
        }

        const dx = e.clientX - pan.startX;
        const dy = e.clientY - pan.startY;
        if (!pan.moved && Math.hypot(dx, dy) > 4) {
          pan.moved = true;
          pan.pendingIndexPage = null;
          setCursorMode("grabbing");
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }

        if (pan.moved) {
          // Escala 1:1 aproximada com a altura visível do frustum (FOV 28°) no nível de zoom3D atual
          const worldPerPx = 3.4 / (Math.max(1, store.zoom3D) * Math.max(280, rect.height));
          setPan3D({
            x: pan.startPanX - dx * worldPerPx,
            y: pan.startPanY + dy * worldPerPx,
          });
        }
        return;
      }

      const g = gestureRef.current;
      if (!g.active || g.pointerId !== e.pointerId || g.singlePageSwiped) return;

      const store = useBookStore.getState();
      if (store.bookState !== "OPEN" && store.bookState !== "DRAGGING") return;

      const dx = e.clientX - g.startX;
      const now = performance.now();
      const dtSec = Math.max(0.008, (now - g.lastTime) / 1000);
      const bookSpanPx = Math.max(220, rect.width * (store.singlePageMode ? 0.68 : 0.44));

      if (!g.draggingStarted && Math.abs(dx) > 12) {
        const direction: "forward" | "backward" = dx < 0 ? "forward" : "backward";

        // No modo página única (mobile/tablet portrait), deslizar dentro do mesmo spread
        // move suavemente a câmera entre Página ímpar (esquerda) e par (direita) sem pular folhas!
        if (store.singlePageMode) {
          const activeSide = getPageSide(store.activePageNumber);
          if (direction === "forward" && activeSide === "left") {
            if (Math.abs(dx) > 36) {
              g.singlePageSwiped = true;
              stepNext();
            }
            return;
          }
          if (direction === "backward" && activeSide === "right") {
            if (Math.abs(dx) > 36) {
              g.singlePageSwiped = true;
              stepPrev();
            }
            return;
          }
        }

        const targetSheet =
          direction === "forward" ? store.currentSpread : store.currentSpread - 1;

        if (targetSheet >= 0 && targetSheet < store.sheets.length) {
          const ok = startDrag(targetSheet, direction, g.dragY, e.pointerId);
          if (ok) {
            g.draggingStarted = true;
            g.direction = direction;
            g.sheetIndex = targetSheet;
            g.progress = direction === "forward" ? 0.04 : 0.96;
            setCursorMode("grabbing");
            AudioController.startDragFriction();
          }
        }
      }

      if (g.draggingStarted) {
        const rawProgress =
          g.direction === "forward"
            ? THREE.MathUtils.clamp(-dx / bookSpanPx, 0.01, 0.99)
            : THREE.MathUtils.clamp(1 - dx / bookSpanPx, 0.01, 0.99);

        const instVel = (rawProgress - g.progress) / dtSec;
        const smoothedVel = g.velocity * 0.55 + instVel * 0.45;
        const liveDragY = THREE.MathUtils.clamp(ny, -0.92, 0.92);

        g.progress = rawProgress;
        g.velocity = smoothedVel;
        g.dragY = liveDragY;
        g.lastX = e.clientX;
        g.lastTime = now;

        physicsRef.current.setSheetDrag(
          g.sheetIndex,
          rawProgress,
          liveDragY,
          smoothedVel
        );
        updateDrag(rawProgress, liveDragY, smoothedVel);
      }
    },
    [setPan3D, setZoom, startDrag, stepNext, stepPrev, updateDrag]
  );

  const finishPointerGesture = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
      activeTouchesRef.current.delete(e.pointerId);
      if (activeTouchesRef.current.size < 2) {
        pinchRef.current = null;
      }

      // Finaliza gesto de pan 3D quando ampliado
      const pan = panGestureRef.current;
      if (pan.active && pan.pointerId === e.pointerId) {
        const wasMoved = pan.moved;
        const side = pan.side;
        const pendingIndexPage = pan.pendingIndexPage;

        pan.active = false;
        pan.pointerId = null;
        pan.moved = false;
        pan.pendingIndexPage = null;

        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // ignore
        }

        const store = useBookStore.getState();
        setCursorMode(
          store.bookState === "OPEN" && store.zoom3D > 1.02 ? "grab" : "default"
        );

        if (cancelled || wasMoved || store.bookState !== "OPEN") return;

        if (pendingIndexPage !== null) {
          indexHoverRef.current.strength = 0;
          setHoveredChapterTooltip(null);
          goToPage(pendingIndexPage);
          return;
        }

        const now = performance.now();
        const g = gestureRef.current;
        const isDoubleClick =
          now - g.lastClickTime < 320 && g.lastClickSide === side;
        g.lastClickTime = now;
        g.lastClickSide = side;
        if (isDoubleClick) {
          setZoom(1.85, side);
        }
        return;
      }

      const g = gestureRef.current;
      if (!g.active || g.pointerId !== e.pointerId) return;

      const wasDragging = g.draggingStarted;
      const wasSingleSwiped = g.singlePageSwiped;
      const side = g.side;
      const isCorner = g.isCorner;
      const cornerEdge = g.cornerEdge;
      const progress = g.progress;
      const velocity = g.velocity;
      const direction = g.direction;

      g.active = false;
      g.pointerId = null;
      g.draggingStarted = false;
      g.singlePageSwiped = false;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      setCursorMode("default");
      AudioController.stopDragFriction();

      if (wasSingleSwiped) return;

      if (wasDragging) {
        const commit = cancelled
          ? false
          : shouldCommitPageTurn(progress, velocity, direction);
        releaseDrag(commit);
        return;
      }

      if (cancelled) return;

      const now = performance.now();
      const isDoubleClick =
        now - g.lastClickTime < 320 && g.lastClickSide === side;
      g.lastClickTime = now;
      g.lastClickSide = side;

      const store = useBookStore.getState();
      if (store.bookState !== "OPEN") return;

      if (isDoubleClick) {
        setZoom(1.85, side);
        return;
      }

      if (isCorner) {
        if (store.singlePageMode) {
          if (cornerEdge === "right") stepNext();
          else if (cornerEdge === "left") stepPrev();
        } else if (side === "right") {
          stepNext();
        } else {
          stepPrev();
        }
      }
    },
    [goToPage, releaseDrag, setZoom, stepNext, stepPrev]
  );

  const handleLostPointerCapture = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      activeTouchesRef.current.delete(e.pointerId);
      if (activeTouchesRef.current.size < 2) {
        pinchRef.current = null;
      }

      const pan = panGestureRef.current;
      if (pan.active && pan.pointerId === e.pointerId) {
        pan.active = false;
        pan.pointerId = null;
        pan.moved = false;
        pan.pendingIndexPage = null;
        const store = useBookStore.getState();
        setCursorMode(
          store.bookState === "OPEN" && store.zoom3D > 1.02 ? "grab" : "default"
        );
      }

      const g = gestureRef.current;
      if (g.active && g.pointerId === e.pointerId) {
        const wasDragging = g.draggingStarted;
        const progress = g.progress;
        const velocity = g.velocity;
        const direction = g.direction;

        g.active = false;
        g.pointerId = null;
        g.draggingStarted = false;
        g.singlePageSwiped = false;
        setCursorMode("default");
        AudioController.stopDragFriction();

        if (wasDragging) {
          const commit = shouldCommitPageTurn(progress, velocity, direction);
          releaseDrag(commit);
        }
      }
    },
    [releaseDrag]
  );

  const handlePagePlanePointerMove = useCallback(
    (side: "left" | "right", e: ThreeEvent<PointerEvent>) => {
      const store = useBookStore.getState();
      if (store.bookState !== "OPEN") return;
      const uv = e.uv;
      if (!uv) return;

      const isZoomed3D = store.zoom3D > 1.02;

      if (
        !panGestureRef.current.active &&
        side === "left" &&
        store.currentSpread === 0 &&
        store.pages[0]?.kind === "index"
      ) {
        const regions = textureManager.getIndexHitRegions();
        const hit = regions.find(
          (r) =>
            uv.x >= 0.08 &&
            uv.x <= 0.92 &&
            uv.y >= r.uvMinY &&
            uv.y <= r.uvMaxY
        );
        if (hit) {
          indexHoverRef.current = {
            minY: hit.uvMinY,
            maxY: hit.uvMaxY,
            strength: 1,
          };
          setHoveredChapterTooltip(
            `${hit.title} — Pág. ${String(hit.pageNumber).padStart(2, "0")}`
          );
          setCursorMode("pointer");
          physicsRef.current.clearCornerHovers();
          return;
        } else {
          indexHoverRef.current.strength = 0;
          setHoveredChapterTooltip(null);
        }
      } else {
        indexHoverRef.current.strength = 0;
        if (hoveredChapterTooltip) setHoveredChapterTooltip(null);
      }

      if (isZoomed3D) {
        physicsRef.current.clearCornerHovers();
        setCursorMode(panGestureRef.current.active ? "grabbing" : "grab");
        return;
      }

      if (side === "right" && store.currentSpread < store.sheets.length) {
        const nearRightEdge = THREE.MathUtils.smoothstep(uv.x, 0.58, 0.92);
        const nearBottom = THREE.MathUtils.smoothstep(0.45 - uv.y, 0.0, 0.35);
        const cornerIntensity = nearRightEdge * nearBottom;
        physicsRef.current.setCornerHover(store.currentSpread, cornerIntensity, 1);
        setCursorMode(cornerIntensity > 0.12 ? "grab" : "default");
      } else if (side === "left" && store.currentSpread > 0) {
        const nearLeftOuterEdge = THREE.MathUtils.smoothstep(1 - uv.x, 0.58, 0.92);
        const nearBottom = THREE.MathUtils.smoothstep(0.45 - uv.y, 0.0, 0.35);
        const cornerIntensity = nearLeftOuterEdge * nearBottom;
        physicsRef.current.setCornerHover(
          store.currentSpread - 1,
          cornerIntensity,
          -1
        );
        setCursorMode(cornerIntensity > 0.12 ? "grab" : "default");
      } else {
        physicsRef.current.clearCornerHovers();
        setCursorMode("default");
      }
    },
    [hoveredChapterTooltip, textureManager]
  );

  const handlePagePlanePointerOut = useCallback(() => {
    const store = useBookStore.getState();
    if (store.bookState !== "DRAGGING") {
      physicsRef.current.clearCornerHovers();
      indexHoverRef.current.strength = 0;
      setHoveredChapterTooltip(null);
      if (store.bookState === "OPEN" && store.zoom3D > 1.02) {
        setCursorMode(panGestureRef.current.active ? "grabbing" : "grab");
      } else {
        setCursorMode("default");
      }
    }
  }, []);

  const handlePagePlanePointerDown = useCallback(
    (side: "left" | "right", e: ThreeEvent<PointerEvent>) => {
      const store = useBookStore.getState();
      if (store.bookState !== "OPEN") return;
      e.stopPropagation();

      const native = e.nativeEvent;
      if (native.pointerType === "touch" && activeTouchesRef.current.size >= 2) {
        return;
      }

      const uv = e.uv;

      // Enquanto ampliado em 3D, cancela arraste de virada e delega ao pan 3D (preservando clique sem arraste no Índice)
      if (store.zoom3D > 1.02) {
        let hitPage: number | null = null;
        if (
          side === "left" &&
          store.currentSpread === 0 &&
          store.pages[0]?.kind === "index" &&
          uv
        ) {
          const regions = textureManager.getIndexHitRegions();
          const hit = regions.find(
            (r) =>
              uv.x >= 0.08 &&
              uv.x <= 0.92 &&
              uv.y >= r.uvMinY &&
              uv.y <= r.uvMaxY
          );
          if (hit) hitPage = hit.pageNumber;
        }
        panGestureRef.current.pendingIndexPage = hitPage;
        panGestureRef.current.pendingIndexAt = hitPage !== null ? performance.now() : 0;
        return;
      }

      if (
        side === "left" &&
        store.currentSpread === 0 &&
        store.pages[0]?.kind === "index" &&
        uv
      ) {
        const regions = textureManager.getIndexHitRegions();
        const hit = regions.find(
          (r) =>
            uv.x >= 0.08 &&
            uv.x <= 0.92 &&
            uv.y >= r.uvMinY &&
            uv.y <= r.uvMaxY
        );
        if (hit) {
          indexHoverRef.current.strength = 0;
          setHoveredChapterTooltip(null);
          goToPage(hit.pageNumber);
          return;
        }
      }

      const dragY = uv ? THREE.MathUtils.clamp((uv.y - 0.5) * 2, -0.9, 0.9) : -0.55;
      let isCorner = false;
      let cornerEdge: "left" | "right" | null = null;
      if (uv && uv.y < 0.36) {
        if (store.singlePageMode) {
          if (uv.x > 0.68) {
            isCorner = true;
            cornerEdge = "right";
          } else if (uv.x < 0.32) {
            isCorner = true;
            cornerEdge = "left";
          }
        } else if (side === "right" && uv.x > 0.64) {
          isCorner = true;
          cornerEdge = "right";
        } else if (side === "left" && uv.x < 0.36) {
          isCorner = true;
          cornerEdge = "left";
        }
      }

      gestureRef.current = {
        ...gestureRef.current,
        active: true,
        pointerId: native.pointerId,
        startX: native.clientX,
        startY: native.clientY,
        lastX: native.clientX,
        lastTime: performance.now(),
        side,
        dragY,
        isCorner,
        cornerEdge,
        draggingStarted: false,
        singlePageSwiped: false,
        progress: side === "right" ? 0 : 1,
        velocity: 0,
      };

      if (containerRef.current) {
        try {
          containerRef.current.setPointerCapture(native.pointerId);
        } catch {
          // ignore
        }
      }
    },
    [goToPage, textureManager]
  );

  // Listener nativo non-passive para wheel: aplica Zoom 3D direto no desktop sem warnings de passive listener
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const store = useBookStore.getState();
      if (store.bookState !== "OPEN" && store.bookState !== "ZOOMED") return;
      if (
        store.indexOpen ||
        store.searchOpen ||
        store.bookmarksOpen ||
        store.overviewOpen ||
        store.toolsOpen ||
        store.notesOpen ||
        store.transcriptOpen
      ) {
        return;
      }

      if (store.bookState === "OPEN" && !store.singlePageMode) {
        if (Math.abs(e.deltaY) < 4) return;
        e.preventDefault();
        adjustZoom3D(e.deltaY < 0 ? 0.22 : -0.22);
        return;
      }

      if (e.deltaY < -18) {
        e.preventDefault();
        const rect = el.getBoundingClientRect();
        const side: "left" | "right" = store.singlePageMode
          ? getPageSide(store.activePageNumber)
          : e.clientX - rect.left < rect.width / 2
            ? "left"
            : "right";
        setZoom(Math.min(3.0, store.zoomLevel + 0.35), side);
      } else if (e.deltaY > 18 && store.zoomLevel > 1) {
        e.preventDefault();
        setZoom(Math.max(1, store.zoomLevel - 0.35));
      }
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleNativeWheel);
    };
  }, [adjustZoom3D, setZoom]);

  const handleRibbonHoverCursor = useCallback((isHovering: boolean) => {
    if (isHovering) {
      setCursorMode("pointer");
      return;
    }
    const store = useBookStore.getState();
    setCursorMode(
      store.bookState === "OPEN" && store.zoom3D > 1.02 ? "grab" : "default"
    );
  }, []);

  const firstPage = pages[0];
  const lastPage = pages[pages.length - 1];
  const hasSeparateLastRightPage =
    pages.length >= 2 && pages.length % 2 === 0;
  const showPages = bookState !== "CLOSED";
  const showInteractivePlanes = bookState === "OPEN";

  return (
    <div
      ref={containerRef}
      data-testid="book-scene-3d"
      data-book-state={bookState}
      data-current-spread={currentSpread}
      className="relative h-full w-full select-none touch-none overflow-hidden bg-[#090909]"
      style={{ cursor: cursorMode }}
      onPointerDown={handleContainerPointerDown}
      onPointerMove={handleContainerPointerMove}
      onPointerUp={(e) => finishPointerGesture(e, false)}
      onPointerCancel={(e) => finishPointerGesture(e, true)}
      onLostPointerCapture={handleLostPointerCapture}
    >
      <Canvas
        shadows
        dpr={profile.dpr}
        frameloop={isDocumentHidden ? "demand" : "always"}
        camera={{ position: [0, 0.04, 7.2], fov: 28, near: 0.1, far: 45 }}
        gl={{
          antialias: performanceTier !== "low",
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          textureManager.setGpuMaxAnisotropy(gl.capabilities.getMaxAnisotropy());
          gl.domElement.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
            setFallbackMode(true);
          });
        }}
      >
        <LightingController metrics={metrics} pointerNdcRef={pointerNdcRef} />
        <BookCameraController />

        <BookAnimationController
          bookRootRef={bookRootRef}
          frontCoverPivotRef={frontCoverPivotRef}
          leftBlockRef={leftBlockRef}
          rightBlockRef={rightBlockRef}
          closedBlockRef={closedBlockRef}
          spineGroupRef={spineGroupRef}
          sheetMaterialsRef={sheetMaterialsRef}
          firstPageMatRef={firstPageMatRef}
          lastPageMatRef={lastPageMatRef}
          physicsRef={physicsRef}
          openProgressRef={openProgressRef}
          pointerNdcRef={pointerNdcRef}
          indexHoverRef={indexHoverRef}
        />

        <group
          ref={bookRootRef}
          name="mundo-de-tramas-book"
          position={[-metrics.coverWidth / 2, 0.08, 0.46]}
        >
          <BookCover
            manifest={manifest}
            metrics={metrics}
            frontCoverPivotRef={frontCoverPivotRef}
            isClosed={bookState === "CLOSED"}
            onCoverClick={() => openBook()}
            onHoverChange={(hovered) =>
              setCursorMode(hovered ? "pointer" : "default")
            }
          />

          <BookSpine
            metrics={metrics}
            theme={manifest.theme}
            openProgressRef={openProgressRef}
            currentSpread={currentSpread}
            isClosed={bookState === "CLOSED"}
            onSpineClick={() => openBook()}
            leftBlockRef={leftBlockRef}
            rightBlockRef={rightBlockRef}
            closedBlockRef={closedBlockRef}
            spineGroupRef={spineGroupRef}
          />

          {firstPage && (
            <EndBookPage
              page={firstPage}
              side="left-first"
              manifest={manifest}
              pages={pages}
              metrics={metrics}
              segmentsX={profile.meshSegmentsX}
              segmentsY={profile.meshSegmentsY}
              sharpenStrength={sharpenStrength}
              textureManager={textureManager}
              registerMaterial={registerFirstPageMat}
              visible={showPages}
            />
          )}

          {sheets.map((sheet) => {
            // Limita VRAM estritamente às folhas próximas ao spread atual e destino (seguro até 120+ págs)
            const sheetRadius =
              bookState === "OPENING" || performanceTier === "low" ? 1 : 2;
            const nearCurrent =
              Math.abs(sheet.sheetIndex - currentSpread) <= sheetRadius;
            const nearTarget =
              targetSpread !== null &&
              Math.abs(sheet.sheetIndex - targetSpread) <= sheetRadius;
            const isNear = nearCurrent || nearTarget;
            return (
              <BookPage
                key={`${manifest.id}-sheet-${sheet.sheetIndex}`}
                sheet={sheet}
                totalSheets={sheets.length}
                manifest={manifest}
                pages={pages}
                metrics={metrics}
                segmentsX={profile.meshSegmentsX}
                segmentsY={profile.meshSegmentsY}
                sharpenStrength={sharpenStrength}
                textureManager={textureManager}
                registerMaterial={registerSheetMaterial}
                visible={showPages && isNear}
              />
            );
          })}

          {hasSeparateLastRightPage && lastPage && (
            <EndBookPage
              page={lastPage}
              side="right-last"
              manifest={manifest}
              pages={pages}
              metrics={metrics}
              segmentsX={profile.meshSegmentsX}
              segmentsY={profile.meshSegmentsY}
              sharpenStrength={sharpenStrength}
              textureManager={textureManager}
              registerMaterial={registerLastPageMat}
              visible={
                showPages &&
                (currentSpread >= sheets.length - 1 ||
                  (targetSpread !== null && targetSpread >= sheets.length - 1))
              }
            />
          )}

          {bookState === "OPEN" &&
            ribbonTextures &&
            bookmarks.map((bm) => (
              <RibbonBookmark3D
                key={bm.id}
                pageNumber={bm.pageNumber}
                totalPages={pages.length}
                color={bm.color}
                ribbonTexture={ribbonTextures[bm.color]}
                pageWidth={metrics.pageWidth}
                pageHeight={metrics.pageHeight}
                blockThickness={metrics.blockThickness}
                title={bm.title}
                reducedMotion={reducedMotion}
                onSelect={(pNum) => goToPage(pNum)}
                onHoverTooltip={setHoveredRibbonTooltip}
                onHoverCursor={handleRibbonHoverCursor}
              />
            ))}

          {/* Planos de raycasting calibrados ao Z médio real do arco conforme a espessura do tomo */}
          {showInteractivePlanes && (
            <>
              <mesh
                name="hitplane-left-page"
                position={[
                  -metrics.pageWidth / 2,
                  0,
                  Math.max(0.028, metrics.blockThickness * 0.28),
                ]}
                onPointerMove={(e) => handlePagePlanePointerMove("left", e)}
                onPointerOut={handlePagePlanePointerOut}
                onPointerDown={(e) => handlePagePlanePointerDown("left", e)}
              >
                <planeGeometry args={[metrics.pageWidth, metrics.pageHeight]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>

              <mesh
                name="hitplane-right-page"
                position={[
                  metrics.pageWidth / 2,
                  0,
                  Math.max(0.028, metrics.blockThickness * 0.28),
                ]}
                onPointerMove={(e) => handlePagePlanePointerMove("right", e)}
                onPointerOut={handlePagePlanePointerOut}
                onPointerDown={(e) => handlePagePlanePointerDown("right", e)}
              >
                <planeGeometry args={[metrics.pageWidth, metrics.pageHeight]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </>
          )}
        </group>
      </Canvas>

      {bookState === "OPEN" && zoom3D > 1.02 && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 ${
            highlightedQuery ? "top-14 sm:top-16" : "top-3 sm:top-4"
          }`}
        >
          <div
            role="status"
            data-testid="zoom-3d-chip"
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-[#B89551]/45 bg-[#090909]/90 py-1 pr-1.5 pl-3.5 text-xs tracking-wide text-[#F3E2BE] shadow-[0_10px_28px_rgba(0,0,0,0.75)] backdrop-blur-md"
          >
            <span className="font-serif tabular-nums">
              Zoom 3D: {Math.round(zoom3D * 100)}% · Arraste para mover
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetZoom3D();
              }}
              className="cursor-pointer rounded-full border border-[#B89551]/40 bg-[#B89551]/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#F3E2BE] transition-colors hover:border-[#B89551]/70 hover:bg-[#B89551]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              Resetar
            </button>
          </div>
        </div>
      )}

      {hoveredRibbonTooltip && bookState === "OPEN" && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-32 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#B89551]/55 bg-[#090909]/92 px-4 py-1.5 text-xs tracking-wide text-[#F3E2BE] shadow-lg backdrop-blur-md md:bottom-24"
        >
          {hoveredRibbonTooltip}
        </div>
      )}

      {!hoveredRibbonTooltip && hoveredChapterTooltip && bookState === "OPEN" && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-32 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#B89551]/45 bg-[#090909]/90 px-4 py-1.5 text-xs tracking-wide text-[#F3E2BE] shadow-lg backdrop-blur-md md:bottom-24"
        >
          Ir para:{" "}
          <span className="font-semibold text-[#B89551]">
            {hoveredChapterTooltip}
          </span>
        </div>
      )}

      {bookState === "OPEN" && !singlePageMode && zoom3D <= 1.02 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-10 flex items-center justify-between px-8 text-[11px] tracking-widest uppercase text-[#B89551]/45">
          <span>
            {currentSpread > 0 ? "Arraste ou clique no canto esquerdo" : ""}
          </span>
          <span>
            {currentSpread < sheets.length
              ? "Arraste ou clique no canto direito"
              : ""}
          </span>
        </div>
      )}
    </div>
  );
}
