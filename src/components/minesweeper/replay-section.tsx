"use client";

import { SkipBack, SkipForward } from "lucide-react";

import {
  formatDuration,
  type Cell,
} from "@/lib/minesweeper";
import {
  formatHistoryDate,
} from "@/lib/player-insights";
import {
  formatReplayAction,
} from "@/lib/replay";
import {
  type GameRecord,
  type GameReplay,
  type ReplayAction,
} from "@/lib/storage";
import {
  ReplayCell,
  StatsTile,
} from "@/components/minesweeper-pieces";
import {
  type ReplaySummary,
} from "@/components/minesweeper/types";

export function ReplaySection({
  activeReplay,
  activeReplayAction,
  boundedReplayStep,
  onReplaySelect,
  onStepSelect,
  replayBoard,
  replayMaxStep,
  replayRecords,
  replaySummary,
  scaledCellSize,
  selectedReplayRecord,
}: {
  activeReplay: GameReplay;
  activeReplayAction: ReplayAction | null;
  boundedReplayStep: number;
  onReplaySelect: (recordId: string) => void;
  onStepSelect: (step: number) => void;
  replayBoard: Cell[][];
  replayMaxStep: number;
  replayRecords: GameRecord[];
  replaySummary: ReplaySummary;
  scaledCellSize: number;
  selectedReplayRecord: GameRecord;
}) {
  return (
    <section className="game-card replay-panel">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label">Replay mode</p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
            {selectedReplayRecord.difficultyLabel} ·{" "}
            {selectedReplayRecord.outcome === "won" ? "победа" : "поражение"}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {formatHistoryDate(selectedReplayRecord.createdAt)} · {boundedReplayStep}/
            {replayMaxStep}
          </p>
        </div>
        <select
          className="replay-select"
          onChange={(event) => onReplaySelect(event.target.value)}
          value={selectedReplayRecord.id}
        >
          {replayRecords.map((record) => (
            <option key={record.id} value={record.id}>
              {record.difficultyLabel} · {formatDuration(record.durationSeconds)}
            </option>
          ))}
        </select>
      </div>

      <div className="replay-summary-grid">
        <StatsTile label="Риск-клики" value={String(replaySummary.risks)} />
        <StatsTile label="Флаги" value={String(replaySummary.flags)} />
        <StatsTile label="Ошибки" value={String(replaySummary.mistakes)} />
        <StatsTile label="Каскады" value={String(replaySummary.cascades)} />
      </div>

      <div className="replay-controls">
        <button
          aria-label="Предыдущий шаг replay"
          className="secondary-action icon-button"
          disabled={boundedReplayStep === 0}
          onClick={() => onStepSelect(Math.max(0, boundedReplayStep - 1))}
          title="Предыдущий шаг"
          type="button"
        >
          <SkipBack aria-hidden="true" size={16} />
        </button>
        <input
          aria-label="Шаг replay"
          className="replay-range"
          max={replayMaxStep}
          min={0}
          onChange={(event) => onStepSelect(Number(event.target.value))}
          type="range"
          value={boundedReplayStep}
        />
        <button
          aria-label="Следующий шаг replay"
          className="secondary-action icon-button"
          disabled={boundedReplayStep === replayMaxStep}
          onClick={() => onStepSelect(Math.min(replayMaxStep, boundedReplayStep + 1))}
          title="Следующий шаг"
          type="button"
        >
          <SkipForward aria-hidden="true" size={16} />
        </button>
      </div>

      <div className="replay-layout">
        <div className="replay-board-frame">
          <div
            className="board-grid"
            style={{
              gridTemplateColumns: `repeat(${activeReplay.initialBoard[0]?.length ?? 0}, ${Math.max(
                24,
                Math.round(scaledCellSize * 0.86)
              )}px)`,
            }}
          >
            {replayBoard.map((row) =>
              row.map((cell) => (
                <ReplayCell
                  key={`${cell.row}-${cell.col}`}
                  action={activeReplayAction}
                  cell={cell}
                />
              ))
            )}
          </div>
        </div>

        <ol className="replay-event-list">
          {activeReplay.actions.map((action, index) => (
            <li key={action.id}>
              <button
                className={index + 1 === boundedReplayStep ? "replay-event active" : "replay-event"}
                onClick={() => onStepSelect(index + 1)}
                type="button"
              >
                <span>{index + 1}</span>
                <strong>{formatReplayAction(action)}</strong>
                <small>
                  {formatDuration(action.atSeconds)} · r{action.row + 1} c{action.col + 1}
                </small>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
