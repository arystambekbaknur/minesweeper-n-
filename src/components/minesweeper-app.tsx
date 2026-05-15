"use client";

import {
  startTransition,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";

import {
  DIFFICULTIES,
  countFlags,
  countRevealed,
  createEmptyBoard,
  initializeBoard,
  isBoardCleared,
  revealCell,
  toggleFlag,
  type Cell,
  type DifficultyId,
  type GameStatus,
} from "@/lib/minesweeper";
import {
  buildCoachAdvice,
} from "@/lib/coach";
import {
  BATTLE_QUERY_PARAM,
  buildBattleStartBoard,
  buildBattleUrl,
  createBattleChallenge,
  getBattleChallengeId,
  isSameBattleChallenge,
  parseBattleChallenge,
  type BattleChallenge,
} from "@/lib/battle";
import {
  createSeededRandom,
  getDailyChallengeDateKey,
  getDailyChallengeLabel,
  getDailyChallengeSeed,
} from "@/lib/daily";
import {
  loadCityLeaderboard,
  submitDailyLeaderboardEntry,
} from "@/lib/leaderboard";
import {
  buildLeaderboardProfile,
  isLeaderboardProfileReady,
  type LeaderboardEntry,
} from "@/lib/leaderboard-model";
import {
  buildActiveGameSnapshot,
  clampZoom,
  getDefaultZoom,
  shouldPersistActiveGame,
} from "@/lib/game-session";
import {
  buildAchievements,
  buildBestTimes,
  buildStats,
  buildTutorialSteps,
} from "@/lib/player-insights";
import {
  buildSkinUnlockContext,
  isSkinUnlocked,
  normalizeSkinId,
  resolveActiveSkinId,
  type SkinId,
} from "@/lib/skins";
import {
  buildFlagReplayAction,
  buildReplayBoard,
  buildReplaySummary,
  buildRevealReplayAction,
} from "@/lib/replay";
import {
  buildSnapshot,
  defaultSnapshot,
  getPreferredSnapshot,
  readLocalSnapshot,
  writeLocalSnapshot,
  type GameMode,
  type GameRecord,
  type InteractionMode,
  type PlayerSnapshot,
  type ReplayAction,
  type ThemeMode,
} from "@/lib/storage";
import {
  getSnapshotSyncSignature,
  shouldSyncSnapshotRemotely,
} from "@/lib/sync-policy";
import {
  getSupabaseClient,
  getAuthRedirectUrl,
  isSupabaseConfigured,
  loadRemoteSnapshot,
  mapSession,
  saveRemoteSnapshot,
} from "@/lib/supabase";
import {
  AppHeader,
  AccountDialog,
  BattlePanel,
  CitiesPanel,
  DailyPanel,
  GameSection,
  GameShell,
  HelpPanel,
  HistoryPanel,
  ProPanel,
  ReplaySection,
  SidePanelContent,
  StatsPanel,
  type AuthMode,
  type PlayerIdentity,
  type SidePanelId,
} from "@/components/minesweeper-sections";
import { AdSlot } from "@/components/minesweeper/ad-slot";

const supabaseEnabled = isSupabaseConfigured();

export function MinesweeperApp() {
  const [theme, setTheme] = useState<ThemeMode>(defaultSnapshot.theme);
  const [activeSkinId, setActiveSkinId] = useState<SkinId>(defaultSnapshot.activeSkinId);
  const [activeDifficultyId, setActiveDifficultyId] = useState<DifficultyId>(
    defaultSnapshot.activeDifficultyId
  );
  const [history, setHistory] = useState<GameRecord[]>(defaultSnapshot.history);
  const [proUnlocked, setProUnlocked] = useState(defaultSnapshot.proUnlocked);
  const [coachEnabled, setCoachEnabled] = useState(defaultSnapshot.coachEnabled);
  const [leaderboardProfile, setLeaderboardProfile] = useState(
    defaultSnapshot.leaderboardProfile
  );
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardMessage, setLeaderboardMessage] = useState("");
  const [board, setBoard] = useState<Cell[][]>(() =>
    createEmptyBoard(DIFFICULTIES.quick.rows, DIFFICULTIES.quick.cols)
  );
  const [status, setStatus] = useState<GameStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [moves, setMoves] = useState(0);
  const [boardZoom, setBoardZoom] = useState(getDefaultZoom("quick"));
  const [gameMode, setGameMode] = useState<GameMode>("standard");
  const [battleChallenge, setBattleChallenge] = useState<BattleChallenge | null>(null);
  const [battleShareUrl, setBattleShareUrl] = useState("");
  const [battleMessage, setBattleMessage] = useState("");
  const [interactionMode, setInteractionMode] = useState<InteractionMode>("reveal");
  const [replayInitialBoard, setReplayInitialBoard] = useState<Cell[][] | null>(null);
  const [replayActions, setReplayActions] = useState<ReplayAction[]>([]);
  const [selectedReplayId, setSelectedReplayId] = useState<string | null>(null);
  const [replayStep, setReplayStep] = useState(0);
  const [user, setUser] = useState<PlayerIdentity>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("sign-in");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [syncMessage, setSyncMessage] = useState(
    supabaseEnabled
      ? "Гостевой режим. Войдите, чтобы синхронизировать прогресс."
      : "Локальный режим. Добавьте ключи Supabase для облачного профиля."
  );
  const [hydrated, setHydrated] = useState(false);
  const [authResolved, setAuthResolved] = useState(!supabaseEnabled);
  const [activePanel, setActivePanel] = useState<SidePanelId>("play");
  const [accountOpen, setAccountOpen] = useState(false);
  const lastRemoteSyncAtRef = useRef(0);
  const lastRemoteSyncSignatureRef = useRef("");
  const remoteSyncInFlightRef = useRef(false);
  const pendingRemoteSyncRef = useRef<{
    forceRemote: boolean;
    snapshot: PlayerSnapshot;
  } | null>(null);
  const reconciledUserIdRef = useRef<string | null>(null);
  const reconcilingUserIdRef = useRef<string | null>(null);

  const difficulty = DIFFICULTIES[activeDifficultyId];
  const flagsPlaced = countFlags(board);
  const minesLeft = Math.max(difficulty.mines - flagsPlaced, 0);
  const revealedCells = countRevealed(board);
  const safeCells = difficulty.rows * difficulty.cols - difficulty.mines;
  const progress = Math.min(Math.round((revealedCells / safeCells) * 100), 100);
  const stats = buildStats(history);
  const bestTimes = buildBestTimes(history);
  const skinContext = buildSkinUnlockContext(history, bestTimes, proUnlocked);
  const achievements = buildAchievements(history, bestTimes);
  const tutorialSteps = buildTutorialSteps(activeDifficultyId, moves, flagsPlaced, history);
  const boardCellSize = difficulty.id === "expert" ? 30 : difficulty.id === "classic" ? 34 : 38;
  const scaledCellSize = Math.round(boardCellSize * boardZoom);
  const hasActiveProgress = shouldPersistActiveGame(board, status, moves);
  const replayRecords = history.filter((record) => record.replay);
  const battleRecords = battleChallenge
    ? history
        .filter((record) => isSameBattleChallenge(record.battleChallenge, battleChallenge))
        .sort((left, right) => left.durationSeconds - right.durationSeconds || left.moves - right.moves)
    : [];
  const selectedReplayRecord =
    replayRecords.find((record) => record.id === selectedReplayId) ?? replayRecords[0] ?? null;
  const activeReplay = selectedReplayRecord?.replay;
  const replayMaxStep = activeReplay?.actions.length ?? 0;
  const effectiveReplayStep = selectedReplayId ? replayStep : replayMaxStep;
  const boundedReplayStep = Math.min(effectiveReplayStep, replayMaxStep);
  const replayBoard = activeReplay ? buildReplayBoard(activeReplay, boundedReplayStep) : null;
  const activeReplayAction =
    activeReplay && boundedReplayStep > 0 ? activeReplay.actions[boundedReplayStep - 1] : null;
  const replaySummary = selectedReplayRecord ? buildReplaySummary(selectedReplayRecord) : null;
  const coachAdvice = coachEnabled ? buildCoachAdvice(board, difficulty.mines, status) : null;
  const adsEnabled = !proUnlocked;

  const persistSnapshot = useEffectEvent(
    async (snapshot: PlayerSnapshot, options?: { forceRemote?: boolean }) => {
      writeLocalSnapshot(snapshot);

      if (!user) {
        setSyncMessage(
          supabaseEnabled
            ? "Гостевой режим. История и тема сохранены на этом устройстве."
            : "Локальный режим. Профиль хранится в браузере."
        );
        return;
      }

      const signature = getSnapshotSyncSignature(snapshot);
      const shouldSyncRemote = shouldSyncSnapshotRemotely({
        force: options?.forceRemote,
        lastSyncedAt: lastRemoteSyncAtRef.current,
        lastSyncedSignature: lastRemoteSyncSignatureRef.current,
        now: Date.now(),
        signature,
        snapshot,
      });

      if (!shouldSyncRemote) {
        return;
      }

      if (remoteSyncInFlightRef.current) {
        pendingRemoteSyncRef.current = {
          forceRemote: Boolean(options?.forceRemote),
          snapshot,
        };
        return;
      }

      remoteSyncInFlightRef.current = true;
      setSyncMessage("Синхронизирую облачный профиль...");

      try {
        await saveRemoteSnapshot(user.id, user.email, snapshot);
        lastRemoteSyncAtRef.current = Date.now();
        lastRemoteSyncSignatureRef.current = signature;
        setSyncMessage("Облачный профиль синхронизирован.");
      } catch {
        setSyncMessage("Не удалось синхронизировать облачный профиль. Повторю позже.");
      } finally {
        remoteSyncInFlightRef.current = false;

        const pendingSync = pendingRemoteSyncRef.current;
        pendingRemoteSyncRef.current = null;

        if (pendingSync) {
          void persistSnapshot(pendingSync.snapshot, {
            forceRemote: pendingSync.forceRemote,
          });
        }
      }
    }
  );

  const applySnapshot = useEffectEvent((snapshot: PlayerSnapshot) => {
    const resumedGame = snapshot.activeGame;
    const nextDifficultyId = resumedGame?.difficultyId ?? snapshot.activeDifficultyId;
    const config = DIFFICULTIES[nextDifficultyId];

    const snapshotBestTimes = buildBestTimes(snapshot.history);
    const snapshotSkinContext = buildSkinUnlockContext(
      snapshot.history,
      snapshotBestTimes,
      snapshot.proUnlocked
    );

    setTheme(snapshot.theme);
    setActiveSkinId(
      resolveActiveSkinId(normalizeSkinId(snapshot.activeSkinId), snapshotSkinContext)
    );
    setActiveDifficultyId(nextDifficultyId);
    setHistory(snapshot.history);
    setProUnlocked(snapshot.proUnlocked);
    setCoachEnabled(snapshot.coachEnabled);
    setLeaderboardProfile(snapshot.leaderboardProfile);
    startTransition(() => {
      setBoard(resumedGame?.board ?? createEmptyBoard(config.rows, config.cols));
      setStatus(resumedGame?.status ?? "idle");
      setSeconds(resumedGame?.seconds ?? 0);
      setMoves(resumedGame?.moves ?? 0);
      setBoardZoom(getDefaultZoom(nextDifficultyId));
      setGameMode(resumedGame?.mode ?? "standard");
      setBattleChallenge(resumedGame?.battleChallenge ?? null);
      setBattleShareUrl(
        resumedGame?.battleChallenge && typeof window !== "undefined"
          ? buildBattleUrl(window.location.origin, resumedGame.battleChallenge)
          : ""
      );
      setInteractionMode(resumedGame?.interactionMode ?? "reveal");
      setReplayInitialBoard(resumedGame?.replayDraft?.initialBoard ?? null);
      setReplayActions(resumedGame?.replayDraft?.actions ?? []);
    });
  });

  const reconcileSession = useEffectEvent(async (session: Parameters<typeof mapSession>[0]) => {
    const identity = mapSession(session);
    setUser(identity);

    if (!identity) {
      reconciledUserIdRef.current = null;
      reconcilingUserIdRef.current = null;
      lastRemoteSyncAtRef.current = 0;
      lastRemoteSyncSignatureRef.current = "";
      pendingRemoteSyncRef.current = null;
      setSyncMessage(
        supabaseEnabled
          ? "Гостевой режим. Войдите, чтобы отправлять историю в облако."
          : "Локальный режим. Supabase не настроен."
      );
      setAuthResolved(true);
      return;
    }

    if (
      reconciledUserIdRef.current === identity.id ||
      reconcilingUserIdRef.current === identity.id
    ) {
      return;
    }

    reconcilingUserIdRef.current = identity.id;
    setSyncMessage("Загружаю облачный профиль...");

    try {
      const localSnapshot = readLocalSnapshot();
      const remoteSnapshot = await loadRemoteSnapshot(identity.id);
      const preferredSnapshot = getPreferredSnapshot(localSnapshot, remoteSnapshot);
      const signature = getSnapshotSyncSignature(preferredSnapshot);

      applySnapshot(preferredSnapshot);
      await saveRemoteSnapshot(identity.id, identity.email, preferredSnapshot);
      lastRemoteSyncAtRef.current = Date.now();
      lastRemoteSyncSignatureRef.current = signature;
      reconciledUserIdRef.current = identity.id;
      setAuthMessage(`Выполнен вход: ${identity.email}`);
      setSyncMessage("Облачный профиль синхронизирован.");
    } catch {
      setSyncMessage("Не удалось загрузить облачный профиль. Локальная игра доступна.");
    } finally {
      reconcilingUserIdRef.current = null;
      setAuthResolved(true);
    }
  });

  const refreshLeaderboard = useCallback(async (city = leaderboardProfile.city) => {
    if (!supabaseEnabled) {
      setLeaderboardEntries([]);
      setLeaderboardMessage("Supabase не настроен: лидерборд пока недоступен.");
      return;
    }

    setLeaderboardLoading(true);
    try {
      const entries = await loadCityLeaderboard({
        city,
        challengeDate: getDailyChallengeDateKey(),
        difficultyId: "classic",
      });

      setLeaderboardEntries(entries);
      setLeaderboardMessage(
        entries.length > 0
          ? `Топ ${city} обновлён.`
          : `Пока нет результатов из ${city} за сегодня.`
      );
    } catch {
      setLeaderboardMessage("Не удалось загрузить лидерборд. Попробуйте обновить позже.");
    } finally {
      setLeaderboardLoading(false);
    }
  }, [leaderboardProfile.city]);

  const publishDailyLeaderboardResult = useCallback(
    async (record: GameRecord, finishedGameMode: GameMode) => {
      if (finishedGameMode !== "daily" || record.outcome !== "won") {
        return;
      }

      if (!supabaseEnabled) {
        setLeaderboardMessage("Supabase не настроен: daily результат сохранён только локально.");
        return;
      }

      if (!user) {
        setLeaderboardMessage("Войдите в аккаунт, чтобы отправить daily результат в лидерборд.");
        return;
      }

      if (!isLeaderboardProfileReady(leaderboardProfile)) {
        setLeaderboardMessage("Укажите ник для лидерборда, затем следующий daily win попадёт в топ.");
        return;
      }

      try {
        const result = await submitDailyLeaderboardEntry({
          profile: leaderboardProfile,
          record,
          userId: user.id,
        });

        setLeaderboardMessage(
          result.saved
            ? `Daily результат отправлен в топ ${leaderboardProfile.city}.`
            : "В лидерборде уже сохранён ваш лучший daily результат за сегодня."
        );
        await refreshLeaderboard(leaderboardProfile.city);
      } catch {
        setLeaderboardMessage("Не удалось отправить результат в лидерборд.");
      }
    },
    [leaderboardProfile, refreshLeaderboard, user]
  );

  useEffect(() => {
    queueMicrotask(() => {
      const localSnapshot = readLocalSnapshot();
      applySnapshot(localSnapshot);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    queueMicrotask(() => {
      const url = new URL(window.location.href);
      const challenge = parseBattleChallenge(url.searchParams.get(BATTLE_QUERY_PARAM));
      if (!challenge) {
        return;
      }

      setBattleChallenge(challenge);
      setBattleShareUrl(buildBattleUrl(window.location.origin, challenge));
      setBattleMessage("Battle link найден. Нажмите «Принять батл», чтобы сыграть это поле.");
      setActivePanel("battle");
    });
  }, [hydrated]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.skin = activeSkinId;
  }, [activeSkinId]);

  useEffect(() => {
    if (!supabaseEnabled) {
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      return;
    }

    void client.auth.getSession().then(({ data }) => {
      void reconcileSession(data.session);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      void reconcileSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const timerId = window.setTimeout(() => {
      void refreshLeaderboard(leaderboardProfile.city);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [hydrated, leaderboardProfile.city, refreshLeaderboard]);

  useEffect(() => {
    if (!hydrated || !authResolved) {
      return;
    }

    const snapshot = buildSnapshot(
      theme,
      activeSkinId,
      activeDifficultyId,
      history,
      buildActiveGameSnapshot(
        activeDifficultyId,
        board,
        status,
        seconds,
        moves,
        interactionMode,
        gameMode,
        replayInitialBoard,
        replayActions,
        gameMode === "battle" ? battleChallenge : null
      ),
      proUnlocked,
      coachEnabled,
      leaderboardProfile
    );
    queueMicrotask(() => {
      void persistSnapshot(snapshot);
    });
  }, [
    activeDifficultyId,
    activeSkinId,
    authResolved,
    battleChallenge,
    board,
    coachEnabled,
    gameMode,
    history,
    hydrated,
    interactionMode,
    leaderboardProfile,
    moves,
    proUnlocked,
    replayActions,
    replayInitialBoard,
    seconds,
    status,
    theme,
  ]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const timerId = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [status]);

  function selectSkin(nextSkinId: SkinId) {
    if (!isSkinUnlocked(nextSkinId, skinContext)) {
      return;
    }

    setActiveSkinId(nextSkinId);
  }

  function resetGame(
    nextDifficultyId: DifficultyId = activeDifficultyId,
    nextMode: GameMode = gameMode
  ) {
    if (nextMode === "battle" && battleChallenge) {
      startBattleChallenge(battleChallenge);
      return;
    }

    const nextDifficulty = DIFFICULTIES[nextDifficultyId];
    startTransition(() => {
      setBoard(createEmptyBoard(nextDifficulty.rows, nextDifficulty.cols));
      setStatus("idle");
      setSeconds(0);
      setMoves(0);
      setBoardZoom(getDefaultZoom(nextDifficultyId));
      setGameMode(nextMode);
      if (nextMode !== "battle") {
        setBattleChallenge(null);
        setBattleShareUrl("");
        setBattleMessage("");
        clearBattleUrl();
      }
      setInteractionMode("reveal");
      setReplayInitialBoard(null);
      setReplayActions([]);
    });
  }

  function selectDifficulty(nextDifficultyId: DifficultyId) {
    setGameMode("standard");
    setActiveDifficultyId(nextDifficultyId);
    resetGame(nextDifficultyId, "standard");
  }

  function startDailyChallenge() {
    setActivePanel("battle");
    setActiveDifficultyId("classic");
    resetGame("classic", "daily");
  }

  function createAndStartBattle(nextDifficultyId: DifficultyId) {
    startBattleChallenge(createBattleChallenge(nextDifficultyId));
  }

  function startBattleChallenge(challenge: BattleChallenge) {
    const startBoard = buildBattleStartBoard(challenge);
    const shareUrl = getBattleShareUrl(challenge);

    replaceBattleUrl(challenge);
    setActivePanel("play");
    setActiveDifficultyId(challenge.difficultyId);
    startTransition(() => {
      setBoard(startBoard);
      setStatus("running");
      setSeconds(0);
      setMoves(0);
      setBoardZoom(getDefaultZoom(challenge.difficultyId));
      setGameMode("battle");
      setBattleChallenge(challenge);
      setBattleShareUrl(shareUrl);
      setBattleMessage("Battle запущен. Отправьте ссылку другу и сравните результат.");
      setInteractionMode("reveal");
      setReplayInitialBoard(startBoard);
      setReplayActions([]);
    });
  }

  async function copyBattleLink() {
    if (!battleShareUrl) {
      setBattleMessage("Сначала создайте battle link.");
      return;
    }

    try {
      await navigator.clipboard.writeText(battleShareUrl);
      setBattleMessage("Ссылка скопирована.");
    } catch {
      setBattleMessage("Не удалось скопировать автоматически. Ссылку можно выделить вручную.");
    }
  }

  function getBattleShareUrl(challenge: BattleChallenge): string {
    if (typeof window === "undefined") {
      return "";
    }

    return buildBattleUrl(window.location.origin, challenge);
  }

  function replaceBattleUrl(challenge: BattleChallenge) {
    if (typeof window === "undefined") {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set(BATTLE_QUERY_PARAM, getBattleChallengeId(challenge));
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function clearBattleUrl() {
    if (typeof window === "undefined") {
      return;
    }

    const url = new URL(window.location.href);
    if (!url.searchParams.has(BATTLE_QUERY_PARAM)) {
      return;
    }

    url.searchParams.delete(BATTLE_QUERY_PARAM);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function selectReplayStep(nextStep: number) {
    if (selectedReplayRecord && !selectedReplayId) {
      setSelectedReplayId(selectedReplayRecord.id);
    }

    setReplayStep(nextStep);
  }

  function selectReplayRecord(recordId: string) {
    const nextRecord = replayRecords.find((record) => record.id === recordId);
    setSelectedReplayId(recordId);
    setReplayStep(nextRecord?.replay?.actions.length ?? 0);
  }

  function openReplayRecord(record: GameRecord) {
    setActivePanel("play");
    setSelectedReplayId(record.id);
    setReplayStep(record.replay?.actions.length ?? 0);
  }

  function quickStart() {
    setActiveDifficultyId("quick");
    resetGame("quick", "standard");
  }

  function changeBoardZoom(direction: "in" | "out" | "reset") {
    if (direction === "reset") {
      setBoardZoom(getDefaultZoom(activeDifficultyId));
      return;
    }

    setBoardZoom((current) => clampZoom(current + (direction === "in" ? 0.15 : -0.15)));
  }

  function changeLeaderboardDisplayName(displayName: string) {
    setLeaderboardProfile((currentProfile) =>
      buildLeaderboardProfile(displayName, currentProfile.city)
    );
  }

  function changeLeaderboardCity(city: string) {
    setLeaderboardProfile((currentProfile) =>
      buildLeaderboardProfile(currentProfile.displayName, city)
    );
  }

  function finishGame(
    nextBoard: Cell[][],
    outcome: "won" | "lost",
    nextMoves: number,
    nextReplayInitialBoard: Cell[][] | null,
    nextReplayActions: ReplayAction[]
  ) {
    setBoard(nextBoard);
    setStatus(outcome);

    const replay =
      nextReplayInitialBoard && nextReplayActions.length > 0
        ? {
            initialBoard: nextReplayInitialBoard,
            finalBoard: nextBoard,
            actions: nextReplayActions,
          }
        : undefined;
    const newRecord: GameRecord = {
      id: crypto.randomUUID(),
      difficultyId: activeDifficultyId,
      difficultyLabel:
        gameMode === "battle" && battleChallenge
          ? `Battle ${difficulty.label} • ${battleChallenge.seed.toUpperCase()}`
          : gameMode === "daily"
          ? `Daily ${difficulty.label} • ${getDailyChallengeLabel()}`
          : difficulty.label,
      outcome,
      durationSeconds: seconds,
      moves: nextMoves,
      flagsPlaced: countFlags(nextBoard),
      boardFootprint:
        gameMode === "battle" && battleChallenge
          ? `${difficulty.rows}x${difficulty.cols}:${getBattleChallengeId(battleChallenge)}`
          : `${difficulty.rows}x${difficulty.cols}`,
      createdAt: new Date().toISOString(),
      ...(gameMode === "battle" && battleChallenge ? { battleChallenge } : {}),
      replay,
    };

    setHistory((currentHistory) => [newRecord, ...currentHistory].slice(0, 40));
    setSelectedReplayId(newRecord.id);
    setReplayStep(replay?.actions.length ?? 0);
    setReplayInitialBoard(null);
    setReplayActions([]);
    void publishDailyLeaderboardResult(newRecord, gameMode);
  }

  function handleReveal(row: number, col: number) {
    if (status === "won" || status === "lost") {
      return;
    }

    const currentCell = board[row]?.[col];
    if (!currentCell || currentCell.isFlagged || currentCell.isRevealed) {
      return;
    }

    const sourceBoard =
      status === "idle"
        ? initializeBoard(
            difficulty,
            row,
            col,
            board,
            gameMode === "daily" ? createSeededRandom(getDailyChallengeSeed(row, col)) : Math.random
          )
        : board;
    const nextMoves = moves + 1;
    const result = revealCell(sourceBoard, row, col);
    const clickedCell = sourceBoard[row][col];
    const nextReplayInitialBoard = replayInitialBoard ?? sourceBoard;
    const replayAction = buildRevealReplayAction(
      clickedCell,
      row,
      col,
      seconds,
      nextMoves,
      result.revealedCount,
      result.exploded
    );
    const nextReplayActions = [...replayActions, replayAction];

    setReplayInitialBoard(nextReplayInitialBoard);
    setReplayActions(nextReplayActions);
    setMoves(nextMoves);

    if (result.exploded) {
      finishGame(result.board, "lost", nextMoves, nextReplayInitialBoard, nextReplayActions);
      return;
    }

    if (isBoardCleared(result.board, difficulty.mines)) {
      finishGame(result.board, "won", nextMoves, nextReplayInitialBoard, nextReplayActions);
      return;
    }

    setBoard(result.board);
    setStatus("running");
  }

  function handleFlag(row: number, col: number) {
    if (status === "won" || status === "lost") {
      return;
    }

    const currentCell = board[row]?.[col];
    if (!currentCell || currentCell.isRevealed) {
      return;
    }

    setBoard(toggleFlag(board, row, col));

    if (status === "idle" && !replayInitialBoard) {
      return;
    }

    setReplayActions((currentActions) => [
      ...currentActions,
      buildFlagReplayAction(currentCell, row, col, seconds, moves),
    ]);
  }

  function handleCellAction(row: number, col: number) {
    if (interactionMode === "flag") {
      handleFlag(row, col);
      return;
    }

    handleReveal(row, col);
  }

  function handleRightClick(event: ReactMouseEvent<HTMLButtonElement>, row: number, col: number) {
    event.preventDefault();
    handleFlag(row, col);
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const client = getSupabaseClient();
    if (!client) {
      setAuthMessage("Supabase не настроен. Заполните `.env` и повторите.");
      return;
    }

    const email = authEmail.trim().toLowerCase();
    if (!email || authPassword.length < 6) {
      setAuthMessage("Введите email и пароль от 6 символов.");
      return;
    }

    if (authMode === "sign-up") {
      setAuthMessage("Создаю аккаунт...");
      const { data, error } = await client.auth.signUp({
        email,
        password: authPassword,
        options: {
          emailRedirectTo: getAuthRedirectUrl(),
        },
      });

      if (error) {
        setAuthMessage(error.message);
        return;
      }

      setAuthPassword("");
      if (data.session) {
        setAuthMessage(`Аккаунт создан: ${email}`);
        return;
      }

      setAuthMessage("Аккаунт создан. Проверьте почту для подтверждения.");
      return;
    }

    setAuthMessage("Выполняю вход...");
    const { error } = await client.auth.signInWithPassword({
      email,
      password: authPassword,
    });

    if (error) {
      setAuthMessage(error.message);
      return;
    }

    setAuthPassword("");
    setAuthMessage(`Выполнен вход: ${email}`);
  }

  async function handleSignOut() {
    const client = getSupabaseClient();
    if (!client) {
      return;
    }

    await client.auth.signOut();
    setAuthMessage("Вы вышли из облачного профиля. Локальная история сохранена.");
  }

  return (
    <>
      <GameShell
        activePanel={activePanel}
        header={
          <AppHeader
            onAccountOpen={() => setAccountOpen(true)}
            onNewGame={() => resetGame()}
            onThemeChange={setTheme}
            theme={theme}
            user={user}
          />
        }
        onPanelChange={setActivePanel}
        playPanel={
          <>
            <GameSection
              activeDifficultyId={activeDifficultyId}
              board={board}
              boardZoom={boardZoom}
              coachAdvice={coachAdvice}
              coachEnabled={coachEnabled}
              difficulty={difficulty}
              gameMode={gameMode}
              hasActiveProgress={hasActiveProgress}
              interactionMode={interactionMode}
              minesLeft={minesLeft}
              onCellAction={handleCellAction}
              onCoachEnabledChange={setCoachEnabled}
              onDifficultySelect={selectDifficulty}
              onFlagCell={handleFlag}
              onInteractionModeChange={setInteractionMode}
              onResetGame={() => resetGame()}
              onRevealCell={handleReveal}
              onRightClick={handleRightClick}
              onZoomChange={changeBoardZoom}
              progress={progress}
              scaledCellSize={scaledCellSize}
              seconds={seconds}
              status={status}
            />
            <AdSlot
              isVisible={adsEnabled && (status === "won" || status === "lost")}
              placement="post-game"
            />
            {selectedReplayRecord && activeReplay && replayBoard && replaySummary ? (
              <ReplaySection
                activeReplay={activeReplay}
                activeReplayAction={activeReplayAction}
                boundedReplayStep={boundedReplayStep}
                onReplaySelect={selectReplayRecord}
                onStepSelect={selectReplayStep}
                replayBoard={replayBoard}
                replayMaxStep={replayMaxStep}
                replayRecords={replayRecords}
                replaySummary={replaySummary}
                scaledCellSize={scaledCellSize}
                selectedReplayRecord={selectedReplayRecord}
              />
            ) : null}
          </>
        }
        sideFooter={<AdSlot compact isVisible={adsEnabled} placement="side-panel" />}
        sidePanel={
          <SidePanelContent
            activePanel={activePanel}
            battlePanel={
              <BattlePanel
                battleRecords={battleRecords}
                challenge={battleChallenge}
                message={battleMessage}
                onCopyLink={() => void copyBattleLink()}
                onCreateBattle={createAndStartBattle}
                onStartBattle={startBattleChallenge}
                shareUrl={battleShareUrl}
              />
            }
            citiesPanel={
              <CitiesPanel
                adsEnabled={adsEnabled}
                challengeDate={getDailyChallengeDateKey()}
                clientReady={hydrated}
                entries={leaderboardEntries}
                isLoading={leaderboardLoading}
                leaderboardMessage={leaderboardMessage}
                onCityChange={changeLeaderboardCity}
                onDisplayNameChange={changeLeaderboardDisplayName}
                onRefresh={() => void refreshLeaderboard(leaderboardProfile.city)}
                profile={leaderboardProfile}
                supabaseEnabled={supabaseEnabled}
                user={user}
              />
            }
            dailyPanel={<DailyPanel adsEnabled={adsEnabled} onStartDaily={startDailyChallenge} />}
            helpPanel={<HelpPanel onQuickStart={quickStart} tutorialSteps={tutorialSteps} />}
            historyPanel={<HistoryPanel history={history} onReplayOpen={openReplayRecord} />}
            proPanel={
              <ProPanel
                activeSkinId={activeSkinId}
                historyCount={history.length}
                onSelectSkin={selectSkin}
                proUnlocked={proUnlocked}
                skinContext={skinContext}
                status={status}
              />
            }
            statsPanel={
              <StatsPanel achievements={achievements} bestTimes={bestTimes} stats={stats} />
            }
          />
        }
      />
      <AccountDialog
        authEmail={authEmail}
        authMessage={authMessage}
        authMode={authMode}
        authPassword={authPassword}
        clientReady={hydrated}
        isOpen={accountOpen}
        onAuthEmailChange={setAuthEmail}
        onAuthModeChange={setAuthMode}
        onAuthPasswordChange={setAuthPassword}
        onClose={() => setAccountOpen(false)}
        onSignOut={() => void handleSignOut()}
        onSubmit={handleAuthSubmit}
        supabaseEnabled={supabaseEnabled}
        syncMessage={syncMessage}
        user={user}
      />
    </>
  );
}
