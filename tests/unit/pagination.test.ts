import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import {
  buildPhysicalSheets,
  buildSpreads,
  calculateBookMetrics,
  getIndexEntries,
  getPreloadPageNumbers,
  getPublishedPages,
  pageNumberToSpreadIndex,
} from "@/lib/pagination";
import type { BookManifest, BookPageData } from "@/types/book";

describe("Pagination & Data-Driven Book Geometry", () => {
  it("normalizes all 8 official pages in display order", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    expect(pages).toHaveLength(8);
    expect(pages[0].title).toBe("Índice Geral");
    expect(pages[1].title).toBe("Sistema de Perfis e Classes");
    expect(pages[2].title).toBe("Sistema de Aumento por Nível");
    expect(pages[3].title).toBe("Sistema de Atributos e Evolução");
    expect(pages[4].title).toBe("Atributos e Modificadores");
    expect(pages[5].title).toBe("Ataques por Passos");
    expect(pages[6].title).toBe("Domínio de Magias e Técnicas");
    expect(pages[7].kind).toBe("colophon");
  });

  it("pairs spreads matching the official layout (Page 01 left, Page 02 right)", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    const spreads = buildSpreads(pages);
    expect(spreads).toHaveLength(4);
    expect(spreads[0].leftPage?.pageNumber).toBe(1);
    expect(spreads[0].rightPage?.pageNumber).toBe(2);
    expect(spreads[3].leftPage?.pageNumber).toBe(7);
    expect(spreads[3].rightPage?.pageNumber).toBe(8);
  });

  it("builds physically coherent turnable sheets with independent front and back pages", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    const sheets = buildPhysicalSheets(pages);

    expect(sheets).toHaveLength(3);
    expect(sheets[0].frontPage.pageNumber).toBe(2);
    expect(sheets[0].backPage.pageNumber).toBe(3);
    expect(sheets[1].frontPage.pageNumber).toBe(4);
    expect(sheets[1].backPage.pageNumber).toBe(5);
    expect(sheets[2].frontPage.pageNumber).toBe(6);
    expect(sheets[2].backPage.pageNumber).toBe(7);
  });

  it("automatically recalculates thickness, spreads, and index when scaling to 100+ pages", () => {
    const basePages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    const baseMetrics = calculateBookMetrics(basePages);

    const extraPages: BookPageData[] = Array.from({ length: 112 }, (_, idx) => ({
      id: `extra-${idx + 9}`,
      pageNumber: idx + 9,
      title: `Capítulo Expandido ${idx + 9}`,
      chapter: `Expansão ${idx + 9}`,
      imagePath: null,
      description: "Página de teste para escalabilidade",
      keywords: ["teste"],
      displayOrder: idx + 9,
      status: idx === 5 ? "draft" : "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: "Conteúdo expandido",
    }));

    const largeManifest: BookManifest = {
      ...LIVRO_DE_REGRAS_MANIFEST,
      pages: [...LIVRO_DE_REGRAS_MANIFEST.pages, ...extraPages],
    };

    const published = getPublishedPages(largeManifest);
    // 8 iniciais + 111 publicadas (1 draft ignorada) = 119
    expect(published).toHaveLength(119);
    const largeMetrics = calculateBookMetrics(published);

    expect(largeMetrics.totalSpreads).toBe(60);
    expect(largeMetrics.blockThickness).toBeGreaterThan(baseMetrics.blockThickness);
    expect(largeMetrics.spineWidth).toBeGreaterThan(baseMetrics.spineWidth);
    expect(getIndexEntries(published)).toHaveLength(118);
  });

  it("maps page numbers to spread indices and bounded preload windows", () => {
    expect(pageNumberToSpreadIndex(1, 8)).toBe(0);
    expect(pageNumberToSpreadIndex(2, 8)).toBe(0);
    expect(pageNumberToSpreadIndex(5, 8)).toBe(2);
    expect(pageNumberToSpreadIndex(8, 8)).toBe(3);

    const preload = getPreloadPageNumbers(10, 200, 1);
    expect(preload).toEqual([19, 20, 21, 22, 23, 24]);
  });
});
