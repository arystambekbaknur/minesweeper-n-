"use client";

import Link from "next/link";

import {
  DIFFICULTIES,
  formatDuration,
  type DifficultyId,
  type GameStatus,
} from "@/lib/minesweeper";
import {
  getBattleChallengeId,
  type BattleChallenge,
} from "@/lib/battle";
import { getDailyChallengeLabel } from "@/lib/daily";
import {
  CITY_OPTIONS,
  isLeaderboardProfileReady,
  type LeaderboardEntry,
  type LeaderboardProfile,
} from "@/lib/leaderboard-model";
import { formatHistoryDate } from "@/lib/player-insights";
import { getSkinDefinition, type SkinId, type SkinUnlockContext } from "@/lib/skins";
import { type GameRecord } from "@/lib/storage";
import { SkinsPanel } from "@/components/minesweeper/skins-panel";
import {
  AchievementTile,
  OfferCard,
  StatsTile,
} from "@/components/minesweeper-pieces";
import { AdSlot } from "@/components/minesweeper/ad-slot";
import { PanelCard } from "@/components/minesweeper/ui/panel-card";
import {
  type Achievement,
  type AppStats,
  type TutorialStep,
} from "@/components/minesweeper/types";

const difficultyList = Object.values(DIFFICULTIES);

export function DailyPanel({
  adsEnabled,
  onStartDaily,
}: {
  adsEnabled: boolean;
  onStartDaily: () => void;
}) {
  return (
    <PanelCard
      description="Одна classic-доска на всех игроков за сутки."
      title="Ежедневный вызов"
    >
      <AdSlot compact isVisible={adsEnabled} placement="daily" />
      <div className="challenge-panel">
        <div className="challenge-kicker">
          <span>Сегодня</span>
          <strong>{getDailyChallengeLabel()}</strong>
        </div>
        <div className="challenge-grid">
          <div className="challenge-cell">
            <span>Поле</span>
            <strong>16×16</strong>
          </div>
          <div className="challenge-cell">
            <span>Мины</span>
            <strong>40</strong>
          </div>
          <div className="challenge-cell">
            <span>Сид</span>
            <strong>Общий</strong>
          </div>
        </div>
      </div>
      <button className="primary-action w-full" onClick={onStartDaily} type="button">
        Играть daily
      </button>
    </PanelCard>
  );
}

export function BattlePanel({
  battleRecords,
  challenge,
  message,
  onCopyLink,
  onCreateBattle,
  onStartBattle,
  shareUrl,
}: {
  battleRecords: GameRecord[];
  challenge: BattleChallenge | null;
  message: string;
  onCopyLink: () => void;
  onCreateBattle: (difficultyId: DifficultyId) => void;
  onStartBattle: (challenge: BattleChallenge) => void;
  shareUrl: string;
}) {
  const challengeDifficulty = challenge ? DIFFICULTIES[challenge.difficultyId] : null;

  return (
    <PanelCard
      description="Асинхронный батл: одинаковое seeded-поле по ссылке, победитель определяется по времени и ходам."
      title="Battle Mode"
    >
      <div className="challenge-panel">
        <div className="challenge-kicker">
          <span>Формат</span>
          <strong>Challenge link</strong>
        </div>
        <div className="challenge-grid">
          <div className="challenge-cell">
            <span>Поле</span>
            <strong>Same seed</strong>
          </div>
          <div className="challenge-cell">
            <span>Старт</span>
            <strong>Center open</strong>
          </div>
          <div className="challenge-cell">
            <span>Победа</span>
            <strong>Time + moves</strong>
          </div>
        </div>
      </div>

      <div className="mode-rack flex-wrap" aria-label="Создать battle">
        {difficultyList.map((difficulty) => (
          <button
            className="mode-chip"
            key={difficulty.id}
            onClick={() => onCreateBattle(difficulty.id)}
            type="button"
          >
            {difficulty.id}
          </button>
        ))}
      </div>

      {challenge && challengeDifficulty ? (
        <div className="space-y-3">
          <div className="challenge-grid">
            <div className="challenge-cell">
              <span>Сложность</span>
              <strong>{challengeDifficulty.label}</strong>
            </div>
            <div className="challenge-cell">
              <span>Seed</span>
              <strong>{challenge.seed.toUpperCase()}</strong>
            </div>
            <div className="challenge-cell">
              <span>ID</span>
              <strong>{getBattleChallengeId(challenge)}</strong>
            </div>
          </div>

          {shareUrl ? (
            <input
              className="input-field"
              onFocus={(event) => event.currentTarget.select()}
              readOnly
              value={shareUrl}
            />
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            <button className="primary-action" onClick={() => onStartBattle(challenge)} type="button">
              Играть это поле
            </button>
            <button className="secondary-action" onClick={onCopyLink} type="button">
              Скопировать ссылку
            </button>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          Создайте battle link или откройте ссылку друга. Поле будет одинаковым для всех, кто
          играет по этому seed.
        </div>
      )}

      {message ? <p className="text-sm text-[var(--muted)]">{message}</p> : null}

      {challenge ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-[var(--foreground)]">Ваши результаты по этому battle</p>
          {battleRecords.length === 0 ? (
            <div className="empty-state">Пока нет завершённых попыток по этой ссылке.</div>
          ) : (
            battleRecords.slice(0, 5).map((record, index) => (
              <div className="list-row" key={record.id}>
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    #{index + 1} {record.outcome === "won" ? "Победа" : "Поражение"}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{record.moves} ходов</p>
                </div>
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {formatDuration(record.durationSeconds)}
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}
    </PanelCard>
  );
}

export function CitiesPanel({
  challengeDate,
  clientReady,
  entries,
  isLoading,
  leaderboardMessage,
  adsEnabled,
  onCityChange,
  onDisplayNameChange,
  onRefresh,
  profile,
  supabaseEnabled,
  user,
}: {
  challengeDate: string;
  clientReady: boolean;
  entries: LeaderboardEntry[];
  isLoading: boolean;
  leaderboardMessage: string;
  adsEnabled: boolean;
  onCityChange: (city: string) => void;
  onDisplayNameChange: (displayName: string) => void;
  onRefresh: () => void;
  profile: LeaderboardProfile;
  supabaseEnabled: boolean;
  user: { id: string; email: string } | null;
}) {
  const profileReady = isLeaderboardProfileReady(profile);

  return (
    <PanelCard
      description="Сравнение daily-побед по городам. Нужен вход в профиле (иконка в шапке)."
      title={`Топ городов · ${profile.city}`}
    >
      <AdSlot city={profile.city} compact isVisible={adsEnabled} placement="cities" />
      {!clientReady ? (
        <div className="empty-state">Загружаю…</div>
      ) : (
        <>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              className="input-field"
              defaultValue={profile.displayName}
              key={profile.displayName}
              maxLength={24}
              onBlur={(event) => onDisplayNameChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur();
                }
              }}
              placeholder="Ваш ник"
              type="text"
            />
            <select
              className="input-field"
              onChange={(event) => onCityChange(event.target.value)}
              value={profile.city}
            >
              {CITY_OPTIONS.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <button
              className="secondary-action"
              disabled={!supabaseEnabled || isLoading}
              onClick={onRefresh}
              type="button"
            >
              {isLoading ? "…" : "Обновить"}
            </button>
          </div>
          <div className="challenge-grid">
            <div className="challenge-cell">
              <span>Режим</span>
              <strong>Daily Classic</strong>
            </div>
            <div className="challenge-cell">
              <span>Дата</span>
              <strong>{challengeDate}</strong>
            </div>
            <div className="challenge-cell">
              <span>Город</span>
              <strong>{profile.city}</strong>
            </div>
          </div>
          {!supabaseEnabled ? (
            <div className="empty-state">Нужен Supabase в `.env`.</div>
          ) : !user ? (
            <div className="empty-state">Войдите через иконку профиля в шапке.</div>
          ) : !profileReady ? (
            <div className="empty-state">Укажите ник (минимум 2 символа).</div>
          ) : null}
          {leaderboardMessage ? <p className="text-sm text-[var(--muted)]">{leaderboardMessage}</p> : null}
          <div className="space-y-2">
            {entries.length === 0 ? (
              <div className="empty-state">Пока нет результатов за сегодня в {profile.city}.</div>
            ) : (
              entries.map((entry, index) => (
                <div className="list-row" key={entry.id}>
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      #{index + 1} {entry.displayName}
                      {entry.userId === user?.id ? " · вы" : ""}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {entry.city} · {entry.moves} ходов
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    {formatDuration(entry.durationSeconds)}
                  </p>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </PanelCard>
  );
}

export function StatsPanel({
  achievements,
  bestTimes,
  stats,
}: {
  achievements: Achievement[];
  bestTimes: Partial<Record<DifficultyId, number>>;
  stats: AppStats;
}) {
  return (
    <div className="side-panel-stack">
      <PanelCard title="Сводка">
        <div className="grid gap-2 grid-cols-2">
          <StatsTile label="Партий" value={String(stats.totalGames)} />
          <StatsTile label="Побед" value={String(stats.wins)} />
          <StatsTile label="Win rate" value={`${stats.winRate}%`} />
          <StatsTile label="Серия" value={String(stats.currentStreak)} />
          <StatsTile label="Лучшая серия" value={String(stats.bestStreak)} />
          <StatsTile label="Среднее время" value={formatDuration(stats.averageSeconds)} />
        </div>
      </PanelCard>
      <PanelCard title="Рекорды по сложности">
        <div className="space-y-2">
          {difficultyList.map((item) => (
            <div className="list-row" key={item.id}>
              <span className="text-sm text-[var(--foreground)]">{item.label}</span>
              <span className="text-sm font-medium text-[var(--foreground)]">
                {bestTimes[item.id] ? formatDuration(bestTimes[item.id]!) : "—"}
              </span>
            </div>
          ))}
        </div>
      </PanelCard>
      <PanelCard title="Достижения">
        <div className="grid gap-2">
          {achievements.map((achievement) => (
            <AchievementTile
              key={achievement.id}
              label={achievement.label}
              unlocked={achievement.unlocked}
              copy={achievement.copy}
              rewardSkinLabel={
                achievement.unlockSkinId
                  ? getSkinDefinition(achievement.unlockSkinId as SkinId).label
                  : undefined
              }
            />
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function HistoryPanel({
  history,
  onReplayOpen,
}: {
  history: GameRecord[];
  onReplayOpen: (record: GameRecord) => void;
}) {
  return (
    <PanelCard title={`История партий · ${history.length}`}>
      {history.length === 0 ? (
        <div className="empty-state">Сыграйте первую партию — она появится здесь.</div>
      ) : (
        <div className="space-y-2">
          {history.slice(0, 12).map((record) => (
            <div className="list-row history-row" key={record.id}>
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {record.difficultyLabel} · {record.outcome === "won" ? "победа" : "поражение"}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {formatHistoryDate(record.createdAt)} · {record.moves} ходов
                </p>
              </div>
              <div className="history-row-actions">
                <span className="text-sm font-medium">{formatDuration(record.durationSeconds)}</span>
                {record.replay ? (
                  <button
                    className="secondary-action"
                    onClick={() => onReplayOpen(record)}
                    type="button"
                  >
                    Replay
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </PanelCard>
  );
}

export function HelpPanel({
  onQuickStart,
  tutorialSteps,
}: {
  onQuickStart: () => void;
  tutorialSteps: TutorialStep[];
}) {
  return (
    <PanelCard title="Как играть">
      <button className="secondary-action mb-3" onClick={onQuickStart} type="button">
        Быстрый старт (Quick)
      </button>
      <ul className="tutorial-list">
        {tutorialSteps.map((step) => (
          <li key={step.title} className={step.done ? "done" : ""}>
            <span className="tutorial-mark">{step.done ? "✓" : "○"}</span>
            <span>
              <strong>{step.title}</strong> — {step.copy}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-[var(--muted)]">Первый клик по полю всегда безопасен.</p>
    </PanelCard>
  );
}

export function ProPanel({
  activeSkinId,
  historyCount,
  onSelectSkin,
  proUnlocked,
  skinContext,
  status,
}: {
  activeSkinId: SkinId;
  historyCount: number;
  onSelectSkin: (skinId: SkinId) => void;
  proUnlocked: boolean;
  skinContext: SkinUnlockContext;
  status: GameStatus;
}) {
  return (
    <div className="side-panel-stack">
      <PanelCard
        description="Один раз навсегда. Базовая игра остаётся бесплатной."
        title="Pro · 1000 ₸ lifetime"
      >
        <AdSlot compact isVisible={!proUnlocked} placement="pro" />
        <div className="grid gap-2 sm:grid-cols-2">
          <OfferCard
            title="Free"
            tone="soft"
            items={[
              "3 сложности",
              "Daily и топ городов",
              "История и базовые статы",
              "Навязчивая mock-реклама",
            ]}
          />
          <OfferCard
            title="Pro"
            tone="strong"
            items={[
              "Без рекламы навсегда",
              "Расширенная аналитика",
              "Скины и свои поля",
              "Pro badge в leaderboard",
            ]}
          />
        </div>
        {!proUnlocked && historyCount > 0 && status !== "running" ? (
          <p className="mt-3 text-sm text-[var(--muted)]">
            Сейчас реклама специально навязчивая. Pro полностью убирает sponsor slots.
          </p>
        ) : null}
        <Link className="primary-action w-full justify-center mt-3" href="/api/checkout">
          Купить Pro за 1000 ₸
        </Link>
      </PanelCard>
      <PanelCard
        description="Бесплатные, Pro и скины за достижения. Выбор применяется к полю сразу."
        title="Скины"
      >
        <SkinsPanel
          activeSkinId={activeSkinId}
          context={skinContext}
          onSelectSkin={onSelectSkin}
        />
      </PanelCard>
    </div>
  );
}
