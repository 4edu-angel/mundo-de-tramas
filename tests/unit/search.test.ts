import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Draconato", expectedPages: [2, 15] },
    { query: "Mãos da Forja", expectedPages: [2] },
    { query: "Mana", expectedPages: [3, 4, 5, 6, 7, 13] },
    { query: "Estamina", expectedPages: [2, 3, 4, 5, 6, 7, 13, 14] },
    { query: "Constituição", expectedPages: [2, 3, 4, 5, 6, 7, 8, 12, 14] },
    { query: "Guerreiro", expectedPages: [3, 4, 5, 8, 15] },
    { query: "Surto de Ação", expectedPages: [5] },
    { query: "Mestre da Guerra", expectedPages: [5] },
    { query: "Fúria Primitiva", expectedPages: [6] },
    { query: "Fôlego Selvagem", expectedPages: [6] },
    { query: "Força Brutal", expectedPages: [6] },
    { query: "Bárbaro", expectedPages: [4, 6, 15] },
    { query: "Lutador", expectedPages: [4, 15] },
    { query: "Arcanista", expectedPages: [3, 15] },
    { query: "Ascensão", expectedPages: [7] },
    { query: "Talento", expectedPages: [7] },
    { query: "Perícias por Passos", expectedPages: [9] },
    { query: "Furtividade", expectedPages: [9, 10, 12] },
    { query: "Ataque mágico", expectedPages: [4, 8] },
    { query: "Bloqueio", expectedPages: [4, 12, 14] },
    { query: "Katana", expectedPages: [11] },
    { query: "Catalisadores arcanos", expectedPages: [11] },
    { query: "Brigandina", expectedPages: [12] },
    { query: "Escudo torre", expectedPages: [12] },
    { query: "Pontos de Domínio", expectedPages: [7, 13] },
    { query: "Despertar de Habilidade", expectedPages: [7] },
    { query: "Limite simultâneo", expectedPages: [13] },
    { query: "Quebra de Guarda", expectedPages: [14] },
    { query: "Golpe Atordoante", expectedPages: [14] },
    { query: "Dado de Pavor", expectedPages: [15] },
    { query: "Sanidade Máxima", expectedPages: [15] },
    { query: "Vencer o Pavor", expectedPages: [15] },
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

    const noAccentBarbaro = engine.search("Furia Primitiva");
    expect(noAccentBarbaro[0]?.page.pageNumber).toBe(6);

    const noAccentTechniques = engine.search("Lista de Tecnicas Marciais");
    expect(noAccentTechniques[0]?.page.pageNumber).toBe(14);

    const noAccentSanity = engine.search("Sistema de Sanidade");
    expect(noAccentSanity[0]?.page.pageNumber).toBe(15);

    const noAccentResults = engine.search("Dominio de Magias");
    expect(noAccentResults[0]?.page.pageNumber).toBe(13);

    const noAccentSkills = engine.search("Pericias Disponiveis");
    expect(noAccentSkills[0]?.page.pageNumber).toBe(10);
  });
});
