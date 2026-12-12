"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createPageCurlMaterial,
  createPageGeometry,
} from "@/engine/PageCurlEngine";

export interface PageMeshProps {
  name: string;
  pageWidth: number;
  pageHeight: number;
  segmentsX: number;
  segmentsY: number;
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
  zRight: number;
  zLeft: number;
  isIndexFront?: boolean;
  isIndexBack?: boolean;
  sharpenStrength?: number;
  visible?: boolean;
  materialRef: (mat: THREE.ShaderMaterial | null) => void;
}

/**
 * PageMesh — Malha tridimensional subdividida impulsionada pelos shaders GLSL da PageCurlEngine.
 * Recebe texturas independentes de frente e verso (sem espelhamento) e expõe o material
 * diretamente via ref para atualizações contínuas a 60 FPS sem re-renders React.
 */
export function PageMesh({
  name,
  pageWidth,
  pageHeight,
  segmentsX,
  segmentsY,
  frontTexture,
  backTexture,
  zRight,
  zLeft,
  isIndexFront = false,
  isIndexBack = false,
  sharpenStrength = 0.52,
  visible = true,
  materialRef,
}: PageMeshProps) {
  const geometry = useMemo(
    () => createPageGeometry(pageWidth, pageHeight, segmentsX, segmentsY),
    [pageWidth, pageHeight, segmentsX, segmentsY]
  );

  const material = useMemo(
    () =>
      createPageCurlMaterial({
        pageWidth,
        pageHeight,
        frontTexture,
        backTexture,
        zRight,
        zLeft,
        isIndexFront,
        isIndexBack,
        sharpenStrength,
      }),
    // Cria uma vez por dimensão; texturas e uniforms são atualizados via efeito abaixo
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pageWidth, pageHeight, isIndexFront, isIndexBack]
  );

  useEffect(() => {
    material.uniforms.uFrontMap.value = frontTexture;
    material.uniforms.uBackMap.value = backTexture;
    material.uniforms.uZRight.value = zRight;
    material.uniforms.uZLeft.value = zLeft;
    material.uniforms.uSharpenStrength.value = sharpenStrength;
    material.needsUpdate = true;
  }, [material, frontTexture, backTexture, zRight, zLeft, sharpenStrength]);

  useEffect(() => {
    materialRef(material);
    return () => {
      materialRef(null);
    };
  }, [material, materialRef]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh
      name={name}
      geometry={geometry}
      material={material}
      visible={visible}
      frustumCulled={false}
    />
  );
}
