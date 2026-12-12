import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Mana", expectedPages: [2, 3, 6] },
    { query: "Estamina", expectedPages: [2, 3, 6] },
    { query: "Constituição", expectedPages: [2, 3, 4] },
    { query: "Guerreiro", expectedPages: [2, 4, 5] },
    { query: "Arcanista", expectedPages: [2] },
    { query: "Ataque mágico", expectedPages: [4, 5] },
    { query: "Pontos de Domínio", expectedPages: [3, 6] },
    { query: "Despertar de Habilidade", expectedPages: [3] },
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
    expect(noAccentResults[0]?.page.pageNumber).toBe(6);

    const noAccentAttr = engine.search("Constituicao");
    expect(noAccentAttr.length).toBeGreaterThan(0);
  });
});
