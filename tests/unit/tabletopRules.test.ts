import { describe, expect, it } from "vitest";
import {
  OFFICIAL_CLASSES,
  calculateCharacterProgression,
  getStepDie,
  rollDie,
} from "@/lib/tabletopRules";

describe("Mundo de Tramas — Escala de Passos e Calculadora Oficial (v2.0)", () => {
  it("computes official dice step progression including +1 steps above 1d12", () => {
    expect(getStepDie(1).notation).toBe("1d4");
    expect(getStepDie(2).notation).toBe("1d6");
    expect(getStepDie(3).notation).toBe("1d8");
    expect(getStepDie(4).notation).toBe("1d10");
    expect(getStepDie(5).notation).toBe("1d12");
    expect(getStepDie(6).notation).toBe("1d12+1");
    expect(getStepDie(7).notation).toBe("1d12+2");
  });

  it("matches all 18 official classes unified with Sistema de Perfis e Classes v2.0", () => {
    expect(OFFICIAL_CLASSES).toHaveLength(18);
    expect(OFFICIAL_CLASSES.find((c) => c.id === "feiticeiro")?.name).toBe("Feiticeiro");

    const guerreiro = calculateCharacterProgression("guerreiro", 1, 0, 0);
    expect(guerreiro.vida.initial).toBe(15);
    expect(guerreiro.estamina.initial).toBe(16);
    expect(guerreiro.mana.initial).toBe(7);

    const barbaro = calculateCharacterProgression("barbaro", 1, 0, 0);
    expect(barbaro.vida.initial).toBe(16);
    expect(barbaro.estamina.initial).toBe(14);
    expect(barbaro.mana.initial).toBe(6);

    const lutador = calculateCharacterProgression("lutador", 1, 0, 0);
    expect(lutador.vida.initial).toBe(15);
    expect(lutador.estamina.initial).toBe(15);
  });

  it("applies resource die step increases at levels 4, 9, 14, and 19", () => {
    const lvl2 = calculateCharacterProgression("guerreiro", 2, 0, 0);
    expect(lvl2.tierLabel).toBe("Níveis 1–3");
    expect(lvl2.vida.formulaSummary).toBe("1d8 + 3");
    expect(lvl2.estamina.formulaSummary).toBe("1d6 + 4");
    expect(lvl2.mana.formulaSummary).toBe("1d4 + 1");

    const lvl4 = calculateCharacterProgression("guerreiro", 4, 2, 1);
    expect(lvl4.tierLabel).toBe("Níveis 4–8");
    expect(lvl4.vida.dieNotation).toBe("1d10");
    expect(lvl4.vida.formulaSummary).toBe("1d10 + 5");
    expect(lvl4.estamina.formulaSummary).toBe("1d8 + 6");
    expect(lvl4.mana.formulaSummary).toBe("1d6 + 2");

    const arcanistLvl14 = calculateCharacterProgression("mago", 14, 1, 3);
    expect(arcanistLvl14.tierLabel).toBe("Níveis 14–18");
    expect(arcanistLvl14.mana.dieNotation).toBe("1d12+1");
    expect(arcanistLvl14.vida.dieNotation).toBe("1d12");

    const arcanistLvl19 = calculateCharacterProgression("mago", 19, 1, 3);
    expect(arcanistLvl19.tierLabel).toBe("Níveis 19–20");
    expect(arcanistLvl19.mana.dieNotation).toBe("1d12+2");
  });

  it("rolls dice deterministically with custom RNG and modifiers", () => {
    const result = rollDie(12, {
      label: "6º Passo",
      stepBonus: 1,
      modifier: 3,
      rng: () => 0.5, // floor(0.5 * 12) + 1 = 7
    });
    expect(result.rolled).toBe(7);
    expect(result.total).toBe(11);
    expect(result.notation).toBe("1d12+1 + 3");
  });
});
