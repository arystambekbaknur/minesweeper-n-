import type { PlayerSnapshot } from "@/lib/storage";

export const ACTIVE_GAME_REMOTE_SYNC_INTERVAL_MS = 15_000;

export type RemoteSyncPolicyInput = {
  force?: boolean;
  lastSyncedAt: number;
  lastSyncedSignature: string;
  now: number;
  signature: string;
  snapshot: PlayerSnapshot;
};

export function getSnapshotSyncSignature(snapshot: PlayerSnapshot): string {
  return JSON.stringify({
    activeSkinId: snapshot.activeSkinId,
    activeDifficultyId: snapshot.activeDifficultyId,
    activeGame: snapshot.activeGame,
    coachEnabled: snapshot.coachEnabled,
    history: snapshot.history,
    leaderboardProfile: snapshot.leaderboardProfile,
    proUnlocked: snapshot.proUnlocked,
    theme: snapshot.theme,
  });
}

export function shouldSyncSnapshotRemotely({
  force = false,
  lastSyncedAt,
  lastSyncedSignature,
  now,
  signature,
  snapshot,
}: RemoteSyncPolicyInput): boolean {
  if (signature === lastSyncedSignature) {
    return false;
  }

  if (force) {
    return true;
  }

  if (!snapshot.activeGame) {
    return true;
  }

  return now - lastSyncedAt >= ACTIVE_GAME_REMOTE_SYNC_INTERVAL_MS;
}
