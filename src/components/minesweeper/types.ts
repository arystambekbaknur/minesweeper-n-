export type PlayerIdentity = {
  id: string;
  email: string;
} | null;

export type AuthMode = "sign-in" | "sign-up";

export type AppStats = {
  wins: number;
  losses: number;
  totalGames: number;
  winRate: number;
  averageSeconds: number;
  currentStreak: number;
  bestStreak: number;
};

export type Achievement = {
  id: string;
  label: string;
  copy: string;
  unlocked: boolean;
  unlockSkinId?: string;
};

export type TutorialStep = {
  title: string;
  copy: string;
  done: boolean;
};

export type ReplaySummary = {
  risks: number;
  flags: number;
  mistakes: number;
  cascades: number;
};
