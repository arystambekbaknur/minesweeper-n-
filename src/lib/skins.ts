import type { GameRecord } from "@/lib/storage";

export type SkinId =
  | "forest"
  | "classic"
  | "carbon"
  | "sunset"
  | "paper"
  | "signal"
  | "rookie"
  | "veteran"
  | "command"
  | "neon"
  | "aurora";

export type SkinTier = "free" | "pro" | "achievement";

export type SkinDefinition = {
  id: SkinId;
  label: string;
  description: string;
  tier: SkinTier;
  achievementId?: string;
};

export const DEFAULT_SKIN_ID: SkinId = "forest";

export const SKINS: SkinDefinition[] = [
  {
    id: "forest",
    label: "Forest",
    description: "Зелёное поле — стиль сайта по умолчанию.",
    tier: "free",
  },
  {
    id: "classic",
    label: "Classic",
    description: "Серые выпуклые клетки в духе Windows.",
    tier: "free",
  },
  {
    id: "carbon",
    label: "Carbon",
    description: "Тёмная сетка и неоновые цифры.",
    tier: "pro",
  },
  {
    id: "sunset",
    label: "Sunset",
    description: "Тёплые песочные тона и золотой флаг.",
    tier: "pro",
  },
  {
    id: "paper",
    label: "Paper",
    description: "Светлая «бумажная» доска с мягкими тенями.",
    tier: "pro",
  },
  {
    id: "signal",
    label: "Signal",
    description: "Контрастная сетка для daily и тренировки.",
    tier: "pro",
  },
  {
    id: "rookie",
    label: "Rookie",
    description: "Первая победа — бронзовые акценты.",
    tier: "achievement",
    achievementId: "first-win",
  },
  {
    id: "veteran",
    label: "Veteran",
    description: "5 побед — приглушённый тактический стиль.",
    tier: "achievement",
    achievementId: "five-wins",
  },
  {
    id: "command",
    label: "Command",
    description: "Победа на Expert — строгая палитра.",
    tier: "achievement",
    achievementId: "expert-clear",
  },
  {
    id: "neon",
    label: "Neon Sprint",
    description: "Quick быстрее 60 сек — яркие цифры.",
    tier: "achievement",
    achievementId: "quick-sprint",
  },
  {
    id: "aurora",
    label: "Aurora",
    description: "Победа в daily — северное сияние на поле.",
    tier: "achievement",
    achievementId: "daily-champion",
  },
];

const SKIN_MAP = new Map(SKINS.map((skin) => [skin.id, skin]));

export function getSkinDefinition(skinId: SkinId): SkinDefinition {
  return SKIN_MAP.get(skinId) ?? SKIN_MAP.get(DEFAULT_SKIN_ID)!;
}

export function isSkinId(value: unknown): value is SkinId {
  return typeof value === "string" && SKIN_MAP.has(value as SkinId);
}

export function normalizeSkinId(value: unknown): SkinId {
  return isSkinId(value) ? value : DEFAULT_SKIN_ID;
}

export type SkinUnlockContext = {
  proUnlocked: boolean;
  unlockedAchievementIds: Set<string>;
};

export function buildSkinUnlockContext(
  history: GameRecord[],
  bestTimes: Partial<Record<string, number>>,
  proUnlocked: boolean
): SkinUnlockContext {
  const achievements = evaluateAchievements(history, bestTimes);
  const unlockedAchievementIds = new Set(
    achievements.filter((item) => item.unlocked).map((item) => item.id)
  );

  return { proUnlocked, unlockedAchievementIds };
}

export function isSkinUnlocked(skinId: SkinId, context: SkinUnlockContext): boolean {
  const skin = getSkinDefinition(skinId);

  if (skin.tier === "free") {
    return true;
  }

  if (skin.tier === "pro") {
    return context.proUnlocked;
  }

  return skin.achievementId ? context.unlockedAchievementIds.has(skin.achievementId) : false;
}

export function getUnlockedSkinIds(context: SkinUnlockContext): SkinId[] {
  return SKINS.filter((skin) => isSkinUnlocked(skin.id, context)).map((skin) => skin.id);
}

export function resolveActiveSkinId(
  requestedSkinId: SkinId,
  context: SkinUnlockContext
): SkinId {
  return isSkinUnlocked(requestedSkinId, context) ? requestedSkinId : DEFAULT_SKIN_ID;
}

export function getSkinUnlockLabel(skin: SkinDefinition, context: SkinUnlockContext): string {
  if (isSkinUnlocked(skin.id, context)) {
    return "Открыт";
  }

  if (skin.tier === "pro") {
    return "Pro";
  }

  if (skin.tier === "achievement" && skin.achievementId) {
    const achievement = ACHIEVEMENT_DEFINITIONS.find((item) => item.id === skin.achievementId);
    return achievement ? `Достижение: ${achievement.label}` : "Достижение";
  }

  return "Закрыт";
}

export function evaluateAchievements(
  history: GameRecord[],
  bestTimes: Partial<Record<string, number>>
): Array<{ id: string; label: string; copy: string; unlocked: boolean; unlockSkinId?: SkinId }> {
  const wins = history.filter((record) => record.outcome === "won");
  const quickBest = bestTimes.quick;

  const rows = ACHIEVEMENT_DEFINITIONS.map((achievement) => ({
    ...achievement,
    unlocked: achievement.check(history, wins, quickBest),
  }));

  return rows.map((achievement) => ({
    id: achievement.id,
    label: achievement.label,
    copy: achievement.copy,
    unlocked: achievement.unlocked,
    unlockSkinId: achievement.unlockSkinId,
  }));
}

const ACHIEVEMENT_DEFINITIONS: Array<{
  id: string;
  label: string;
  copy: string;
  unlockSkinId: SkinId;
  check: (
    history: GameRecord[],
    wins: GameRecord[],
    quickBest: number | undefined
  ) => boolean;
}> = [
  {
    id: "first-win",
    label: "First Win",
    copy: "Выиграйте партию — откроется скин Rookie.",
    unlockSkinId: "rookie",
    check: (_history, wins) => wins.length >= 1,
  },
  {
    id: "five-wins",
    label: "Five Up",
    copy: "5 побед — скин Veteran.",
    unlockSkinId: "veteran",
    check: (_history, wins) => wins.length >= 5,
  },
  {
    id: "expert-clear",
    label: "Expert Clear",
    copy: "Победа на Expert — скин Command.",
    unlockSkinId: "command",
    check: (_history, wins) => wins.some((record) => record.difficultyId === "expert"),
  },
  {
    id: "quick-sprint",
    label: "Quick Sprint",
    copy: "Quick < 60 сек — скин Neon Sprint.",
    unlockSkinId: "neon",
    check: (_history, _wins, quickBest) => typeof quickBest === "number" && quickBest < 60,
  },
  {
    id: "daily-champion",
    label: "Daily Champion",
    copy: "Победа в daily — скин Aurora.",
    unlockSkinId: "aurora",
    check: (_history, wins) =>
      wins.some((record) => record.difficultyLabel.toLowerCase().startsWith("daily")),
  },
];
