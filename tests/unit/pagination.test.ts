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
  it("normalizes all 19 official pages in organized display order", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    expect(pages).toHaveLength(19);
    expect(pages[0].title).toBe("Índice Geral");
    expect(pages[1].title).toBe("Sistema de Raças");
    expect(pages[2].title).toBe("Sistema de Perfis e Classes");
    expect(pages[3].title).toBe("Perfil: Combatente");
    expect(pages[4].title).toBe("Classe: Guerreiro");
    expect(pages[5].title).toBe("Classe: Bárbaro");
    expect(pages[6].title).toBe("Sistema de Atributos e Evolução");
    expect(pages[7].title).toBe("Atributos e Modificadores");
    expect(pages[8].title).toBe("Sistema de Perícias");
    expect(pages[9].title).toBe("Perícias Disponíveis");
    expect(pages[10].title).toBe("Tabela de Proficiências");
    expect(pages[11].title).toBe("Sistema de Ataque e Defesa");
    expect(pages[12].title).toBe("Sistema de Armas");
    expect(pages[13].title).toBe("Armaduras e Escudos");
    expect(pages[14].title).toBe("Domínio de Magias e Técnicas");
    expect(pages[15].title).toBe("Lista de Técnicas Marciais");
    expect(pages[16].title).toBe("Sistema de Sanidade");
    expect(pages[17].title).toBe("Ficha de Personagem");
    expect(pages[18].kind).toBe("colophon");
  });

  it("pairs 10 thematic spreads matching the official layout (Page 01-02 through 19)", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    const spreads = buildSpreads(pages);
    expect(spreads).toHaveLength(10);
    expect(spreads[0].leftPage?.title).toBe("Índice Geral");
    expect(spreads[0].rightPage?.title).toBe("Sistema de Raças");
    expect(spreads[1].leftPage?.title).toBe("Sistema de Perfis e Classes");
    expect(spreads[1].rightPage?.title).toBe("Perfil: Combatente");
    expect(spreads[2].leftPage?.title).toBe("Classe: Guerreiro");
    expect(spreads[2].rightPage?.title).toBe("Classe: Bárbaro");
    expect(spreads[4].leftPage?.title).toBe("Sistema de Perícias");
    expect(spreads[4].rightPage?.title).toBe("Perícias Disponíveis");
    expect(spreads[5].leftPage?.title).toBe("Tabela de Proficiências");
    expect(spreads[5].rightPage?.title).toBe("Sistema de Ataque e Defesa");
    expect(spreads[6].leftPage?.title).toBe("Sistema de Armas");
    expect(spreads[6].rightPage?.title).toBe("Armaduras e Escudos");
    expect(spreads[7].leftPage?.title).toBe("Domínio de Magias e Técnicas");
    expect(spreads[7].rightPage?.title).toBe("Lista de Técnicas Marciais");
    expect(spreads[8].leftPage?.title).toBe("Sistema de Sanidade");
    expect(spreads[8].rightPage?.title).toBe("Ficha de Personagem");
    expect(spreads[9].leftPage?.pageNumber).toBe(19);
    expect(spreads[9].rightPage).toBeNull();
  });

  it("builds physically coherent turnable sheets with independent front and back pages", () => {
    const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
    const sheets = buildPhysicalSheets(pages);

    expect(sheets).toHaveLength(9);
    expect(sheets[0].frontPage.pageNumber).toBe(2);
    expect(sheets[0].backPage.pageNumber).toBe(3);
    expect(sheets[5].frontPage.pageNumber).toBe(12);
    expect(sheets[5].backPage.pageNumber).toBe(13);
    expect(sheets[8].frontPage.pageNumber).toBe(18);
    expect(sheets[8].backPage.pageNumber).toBe(19);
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
    // 19 iniciais + 111 publicadas (1 draft ignorada) = 130
    expect(published).toHaveLength(130);
    const largeMetrics = calculateBookMetrics(published);

    expect(largeMetrics.totalSpreads).toBe(65);
    expect(largeMetrics.blockThickness).toBeGreaterThan(baseMetrics.blockThickness);
    expect(largeMetrics.spineWidth).toBeGreaterThan(baseMetrics.spineWidth);
    expect(getIndexEntries(published)).toHaveLength(129);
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
