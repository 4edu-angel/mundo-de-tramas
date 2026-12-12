"use client";

import type { LayoutMode, PerformanceTier } from "@/types/book";

export interface PerformanceProfile {
  tier: PerformanceTier;
  dpr: [number, number];
  meshSegmentsX: number;
  meshSegmentsY: number;
  shadowMapSize: number;
  enableContactShadows: boolean;
  enableParticles: boolean;
  textureMaxWidth: number;
  anisotropy: number;
}

const PROFILES: Record<PerformanceTier, PerformanceProfile> = {
  high: {
    tier: "high",
    dpr: [1.5, 2.5],
    meshSegmentsX: 56,
    meshSegmentsY: 36,
    shadowMapSize: 2048,
    enableContactShadows: true,
    enableParticles: true,
    textureMaxWidth: 2048,
    anisotropy: 16,
  },
  medium: {
    tier: "medium",
    dpr: [1.25, 2],
    meshSegmentsX: 36,
    meshSegmentsY: 24,
    shadowMapSize: 1024,
    enableContactShadows: true,
    enableParticles: false,
    textureMaxWidth: 1792,
    anisotropy: 8,
  },
  low: {
    tier: "low",
    dpr: [1, 1.15],
    meshSegmentsX: 20,
    meshSegmentsY: 14,
    shadowMapSize: 512,
    enableContactShadows: false,
    enableParticles: false,
    textureMaxWidth: 1280,
    anisotropy: 4,
  },
};

export function getPerformanceProfile(tier: PerformanceTier): PerformanceProfile {
  return PROFILES[tier];
}

export function detectWebGL2Support(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (gl2) return true;
    const gl1 =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    return Boolean(gl1);
  } catch {
    return false;
  }
}

export function detectPerformanceTier(): PerformanceTier {
  if (typeof window === "undefined") return "high";

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const isSmallScreen = window.innerWidth < 768;

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (gl) {
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        const renderer = String(
          gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
        ).toLowerCase();
        if (
          renderer.includes("swiftshader") ||
          renderer.includes("llvmpipe") ||
          renderer.includes("software")
        ) {
          return "low";
        }
      }
    }
  } catch {
    // ignore
  }

  if (cores <= 2 || memory <= 2) return "low";
  if (isSmallScreen || cores <= 3 || memory <= 3) return "medium";
  return "high";
}

export function detectLayoutMode(width: number, height: number): LayoutMode {
  if (width < 768) return "mobile";
  if (width < 1100) {
    return width >= height ? "tablet-landscape" : "tablet-portrait";
  }
  return "desktop";
}

export function detectReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
