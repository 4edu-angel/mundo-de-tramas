"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BookGeometryMetrics } from "@/types/book";
import { useBookStore } from "@/store/useBookStore";
import { getPerformanceProfile } from "@/engine/PerformanceManager";
import {
  createMedievalTableTextures,
  createSoftMoteTexture,
} from "@/engine/PageTextureManager";

interface LightingControllerProps {
  metrics: BookGeometryMetrics;
  pointerNdcRef: React.RefObject<{ x: number; y: number }>;
}

/**
 * LightingController — Iluminação cinematográfica PBR e mesa medieval de carvalho escuro.
 * Combina luz de vela viva com respiração orgânica, reflexo dourado reativo ao cursor na capa
 * fechada, tampo físico de carvalho envelhecido com sombras suaves e poeira dourada atmosférica.
 */
export function LightingController({
  metrics,
  pointerNdcRef,
}: LightingControllerProps) {
  const performanceTier = useBookStore((s) => s.performanceTier);
  const reducedMotion = useBookStore((s) => s.reducedMotion);
  const bookState = useBookStore((s) => s.bookState);
  const profile = getPerformanceProfile(performanceTier);

  const particlesRef = useRef<THREE.Points>(null);
  const candleLightRef = useRef<THREE.PointLight>(null);
  const glintLightRef = useRef<THREE.PointLight>(null);

  const [tableResources, setTableResources] = useState<{
    map: THREE.CanvasTexture;
    bumpMap: THREE.CanvasTexture;
    material: THREE.MeshStandardMaterial;
  } | null>(null);
  const [moteTexture, setMoteTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const textures = createMedievalTableTextures();
    const material = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.028,
      roughness: 0.86,
      metalness: 0.06,
    });
    setTableResources({ ...textures, material });

    return () => {
      material.dispose();
      textures.map.dispose();
      textures.bumpMap.dispose();
    };
  }, []);

  useEffect(() => {
    const tex = createSoftMoteTexture();
    setMoteTexture(tex);

    return () => {
      tex.dispose();
    };
  }, []);

  const particlePositions = useMemo(() => {
    const count = 42;
    const arr = new Float32Array(count * 3);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 9.5;
      arr[i * 3 + 1] = (rand() - 0.5) * 6.0;
      arr[i * 3 + 2] = -0.2 + rand() * 3.0;
    }
    return arr;
  }, []);

  const isClosed = bookState === "CLOSED" || bookState === "CLOSING";
  const tableZ = -(
    metrics.blockThickness / 2 +
    metrics.coverThickness +
    metrics.spineWidth * 0.56 +
    0.08
  );

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    // Luz de vela viva com oscilação de baixa frequência suave e imperceptível à leitura
    if (candleLightRef.current) {
      candleLightRef.current.intensity = reducedMotion
        ? 1.18
        : 1.18 + Math.sin(t * 2.1) * 0.045 + Math.sin(t * 5.3) * 0.025;
    }

    // Reflexo dourado reativo ao cursor sobre a capa fechada em alto relevo
    if (glintLightRef.current) {
      const pointer = pointerNdcRef.current;
      const targetX = (pointer?.x ?? 0) * 2.1;
      const targetY = (pointer?.y ?? 0) * 1.7;
      const damp = 1 - Math.exp(-8 * dt);

      glintLightRef.current.position.x = THREE.MathUtils.lerp(
        glintLightRef.current.position.x,
        targetX,
        damp
      );
      glintLightRef.current.position.y = THREE.MathUtils.lerp(
        glintLightRef.current.position.y,
        targetY,
        damp
      );
      glintLightRef.current.position.z = 2.3;

      const targetIntensity = isClosed ? (reducedMotion ? 0.95 : 1.55) : 0;
      glintLightRef.current.intensity = THREE.MathUtils.lerp(
        glintLightRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-7 * dt)
      );
    }

    // Partículas de poeira dourada flutuando suavemente sob a luz de vela
    if (particlesRef.current && !reducedMotion && profile.enableParticles) {
      particlesRef.current.rotation.y += dt * 0.015;
      particlesRef.current.position.y = Math.sin(t * 0.25) * 0.08;
    }
  });

  return (
    <>
      <color attach="background" args={["#090909"]} />
      <fog attach="fog" args={["#090909", 10.5, 22]} />

      {/* Luz ambiente quente controlada para preservar contraste cinematográfico */}
      <ambientLight intensity={0.38} color="#F3E2BE" />

      {/* Luz hemisférica: dourado quente vindo de cima, sombra profunda de madeira abaixo */}
      <hemisphereLight args={["#FFE9C4", "#1A120B", 0.48]} />

      {/* Luz principal direcional (key light quente) — destaca relevo dourado da capa e projeta sombra suave na mesa */}
      <directionalLight
        position={[-2.8, 4.4, 5.8]}
        intensity={isClosed ? 2.0 : 1.62}
        color="#FFF0D4"
        castShadow
        shadow-mapSize-width={profile.shadowMapSize}
        shadow-mapSize-height={profile.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-5.0}
        shadow-camera-right={5.0}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.015}
        shadow-radius={4}
      />

      {/* Luz de vela viva à esquerda superior criando um halo âmbar orgânico ao redor do grimório */}
      <pointLight
        ref={candleLightRef}
        position={[-3.1, 2.3, 3.0]}
        intensity={1.18}
        color="#FFBE6B"
        distance={14}
        decay={1}
      />

      {/* Reflexo dourado metálico reativo ao cursor quando a capa está fechada */}
      <pointLight
        ref={glintLightRef}
        position={[0, 0, 2.3]}
        intensity={0}
        color="#FFE8B0"
        distance={7.5}
        decay={1.4}
      />

      {/* Luz de preenchimento lateral direita (bronze suave) */}
      <directionalLight
        position={[4.2, -1.2, 3.8]}
        intensity={0.56}
        color="#D7B277"
      />

      {/* Rim light sutil superior para recortar a silhueta do couro negro contra o fundo #090909 */}
      <spotLight
        position={[0.4, 4.8, -2.6]}
        angle={0.7}
        penumbra={0.95}
        intensity={2.2}
        color="#B89551"
        distance={14}
      />

      {/* Ponto quente muito discreto próximo à base */}
      <pointLight
        position={[0, -2.5, 2.2]}
        intensity={0.3}
        color="#790D0D"
        distance={8}
      />

      {/* Mesa física medieval em carvalho escuro diretamente atrás/abaixo do grimório */}
      {tableResources && (
        <mesh
          name="medieval-oak-tabletop"
          position={[0, 0, tableZ]}
          material={tableResources.material}
          receiveShadow
        >
          <planeGeometry args={[18, 14]} />
        </mesh>
      )}

      {/* Partículas douradas suaves em brilho de vela (somente tier high sem reduced-motion) */}
      {profile.enableParticles && !reducedMotion && moteTexture && (
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particlePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={moteTexture}
            color="#F3E2BE"
            size={0.065}
            transparent
            opacity={0.34}
            alphaTest={0.01}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}
    </>
  );
}
