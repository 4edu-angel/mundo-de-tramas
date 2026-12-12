"use client";

import { useCallback, useEffect, useState } from "react";
import * as THREE from "three";
import type {
  BookGeometryMetrics,
  BookManifest,
  BookPageData,
  PhysicalSheet,
} from "@/types/book";
import type { PageTextureManager } from "@/engine/PageTextureManager";
import { PageMesh } from "@/components/book/PageMesh";

interface TurnableBookPageProps {
  sheet: PhysicalSheet;
  totalSheets: number;
  manifest: BookManifest;
  pages: BookPageData[];
  metrics: BookGeometryMetrics;
  segmentsX: number;
  segmentsY: number;
  sharpenStrength: number;
  textureManager: PageTextureManager;
  registerMaterial: (sheetIndex: number, mat: THREE.ShaderMaterial | null) => void;
  visible: boolean;
}

/**
 * BookPage — Conecta uma folha física (frente + verso) ao PageTextureManager com
 * carregamento sob demanda real (carrega quando visível/próxima e revalida ao retornar à janela).
 */
export function BookPage({
  sheet,
  totalSheets,
  manifest,
  pages,
  metrics,
  segmentsX,
  segmentsY,
  sharpenStrength,
  textureManager,
  registerMaterial,
  visible,
}: TurnableBookPageProps) {
  const placeholder = textureManager.getPlaceholder();
  const [frontTex, setFrontTex] = useState<THREE.Texture>(
    () => textureManager.getCached(manifest.id, sheet.frontPage.pageNumber) ?? placeholder
  );
  const [backTex, setBackTex] = useState<THREE.Texture>(
    () => textureManager.getCached(manifest.id, sheet.backPage.pageNumber) ?? placeholder
  );

  useEffect(() => {
    if (!visible) {
      setFrontTex(placeholder);
      setBackTex(placeholder);
      return;
    }

    let active = true;
    const cachedFront = textureManager.getCached(
      manifest.id,
      sheet.frontPage.pageNumber
    );
    if (cachedFront) {
      setFrontTex(cachedFront);
    } else {
      setFrontTex(placeholder);
      void textureManager
        .loadPageTexture(manifest, pages, sheet.frontPage.pageNumber)
        .then((tex) => {
          if (active) setFrontTex(tex);
        })
        .catch(() => {});
    }

    const cachedBack = textureManager.getCached(
      manifest.id,
      sheet.backPage.pageNumber
    );
    if (cachedBack) {
      setBackTex(cachedBack);
    } else {
      setBackTex(placeholder);
      void textureManager
        .loadPageTexture(manifest, pages, sheet.backPage.pageNumber)
        .then((tex) => {
          if (active) setBackTex(tex);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [
    visible,
    textureManager,
    placeholder,
    manifest,
    pages,
    sheet.frontPage.pageNumber,
    sheet.backPage.pageNumber,
  ]);

  // Base Z elevada acima da guarda da capa + |gutterDip| para evitar qualquer atravessamento
  const baseElevation = -metrics.blockThickness / 2 + 0.036;
  const usableDepth = Math.max(0.036, metrics.blockThickness - 0.056);
  const dz = usableDepth / Math.max(1, totalSheets);
  const zRight = baseElevation + (totalSheets - 1 - sheet.sheetIndex) * dz;
  const zLeft = baseElevation + sheet.sheetIndex * dz;

  const handleMatRef = useCallback(
    (mat: THREE.ShaderMaterial | null) => {
      registerMaterial(sheet.sheetIndex, mat);
    },
    [registerMaterial, sheet.sheetIndex]
  );

  return (
    <PageMesh
      name={`book-sheet-${sheet.sheetIndex}`}
      pageWidth={metrics.pageWidth}
      pageHeight={metrics.pageHeight}
      segmentsX={segmentsX}
      segmentsY={segmentsY}
      frontTexture={frontTex}
      backTexture={backTex}
      zRight={zRight}
      zLeft={zLeft}
      isIndexFront={sheet.frontPage.kind === "index"}
      isIndexBack={sheet.backPage.kind === "index"}
      sharpenStrength={sharpenStrength}
      visible={visible}
      materialRef={handleMatRef}
    />
  );
}

interface StaticEndPageProps {
  page: BookPageData;
  side: "left-first" | "right-last";
  manifest: BookManifest;
  pages: BookPageData[];
  metrics: BookGeometryMetrics;
  segmentsX: number;
  segmentsY: number;
  sharpenStrength: number;
  textureManager: PageTextureManager;
  registerMaterial: (mat: THREE.ShaderMaterial | null) => void;
  visible: boolean;
}

/**
 * EndBookPage — Folha inicial esquerda (Página 01 — Índice Geral) e folha final direita
 * (Página 08 — Colofão, renderizada quando o número de páginas é par).
 */
export function EndBookPage({
  page,
  side,
  manifest,
  pages,
  metrics,
  segmentsX,
  segmentsY,
  sharpenStrength,
  textureManager,
  registerMaterial,
  visible,
}: StaticEndPageProps) {
  const placeholder = textureManager.getPlaceholder();
  const [tex, setTex] = useState<THREE.Texture>(
    () => textureManager.getCached(manifest.id, page.pageNumber) ?? placeholder
  );

  useEffect(() => {
    if (!visible) {
      setTex(placeholder);
      return;
    }
    let active = true;
    const cached = textureManager.getCached(manifest.id, page.pageNumber);
    if (cached) {
      setTex(cached);
    } else {
      setTex(placeholder);
      void textureManager
        .loadPageTexture(manifest, pages, page.pageNumber)
        .then((loaded) => {
          if (active) setTex(loaded);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [visible, textureManager, placeholder, manifest, pages, page.pageNumber]);

  const zRight =
    side === "left-first"
      ? metrics.blockThickness / 2 - 0.006
      : -metrics.blockThickness / 2 + 0.024;
  const zLeft = -metrics.blockThickness / 2 + 0.024;

  return (
    <PageMesh
      name={`book-endpage-${side}`}
      pageWidth={metrics.pageWidth}
      pageHeight={metrics.pageHeight}
      segmentsX={Math.max(16, Math.floor(segmentsX * 0.65))}
      segmentsY={Math.max(10, Math.floor(segmentsY * 0.65))}
      frontTexture={side === "right-last" ? tex : placeholder}
      backTexture={side === "left-first" ? tex : placeholder}
      zRight={zRight}
      zLeft={zLeft}
      isIndexFront={side === "right-last" && page.kind === "index"}
      isIndexBack={side === "left-first" && page.kind === "index"}
      sharpenStrength={sharpenStrength}
      visible={visible}
      materialRef={registerMaterial}
    />
  );
}
