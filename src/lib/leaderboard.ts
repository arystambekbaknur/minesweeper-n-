import {
  type DifficultyId,
} from "@/lib/minesweeper";
import {
  getDailyChallengeDateKey,
} from "@/lib/daily";
import {
  getSupabaseClient,
} from "@/lib/supabase";
import {
  isLeaderboardProfileReady,
  normalizeCity,
  type LeaderboardEntry,
  type LeaderboardProfile,
} from "@/lib/leaderboard-model";
import {
  type GameRecord,
} from "@/lib/storage";

const DAILY_GAME_MODE = "daily";
const LEADERBOARD_LIMIT = 10;

type LeaderboardRow = {
  id: string;
  user_id: string;
  display_name: string;
  city: string;
  difficulty_id: DifficultyId;
  challenge_date: string;
  duration_seconds: number;
  moves: number;
  created_at: string;
};

export async function loadCityLeaderboard({
  challengeDate = getDailyChallengeDateKey(),
  city,
  difficultyId = "classic",
}: {
  challengeDate?: string;
  city: string;
  difficultyId?: DifficultyId;
}): Promise<LeaderboardEntry[]> {
  const client = getSupabaseClient();
  if (!client) {
    return [];
  }

  const { data, error } = await client
    .from("leaderboard_entries")
    .select(
      "id,user_id,display_name,city,difficulty_id,challenge_date,duration_seconds,moves,created_at"
    )
    .eq("city", normalizeCity(city))
    .eq("difficulty_id", difficultyId)
    .eq("game_mode", DAILY_GAME_MODE)
    .eq("challenge_date", challengeDate)
    .order("duration_seconds", { ascending: true })
    .order("moves", { ascending: true })
    .limit(LEADERBOARD_LIMIT);

  if (error) {
    throw error;
  }

  return ((data ?? []) as LeaderboardRow[]).map(mapLeaderboardRow);
}

export async function submitDailyLeaderboardEntry({
  challengeDate = getDailyChallengeDateKey(),
  profile,
  record,
  userId,
}: {
  challengeDate?: string;
  profile: LeaderboardProfile;
  record: GameRecord;
  userId: string;
}): Promise<{ saved: boolean }> {
  const client = getSupabaseClient();
  if (!client || record.outcome !== "won" || !isLeaderboardProfileReady(profile)) {
    return { saved: false };
  }

  const durationSeconds = Math.max(1, Math.round(record.durationSeconds));
  const moves = Math.max(1, Math.round(record.moves));
  const city = normalizeCity(profile.city);

  const { data: existingEntry, error: loadError } = await client
    .from("leaderboard_entries")
    .select("id,duration_seconds,moves")
    .eq("user_id", userId)
    .eq("difficulty_id", record.difficultyId)
    .eq("game_mode", DAILY_GAME_MODE)
    .eq("challenge_date", challengeDate)
    .maybeSingle();

  if (loadError) {
    throw loadError;
  }

  const currentBest = existingEntry as { id: string; duration_seconds: number; moves: number } | null;
  if (
    currentBest &&
    (currentBest.duration_seconds < durationSeconds ||
      (currentBest.duration_seconds === durationSeconds && currentBest.moves <= moves))
  ) {
    const { error } = await client
      .from("leaderboard_entries")
      .update({
        city,
        display_name: profile.displayName,
      })
      .eq("id", currentBest.id);

    if (error) {
      throw error;
    }

    return { saved: false };
  }

  const payload = {
    user_id: userId,
    display_name: profile.displayName,
    city,
    difficulty_id: record.difficultyId,
    game_mode: DAILY_GAME_MODE,
    challenge_date: challengeDate,
    duration_seconds: durationSeconds,
    moves,
    board_footprint: record.boardFootprint,
    replay_hash: buildReplayHash(record),
  };

  const { error } = currentBest
    ? await client.from("leaderboard_entries").update(payload).eq("id", currentBest.id)
    : await client.from("leaderboard_entries").insert(payload);

  if (error) {
    throw error;
  }

  return { saved: true };
}

function mapLeaderboardRow(row: LeaderboardRow): LeaderboardEntry {
  return {
    id: row.id,
    userId: row.user_id,
    displayName: row.display_name,
    city: row.city,
    difficultyId: row.difficulty_id,
    challengeDate: row.challenge_date,
    durationSeconds: row.duration_seconds,
    moves: row.moves,
    createdAt: row.created_at,
  };
}

function buildReplayHash(record: GameRecord): string {
  const source = JSON.stringify({
    boardFootprint: record.boardFootprint,
    difficultyId: record.difficultyId,
    durationSeconds: record.durationSeconds,
    moves: record.moves,
    replayActions: record.replay?.actions ?? [],
  });
  let hash = 2166136261;

  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}
