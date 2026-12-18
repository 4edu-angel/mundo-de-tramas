import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Mana", expectedPages: [2, 3, 11] },
    { query: "Estamina", expectedPages: [2, 3, 11] },
    { query: "Constituição", expectedPages: [2, 3, 4, 8, 10] },
    { query: "Guerreiro", expectedPages: [2, 4, 7, 8] },
    { query: "Arcanista", expectedPages: [2, 8] },
    { query: "Ataque mágico", expectedPages: [4, 7] },
    { query: "Pontos de Domínio", expectedPages: [3, 11] },
    { query: "Despertar de Habilidade", expectedPages: [3] },
    // Novas páginas: Perícias, Defesa, Armas, Armaduras & Escudos
    { query: "Perícias por Passos", expectedPages: [5] },
    { query: "Furtividade", expectedPages: [5, 6, 10] },
    { query: "Bloqueio", expectedPages: [8, 10] },
    { query: "Katana", expectedPages: [9] },
    { query: "Catalisadores arcanos", expectedPages: [9] },
    { query: "Brigandina", expectedPages: [10] },
    { query: "Escudo torre", expectedPages: [10] },
    { query: "Ascensão", expectedPages: [3] },
    { query: "Talento", expectedPages: [3] },
    { query: "Limite simultâneo", expectedPages: [11] },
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
    expect(noAccentResults[0]?.page.pageNumber).toBe(11);

    const noAccentAttr = engine.search("Constituicao");
    expect(noAccentAttr.length).toBeGreaterThan(0);

    const noAccentSkills = engine.search("Pericias Disponiveis");
    expect(noAccentSkills[0]?.page.pageNumber).toBe(6);
  });
});
