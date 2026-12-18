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
    { query: "Mana", expectedPages: [3, 4, 5, 7, 15] },
    { query: "Estamina", expectedPages: [2, 3, 4, 5, 6, 7, 15] },
    { query: "Constituição", expectedPages: [2, 3, 4, 5, 6, 7, 8, 12, 14] },
    { query: "Guerreiro", expectedPages: [3, 4, 5, 8, 11, 12] },
    { query: "Surto de Ação", expectedPages: [5] },
    { query: "Mestre da Guerra", expectedPages: [5] },
    { query: "Quebra de Guarda", expectedPages: [6] },
    { query: "Golpe Atordoante", expectedPages: [6] },
    { query: "Bárbaro", expectedPages: [4] },
    { query: "Lutador", expectedPages: [4] },
    { query: "Arcanista", expectedPages: [3, 12] },
    { query: "Ascensão", expectedPages: [7] },
    { query: "Talento", expectedPages: [7] },
    { query: "Perícias por Passos", expectedPages: [9] },
    { query: "Furtividade", expectedPages: [9, 10, 14] },
    { query: "Ataque mágico", expectedPages: [4, 8, 11] },
    { query: "Bloqueio", expectedPages: [4, 6, 12, 14] },
    { query: "Katana", expectedPages: [13] },
    { query: "Catalisadores arcanos", expectedPages: [13] },
    { query: "Brigandina", expectedPages: [14] },
    { query: "Escudo torre", expectedPages: [14] },
    { query: "Pontos de Domínio", expectedPages: [7, 15] },
    { query: "Despertar de Habilidade", expectedPages: [7] },
    { query: "Limite simultâneo", expectedPages: [15] },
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

    const noAccentTechniques = engine.search("Lista de Tecnicas Marciais");
    expect(noAccentTechniques[0]?.page.pageNumber).toBe(6);

    const noAccentResults = engine.search("Dominio de Magias");
    expect(noAccentResults[0]?.page.pageNumber).toBe(15);

    const noAccentSkills = engine.search("Pericias Disponiveis");
    expect(noAccentSkills[0]?.page.pageNumber).toBe(10);
  });
});
