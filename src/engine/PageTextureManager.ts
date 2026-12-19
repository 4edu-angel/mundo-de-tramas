"use client";

import * as THREE from "three";
import type { BookManifest, BookPageData, PerformanceTier } from "@/types/book";
import { getIndexEntries } from "@/lib/pagination";
import { withBasePath } from "@/lib/assetPath";
import { getPerformanceProfile } from "@/engine/PerformanceManager";

export interface IndexHitRegion {
  pageNumber: number;
  title: string;
  chapter: string;
  /** Coordenadas UV normalizadas (y=0 embaixo, y=1 no topo, padrão Three.js) */
  uvMinY: number;
  uvMaxY: number;
}

const CANVAS_ASPECT = 2.34 / 3.06; // 0.7647 — idêntico à página física 3D

function createOffscreenCanvas(
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  return { canvas, ctx };
}

function getCanvasSize(tier: PerformanceTier): { width: number; height: number } {
  const width = getPerformanceProfile(tier).textureMaxWidth;
  const height = Math.round(width / CANVAS_ASPECT);
  return { width, height };
}

/**
 * Desenha fundo de pergaminho medieval envelhecido (#F3E2BE) fiel às páginas oficiais.
 */
function paintParchmentBase(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    width * 0.12,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  grad.addColorStop(0, "#F7EBD1");
  grad.addColorStop(0.62, "#F3E2BE");
  grad.addColorStop(1, "#E5CD9F");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Grão orgânico sutil de papel antigo em 2 lotes rápidos de fillRect (determinístico)
  ctx.save();
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.fillStyle = "rgba(112, 81, 47, 0.026)";
  for (let i = 0; i < 475; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 1.6 + rand() * 4.4;
    const h = 1.4 + rand() * 3.4;
    ctx.fillRect(x, y, w, h);
  }

  ctx.fillStyle = "rgba(255, 250, 235, 0.032)";
  for (let i = 0; i < 475; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 1.6 + rand() * 4.2;
    const h = 1.4 + rand() * 3.2;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

/**
 * Desenha moldura medieval carmesim + dourado envelhecido com arabescos de canto
 * harmonizada com as 6 imagens oficiais de Mundo de Tramas.
 */
function paintMedievalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor = "#790D0D",
  goldColor = "#B89551"
): void {
  const padOuter = Math.round(width * 0.032);
  const padInner = Math.round(width * 0.042);

  ctx.save();
  // Borda externa na cor de destaque do tomo
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(2, width * 0.0032);
  ctx.strokeRect(
    padOuter,
    padOuter,
    width - padOuter * 2,
    height - padOuter * 2
  );

  // Filete interno metálico
  ctx.strokeStyle = goldColor;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = Math.max(1.2, width * 0.0014);
  ctx.strokeRect(
    padInner,
    padInner,
    width - padInner * 2,
    height - padInner * 2
  );
  ctx.globalAlpha = 1;

  // Cantoneiras ornamentais estilizadas nos 4 cantos
  const cornerLen = width * 0.068;
  const corners = [
    { x: padOuter, y: padOuter, sx: 1, sy: 1 },
    { x: width - padOuter, y: padOuter, sx: -1, sy: 1 },
    { x: padOuter, y: height - padOuter, sx: 1, sy: -1 },
    { x: width - padOuter, y: height - padOuter, sx: -1, sy: -1 },
  ];

  ctx.strokeStyle = accentColor;
  ctx.fillStyle = goldColor;
  ctx.lineWidth = Math.max(2, width * 0.0024);

  for (const c of corners) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx, c.sy);

    ctx.beginPath();
    ctx.moveTo(6, cornerLen);
    ctx.quadraticCurveTo(6, 6, cornerLen, 6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, cornerLen * 0.72);
    ctx.bezierCurveTo(14, 24, 24, 14, cornerLen * 0.72, 14);
    ctx.stroke();

    // Pequena voluta e losango dourado no vértice
    ctx.beginPath();
    ctx.arc(22, 22, width * 0.008, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(18, 12);
    ctx.lineTo(12, 18);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();
}

function toRomanNumeral(num: number): string {
  const numerals: ReadonlyArray<readonly [number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rem = Math.max(1, Math.floor(num));
  let out = "";
  for (const [val, sym] of numerals) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

/**
 * Desenha divisor medieval com losango central.
 */
function paintDiamondDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfWidth: number,
  scale: number,
  accentColor = "#790D0D"
): void {
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.5, 2 * scale);

  const dSize = 9 * scale;
  ctx.beginPath();
  ctx.moveTo(centerX - halfWidth, y);
  ctx.lineTo(centerX - dSize * 1.8, y);
  ctx.moveTo(centerX + dSize * 1.8, y);
  ctx.lineTo(centerX + halfWidth, y);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(centerX, y - dSize);
  ctx.lineTo(centerX + dSize, y);
  ctx.lineTo(centerX, y + dSize);
  ctx.lineTo(centerX - dSize, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#F3E2BE";
  ctx.beginPath();
  ctx.moveTo(centerX, y - dSize * 0.42);
  ctx.lineTo(centerX + dSize * 0.42, y);
  ctx.lineTo(centerX, y + dSize * 0.42);
  ctx.lineTo(centerX - dSize * 0.42, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Gera a textura HD da Página 01 — Índice Geral e retorna também as regiões UV clicáveis.
 */
export function renderIndexPageCanvas(
  manifest: BookManifest,
  pages: BookPageData[],
  tier: PerformanceTier
): { canvas: HTMLCanvasElement; hitRegions: IndexHitRegion[] } {
  const { width, height } = getCanvasSize(tier);
  const { canvas, ctx } = createOffscreenCanvas(width, height);
  const s = width / 1024;

  const accentColor = manifest.theme.imperialRed || "#790D0D";
  const goldColor = manifest.theme.agedGold || "#B89551";
  const bronzeColor = manifest.theme.darkBronze || "#70512F";

  paintParchmentBase(ctx, width, height);
  paintMedievalFrame(ctx, width, height, accentColor, goldColor);

  // Cabeçalho medieval usando Cinzel + EB Garamond carregados localmente
  const displayFont = '"Cinzel", Georgia, "Times New Roman", serif';
  const bodyFont = '"EB Garamond", Georgia, "Times New Roman", serif';

  ctx.textAlign = "center";
  ctx.fillStyle = bronzeColor;
  ctx.font = `600 ${Math.round(21 * s)}px ${displayFont}`;
  ctx.fillText(manifest.title, width / 2, 114 * s);

  ctx.fillStyle = accentColor;
  ctx.font = `700 ${Math.round(62 * s)}px ${displayFont}`;
  ctx.fillText("Índice Geral", width / 2, 182 * s);

  ctx.fillStyle = "#3A2212";
  ctx.font = `italic 500 ${Math.round(28 * s)}px ${bodyFont}`;
  ctx.fillText(
    `${manifest.subtitle} — Selecione um capítulo para consultar`,
    width / 2,
    226 * s
  );

  paintDiamondDivider(ctx, width / 2, 260 * s, width * 0.36, s, accentColor);

  // Caixa de cabeçalho da tabela de capítulos
  const marginX = width * 0.082;
  const contentWidth = width - marginX * 2;
  const headerY = 294 * s;
  const headerH = 54 * s;

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(marginX, headerY, contentWidth, headerH, 10 * s);
  ctx.fill();

  ctx.fillStyle = "#F7EBD1";
  ctx.font = `700 ${Math.round(22 * s)}px ${displayFont}`;
  ctx.textAlign = "left";
  ctx.fillText("CAPÍTULOS E SISTEMAS", marginX + 24 * s, headerY + 35 * s);
  ctx.textAlign = "right";
  ctx.fillText("PÁGINA", marginX + contentWidth - 24 * s, headerY + 35 * s);

  // Lista dinâmica dos capítulos a partir do manifesto (com escala adaptativa elegante para 13–22 capítulos)
  const entries = getIndexEntries(pages);
  const visibleEntries = entries.slice(0, 22);
  const isDenseList = visibleEntries.length >= 16;
  const listTop = headerY + headerH + (isDenseList ? 12 * s : 16 * s);
  const listBottom = height - (isDenseList ? 156 * s : 178 * s);
  const availableH = Math.max(300 * s, listBottom - listTop);
  const rowHeight = Math.min(118 * s, availableH / Math.max(1, visibleEntries.length));
  const densityScale = Math.min(1, rowHeight / (92 * s));

  const hitRegions: IndexHitRegion[] = [];

  visibleEntries.forEach((entry, idx) => {
    const rowTop = listTop + idx * rowHeight;
    const rowMid = rowTop + rowHeight * 0.5;
    const roman = toRomanNumeral(idx + 1);
    const showDesc = rowHeight >= 66 * s;
    const rowPadY = rowHeight < 52 * s ? 2.4 * s : 3.5 * s;
    const compactFontScale =
      visibleEntries.length > 18 ? 0.74 : visibleEntries.length >= 16 ? 0.79 : 0.85;

    // Fundo suave alternado estilo pergaminho
    ctx.fillStyle =
      idx % 2 === 0 ? "rgba(184, 149, 81, 0.10)" : "rgba(112, 81, 47, 0.04)";
    ctx.strokeStyle = "rgba(121, 13, 13, 0.24)";
    ctx.lineWidth = Math.max(1, 1.4 * s);
    ctx.beginPath();
    ctx.roundRect(
      marginX,
      rowTop + rowPadY,
      contentWidth,
      rowHeight - rowPadY * 2,
      rowHeight < 52 * s ? 6 * s : 8 * s
    );
    ctx.fill();
    ctx.stroke();

    // Emblema romano
    const badgeW = 68 * s * Math.max(0.72, densityScale);
    const badgeH = Math.min(rowHeight - rowPadY * 2 - 6 * s, 40 * s * Math.max(0.72, densityScale));
    const badgeX = marginX + contentWidth - badgeW - 16 * s;

    ctx.fillStyle = accentColor;
    ctx.textAlign = "left";
    ctx.font = `700 ${Math.round((showDesc ? 21 : 22) * s * Math.max(compactFontScale - 0.03, densityScale))}px ${displayFont}`;
    ctx.fillText(
      `${roman}.`,
      marginX + 18 * s,
      showDesc
        ? rowMid - 6 * s * densityScale
        : rowMid + 6.5 * s * Math.max(compactFontScale, densityScale)
    );

    if (showDesc) {
      const maxTitleW = contentWidth - 196 * s;
      ctx.fillStyle = "#1D0E08";
      ctx.font = `700 ${Math.round(25 * s * Math.max(0.78, densityScale))}px ${displayFont}`;
      ctx.fillText(
        entry.title,
        marginX + 94 * s,
        rowMid - 6 * s * densityScale,
        maxTitleW
      );

      ctx.fillStyle = "#4A2E1A";
      ctx.font = `italic 500 ${Math.round(19.5 * s * Math.max(0.76, densityScale))}px ${bodyFont}`;
      const shortDesc =
        entry.description.length > 62
          ? `${entry.description.slice(0, 60)}…`
          : entry.description;
      ctx.fillText(
        shortDesc,
        marginX + 94 * s,
        rowMid + 21 * s * Math.max(0.76, densityScale),
        maxTitleW
      );
    } else {
      // Layout editorial de 1 linha ultra-nítido (12–22 capítulos): Título em destaque + rótulo da seção
      const sectionTag = entry.section ?? "";
      const sectionReserve = sectionTag ? 185 * s : 0;
      const maxTitleW = badgeX - (marginX + 98 * s) - sectionReserve - 14 * s;

      ctx.fillStyle = "#1D0E08";
      ctx.font = `700 ${Math.round(23.5 * s * Math.max(compactFontScale, densityScale))}px ${displayFont}`;
      ctx.fillText(
        entry.title,
        marginX + 98 * s,
        rowMid + 7 * s * Math.max(compactFontScale, densityScale),
        Math.max(240 * s, maxTitleW)
      );

      if (sectionTag) {
        ctx.fillStyle = bronzeColor;
        ctx.textAlign = "right";
        ctx.font = `italic 500 ${Math.round(18.5 * s * Math.max(compactFontScale - 0.03, densityScale))}px ${bodyFont}`;
        ctx.fillText(
          sectionTag,
          badgeX - 18 * s,
          rowMid + 6 * s * Math.max(compactFontScale - 0.03, densityScale),
          178 * s
        );
      }
    }

    // Badge do número da página
    const badgeY = rowMid - badgeH / 2;

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6 * s);
    ctx.fill();

    ctx.fillStyle = "#F7EBD1";
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.round(23 * s * Math.max(0.72, densityScale))}px ${displayFont}`;
    ctx.fillText(
      String(entry.pageNumber).padStart(2, "0"),
      badgeX + badgeW / 2,
      rowMid + 7.2 * s * Math.max(0.72, densityScale)
    );

    // Converter Y do Canvas (0 no topo) para UV do Three.js (0 embaixo, 1 no topo)
    const uvMaxY = 1 - (rowTop + rowPadY) / height;
    const uvMinY = 1 - (rowTop + rowHeight - rowPadY) / height;
    hitRegions.push({
      pageNumber: entry.pageNumber,
      title: entry.title,
      chapter: entry.chapter,
      uvMinY,
      uvMaxY,
    });
  });

  // Nota de rodapé
  const footerBoxY = height - (isDenseList ? 144 * s : 164 * s);
  const footerBoxH = isDenseList ? 56 * s : 74 * s;
  ctx.fillStyle = "rgba(184, 149, 81, 0.16)";
  ctx.strokeStyle = "#790D0D";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.beginPath();
  ctx.roundRect(marginX, footerBoxY, contentWidth, footerBoxH, 10 * s);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#5A1912";
  ctx.font = `italic 600 ${Math.round(17.5 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(
    "Clique em um capítulo acima ou arraste o canto das folhas para folhear.",
    width / 2,
    footerBoxY + footerBoxH * 0.58
  );

  // Número da página no rodapé
  ctx.fillStyle = "#70512F";
  ctx.font = `600 ${Math.round(20 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText("— 01 —", width / 2, height - 56 * s);

  return { canvas, hitRegions };
}

/**
 * Gera a textura HD da Página 08 — Página Final Ornamentada (Colofão Medieval).
 */
export function renderColophonPageCanvas(
  manifest: BookManifest,
  totalPages: number,
  tier: PerformanceTier
): HTMLCanvasElement {
  const { width, height } = getCanvasSize(tier);
  const { canvas, ctx } = createOffscreenCanvas(width, height);
  const s = width / 1024;

  const accentColor = manifest.theme.imperialRed || "#790D0D";
  const goldColor = manifest.theme.agedGold || "#B89551";
  const bronzeColor = manifest.theme.darkBronze || "#70512F";
  const displayFont = '"Cinzel", Georgia, "Times New Roman", serif';
  const bodyFont = '"EB Garamond", Georgia, "Times New Roman", serif';

  paintParchmentBase(ctx, width, height);
  paintMedievalFrame(ctx, width, height, accentColor, goldColor);

  // Emblema solar ornamental no centro superior (harmonizado com a encadernação do tomo)
  const cx = width / 2;
  const cy = height * 0.34;
  const outerR = 148 * s;
  const innerR = 78 * s;

  ctx.save();
  ctx.translate(cx, cy);

  const rays = 16;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const rTip = i % 2 === 0 ? outerR : outerR * 0.78;
    const spread = (Math.PI / rays) * 0.48;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - spread) * innerR, Math.sin(angle - spread) * innerR);
    ctx.lineTo(Math.cos(angle) * rTip, Math.sin(angle) * rTip);
    ctx.lineTo(Math.cos(angle + spread) * innerR, Math.sin(angle + spread) * innerR);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? goldColor : accentColor;
    ctx.fill();
    ctx.strokeStyle = bronzeColor;
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.fillStyle = "#F3E2BE";
  ctx.fill();
  ctx.lineWidth = 5 * s;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.74, 0, Math.PI * 2);
  ctx.lineWidth = 2.5 * s;
  ctx.strokeStyle = goldColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = accentColor;
  ctx.fill();
  ctx.restore();

  // Títulos e Colofão em Cinzel + EB Garamond
  ctx.textAlign = "center";
  ctx.fillStyle = accentColor;
  ctx.font = `700 ${Math.round(50 * s)}px ${displayFont}`;
  ctx.fillText(manifest.title, cx, height * 0.56);

  ctx.fillStyle = bronzeColor;
  ctx.font = `600 ${Math.round(26 * s)}px ${displayFont}`;
  ctx.fillText(manifest.subtitle, cx, height * 0.605);

  paintDiamondDivider(ctx, cx, height * 0.64, width * 0.3, s, accentColor);

  ctx.fillStyle = "#3E2616";
  ctx.font = `italic ${Math.round(25 * s)}px ${bodyFont}`;
  ctx.fillText(`Fim de ${manifest.title}`, cx, height * 0.7);
  ctx.fillText(
    `${manifest.edition} · Versão das Regras ${manifest.ruleVersion}`,
    cx,
    height * 0.74
  );

  // Quadro de preservação da biblioteca
  const boxW = width * 0.74;
  const boxX = (width - boxW) / 2;
  const boxY = height * 0.785;
  ctx.fillStyle = "rgba(184, 149, 81, 0.14)";
  ctx.strokeStyle = "rgba(121, 13, 13, 0.45)";
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, 96 * s, 10 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#4A2C1A";
  ctx.font = `${Math.round(19 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(
    "Biblioteca Digital de Mundo de Tramas",
    cx,
    boxY + 38 * s
  );
  ctx.fillStyle = "#70512F";
  ctx.font = `italic ${Math.round(17 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(
    "Preparado para receber novos capítulos, bestiários, grimórios e tomos.",
    cx,
    boxY + 70 * s
  );

  ctx.fillStyle = "#70512F";
  ctx.font = `600 ${Math.round(20 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(
    `— ${String(totalPages).padStart(2, "0")} —`,
    cx,
    height - 56 * s
  );

  return canvas;
}

/**
 * Compõe uma imagem oficial de regra sobre uma folha de pergaminho preservando
 * 100% da resolução relativa, proporção e legibilidade (zero esticamento, zero corte).
 */
async function renderOfficialImagePageCanvas(
  imagePath: string,
  tier: PerformanceTier
): Promise<HTMLCanvasElement> {
  const { width, height } = getCanvasSize(tier);
  const { canvas, ctx } = createOffscreenCanvas(width, height);

  paintParchmentBase(ctx, width, height);

  const resolvedPath = withBasePath(imagePath);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.decoding = "async";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load page image: ${resolvedPath}`));
    el.src = resolvedPath;
  });

  // Margem mínima de respiro (0.5%) + contain puro preservando 100% da resolução e proporção original
  const safePadX = width * 0.005;
  const safePadY = height * 0.005;
  const availW = width - safePadX * 2;
  const availH = height - safePadY * 2;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = availW / availH;

  let drawW = availW;
  let drawH = availH;
  if (imgRatio > boxRatio) {
    drawW = availW;
    drawH = availW / imgRatio;
  } else {
    drawH = availH;
    drawW = availH * imgRatio;
  }

  const drawX = (width - drawW) / 2;
  const drawY = (height - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  // Moldura finíssima sutil quando há margens de pergaminho extras (ex: páginas 2:3)
  if (Math.abs(imgRatio - boxRatio) > 0.04) {
    ctx.strokeStyle = "rgba(121, 13, 13, 0.22)";
    ctx.lineWidth = Math.max(1.2, width * 0.0014);
    ctx.strokeRect(
      width * 0.018,
      height * 0.014,
      width * 0.964,
      height * 0.972
    );
  }

  return canvas;
}

/**
 * Cria textura de placeholder de pergaminho enquanto a imagem HD carrega.
 */
export function createParchmentPlaceholderTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createOffscreenCanvas(512, 670);
  paintParchmentBase(ctx, 512, 670);
  paintMedievalFrame(ctx, 512, 670);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Gera mapas PBR complementares (bump, roughness, metalness) a partir da capa oficial
 * SEM alterar um único pixel da imagem original de albedo.
 */
export async function createCoverPBRTextures(coverUrl: string): Promise<{
  map: THREE.Texture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
}> {
  const resolvedCover = withBasePath(coverUrl);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.decoding = "async";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load cover: ${resolvedCover}`));
    el.src = resolvedCover;
  });

  const w = img.naturalWidth;
  const h = img.naturalHeight;

  const { canvas: albedoCanvas, ctx: aCtx } = createOffscreenCanvas(w, h);
  aCtx.drawImage(img, 0, 0, w, h);

  const srcData = aCtx.getImageData(0, 0, w, h).data;

  const { canvas: bumpCanvas, ctx: bCtx } = createOffscreenCanvas(w, h);
  const bImg = bCtx.createImageData(w, h);

  const { canvas: roughCanvas, ctx: rCtx } = createOffscreenCanvas(w, h);
  const rImg = rCtx.createImageData(w, h);

  const { canvas: metalCanvas, ctx: mCtx } = createOffscreenCanvas(w, h);
  const mImg = mCtx.createImageData(w, h);

  for (let i = 0; i < srcData.length; i += 4) {
    const r = srcData[i];
    const g = srcData[i + 1];
    const b = srcData[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    // Detecta ornamentos dourados quentes (alta luminância e R > B)
    const warmth = Math.max(0, (r - b) / 255);
    const goldMask = Math.min(1, Math.max(0, (luma - 52) / 140) * (0.45 + warmth * 1.4));

    const bumpVal = Math.min(255, Math.round(luma * 1.15));
    const roughVal = Math.round((1 - goldMask * 0.65) * 222); // couro fosco (~0.87), ouro (~0.30)
    const metalVal = Math.round(goldMask * 204); // couro ~0.0, ouro metálico ~0.80

    bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = bumpVal;
    bImg.data[i + 3] = 255;

    rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = roughVal;
    rImg.data[i + 3] = 255;

    mImg.data[i] = mImg.data[i + 1] = mImg.data[i + 2] = metalVal;
    mImg.data[i + 3] = 255;
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  mCtx.putImageData(mImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.needsUpdate = true;

  return { map, bumpMap, roughnessMap, metalnessMap };
}

/**
 * Cria textura de bordas empilhadas de folhas de pergaminho para o bloco 3D interno.
 */
export function createPageBlockEdgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createOffscreenCanvas(256, 512);

  ctx.fillStyle = "#DECAA1";
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 2) {
    const shade = 198 + Math.round(Math.sin(x * 1.7) * 16 + Math.cos(x * 0.43) * 12);
    ctx.fillStyle = `rgb(${shade + 18}, ${shade + 2}, ${shade - 26})`;
    ctx.fillRect(x, 0, 1.5, 512);
  }

  // Leve envelhecimento nas pontas
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(112, 81, 47, 0.28)");
  grad.addColorStop(0.08, "rgba(112, 81, 47, 0.0)");
  grad.addColorStop(0.92, "rgba(112, 81, 47, 0.0)");
  grad.addColorStop(1, "rgba(112, 81, 47, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cria textura de couro escuro medieval com relevo sutil para lombada e contracapa.
 */
export function createLeatherTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const { canvas: mapCanvas, ctx: mCtx } = createOffscreenCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = createOffscreenCanvas(size, size);

  // Base neutra quente para que material.color defina o tom exato do couro sem escurecer para preto absoluto
  mCtx.fillStyle = "#B8AEA2";
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  let seed = 9187;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Lotes agrupados de grão orgânico de couro curtido (poros escuros + cristas claras)
  const mapShades = ["#8F8478", "#A59B8E", "#C8BFB3", "#D8CFC3"];
  const bumpShades = ["#585858", "#6F6F6F", "#9A9A9A", "#B6B6B6"];
  for (let b = 0; b < mapShades.length; b++) {
    mCtx.fillStyle = mapShades[b];
    bCtx.fillStyle = bumpShades[b];
    for (let i = 0; i < 820; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 1.8 + rand() * 4.4;
      const h = 1.6 + rand() * 3.8;
      mCtx.fillRect(x, y, w, h);
      bCtx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Gera texturas 1024x1024 de tampo medieval de carvalho escuro envelhecido (#211710)
 * com tábuas orgânicas, fibras de madeira, pátina antiga e vinheta radial limpa para #090909.
 */
export function createMedievalTableTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const { canvas: mapCanvas, ctx: mCtx } = createOffscreenCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = createOffscreenCanvas(size, size);

  let seed = 7331;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Base quente de carvalho/mogno escuro
  mCtx.fillStyle = "#211710";
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // 7 tábuas horizontais com variações sutis de tonalidade e juntas chanfradas
  const plankHeights = [138, 152, 144, 156, 142, 148, 144];
  const plankColors = [
    "#1E140E",
    "#241911",
    "#20160F",
    "#261B12",
    "#1F150E",
    "#231810",
    "#1D140D",
  ];

  let currentY = 0;
  for (let p = 0; p < plankHeights.length; p++) {
    const h = p === plankHeights.length - 1 ? size - currentY : plankHeights[p];
    mCtx.fillStyle = plankColors[p % plankColors.length];
    mCtx.fillRect(0, currentY, size, h);

    // Gradiente vertical sutil por tábua para sensação de madeira polida à mão
    const plankGrad = mCtx.createLinearGradient(0, currentY, 0, currentY + h);
    plankGrad.addColorStop(0, "rgba(10, 6, 4, 0.24)");
    plankGrad.addColorStop(0.12, "rgba(68, 46, 28, 0.06)");
    plankGrad.addColorStop(0.5, "rgba(92, 64, 38, 0.04)");
    plankGrad.addColorStop(0.88, "rgba(12, 8, 5, 0.08)");
    plankGrad.addColorStop(1, "rgba(8, 5, 3, 0.28)");
    mCtx.fillStyle = plankGrad;
    mCtx.fillRect(0, currentY, size, h);

    // Fibras orgânicas horizontais de carvalho
    const fiberCount = 34;
    for (let f = 0; f < fiberCount; f++) {
      const fy = currentY + 4 + rand() * (h - 8);
      const amp = 1.5 + rand() * 5.2;
      const freq = 0.004 + rand() * 0.008;
      const phase = rand() * Math.PI * 2;
      const isDark = rand() > 0.36;

      mCtx.strokeStyle = isDark
        ? `rgba(11, 7, 4, ${0.12 + rand() * 0.16})`
        : `rgba(82, 56, 34, ${0.07 + rand() * 0.09})`;
      mCtx.lineWidth = 0.8 + rand() * 2.2;
      mCtx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const yOff = Math.sin(x * freq + phase) * amp;
        if (x === 0) mCtx.moveTo(x, fy + yOff);
        else mCtx.lineTo(x, fy + yOff);
      }
      mCtx.stroke();

      bCtx.strokeStyle = isDark ? "rgba(92, 92, 92, 0.42)" : "rgba(164, 164, 164, 0.34)";
      bCtx.lineWidth = mCtx.lineWidth;
      bCtx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const yOff = Math.sin(x * freq + phase) * amp;
        if (x === 0) bCtx.moveTo(x, fy + yOff);
        else bCtx.lineTo(x, fy + yOff);
      }
      bCtx.stroke();
    }

    // Estrias finas agrupadas (poros da madeira)
    mCtx.fillStyle = "rgba(12, 7, 4, 0.14)";
    bCtx.fillStyle = "rgba(104, 104, 104, 0.28)";
    for (let s = 0; s < 140; s++) {
      const sx = rand() * size;
      const sy = currentY + 3 + rand() * (h - 6);
      const sw = 12 + rand() * 44;
      const sh = 1 + rand() * 1.4;
      mCtx.fillRect(sx, sy, sw, sh);
      bCtx.fillRect(sx, sy, sw, sh);
    }

    // Pequeno nó de madeira orgânico ocasional
    if (rand() > 0.35) {
      const kx = 140 + rand() * (size - 280);
      const ky = currentY + h * (0.28 + rand() * 0.44);
      const krx = 18 + rand() * 26;
      const kry = 5 + rand() * 7;
      for (let ring = 3; ring >= 1; ring--) {
        const scale = ring / 3;
        mCtx.strokeStyle = `rgba(12, 8, 5, ${0.14 + (3 - ring) * 0.05})`;
        mCtx.lineWidth = 1.4;
        mCtx.beginPath();
        mCtx.ellipse(kx, ky, krx * scale, kry * scale, 0, 0, Math.PI * 2);
        mCtx.stroke();

        bCtx.strokeStyle = "rgba(86, 86, 86, 0.38)";
        bCtx.lineWidth = 1.4;
        bCtx.beginPath();
        bCtx.ellipse(kx, ky, krx * scale, kry * scale, 0, 0, Math.PI * 2);
        bCtx.stroke();
      }
    }

    // Junta chanfrada entre tábuas
    if (p > 0) {
      mCtx.fillStyle = "rgba(7, 4, 2, 0.72)";
      mCtx.fillRect(0, currentY - 1.5, size, 3.2);
      mCtx.fillStyle = "rgba(96, 68, 40, 0.12)";
      mCtx.fillRect(0, currentY + 2, size, 1.4);

      bCtx.fillStyle = "#2C2C2C";
      bCtx.fillRect(0, currentY - 1.5, size, 3.2);
      bCtx.fillStyle = "#9C9C9C";
      bCtx.fillRect(0, currentY + 2, size, 1.4);
    }

    currentY += h;
  }

  // Pátina antiga sutil no centro onde o grimório repousa
  const patinaGrad = mCtx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.38
  );
  patinaGrad.addColorStop(0, "rgba(116, 82, 46, 0.14)");
  patinaGrad.addColorStop(0.55, "rgba(86, 58, 32, 0.06)");
  patinaGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  mCtx.fillStyle = patinaGrad;
  mCtx.fillRect(0, 0, size, size);

  // Vinheta radial suave fundindo todas as bordas perfeitamente ao fundo #090909
  const vignette = mCtx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.14,
    size * 0.5,
    size * 0.5,
    size * 0.49
  );
  vignette.addColorStop(0, "rgba(9, 9, 9, 0)");
  vignette.addColorStop(0.46, "rgba(9, 9, 9, 0.14)");
  vignette.addColorStop(0.72, "rgba(9, 9, 9, 0.62)");
  vignette.addColorStop(0.9, "rgba(9, 9, 9, 0.94)");
  vignette.addColorStop(1, "rgba(9, 9, 9, 1)");
  mCtx.fillStyle = vignette;
  mCtx.fillRect(0, 0, size, size);

  // Suaviza também o relevo nas bordas externas para evitar brilho especular na junção com o fundo
  const bumpFade = bCtx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.28,
    size * 0.5,
    size * 0.5,
    size * 0.49
  );
  bumpFade.addColorStop(0, "rgba(128, 128, 128, 0)");
  bumpFade.addColorStop(0.75, "rgba(128, 128, 128, 0.65)");
  bumpFade.addColorStop(1, "rgba(128, 128, 128, 1)");
  bCtx.fillStyle = bumpFade;
  bCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Cria sprite circular 64x64 de brilho dourado suave para partículas atmosféricas de vela.
 */
export function createSoftMoteTexture(): THREE.CanvasTexture {
  const size = 64;
  const { canvas, ctx } = createOffscreenCanvas(size, size);
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(243, 226, 190, 1)");
  grad.addColorStop(0.4, "rgba(184, 149, 81, 0.45)");
  grad.addColorStop(0.78, "rgba(184, 149, 81, 0.1)");
  grad.addColorStop(1, "rgba(184, 149, 81, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PageTextureManager — Cache sob demanda, pré-carregamento de vizinhos e descarte
 * automático de texturas distantes para suportar centenas de páginas sem vazamento de GPU.
 */
export class PageTextureManager {
  private cache = new Map<string, THREE.CanvasTexture>();
  private loading = new Map<string, Promise<THREE.CanvasTexture>>();
  private pinnedKeys = new Set<string>();
  private placeholder: THREE.CanvasTexture;
  private placeholderDisposed = false;
  private indexHitRegions: IndexHitRegion[] = [];
  private tier: PerformanceTier;
  private maxAnisotropy: number;
  private maxCachedTextures = 18;
  private isDisposed = false;
  private generation = 0;

  constructor(tier: PerformanceTier, gpuMaxAnisotropy = 16) {
    this.tier = tier;
    this.maxAnisotropy = Math.min(
      getPerformanceProfile(tier).anisotropy,
      Math.max(1, gpuMaxAnisotropy)
    );
    this.placeholder = createParchmentPlaceholderTexture();
  }

  public resetForMount(): void {
    this.isDisposed = false;
    if (this.placeholderDisposed) {
      this.placeholder = createParchmentPlaceholderTexture();
      this.placeholderDisposed = false;
    }
  }

  public clearIndexHitRegions(): void {
    this.indexHitRegions = [];
  }

  public setGpuMaxAnisotropy(gpuMax: number): void {
    const next = Math.min(
      getPerformanceProfile(this.tier).anisotropy,
      Math.max(1, gpuMax)
    );
    if (next === this.maxAnisotropy) return;
    this.maxAnisotropy = next;
    for (const tex of this.cache.values()) {
      tex.anisotropy = next;
      tex.needsUpdate = true;
    }
  }

  private keyFor(bookId: string, pageNumber: number): string {
    return `${bookId}:${pageNumber}`;
  }

  public getPlaceholder(): THREE.CanvasTexture {
    if (this.placeholderDisposed) {
      this.placeholder = createParchmentPlaceholderTexture();
      this.placeholderDisposed = false;
    }
    return this.placeholder;
  }

  public getIndexHitRegions(): IndexHitRegion[] {
    return this.indexHitRegions;
  }

  public getCached(bookId: string, pageNumber: number): THREE.CanvasTexture | null {
    return this.cache.get(this.keyFor(bookId, pageNumber)) ?? null;
  }

  public async loadPageTexture(
    manifest: BookManifest,
    pages: BookPageData[],
    pageNumber: number
  ): Promise<THREE.CanvasTexture> {
    this.isDisposed = false;
    const cacheKey = this.keyFor(manifest.id, pageNumber);
    const existing = this.cache.get(cacheKey);
    if (existing) {
      this.cache.delete(cacheKey);
      this.cache.set(cacheKey, existing);
      return existing;
    }

    const inflight = this.loading.get(cacheKey);
    if (inflight) return inflight;

    const page = pages.find((p) => p.pageNumber === pageNumber);
    if (!page) return this.getPlaceholder();

    const taskGen = this.generation;
    const task = (async () => {
      try {
        if (typeof document !== "undefined" && document.fonts?.ready) {
          await document.fonts.ready;
        }
        let canvas: HTMLCanvasElement;
        if (page.kind === "index") {
          const rendered = renderIndexPageCanvas(manifest, pages, this.tier);
          canvas = rendered.canvas;
          this.indexHitRegions = rendered.hitRegions;
        } else if (page.kind === "colophon" || !page.imagePath) {
          canvas = renderColophonPageCanvas(manifest, pages.length, this.tier);
        } else {
          canvas = await renderOfficialImagePageCanvas(page.imagePath, this.tier);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = this.maxAnisotropy;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;

        // Se o gerenciador foi descartado durante o await, descarta a textura órfã imediatamente
        if (taskGen !== this.generation || this.isDisposed) {
          texture.dispose();
          return this.getPlaceholder();
        }

        // Enforce teto LRU de VRAM sem que a Página 1 fixada no início do Map bloqueie a remoção
        while (this.cache.size >= this.maxCachedTextures) {
          let evicted = false;
          for (const candidateKey of this.cache.keys()) {
            if (
              candidateKey !== cacheKey &&
              !candidateKey.endsWith(":1") &&
              !this.pinnedKeys.has(candidateKey)
            ) {
              const oldTex = this.cache.get(candidateKey);
              oldTex?.dispose();
              this.cache.delete(candidateKey);
              evicted = true;
              break;
            }
          }
          if (!evicted) break;
        }

        this.cache.set(cacheKey, texture);
        return texture;
      } finally {
        this.loading.delete(cacheKey);
      }
    })();

    this.loading.set(cacheKey, task);
    return task;
  }

  /**
   * Pré-carrega páginas próximas e descarta texturas distantes quando ultrapassa o limite de VRAM.
   */
  public preloadAndPrune(
    manifest: BookManifest,
    pages: BookPageData[],
    keepPageNumbers: number[]
  ): void {
    const keepKeys = new Set(
      keepPageNumbers.map((num) => this.keyFor(manifest.id, num))
    );
    keepKeys.add(this.keyFor(manifest.id, 1));
    const lastPageNumber = pages[pages.length - 1]?.pageNumber;
    if (lastPageNumber !== undefined) {
      keepKeys.add(this.keyFor(manifest.id, lastPageNumber));
    }
    this.pinnedKeys = keepKeys;

    for (const num of keepPageNumbers) {
      void this.loadPageTexture(manifest, pages, num).catch(() => {});
    }

    if (this.cache.size > this.maxCachedTextures) {
      for (const [key, tex] of this.cache.entries()) {
        if (!keepKeys.has(key)) {
          tex.dispose();
          this.cache.delete(key);
        }
      }
    }
  }

  public disposeAll(): void {
    this.generation += 1;
    this.isDisposed = true;
    for (const tex of this.cache.values()) {
      tex.dispose();
    }
    this.cache.clear();
    this.loading.clear();
    this.pinnedKeys.clear();
    this.indexHitRegions = [];
    if (!this.placeholderDisposed) {
      this.placeholder.dispose();
      this.placeholderDisposed = true;
    }
  }
}
