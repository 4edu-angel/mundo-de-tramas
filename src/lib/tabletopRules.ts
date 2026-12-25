export type ProfileId = "arcanista" | "combatente";

export interface StepDieSpec {
  step: number; // 1..8 (1=1d4 .. 5=1d12, 6=1d12+1, ...)
  sides: number;
  stepBonus: number;
  notation: string;
}

export interface DiceRollResult {
  id: string;
  label: string;
  notation: string;
  sides: number;
  rolled: number;
  stepBonus: number;
  modifier: number;
  total: number;
  timestamp: number;
}

export interface ClassSpec {
  id: string;
  name: string;
  profile: ProfileId;
  vidaBonus: number;
  estaminaBonus: number;
  manaBonus: number;
}

export interface ResourceLevelSpec {
  initial: number;
  dieNotation: string;
  classBonus: number;
  attrName: "Constituição" | "Inteligência";
  attrMod: number;
  formulaSummary: string;
}

export interface CharacterProgressionResult {
  classSpec: ClassSpec;
  profileLabel: string;
  level: number;
  tierLabel: string;
  vida: ResourceLevelSpec;
  estamina: ResourceLevelSpec;
  mana: ResourceLevelSpec;
}

const STEP_SIDES = [4, 6, 8, 10, 12] as const;

/**
 * Escala oficial de passos de Mundo de Tramas (Página 09 — Sistema de Perícias):
 * 1º=1d4, 2º=1d6, 3º=1d8, 4º=1d10, 5º=1d12; após 1d12, cada passo concede +1.
 */
export function getStepDie(step: number): StepDieSpec {
  const clamped = Math.max(1, Math.min(10, Math.floor(step)));
  if (clamped <= STEP_SIDES.length) {
    const sides = STEP_SIDES[clamped - 1];
    return {
      step: clamped,
      sides,
      stepBonus: 0,
      notation: `1d${sides}`,
    };
  }
  const stepBonus = clamped - STEP_SIDES.length;
  return {
    step: clamped,
    sides: 12,
    stepBonus,
    notation: `1d12+${stepBonus}`,
  };
}

export function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

export function rollDie(
  sides: number,
  options?: {
    label?: string;
    stepBonus?: number;
    modifier?: number;
    rng?: () => number;
  }
): DiceRollResult {
  const safeSides = Math.max(2, Math.floor(sides));
  const stepBonus = Math.floor(options?.stepBonus ?? 0);
  const modifier = Math.floor(options?.modifier ?? 0);
  const rng = options?.rng ?? Math.random;
  const rolled = Math.floor(rng() * safeSides) + 1;
  const total = rolled + stepBonus + modifier;
  const baseNotation =
    stepBonus > 0 ? `1d${safeSides}+${stepBonus}` : `1d${safeSides}`;
  const fullNotation =
    modifier === 0
      ? baseNotation
      : `${baseNotation} ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}`;

  return {
    id: `roll-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: options?.label ?? baseNotation,
    notation: fullNotation,
    sides: safeSides,
    rolled,
    stepBonus,
    modifier,
    total,
    timestamp: Date.now(),
  };
}

/**
 * Base oficial dos perfis (Página 02 — Sistema de Perfis e Classes).
 */
export const PROFILE_BASE: Record<
  ProfileId,
  {
    label: string;
    vida: number;
    estamina: number;
    mana: number;
    baseSteps: { vida: number; estamina: number; mana: number };
  }
> = {
  arcanista: {
    label: "Arcanista",
    vida: 10,
    estamina: 8,
    mana: 12,
    baseSteps: { vida: 2, estamina: 1, mana: 3 }, // 1d6, 1d4, 1d8
  },
  combatente: {
    label: "Combatente",
    vida: 12,
    estamina: 12,
    mana: 6,
    baseSteps: { vida: 3, estamina: 2, mana: 1 }, // 1d8, 1d6, 1d4
  },
};

/**
 * Todas as 18 classes oficiais (Página 03 — Sistema de Perfis e Classes v2.0):
 * 8 Arcanistas + 10 Combatentes com valores unificados às fichas individuais.
 */
export const OFFICIAL_CLASSES: readonly ClassSpec[] = [
  // Arcanistas (8)
  { id: "mago", name: "Mago", profile: "arcanista", vidaBonus: 1, estaminaBonus: 1, manaBonus: 4 },
  { id: "feiticeiro", name: "Feiticeiro", profile: "arcanista", vidaBonus: 0, estaminaBonus: 2, manaBonus: 4 },
  { id: "bruxo", name: "Bruxo", profile: "arcanista", vidaBonus: 2, estaminaBonus: 0, manaBonus: 4 },
  { id: "druida", name: "Druida", profile: "arcanista", vidaBonus: 2, estaminaBonus: 1, manaBonus: 3 },
  { id: "clerigo", name: "Clérigo", profile: "arcanista", vidaBonus: 3, estaminaBonus: 0, manaBonus: 3 },
  { id: "elementalista", name: "Elementalista", profile: "arcanista", vidaBonus: 0, estaminaBonus: 1, manaBonus: 5 },
  { id: "alquimista", name: "Alquimista", profile: "arcanista", vidaBonus: 1, estaminaBonus: 3, manaBonus: 2 },
  { id: "invocador", name: "Invocador", profile: "arcanista", vidaBonus: 1, estaminaBonus: 0, manaBonus: 5 },
  // Combatentes (10)
  { id: "guerreiro", name: "Guerreiro", profile: "combatente", vidaBonus: 3, estaminaBonus: 4, manaBonus: 1 },
  { id: "barbaro", name: "Bárbaro", profile: "combatente", vidaBonus: 4, estaminaBonus: 2, manaBonus: 0 },
  { id: "cavaleiro", name: "Cavaleiro", profile: "combatente", vidaBonus: 5, estaminaBonus: 1, manaBonus: 0 },
  { id: "lutador", name: "Lutador", profile: "combatente", vidaBonus: 3, estaminaBonus: 3, manaBonus: 0 },
  { id: "lanceiro", name: "Lanceiro", profile: "combatente", vidaBonus: 3, estaminaBonus: 3, manaBonus: 0 },
  { id: "espadachim", name: "Espadachim", profile: "combatente", vidaBonus: 2, estaminaBonus: 3, manaBonus: 1 },
  { id: "ladino", name: "Ladino", profile: "combatente", vidaBonus: 2, estaminaBonus: 4, manaBonus: 0 },
  { id: "pistoleiro", name: "Pistoleiro", profile: "combatente", vidaBonus: 2, estaminaBonus: 4, manaBonus: 0 },
  { id: "arqueiro", name: "Arqueiro", profile: "combatente", vidaBonus: 1, estaminaBonus: 4, manaBonus: 1 },
  { id: "ninja", name: "Ninja", profile: "combatente", vidaBonus: 1, estaminaBonus: 3, manaBonus: 2 },
] as const;

export function getLevelTier(level: number): { tierIndex: number; label: string } {
  const lvl = Math.max(1, Math.min(20, Math.floor(level)));
  if (lvl <= 3) return { tierIndex: 0, label: "Níveis 1–3" };
  if (lvl <= 8) return { tierIndex: 1, label: "Níveis 4–8" };
  if (lvl <= 13) return { tierIndex: 2, label: "Níveis 9–13" };
  if (lvl <= 18) return { tierIndex: 3, label: "Níveis 14–18" };
  return { tierIndex: 4, label: "Níveis 19–20" };
}

function buildFormulaSummary(
  dieNotation: string,
  classBonus: number,
  attrMod: number
): string {
  const flat = classBonus + attrMod;
  if (flat === 0) return dieNotation;
  return `${dieNotation} ${flat > 0 ? "+" : "−"} ${Math.abs(flat)}`;
}

/**
 * Calcula valores iniciais (Nível 1) e fórmula definitiva de ganho permanente por nível
 * exatamente segundo a Página 02 — Sistema de Perfis e Classes:
 *   Dado do Perfil + Bônus da Classe + Modificador do Atributo
 *   (Vida e Estamina usam Constituição; Mana usa Inteligência).
 */
export function calculateCharacterProgression(
  classId: string,
  level: number,
  conMod: number,
  intMod: number
): CharacterProgressionResult {
  const classSpec =
    OFFICIAL_CLASSES.find((c) => c.id === classId) ?? OFFICIAL_CLASSES[8]; // Guerreiro padrão
  const profile = PROFILE_BASE[classSpec.profile];
  const clampedLevel = Math.max(1, Math.min(20, Math.floor(level)));
  const tier = getLevelTier(clampedLevel);

  const vidaDie = getStepDie(profile.baseSteps.vida + tier.tierIndex);
  const estaminaDie = getStepDie(profile.baseSteps.estamina + tier.tierIndex);
  const manaDie = getStepDie(profile.baseSteps.mana + tier.tierIndex);

  return {
    classSpec,
    profileLabel: profile.label,
    level: clampedLevel,
    tierLabel: tier.label,
    vida: {
      initial: profile.vida + classSpec.vidaBonus,
      dieNotation: vidaDie.notation,
      classBonus: classSpec.vidaBonus,
      attrName: "Constituição",
      attrMod: conMod,
      formulaSummary: buildFormulaSummary(
        vidaDie.notation,
        classSpec.vidaBonus,
        conMod
      ),
    },
    estamina: {
      initial: profile.estamina + classSpec.estaminaBonus,
      dieNotation: estaminaDie.notation,
      classBonus: classSpec.estaminaBonus,
      attrName: "Constituição",
      attrMod: conMod,
      formulaSummary: buildFormulaSummary(
        estaminaDie.notation,
        classSpec.estaminaBonus,
        conMod
      ),
    },
    mana: {
      initial: profile.mana + classSpec.manaBonus,
      dieNotation: manaDie.notation,
      classBonus: classSpec.manaBonus,
      attrName: "Inteligência",
      attrMod: intMod,
      formulaSummary: buildFormulaSummary(
        manaDie.notation,
        classSpec.manaBonus,
        intMod
      ),
    },
  };
}
