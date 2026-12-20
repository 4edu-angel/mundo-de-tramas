"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Calculator,
  Dices,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useBookStore } from "@/store/useBookStore";
import { AudioController } from "@/engine/AudioController";
import {
  OFFICIAL_CLASSES,
  PROFILE_BASE,
  calculateCharacterProgression,
  formatSigned,
  getLevelTier,
  getStepDie,
  rollDie,
  type DiceRollResult,
  type ProfileId,
} from "@/lib/tabletopRules";

type ToolTab = "dice" | "calc";

interface LevelUpRollResult {
  level: number;
  className: string;
  vida: DiceRollResult;
  estamina: DiceRollResult;
  mana: DiceRollResult;
}

const STEP_NUMBERS = [1, 2, 3, 4, 5, 6] as const;

function playDiceSoundSafely() {
  (
    AudioController as unknown as { playDiceRoll?: () => void }
  ).playDiceRoll?.();
}

function formatRollBreakdown(roll: DiceRollResult): string {
  const diePart = `1d${roll.sides} (${roll.rolled})`;
  const stepPart = roll.stepBonus > 0 ? ` + ${roll.stepBonus}` : "";
  const modPart =
    roll.modifier === 0
      ? ""
      : ` ${roll.modifier > 0 ? "+" : "−"} ${Math.abs(roll.modifier)}`;
  return `${diePart}${stepPart}${modPart}`;
}

function TabletopToolsPanel() {
  const pages = useBookStore((s) => s.pages);
  const bookState = useBookStore((s) => s.bookState);
  const fallbackMode = useBookStore((s) => s.fallbackMode);
  const goToPage = useBookStore((s) => s.goToPage);
  const completeOpening = useBookStore((s) => s.completeOpening);
  const setToolsOpen = useBookStore((s) => s.setToolsOpen);

  const stepScalePageNumber =
    pages.find((p) => p.id.includes("pericias-por-passos"))?.pageNumber ??
    pages.find((p) => p.id.includes("atributos-e-modificadores"))?.pageNumber ??
    9;
  const perfisPageNumber =
    pages.find((p) => p.id.includes("perfis"))?.pageNumber ?? 3;

  const [activeTab, setActiveTab] = useState<ToolTab>("dice");

  // Estado da aba Dados de Passos
  const [modifier, setModifier] = useState<number>(0);
  const [latestRoll, setLatestRoll] = useState<DiceRollResult | null>(null);
  const [rollHistory, setRollHistory] = useState<DiceRollResult[]>([]);

  // Estado da aba Calculadora Oficial
  const [profile, setProfile] = useState<ProfileId>("combatente");
  const [classId, setClassId] = useState<string>("guerreiro");
  const [level, setLevel] = useState<number>(1);
  const [conMod, setConMod] = useState<number>(0);
  const [intMod, setIntMod] = useState<number>(0);
  const [levelUpRoll, setLevelUpRoll] = useState<LevelUpRollResult | null>(
    null
  );

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const diceTabRef = useRef<HTMLButtonElement>(null);
  const calcTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  const profileClasses = useMemo(
    () => OFFICIAL_CLASSES.filter((c) => c.profile === profile),
    [profile]
  );

  const progression = useMemo(
    () => calculateCharacterProgression(classId, level, conMod, intMod),
    [classId, level, conMod, intMod]
  );

  const handleJumpToPage = (pageNumber: number) => {
    const wasClosed = bookState === "CLOSED";
    const navigated = goToPage(pageNumber);
    if (navigated && wasClosed && fallbackMode) {
      completeOpening();
    }
    setToolsOpen(false);
  };

  const handleRollStep = (step: number) => {
    const spec = getStepDie(step);
    const result = rollDie(spec.sides, {
      label: `${step}º Passo · ${spec.notation}`,
      stepBonus: spec.stepBonus,
      modifier,
    });
    setLatestRoll(result);
    setRollHistory((prev) => [result, ...prev].slice(0, 6));
    playDiceSoundSafely();
  };

  const handleRollD20 = () => {
    const result = rollDie(20, {
      label: "Teste · 1d20",
      stepBonus: 0,
      modifier,
    });
    setLatestRoll(result);
    setRollHistory((prev) => [result, ...prev].slice(0, 6));
    playDiceSoundSafely();
  };

  const handleSelectProfile = (nextProfile: ProfileId) => {
    setProfile(nextProfile);
    const firstClass = OFFICIAL_CLASSES.find((c) => c.profile === nextProfile);
    if (firstClass) {
      setClassId(firstClass.id);
    }
    setLevelUpRoll(null);
  };

  const handleSelectClass = (nextClassId: string) => {
    setClassId(nextClassId);
    setLevelUpRoll(null);
  };

  const handleRollLevelUp = () => {
    const profileSpec = PROFILE_BASE[progression.classSpec.profile];
    const tier = getLevelTier(level);
    const vidaSpec = getStepDie(profileSpec.baseSteps.vida + tier.tierIndex);
    const estaminaSpec = getStepDie(
      profileSpec.baseSteps.estamina + tier.tierIndex
    );
    const manaSpec = getStepDie(profileSpec.baseSteps.mana + tier.tierIndex);

    const vida = rollDie(vidaSpec.sides, {
      label: "Vida",
      stepBonus: vidaSpec.stepBonus,
      modifier: progression.vida.classBonus + progression.vida.attrMod,
    });
    const estamina = rollDie(estaminaSpec.sides, {
      label: "Estamina",
      stepBonus: estaminaSpec.stepBonus,
      modifier: progression.estamina.classBonus + progression.estamina.attrMod,
    });
    const mana = rollDie(manaSpec.sides, {
      label: "Mana",
      stepBonus: manaSpec.stepBonus,
      modifier: progression.mana.classBonus + progression.mana.attrMod,
    });

    setLevelUpRoll({
      level: progression.level,
      className: progression.classSpec.name,
      vida,
      estamina,
      mana,
    });
    playDiceSoundSafely();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setToolsOpen(false);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next: ToolTab = activeTab === "dice" ? "calc" : "dice";
      setActiveTab(next);
      if (next === "dice") {
        diceTabRef.current?.focus();
      } else {
        calcTabRef.current?.focus();
      }
    }
  };

  const isNatMax =
    latestRoll !== null && latestRoll.rolled === latestRoll.sides;
  const isNatOne = latestRoll !== null && latestRoll.rolled === 1;

  return (
    <div
      className="fixed inset-0 z-[45] flex justify-end"
      onKeyDown={handleKeyDown}
    >
      <div
        aria-hidden="true"
        onClick={() => setToolsOpen(false)}
        className="animate-grimoire-fade fixed inset-0 bg-[#090909]/70 backdrop-blur-[2px]"
      />

      <aside
        id="tabletop-tools-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Ferramentas de Mesa"
        data-testid="tabletop-tools-drawer"
        className="grimoire-surface animate-grimoire-slide-right relative z-10 flex h-full w-full max-w-[400px] flex-col border-l border-[#B89551]/30 bg-[#0D0B09]/96 text-[#F3E2BE] shadow-[-24px_0_64px_rgba(0,0,0,0.88)]"
      >
        <header className="border-b border-[#B89551]/30 px-4 pt-4 pb-3.5 sm:px-5 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-[0.2em] text-[#B89551] uppercase">
                Compêndio de Mesa
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-wide text-[#F3E2BE]">
                Ferramentas de Mesa
              </h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setToolsOpen(false)}
              aria-label="Fechar ferramentas de mesa"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#B89551] transition-colors duration-150 hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Abas principais */}
          <div
            role="tablist"
            aria-label="Modo das ferramentas de mesa"
            onKeyDown={handleTabKeyDown}
            className="mt-3.5 grid grid-cols-2 gap-2"
          >
            <button
              ref={diceTabRef}
              id="tab-dice-roller"
              type="button"
              role="tab"
              data-testid="tab-dice-roller"
              aria-selected={activeTab === "dice"}
              aria-controls="panel-dice-roller"
              onClick={() => setActiveTab("dice")}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 font-display text-xs font-semibold tracking-wider transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                activeTab === "dice"
                  ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                  : "border-[#B89551]/25 bg-[#15100B] text-[#B89551] hover:border-[#B89551]/60 hover:text-[#F3E2BE]"
              }`}
            >
              <Dices className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Dados de Passos</span>
            </button>

            <button
              ref={calcTabRef}
              id="tab-resource-calc"
              type="button"
              role="tab"
              data-testid="tab-resource-calc"
              aria-selected={activeTab === "calc"}
              aria-controls="panel-resource-calc"
              onClick={() => setActiveTab("calc")}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 font-display text-xs font-semibold tracking-wider transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                activeTab === "calc"
                  ? "border-[#B89551] bg-[#790D0D]/35 text-[#F3E2BE]"
                  : "border-[#B89551]/25 bg-[#15100B] text-[#B89551] hover:border-[#B89551]/60 hover:text-[#F3E2BE]"
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Calculadora</span>
            </button>
          </div>
        </header>

        <div className="medieval-scroll flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {activeTab === "dice" ? (
            <div
              id="panel-dice-roller"
              role="tabpanel"
              aria-labelledby="tab-dice-roller"
              className="space-y-5"
            >
              {/* Painel de Resultado em Latão / Bronze */}
              <section
                aria-label="Resultado da rolagem"
                aria-live="polite"
                data-testid="dice-roll-result"
                className="relative flex min-h-[126px] flex-col justify-center rounded-xl border border-[#B89551]/55 bg-[#15100B] p-4 shadow-[inset_0_0_28px_rgba(184,149,81,0.08)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#70512F]/45"
                />

                {latestRoll ? (
                  <div className="relative z-10 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xs font-semibold tracking-wider text-[#B89551] uppercase">
                        {latestRoll.label}
                      </span>

                      {isNatMax && (
                        <span className="rounded border border-[#E5C67E]/80 bg-[#B89551]/25 px-2 py-0.5 font-display text-[11px] font-semibold tracking-wide text-[#E5C67E]">
                          Crítico / Máximo
                        </span>
                      )}

                      {!isNatMax && isNatOne && (
                        <span className="rounded border border-[#B89551]/45 bg-[#790D0D] px-2 py-0.5 font-display text-[11px] font-semibold tracking-wide text-[#F3E2BE]">
                          1 Natural
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-4xl font-bold text-[#E5C67E] tabular-nums">
                        {latestRoll.total}
                      </span>
                      <span className="text-right font-serif text-base text-[#F3E2BE]/90 tabular-nums">
                        {formatRollBreakdown(latestRoll)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 text-center">
                    <p className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase">
                      Resultado da Rolagem
                    </p>
                    <p className="mt-1.5 font-serif text-base text-[#F3E2BE]/75">
                      Toque em um passo da escala oficial ou em Teste (1d20) para
                      rolar.
                    </p>
                  </div>
                )}
              </section>

              {/* Botões rápidos dos Passos 1-6 + 1d20 */}
              <section aria-labelledby="step-dice-heading" className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    id="step-dice-heading"
                    className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
                  >
                    Escala Oficial de Passos
                  </h3>
                  <span className="font-serif text-xs italic text-[#F3E2BE]/70 tabular-nums">
                    Pág. {String(stepScalePageNumber).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {STEP_NUMBERS.map((step) => {
                    const spec = getStepDie(step);
                    return (
                      <button
                        key={step}
                        type="button"
                        data-testid={`btn-roll-step-${step}`}
                        onClick={() => handleRollStep(step)}
                        className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-lg border border-[#B89551]/35 bg-[#15100B] px-2 py-2 text-center transition-colors duration-150 hover:border-[#E5C67E]/80 hover:bg-[#1E160F] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                      >
                        <span className="font-serif text-xs text-[#B89551] tabular-nums">
                          {step}º Passo
                        </span>
                        <span className="mt-0.5 font-display text-sm font-bold text-[#F3E2BE] tabular-nums">
                          {spec.notation}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-testid="btn-roll-d20"
                  onClick={handleRollD20}
                  className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-lg border border-[#B89551]/50 bg-[#790D0D]/30 px-4 py-2.5 text-left transition-colors duration-150 hover:border-[#E5C67E] hover:bg-[#790D0D]/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                >
                  <div>
                    <span className="font-display text-sm font-semibold text-[#F3E2BE]">
                      Teste de Atributo
                    </span>
                    <p className="font-serif text-xs text-[#F3E2BE]/75">
                      Rolagem padrão de resolução
                    </p>
                  </div>
                  <span className="rounded border border-[#E5C67E]/60 bg-[#0E0A07]/85 px-2.5 py-1 font-display text-sm font-bold text-[#E5C67E] tabular-nums">
                    1d20
                  </span>
                </button>
              </section>

              {/* Modificador */}
              <section
                aria-labelledby="dice-modifier-heading"
                className="flex items-center justify-between gap-2 rounded-lg border border-[#70512F]/60 bg-[#15100B]/80 px-3 py-2"
              >
                <div>
                  <h3
                    id="dice-modifier-heading"
                    className="font-display text-xs font-semibold tracking-wider text-[#B89551] uppercase"
                  >
                    Modificador
                  </h3>
                  <p className="font-serif text-xs text-[#F3E2BE]/70">
                    Bônus ou penalidade (-5 a +15)
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {modifier !== 0 && (
                    <button
                      type="button"
                      onClick={() => setModifier(0)}
                      aria-label="Zerar modificador"
                      title="Zerar modificador"
                      className="inline-flex h-11 w-10 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#B89551] transition-colors hover:border-[#B89551]/40 hover:bg-[#B89551]/15 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setModifier((m) => Math.max(-5, m - 1))}
                    disabled={modifier <= -5}
                    aria-label="Diminuir modificador"
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] transition-colors hover:border-[#B89551] hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span
                    aria-live="polite"
                    className="min-w-10 text-center font-display text-sm font-bold text-[#E5C67E] tabular-nums"
                  >
                    {formatSigned(modifier)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setModifier((m) => Math.min(15, m + 1))}
                    disabled={modifier >= 15}
                    aria-label="Aumentar modificador"
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] transition-colors hover:border-[#B89551] hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* Histórico Recente */}
              <section aria-labelledby="roll-history-heading" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    id="roll-history-heading"
                    className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
                  >
                    Histórico Recente
                  </h3>

                  {rollHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRollHistory([]);
                        setLatestRoll(null);
                      }}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded px-2 font-display text-[11px] tracking-wider text-[#B89551] uppercase transition-colors hover:bg-[#790D0D]/30 hover:text-[#F3E2BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Limpar</span>
                    </button>
                  )}
                </div>

                {rollHistory.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#70512F]/60 bg-[#15100B]/45 px-3 py-3 text-center font-serif text-sm text-[#F3E2BE]/70">
                    Nenhuma rolagem registrada nesta sessão.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {rollHistory.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#B89551]/20 bg-[#15100B]/80 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-display text-xs font-semibold text-[#F3E2BE]">
                            {item.label}
                          </p>
                          <p className="font-serif text-xs text-[#F3E2BE]/70 tabular-nums">
                            {formatRollBreakdown(item)}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-base font-bold text-[#E5C67E] tabular-nums">
                          {item.total}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : (
            <div
              id="panel-resource-calc"
              role="tabpanel"
              aria-labelledby="tab-resource-calc"
              className="space-y-4"
            >
              {/* Seletor de Perfil */}
              <section aria-labelledby="profile-select-heading" className="space-y-2">
                <h3
                  id="profile-select-heading"
                  className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
                >
                  Perfil Oficial
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(["arcanista", "combatente"] as const).map((profId) => {
                    const isSelected = profile === profId;
                    return (
                      <button
                        key={profId}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectProfile(profId)}
                        className={`min-h-11 cursor-pointer rounded-lg border px-3 py-2 font-display text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                          isSelected
                            ? "border-[#E5C67E] bg-[#790D0D] text-[#F3E2BE]"
                            : "border-[#B89551]/30 bg-[#15100B] text-[#B89551] hover:border-[#B89551]/65 hover:text-[#F3E2BE]"
                        }`}
                      >
                        {PROFILE_BASE[profId].label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Seletor de Classe */}
              <section aria-labelledby="class-select-heading" className="space-y-2">
                <h3
                  id="class-select-heading"
                  className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
                >
                  Classe ({PROFILE_BASE[profile].label})
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {profileClasses.map((cls) => {
                    const isSelected = cls.id === progression.classSpec.id;
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectClass(cls.id)}
                        className={`min-h-11 cursor-pointer rounded-lg border px-2.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] ${
                          isSelected
                            ? "border-[#B89551] bg-[#B89551]/20 text-[#F3E2BE]"
                            : "border-[#70512F]/55 bg-[#15100B] text-[#F3E2BE]/80 hover:border-[#B89551]/50 hover:text-[#F3E2BE]"
                        }`}
                      >
                        <span className="block truncate font-display text-xs font-semibold">
                          {cls.name}
                        </span>
                        <span className="block font-serif text-[11px] text-[#B89551] tabular-nums">
                          V+{cls.vidaBonus} · E+{cls.estaminaBonus} · M+
                          {cls.manaBonus}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Nível e Faixa de Passo */}
              <section
                aria-labelledby="level-control-heading"
                className="space-y-2.5 rounded-lg border border-[#70512F]/60 bg-[#15100B]/85 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3
                      id="level-control-heading"
                      className="font-display text-xs font-semibold tracking-wider text-[#B89551] uppercase"
                    >
                      Nível
                    </h3>
                    <span className="rounded border border-[#B89551]/45 bg-[#0E0A07] px-2 py-0.5 font-display text-xs font-bold text-[#E5C67E] tabular-nums">
                      {String(level).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="rounded bg-[#790D0D]/80 px-2 py-0.5 font-display text-[11px] font-medium text-[#F3E2BE] tabular-nums">
                    {progression.tierLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLevel((lv) => Math.max(1, lv - 1));
                      setLevelUpRoll(null);
                    }}
                    disabled={level <= 1}
                    aria-label="Diminuir nível"
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] transition-colors hover:border-[#B89551] hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={level}
                    onChange={(e) => {
                      setLevel(Number(e.target.value));
                      setLevelUpRoll(null);
                    }}
                    aria-label="Nível do personagem"
                    className="h-2 w-full cursor-pointer accent-[#B89551] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setLevel((lv) => Math.min(20, lv + 1));
                      setLevelUpRoll(null);
                    }}
                    disabled={level >= 20}
                    aria-label="Aumentar nível"
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] transition-colors hover:border-[#B89551] hover:bg-[#B89551]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* Modificadores de Constituição e Inteligência */}
              <section
                aria-label="Modificadores de atributo"
                className="grid grid-cols-2 gap-2.5"
              >
                <div className="rounded-lg border border-[#70512F]/60 bg-[#15100B]/85 p-2.5">
                  <p className="font-display text-xs font-semibold text-[#B89551]">
                    Constituição
                  </p>
                  <p className="font-serif text-xs text-[#F3E2BE]/70">
                    Vida &amp; Estamina
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setConMod((v) => Math.max(-3, v - 1));
                        setLevelUpRoll(null);
                      }}
                      disabled={conMod <= -3}
                      aria-label="Diminuir modificador de Constituição"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] hover:border-[#B89551] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-display text-sm font-bold text-[#E5C67E] tabular-nums">
                      {formatSigned(conMod)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setConMod((v) => Math.min(10, v + 1));
                        setLevelUpRoll(null);
                      }}
                      disabled={conMod >= 10}
                      aria-label="Aumentar modificador de Constituição"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] hover:border-[#B89551] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[#70512F]/60 bg-[#15100B]/85 p-2.5">
                  <p className="font-display text-xs font-semibold text-[#B89551]">
                    Inteligência
                  </p>
                  <p className="font-serif text-xs text-[#F3E2BE]/70">Mana</p>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIntMod((v) => Math.max(-3, v - 1));
                        setLevelUpRoll(null);
                      }}
                      disabled={intMod <= -3}
                      aria-label="Diminuir modificador de Inteligência"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] hover:border-[#B89551] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-display text-sm font-bold text-[#E5C67E] tabular-nums">
                      {formatSigned(intMod)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIntMod((v) => Math.min(10, v + 1));
                        setLevelUpRoll(null);
                      }}
                      disabled={intMod >= 10}
                      aria-label="Aumentar modificador de Inteligência"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-[#B89551]/30 bg-[#0E0A07] text-[#F3E2BE] hover:border-[#B89551] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Recursos Iniciais (Nível 1) */}
              <section aria-labelledby="initial-resources-heading" className="space-y-2">
                <h3
                  id="initial-resources-heading"
                  className="font-display text-xs font-semibold tracking-[0.14em] text-[#B89551] uppercase"
                >
                  Nível 1 (Inicial) — {progression.classSpec.name}
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        label: "Vida",
                        value: progression.vida.initial,
                        accent: "border-t-[#790D0D]",
                      },
                      {
                        label: "Estamina",
                        value: progression.estamina.initial,
                        accent: "border-t-[#B89551]",
                      },
                      {
                        label: "Mana",
                        value: progression.mana.initial,
                        accent: "border-t-[#70512F]",
                      },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.label}
                      className={`rounded-lg border border-[#B89551]/25 border-t-2 ${item.accent} bg-[#15100B] px-2.5 py-2.5 text-center`}
                    >
                      <p className="font-display text-2xl font-bold text-[#F3E2BE] tabular-nums">
                        {item.value}
                      </p>
                      <p className="mt-0.5 font-display text-[11px] tracking-wider text-[#B89551] uppercase">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Ganho ao Subir de Nível (Fórmula Definitiva) */}
              <section
                aria-labelledby="levelup-formula-heading"
                className="space-y-3 rounded-xl border border-[#B89551]/40 bg-[#15100B] p-3.5"
              >
                <div>
                  <h3
                    id="levelup-formula-heading"
                    className="font-display text-xs font-semibold tracking-[0.14em] text-[#E5C67E] uppercase"
                  >
                    Ganho ao Subir de Nível
                  </h3>
                  <p className="font-serif text-xs text-[#F3E2BE]/70">
                    Fórmula Definitiva ({progression.tierLabel})
                  </p>
                </div>

                <div className="space-y-2">
                  {(
                    [
                      { key: "Vida", spec: progression.vida, attrCode: "CON" },
                      {
                        key: "Estamina",
                        spec: progression.estamina,
                        attrCode: "CON",
                      },
                      { key: "Mana", spec: progression.mana, attrCode: "INT" },
                    ] as const
                  ).map(({ key, spec, attrCode }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#70512F]/45 bg-[#0E0A07]/90 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-xs font-semibold text-[#F3E2BE]">
                          {key}
                        </p>
                        <p className="font-serif text-xs text-[#F3E2BE]/70 tabular-nums">
                          {spec.dieNotation} + Classe {spec.classBonus} ·{" "}
                          {attrCode} {formatSigned(spec.attrMod)}
                        </p>
                      </div>
                      <span className="shrink-0 font-display text-sm font-bold text-[#E5C67E] tabular-nums">
                        {spec.formulaSummary}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="btn-roll-levelup"
                  onClick={handleRollLevelUp}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E5C67E]/75 bg-[#790D0D] px-4 py-2 font-display text-xs font-semibold tracking-wider text-[#F3E2BE] uppercase transition-colors duration-150 hover:bg-[#931313] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
                >
                  <Dices className="h-4 w-4 text-[#E5C67E]" aria-hidden="true" />
                  <span>Rolar Ganho de Nível</span>
                </button>

                {levelUpRoll && (
                  <div
                    aria-live="polite"
                    className="space-y-1.5 rounded-lg border border-[#B89551]/45 bg-[#0E0A07] p-3"
                  >
                    <p className="font-display text-[11px] font-semibold tracking-wider text-[#B89551] uppercase">
                      Ganhos Permanentes Rolados — {levelUpRoll.className} (Nív.{" "}
                      {String(levelUpRoll.level).padStart(2, "0")})
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      {(
                        [levelUpRoll.vida, levelUpRoll.estamina, levelUpRoll.mana] as const
                      ).map((roll) => (
                        <div
                          key={roll.label}
                          className="rounded border border-[#70512F]/50 bg-[#15100B] px-2 py-1.5"
                        >
                          <p className="font-display text-lg font-bold text-[#E5C67E] tabular-nums">
                            {formatSigned(roll.total)}
                          </p>
                          <p className="font-display text-[10px] tracking-wider text-[#F3E2BE] uppercase">
                            {roll.label}
                          </p>
                          <p className="mt-0.5 font-serif text-[11px] text-[#B89551]/90 tabular-nums">
                            {formatRollBreakdown(roll)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-[#B89551]/25 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() =>
              handleJumpToPage(
                activeTab === "dice" ? stepScalePageNumber : perfisPageNumber
              )
            }
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded px-2 font-serif text-sm text-[#E5C67E] underline-offset-4 transition-colors hover:bg-[#B89551]/15 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89551]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#B89551]" aria-hidden="true" />
            <span>
              {activeTab === "dice"
                ? `Ver Escala na Pág. ${String(stepScalePageNumber).padStart(2, "0")}`
                : `Consultar Pág. ${String(perfisPageNumber).padStart(2, "0")}`}
            </span>
          </button>
          <span className="hidden font-serif text-xs text-[#B89551]/80 sm:inline">
            Atalho: tecla D
          </span>
        </footer>
      </aside>
    </div>
  );
}

export function TabletopToolsDrawer() {
  const toolsOpen = useBookStore((s) => s.toolsOpen);
  if (!toolsOpen) return null;
  return <TabletopToolsPanel />;
}
