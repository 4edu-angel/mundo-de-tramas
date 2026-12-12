"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { BookGeometryMetrics, BookTheme } from "@/types/book";
import {
  createLeatherTextures,
  createPageBlockEdgeTexture,
} from "@/engine/PageTextureManager";

interface BookSpineProps {
  metrics: BookGeometryMetrics;
  theme: BookTheme;
  openProgressRef: React.RefObject<number>;
  currentSpread: number;
  isClosed: boolean;
  onSpineClick: () => void;
  leftBlockRef: React.RefObject<THREE.Mesh | null>;
  rightBlockRef: React.RefObject<THREE.Mesh | null>;
  closedBlockRef: React.RefObject<THREE.Mesh | null>;
  spineGroupRef: React.RefObject<THREE.Group | null>;
}

/**
 * BookSpine — Lombada medieval em couro escuro com nervuras douradas em relevo
 * e blocos físicos de páginas cuja espessura se adapta dinamicamente ao número
 * total de páginas no manifesto e ao spread atualmente aberto.
 */
export function BookSpine({
  metrics,
  theme,
  isClosed,
  onSpineClick,
  leftBlockRef,
  rightBlockRef,
  closedBlockRef,
  spineGroupRef,
}: BookSpineProps) {
  const leather = useMemo(() => createLeatherTextures(), []);
  const pageEdgeTex = useMemo(() => createPageBlockEdgeTexture(), []);

  useEffect(() => {
    return () => {
      leather.map.dispose();
      leather.bumpMap.dispose();
      pageEdgeTex.dispose();
    };
  }, [leather, pageEdgeTex]);

  const leatherColor = theme.leatherColor || "#14110E";
  const metalColor = theme.metalColor || theme.agedGold || "#B89551";
  const edgeColor = theme.pageEdgeColor || "#EAD8B1";

  const leatherMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: leatherColor,
        map: leather.map,
        bumpMap: leather.bumpMap,
        bumpScale: 0.018,
        roughness: 0.78,
        metalness: 0.12,
      }),
    [leather, leatherColor]
  );

  const goldRibMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: metalColor,
        roughness: 0.34,
        metalness: 0.82,
      }),
    [metalColor]
  );

  const pageBlockMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: edgeColor,
        map: pageEdgeTex,
        roughness: 0.88,
        metalness: 0.04,
      }),
    [pageEdgeTex, edgeColor]
  );

  useEffect(() => {
    return () => {
      leatherMat.dispose();
      goldRibMat.dispose();
      pageBlockMat.dispose();
    };
  }, [leatherMat, goldRibMat, pageBlockMat]);

  const {
    coverHeight,
    coverThickness,
    pageWidth,
    pageHeight,
    blockThickness,
    spineWidth,
  } = metrics;

  // 5 nervuras horizontais clássicas de encadernação medieval
  const ribPositions = [-0.38, -0.19, 0, 0.19, 0.38].map(
    (ratio) => ratio * coverHeight
  );

  return (
    <group>
      {/* LOMBADA FÍSICA 3D */}
      <group
        ref={spineGroupRef}
        name="book-spine"
        onClick={(e) => {
          if (isClosed) {
            e.stopPropagation();
            onSpineClick();
          }
        }}
      >
        {/* Corpo cilíndrico-achatado da lombada ao longo do eixo Y */}
        <mesh
          position={[0.01, 0, 0]}
          scale={[0.38, 1, 1]}
          material={leatherMat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry
            args={[spineWidth * 0.48, spineWidth * 0.48, coverHeight - 0.01, 20, 1, false, Math.PI * 0.5, Math.PI]}
          />
        </mesh>

        {/* Tira plana de sustentação interna na junção da lombada */}
        <mesh
          position={[0, 0, -(blockThickness / 2 + coverThickness * 0.52)]}
          material={leatherMat}
          receiveShadow
        >
          <boxGeometry args={[coverThickness * 2.2, coverHeight, coverThickness * 0.9]} />
        </mesh>

        {/* Nervuras douradas medievais em relevo ajustadas rentes ao couro */}
        {ribPositions.map((y, idx) => (
          <mesh
            key={`rib-${idx}`}
            position={[0.005, y, 0]}
            scale={[0.41, 1, 1.015]}
            material={goldRibMat}
            castShadow
          >
            <cylinderGeometry
              args={[spineWidth * 0.485, spineWidth * 0.485, 0.036, 18, 1, false, Math.PI * 0.5, Math.PI]}
            />
          </mesh>
        ))}
      </group>

      {/* BLOCO COMPACTO DE PÁGINAS (visível quando fechado — mostra espessura física real) */}
      <mesh
        ref={closedBlockRef}
        name="book-closed-page-block"
        position={[pageWidth / 2 + 0.015, 0, 0]}
        material={pageBlockMat}
        castShadow
        receiveShadow
        onClick={(e) => {
          if (isClosed) {
            e.stopPropagation();
            onSpineClick();
          }
        }}
      >
        <boxGeometry
          args={[pageWidth - 0.02, pageHeight - 0.01, Math.max(0.06, blockThickness - 0.016)]}
        />
      </mesh>

      {/* BLOCOS DINÂMICOS DE PÁGINAS ABERTAS (espessura esquerda e direita variam conforme leitura) */}
      <mesh
        ref={leftBlockRef}
        name="book-open-left-block"
        position={[-(pageWidth / 2 + 0.012), 0, -blockThickness / 2 + 0.008]}
        material={pageBlockMat}
        receiveShadow
        visible={false}
      >
        <boxGeometry args={[pageWidth - 0.025, pageHeight - 0.02, 0.05]} />
      </mesh>

      <mesh
        ref={rightBlockRef}
        name="book-open-right-block"
        position={[pageWidth / 2 + 0.012, 0, -blockThickness / 2 + 0.008]}
        material={pageBlockMat}
        receiveShadow
        visible={false}
      >
        <boxGeometry args={[pageWidth - 0.025, pageHeight - 0.02, 0.05]} />
      </mesh>
    </group>
  );
}
