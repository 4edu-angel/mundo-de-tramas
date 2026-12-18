import { describe, expect, it } from "vitest";
import {
  OFFICIAL_CLASSES,
  calculateCharacterProgression,
  getStepDie,
  rollDie,
} from "@/lib/tabletopRules";

describe("Mundo de Tramas — Escala de Passos e Calculadora Oficial (Pág. 02 & 06)", () => {
  it("computes official dice step progression including +1 steps above 1d12", () => {
    expect(getStepDie(1).notation).toBe("1d4");
    expect(getStepDie(2).notation).toBe("1d6");
    expect(getStepDie(3).notation).toBe("1d8");
    expect(getStepDie(4).notation).toBe("1d10");
    expect(getStepDie(5).notation).toBe("1d12");
    expect(getStepDie(6).notation).toBe("1d12+1");
    expect(getStepDie(7).notation).toBe("1d12+2");
  });

  it("matches every official class bonus sum (6 points total per class)", () => {
    expect(OFFICIAL_CLASSES).toHaveLength(18);
    for (const cls of OFFICIAL_CLASSES) {
      expect(cls.vidaBonus + cls.estaminaBonus + cls.manaBonus).toBe(6);
    }
    const barbaro = calculateCharacterProgression("barbaro", 1, 0, 0);
    expect(barbaro.vida.initial).toBe(17);
    expect(barbaro.estamina.initial).toBe(13);
    const lutador = calculateCharacterProgression("lutador", 1, 0, 0);
    expect(lutador.vida.initial).toBe(15);
    expect(lutador.estamina.initial).toBe(15);
  });

  it("reproduces the official Guerreiro example from Page 02 exactly", () => {
    const lvl2 = calculateCharacterProgression("guerreiro", 2, 0, 0);
    expect(lvl2.vida.initial).toBe(16);
    expect(lvl2.estamina.initial).toBe(14);
    expect(lvl2.mana.initial).toBe(6);
    expect(lvl2.vida.formulaSummary).toBe("1d8 + 4");
    expect(lvl2.estamina.formulaSummary).toBe("1d6 + 2");
    expect(lvl2.mana.formulaSummary).toBe("1d4");

    const lvl6 = calculateCharacterProgression("guerreiro", 6, 2, 1);
    expect(lvl6.tierLabel).toBe("Níveis 6–10");
    expect(lvl6.vida.dieNotation).toBe("1d10");
    expect(lvl6.vida.formulaSummary).toBe("1d10 + 6");
    expect(lvl6.estamina.formulaSummary).toBe("1d8 + 4");
    expect(lvl6.mana.formulaSummary).toBe("1d6 + 1");

    const arcanistLvl16 = calculateCharacterProgression("mago", 16, 1, 3);
    expect(arcanistLvl16.mana.dieNotation).toBe("1d12+1");
    expect(arcanistLvl16.vida.dieNotation).toBe("1d12");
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
