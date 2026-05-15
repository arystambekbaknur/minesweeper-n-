import {
  type DifficultyId,
  type GameStatus,
} from "@/lib/minesweeper";
import { evaluateAchievements } from "@/lib/skins";
import {
  type GameRecord,
} from "@/lib/storage";

export function buildStats(history: GameRecord[]) {
  let wins = 0;
  let losses = 0;
  let totalSeconds = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  let activeStreak = 0;

  for (const record of history) {
    totalSeconds += record.durationSeconds;
    if (record.outcome === "won") {
      wins += 1;
      activeStreak += 1;
      if (history[0]?.id === record.id || currentStreak > 0) {
        currentStreak = Math.max(currentStreak, activeStreak);
      }
      bestStreak = Math.max(bestStreak, activeStreak);
    } else {
      losses += 1;
      if (history[0]?.id === record.id && currentStreak === 0) {
        currentStreak = 0;
      }
      activeStreak = 0;
    }
  }

  if (history.length > 0) {
    currentStreak = calculateCurrentStreak(history);
  }

  return {
    wins,
    losses,
    totalGames: history.length,
    winRate: history.length === 0 ? 0 : Math.round((wins / history.length) * 100),
    averageSeconds: history.length === 0 ? 0 : Math.round(totalSeconds / history.length),
    currentStreak,
    bestStreak,
  };
}

export function buildAchievements(
  history: GameRecord[],
  bestTimes: Partial<Record<DifficultyId, number>>
) {
  return evaluateAchievements(history, bestTimes);
}

export function buildTutorialSteps(
  activeDifficultyId: DifficultyId,
  moves: number,
  flagsPlaced: number,
  history: GameRecord[]
): Array<{ title: string; copy: string; done: boolean }> {
  const hasWin = history.some((record) => record.outcome === "won");

  return [
    {
      title: "1. Выберите Quick",
      copy: "Самый простой старт для короткого обучающего цикла.",
      done: activeDifficultyId === "quick",
    },
    {
      title: "2. Сделайте первый безопасный клик",
      copy: "В этой версии первая открытая клетка всегда безопасна.",
      done: moves > 0,
    },
    {
      title: "3. Поставьте флаг",
      copy: "Используйте right click, two-finger click или иконку флага на телефоне.",
      done: flagsPlaced > 0,
    },
    {
      title: "4. Доведите партию до победы",
      copy: "Откройте все безопасные клетки, не подрывая мину.",
      done: hasWin,
    },
  ];
}

export function buildBestTimes(history: GameRecord[]): Partial<Record<DifficultyId, number>> {
  const best: Partial<Record<DifficultyId, number>> = {};

  for (const record of history) {
    if (record.outcome !== "won") {
      continue;
    }

    const currentBest = best[record.difficultyId];
    if (typeof currentBest !== "number" || record.durationSeconds < currentBest) {
      best[record.difficultyId] = record.durationSeconds;
    }
  }

  return best;
}

export function statusLabel(status: GameStatus): string {
  if (status === "idle") {
    return "Ожидание";
  }
  if (status === "running") {
    return "В процессе";
  }
  if (status === "won") {
    return "Победа";
  }
  return "Поражение";
}

export function formatHistoryDate(dateString: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  }).format(new Date(dateString));
}

function calculateCurrentStreak(history: GameRecord[]): number {
  let streak = 0;

  for (const record of history) {
    if (record.outcome !== "won") {
      break;
    }

    streak += 1;
  }

  return streak;
}
