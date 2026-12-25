import { describe, expect, it } from "vitest";
import { LIVRO_DE_REGRAS_MANIFEST } from "@/data/books/livro-de-regras";
import { getPublishedPages } from "@/lib/pagination";
import { RuleSearchEngine } from "@/lib/search";

describe("RuleSearchEngine (Fuse.js over faithful rule transcriptions)", () => {
  const pages = getPublishedPages(LIVRO_DE_REGRAS_MANIFEST);
  const engine = new RuleSearchEngine(pages);

  const requiredQueries: Array<{ query: string; expectedPages: number[] }> = [
    { query: "Draconato", expectedPages: [2, 11, 17] },
    { query: "Mãos da Forja", expectedPages: [2] },
    { query: "Mana", expectedPages: [3, 4, 5, 6, 7, 15, 18] },
    { query: "Estamina", expectedPages: [2, 3, 4, 5, 6, 7, 15, 16, 18] },
    { query: "Constituição", expectedPages: [2, 3, 4, 5, 6, 7, 8, 12, 14, 16, 18] },
    { query: "Guerreiro", expectedPages: [3, 4, 5, 8, 11, 12, 17] },
    { query: "Feiticeiro", expectedPages: [3, 8, 11, 17] },
    { query: "Surto de Ação", expectedPages: [5] },
    { query: "Mestre da Guerra", expectedPages: [5] },
    { query: "Fúria Primitiva", expectedPages: [6] },
    { query: "Fôlego Selvagem", expectedPages: [6] },
    { query: "Força Brutal", expectedPages: [6] },
    { query: "Bárbaro", expectedPages: [3, 4, 6, 11, 17] },
    { query: "Lutador", expectedPages: [3, 4, 11, 17] },
    { query: "Arcanista", expectedPages: [3, 11, 17] },
    { query: "Ascensão", expectedPages: [7] },
    { query: "Talento", expectedPages: [7] },
    { query: "Sistema de Perícias", expectedPages: [9] },
    { query: "Pontaria", expectedPages: [3, 4, 9, 10, 11, 12, 18] },
    { query: "Luta", expectedPages: [3, 4, 9, 10, 11, 12, 18] },
    { query: "Furtividade", expectedPages: [9, 10, 11, 14] },
    { query: "Tabela de Proficiências", expectedPages: [11] },
    { query: "Dado padrão 1d12", expectedPages: [7, 9, 12, 18] },
    { query: "Bloqueio", expectedPages: [4, 12, 14, 16, 18] },
    { query: "Katana", expectedPages: [13] },
    { query: "Catalisadores arcanos", expectedPages: [13] },
    { query: "Brigandina", expectedPages: [14] },
    { query: "Escudo torre", expectedPages: [14] },
    { query: "Pontos de Domínio", expectedPages: [7, 15] },
    { query: "Despertar de Habilidade", expectedPages: [7] },
    { query: "Limite simultâneo", expectedPages: [15] },
    { query: "Quebra de Guarda", expectedPages: [16] },
    { query: "Golpe Atordoante", expectedPages: [16] },
    { query: "Dado de Pavor", expectedPages: [17] },
    { query: "Sanidade Máxima", expectedPages: [17] },
    { query: "Vencer o Pavor", expectedPages: [17] },
    { query: "Ficha de Personagem", expectedPages: [18] },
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

    const noAccentProf = engine.search("Tabela de Proficiencias");
    expect(noAccentProf[0]?.page.pageNumber).toBe(11);

    const noAccentCombat = engine.search("Sistema de Ataque e Defesa");
    expect(noAccentCombat[0]?.page.pageNumber).toBe(12);

    const noAccentTechniques = engine.search("Lista de Tecnicas Marciais");
    expect(noAccentTechniques[0]?.page.pageNumber).toBe(16);

    const noAccentSanity = engine.search("Sistema de Sanidade");
    expect(noAccentSanity[0]?.page.pageNumber).toBe(17);

    const noAccentResults = engine.search("Dominio de Magias");
    expect(noAccentResults[0]?.page.pageNumber).toBe(15);

    const noAccentSkills = engine.search("Pericias Disponiveis");
    expect(noAccentSkills[0]?.page.pageNumber).toBe(10);
  });
});
