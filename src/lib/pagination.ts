import type {
  BookGeometryMetrics,
  BookManifest,
  BookPageData,
  PhysicalSheet,
  SpreadPair,
} from "@/types/book";

/**
 * Retorna apenas as páginas publicadas ordenadas pelo displayOrder,
 * com numeração normalizada sequencialmente.
 */
export function getPublishedPages(manifest: BookManifest): BookPageData[] {
  return [...manifest.pages]
    .filter((p) => p.status === "published")
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((page, index) => ({
      ...page,
      pageNumber: index + 1,
    }));
}

/**
 * Agrupa páginas em spreads (2 páginas por abertura: esquerda ímpar, direita par),
 * seguindo a referência oficial do livro:
 * Spread 0: Página 01 (Índice) à esquerda | Página 02 (Perfis e Classes) à direita.
 */
export function buildSpreads(pages: BookPageData[]): SpreadPair[] {
  const spreads: SpreadPair[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    spreads.push({
      spreadIndex: spreads.length,
      leftPage: pages[i] ?? null,
      rightPage: pages[i + 1] ?? null,
    });
  }
  return spreads;
}

/**
 * Constrói as folhas físicas viráveis entre os spreads.
 *
 * Para N páginas (S = ceil(N/2) spreads):
 * - A página 1 repousa sobre a guarda esquerda da capa frontal aberta.
 * - Folha virável s (0 <= s < S - 1):
 *   - frontPage = spread[s].rightPage   (ex: s=0 -> Página 02)
 *   - backPage  = spread[s+1].leftPage  (ex: s=0 -> Página 03)
 * - A última página (spread[S-1].rightPage) repousa sobre a guarda interna da contracapa.
 *
 * Isso garante frente e verso fisicamente coerentes sem saltos ou espelhamentos,
 * escalando automaticamente de 8 até centenas de páginas.
 */
export function buildPhysicalSheets(pages: BookPageData[]): PhysicalSheet[] {
  const spreads = buildSpreads(pages);
  const sheets: PhysicalSheet[] = [];

  for (let s = 0; s < spreads.length - 1; s++) {
    const frontPage = spreads[s]?.rightPage;
    const backPage = spreads[s + 1]?.leftPage;
    if (frontPage && backPage) {
      sheets.push({
        sheetIndex: s,
        frontPage,
        backPage,
      });
    }
  }

  return sheets;
}

/**
 * Calcula as dimensões físicas 3D do livro com base na quantidade de páginas.
 * A espessura do bloco de páginas e da lombada recalcula-se automaticamente
 * quando novas páginas são adicionadas ao manifesto.
 */
export function calculateBookMetrics(pages: BookPageData[]): BookGeometryMetrics {
  const totalPublishedPages = Math.max(2, pages.length);
  const totalSpreads = Math.ceil(totalPublishedPages / 2);
  const turnableSheetsCount = Math.max(0, totalSpreads - 1);

  // Proporção fiel da capa oficial (788x1024 -> 0.7695)
  const coverWidth = 2.46;
  const coverHeight = 3.2;
  const coverThickness = 0.052;

  // Páginas internas acomodadas com margem de capa dura medieval (2.34/3.06 = 0.7647)
  const pageWidth = 2.34;
  const pageHeight = 3.06;

  // Espessura realista de cada folha, com teto confortável para livros de centenas de páginas
  const leafCount = Math.ceil(totalPublishedPages / 2);
  const rawBlockThickness = Math.max(0.14, leafCount * 0.011 + 0.12);
  const blockThickness = Math.min(0.68, rawBlockThickness);
  const pageThickness = blockThickness / Math.max(1, leafCount);
  const spineWidth = blockThickness + coverThickness * 2.15;

  return {
    coverWidth,
    coverHeight,
    coverThickness,
    pageWidth,
    pageHeight,
    pageThickness,
    blockThickness,
    spineWidth,
    totalPublishedPages,
    totalSpreads,
    turnableSheetsCount,
  };
}

/**
 * Converte um número de página (1-based) no índice do spread correspondente (0-based).
 */
export function pageNumberToSpreadIndex(
  pageNumber: number,
  totalPages: number
): number {
  const clamped = Math.max(1, Math.min(totalPages, Math.floor(pageNumber)));
  return Math.floor((clamped - 1) / 2);
}

/**
 * Retorna se uma página ocupa o lado esquerdo (ímpar) ou direito (par) no spread.
 */
export function getPageSide(pageNumber: number): "left" | "right" {
  return pageNumber % 2 === 1 ? "left" : "right";
}

/**
 * Retorna os índices de páginas que devem ser pré-carregados na memória de GPU
 * (spread atual + vizinhos imediatos para navegação sem engasgos mesmo com centenas de páginas).
 */
export function getPreloadPageNumbers(
  currentSpread: number,
  totalPages: number,
  spreadRadius = 2
): number[] {
  const totalSpreads = Math.ceil(totalPages / 2);
  const minSpread = Math.max(0, currentSpread - spreadRadius);
  const maxSpread = Math.min(totalSpreads - 1, currentSpread + spreadRadius);

  const pageNumbers: number[] = [];
  for (let s = minSpread; s <= maxSpread; s++) {
    const left = s * 2 + 1;
    const right = s * 2 + 2;
    if (left <= totalPages) pageNumbers.push(left);
    if (right <= totalPages) pageNumbers.push(right);
  }
  return pageNumbers;
}

/**
 * Retorna os capítulos listáveis no Índice Interativo.
 */
export function getIndexEntries(pages: BookPageData[]): BookPageData[] {
  return pages.filter((p) => p.kind !== "index");
}
