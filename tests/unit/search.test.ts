import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Mana", expectedPages: [2, 3, 7] },
    { query: "Estamina", expectedPages: [2, 3, 4] },
    { query: "Constituição", expectedPages: [2, 3, 4] },
    { query: "Guerreiro", expectedPages: [2, 3, 5, 6] },
    { query: "Arcanista", expectedPages: [2] },
    { query: "Ataque mágico", expectedPages: [5, 6] },
    { query: "Pontos de Domínio", expectedPages: [4, 7] },
    { query: "Despertar de Habilidade", expectedPages: [4] },
  ];

  for (const { query, expectedPages } of requiredQueries) {
    it(`finds relevant pages for "${query}"`, () => {
      const results = engine.search(query);
      expect(results.length).toBeGreaterThan(0);
      const foundNumbers = results.map((r) => r.page.pageNumber);
      expect(expectedPages.some((p) => foundNumbers.includes(p))).toBe(true);
    });
  }

  it("tolerates typos and missing Portuguese accents", () => {
    const typoResults = engine.search("Guereiro");
    expect(typoResults.length).toBeGreaterThan(0);

    const noAccentResults = engine.search("Dominio de Magias");
    expect(noAccentResults[0]?.page.pageNumber).toBe(7);

    const noAccentAttr = engine.search("Constituicao");
    expect(noAccentAttr.length).toBeGreaterThan(0);
  });
});
