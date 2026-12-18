import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Draconato", expectedPages: [2] },
    { query: "Mãos da Forja", expectedPages: [2] },
    { query: "Mana", expectedPages: [3, 4, 5, 13] },
    { query: "Estamina", expectedPages: [2, 3, 4, 5, 13] },
    { query: "Constituição", expectedPages: [2, 3, 4, 5, 6, 10, 12] },
    { query: "Guerreiro", expectedPages: [3, 4, 6, 9, 10] },
    { query: "Bárbaro", expectedPages: [4] },
    { query: "Lutador", expectedPages: [4] },
    { query: "Arcanista", expectedPages: [3, 10] },
    { query: "Ascensão", expectedPages: [5] },
    { query: "Talento", expectedPages: [5] },
    { query: "Perícias por Passos", expectedPages: [7] },
    { query: "Furtividade", expectedPages: [7, 8, 12] },
    { query: "Ataque mágico", expectedPages: [4, 6, 9] },
    { query: "Bloqueio", expectedPages: [4, 10, 12] },
    { query: "Katana", expectedPages: [11] },
    { query: "Catalisadores arcanos", expectedPages: [11] },
    { query: "Brigandina", expectedPages: [12] },
    { query: "Escudo torre", expectedPages: [12] },
    { query: "Pontos de Domínio", expectedPages: [5, 13] },
    { query: "Despertar de Habilidade", expectedPages: [5] },
    { query: "Limite simultâneo", expectedPages: [13] },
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

    const noAccentRaces = engine.search("Sistema de Racas");
    expect(noAccentRaces[0]?.page.pageNumber).toBe(2);

    const noAccentResults = engine.search("Dominio de Magias");
    expect(noAccentResults[0]?.page.pageNumber).toBe(13);

    const noAccentSkills = engine.search("Pericias Disponiveis");
    expect(noAccentSkills[0]?.page.pageNumber).toBe(8);
  });
});
