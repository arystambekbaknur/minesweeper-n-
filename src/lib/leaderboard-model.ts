export type LeaderboardProfile = {
  displayName: string;
  city: string;
};

export type LeaderboardEntry = {
  id: string;
  userId: string;
  displayName: string;
  city: string;
  difficultyId: "quick" | "classic" | "expert";
  challengeDate: string;
  durationSeconds: number;
  moves: number;
  createdAt: string;
};

export const CITY_OPTIONS = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Караганда",
  "Актобе",
  "Тараз",
  "Павлодар",
  "Усть-Каменогорск",
  "Семей",
  "Атырау",
  "Костанай",
  "Кызылорда",
  "Уральск",
  "Актау",
] as const;

export const DEFAULT_LEADERBOARD_CITY = CITY_OPTIONS[0];

export const defaultLeaderboardProfile: LeaderboardProfile = {
  displayName: "",
  city: DEFAULT_LEADERBOARD_CITY,
};

export function normalizeLeaderboardProfile(value: unknown): LeaderboardProfile {
  if (!value || typeof value !== "object") {
    return defaultLeaderboardProfile;
  }

  const candidate = value as Partial<LeaderboardProfile>;

  return buildLeaderboardProfile(candidate.displayName, candidate.city);
}

export function buildLeaderboardProfile(
  displayName: unknown,
  city: unknown
): LeaderboardProfile {
  return {
    displayName: normalizeDisplayName(displayName),
    city: normalizeCity(city),
  };
}

export function isLeaderboardProfileReady(profile: LeaderboardProfile): boolean {
  return profile.displayName.length >= 2 && profile.city.length >= 2;
}

export function normalizeDisplayName(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\s+/g, " ").trim().slice(0, 24);
}

export function normalizeCity(value: unknown): string {
  if (typeof value !== "string") {
    return DEFAULT_LEADERBOARD_CITY;
  }

  const candidate = value.replace(/\s+/g, " ").trim();
  const matchedCity = CITY_OPTIONS.find(
    (city) => city.toLocaleLowerCase("ru-RU") === candidate.toLocaleLowerCase("ru-RU")
  );

  return matchedCity ?? DEFAULT_LEADERBOARD_CITY;
}
