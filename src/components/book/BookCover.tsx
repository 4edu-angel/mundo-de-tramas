"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import type { BookGeometryMetrics, BookManifest } from "@/types/book";
import {
  createCoverPBRTextures,
  createLeatherTextures,
} from "@/engine/PageTextureManager";

interface BookCoverProps {
  manifest: BookManifest;
  metrics: BookGeometryMetrics;
  frontCoverPivotRef: React.RefObject<THREE.Group | null>;
  isClosed: boolean;
  onCoverClick: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * Cria uma cantoneira medieval em L chanfrada (latão envelhecido) para o canto (+X, +Y).
 * O vértice externo fica em (0, 0) e os braços se estendem em -X e -Y, permitindo
 * espelhamento no canto inferior via rotação de Math.PI em X (preservando normais externas).
 */
function createBeveledLCornerGeometry(
  totalDepth: number,
  armLength = 0.24,
  armWidth = 0.044,
  innerMiter = 0.022
): THREE.ExtrudeGeometry {
  const bevel = 0.004;
  const extrudeDepth = Math.max(0.004, totalDepth - bevel * 2);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-armLength, 0);
  shape.lineTo(-armLength, -armWidth);
  shape.lineTo(-(armWidth + innerMiter), -armWidth);
  shape.lineTo(-armWidth, -(armWidth + innerMiter));
  shape.lineTo(-armWidth, -armLength);
  shape.lineTo(0, -armLength);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geom.translate(0, 0, -extrudeDepth / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * BookCover — Capa frontal rígida oficial (preservando integralmente a arte PNG/JPG fornecida)
 * com mapas PBR (bump, roughness, metalness) derivados da própria imagem, contracapa rígida
 * em couro escuro, guardas internas aquecidas (#231811) com filetes dourados e cantoneiras
 * chanfradas em L nos 4 cantos externos do grimório aberto.
 */
export function BookCover({
  manifest,
  metrics,
  frontCoverPivotRef,
  isClosed,
  onCoverClick,
  onHoverChange,
}: BookCoverProps) {
  const [coverPbr, setCoverPbr] = useState<{
    map: THREE.Texture;
    bumpMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
    metalnessMap: THREE.CanvasTexture;
  } | null>(null);

  const [leather, setLeather] = useState<{
    map: THREE.CanvasTexture;
    bumpMap: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setCoverPbr(null);
    createCoverPBRTextures(manifest.coverImage)
      .then((textures) => {
        if (!active) {
          textures.map.dispose();
          textures.bumpMap.dispose();
          textures.roughnessMap.dispose();
          textures.metalnessMap.dispose();
          return;
        }
        setCoverPbr(textures);
      })
      .catch(() => {
        if (active) setCoverPbr(null);
      });

    return () => {
      active = false;
    };
  }, [manifest.coverImage]);

  useEffect(() => {
    return () => {
      if (coverPbr) {
        coverPbr.map.dispose();
        coverPbr.bumpMap.dispose();
        coverPbr.roughnessMap.dispose();
        coverPbr.metalnessMap.dispose();
      }
    };
  }, [coverPbr]);

  useEffect(() => {
    const tex = createLeatherTextures();
    setLeather(tex);
    return () => {
      tex.map.dispose();
      tex.bumpMap.dispose();
    };
  }, []);

  const { coverWidth, coverHeight, coverThickness, blockThickness } = metrics;
  const frontZ = blockThickness / 2 + coverThickness / 2;
  const backZ = -(blockThickness / 2 + coverThickness / 2);

  const leatherColor = manifest.theme.leatherColor || "#15120F";
  const metalColor = manifest.theme.metalColor || manifest.theme.agedGold || "#B89551";

  const [frontMaterials, setFrontMaterials] = useState<
    THREE.MeshStandardMaterial[] | null
  >(null);
  const [backMaterials, setBackMaterials] = useState<
    THREE.MeshStandardMaterial[] | null
  >(null);
  const [trimMaterials, setTrimMaterials] = useState<{
    goldTrimMaterial: THREE.MeshStandardMaterial;
    innerToolingMaterial: THREE.MeshStandardMaterial;
  } | null>(null);
  const [cornerGeometries, setCornerGeometries] = useState<{
    backCornerGeometry: THREE.ExtrudeGeometry;
    frontCornerGeometry: THREE.ExtrudeGeometry;
  } | null>(null);

  // Materiais das 6 faces da capa frontal (BoxGeometry order: +X, -X, +Y, -Y, +Z front, -Z inner)
  useEffect(() => {
    if (!leather) return;

    const leatherEdge = new THREE.MeshStandardMaterial({
      color: leatherColor,
      map: leather.map,
      bumpMap: leather.bumpMap,
      bumpScale: 0.012,
      roughness: 0.78,
      metalness: 0.16,
    });

    const goldEdge = new THREE.MeshStandardMaterial({
      color: manifest.theme.darkBronze || "#70512F",
      roughness: 0.46,
      metalness: 0.64,
    });

    const frontFace = new THREE.MeshStandardMaterial({
      color: coverPbr ? "#FFFFFF" : leatherColor,
      map: coverPbr?.map ?? null,
      bumpMap: coverPbr?.bumpMap ?? null,
      bumpScale: 0.022,
      roughnessMap: coverPbr?.roughnessMap ?? null,
      roughness: 0.92,
      metalnessMap: coverPbr?.metalnessMap ?? null,
      metalness: coverPbr ? 0.85 : 0.14,
    });

    // Guarda interna aquecida em couro antigo (#231811) claramente legível ao redor do pergaminho
    const innerEndpaper = new THREE.MeshStandardMaterial({
      color: "#231811",
      map: leather.map,
      bumpMap: leather.bumpMap,
      bumpScale: 0.014,
      roughness: 0.84,
      metalness: 0.08,
    });

    const mats = [
      goldEdge, // +X outer edge
      leatherEdge, // -X spine side
      leatherEdge, // +Y top edge
      leatherEdge, // -Y bottom edge
      frontFace, // +Z official front cover (100% preservada)
      innerEndpaper, // -Z inner front endpaper
    ];

    setFrontMaterials(mats);
    return () => {
      new Set(mats).forEach((m) => m.dispose());
    };
  }, [coverPbr, leather, leatherColor, manifest.theme.darkBronze]);

  useEffect(() => {
    if (!leather) return;

    const leatherDark = new THREE.MeshStandardMaterial({
      color: leatherColor,
      map: leather.map,
      bumpMap: leather.bumpMap,
      bumpScale: 0.015,
      roughness: 0.82,
      metalness: 0.1,
    });

    const innerEndpaper = new THREE.MeshStandardMaterial({
      color: "#231811",
      map: leather.map,
      bumpMap: leather.bumpMap,
      bumpScale: 0.014,
      roughness: 0.84,
      metalness: 0.08,
    });

    const mats = [
      leatherDark,
      leatherDark,
      leatherDark,
      leatherDark,
      innerEndpaper, // +Z inner back endpaper
      leatherDark, // -Z outer back cover
    ];

    setBackMaterials(mats);
    return () => {
      new Set(mats).forEach((m) => m.dispose());
    };
  }, [leather, leatherColor]);

  useEffect(() => {
    const goldTrimMaterial = new THREE.MeshStandardMaterial({
      color: metalColor,
      roughness: 0.34,
      metalness: 0.82,
    });
    const innerToolingMaterial = new THREE.MeshStandardMaterial({
      color: "#B89551",
      roughness: 0.34,
      metalness: 0.78,
    });

    setTrimMaterials({ goldTrimMaterial, innerToolingMaterial });
    return () => {
      goldTrimMaterial.dispose();
      innerToolingMaterial.dispose();
    };
  }, [metalColor]);

  useEffect(() => {
    const backCornerGeometry = createBeveledLCornerGeometry(coverThickness + 0.006);
    // Na capa frontal, o chanfro se projeta na face interna (-Z) sem sobrepor as rosetas da arte frontal (+Z)
    const frontCornerGeometry = createBeveledLCornerGeometry(coverThickness);

    setCornerGeometries({ backCornerGeometry, frontCornerGeometry });
    return () => {
      backCornerGeometry.dispose();
      frontCornerGeometry.dispose();
    };
  }, [coverThickness]);

  const handleClick = (e: { stopPropagation: () => void }) => {
    if (isClosed) {
      e.stopPropagation();
      onCoverClick();
    }
  };

  // Medidas dos filetes dourados internos (encaixados na moldura de couro exposta ao redor das páginas)
  const railW = 0.014;
  const railDepth = 0.004;
  const insetY = 0.034;
  const insetOuterX = 0.04;
  const insetSpineX = 0.036;
  const horizRailSpan = coverWidth - insetOuterX - insetSpineX + railW;
  const horizRailCenterX = (insetSpineX + (coverWidth - insetOuterX)) / 2;
  const vertRailSpan = coverHeight - insetY * 2;
  const frontInnerZ = frontZ - coverThickness / 2 - 0.002;
  const backInnerZ = backZ + coverThickness / 2 + 0.002;

  const renderInnerToolingRails = (zPos: number, keyPrefix: string) => {
    if (!trimMaterials) return null;
    return (
      <group name={`${keyPrefix}-inner-tooling`}>
        {/* Filete superior */}
        <mesh
          position={[horizRailCenterX, coverHeight / 2 - insetY, zPos]}
          material={trimMaterials.innerToolingMaterial}
        >
          <boxGeometry args={[horizRailSpan, railW, railDepth]} />
        </mesh>
        {/* Filete inferior */}
        <mesh
          position={[horizRailCenterX, -(coverHeight / 2 - insetY), zPos]}
          material={trimMaterials.innerToolingMaterial}
        >
          <boxGeometry args={[horizRailSpan, railW, railDepth]} />
        </mesh>
        {/* Filete vertical externo (+X) */}
        <mesh
          position={[coverWidth - insetOuterX, 0, zPos]}
          material={trimMaterials.innerToolingMaterial}
        >
          <boxGeometry args={[railW, vertRailSpan, railDepth]} />
        </mesh>
        {/* Filete vertical interno junto à lombada */}
        <mesh
          position={[insetSpineX, 0, zPos]}
          material={trimMaterials.innerToolingMaterial}
        >
          <boxGeometry args={[railW, vertRailSpan, railDepth]} />
        </mesh>
      </group>
    );
  };

  return (
    <group>
      {/* CAPA FRONTAL RÍGIDA — gira em torno do eixo físico da lombada (0, 0, 0) */}
      <group ref={frontCoverPivotRef} name="front-cover-pivot">
        {frontMaterials && (
          <mesh
            name="book-front-cover"
            position={[coverWidth / 2, 0, frontZ]}
            material={frontMaterials}
            castShadow
            receiveShadow
            onClick={handleClick}
            onPointerOver={(e) => {
              if (!isClosed) return;
              e.stopPropagation();
              onHoverChange?.(true);
            }}
            onPointerOut={() => {
              if (!isClosed) return;
              onHoverChange?.(false);
            }}
          >
            <boxGeometry args={[coverWidth, coverHeight, coverThickness]} />
          </mesh>
        )}

        {/* Filetes dourados internos na face -Z da capa frontal (visíveis à esquerda quando aberta) */}
        {renderInnerToolingRails(frontInnerZ, "front-cover")}

        {/* Cantoneiras chanfradas em L de latão envelhecido nos cantos +X (viram cantos -X externos quando abertos) */}
        {cornerGeometries &&
          trimMaterials &&
          [1, -1].map((ySign) => (
            <mesh
              key={`corner-front-${ySign}`}
              name={`front-brass-corner-${ySign > 0 ? "top" : "bottom"}`}
              geometry={cornerGeometries.frontCornerGeometry}
              material={trimMaterials.goldTrimMaterial}
              position={[
                coverWidth + 0.002,
                ySign * (coverHeight / 2 + 0.002),
                frontZ - 0.003,
              ]}
              rotation={[ySign > 0 ? 0 : Math.PI, 0, 0]}
              castShadow
              receiveShadow
            />
          ))}
      </group>

      {/* CONTRACAPA RÍGIDA — repousa fixa na base direita */}
      <group name="book-back-cover-group">
        {backMaterials && (
          <mesh
            name="book-back-cover"
            position={[coverWidth / 2, 0, backZ]}
            material={backMaterials}
            castShadow
            receiveShadow
            onClick={handleClick}
          >
            <boxGeometry args={[coverWidth, coverHeight, coverThickness]} />
          </mesh>
        )}

        {/* Filetes dourados internos na face +Z da contracapa */}
        {renderInnerToolingRails(backInnerZ, "back-cover")}

        {/* Cantoneiras chanfradas em L de latão envelhecido nos cantos externos +X da contracapa */}
        {cornerGeometries &&
          trimMaterials &&
          [1, -1].map((ySign) => (
            <mesh
              key={`corner-back-${ySign}`}
              name={`back-brass-corner-${ySign > 0 ? "top" : "bottom"}`}
              geometry={cornerGeometries.backCornerGeometry}
              material={trimMaterials.goldTrimMaterial}
              position={[
                coverWidth + 0.002,
                ySign * (coverHeight / 2 + 0.002),
                backZ,
              ]}
              rotation={[ySign > 0 ? 0 : Math.PI, 0, 0]}
              castShadow
              receiveShadow
            />
          ))}
      </group>
    </group>
  );
}
