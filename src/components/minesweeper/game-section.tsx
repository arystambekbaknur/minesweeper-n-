"use client";

import { Bot, Flag, Hash } from "lucide-react";
import { Fragment, type MouseEvent as ReactMouseEvent } from "react";

import {
  DIFFICULTIES,
  type Cell,
  type DifficultyConfig,
  type DifficultyId,
  type GameStatus,
} from "@/lib/minesweeper";
import { getCoachMark, type CoachAdvice } from "@/lib/coach";
import { getDailyChallengeLabel } from "@/lib/daily";
import { type GameMode, type InteractionMode } from "@/lib/storage";
import { CellButton } from "@/components/minesweeper-pieces";
import { GameHud } from "@/components/minesweeper/layout/game-hud";

const difficultyList = Object.values(DIFFICULTIES);

export function GameSection({
  activeDifficultyId,
  board,
  boardZoom,
  coachAdvice,
  coachEnabled,
  difficulty,
  gameMode,
  hasActiveProgress,
  interactionMode,
  minesLeft,
  onCellAction,
  onCoachEnabledChange,
  onDifficultySelect,
  onFlagCell,
  onInteractionModeChange,
  onResetGame,
  onRevealCell,
  onRightClick,
  onZoomChange,
  progress,
  scaledCellSize,
  seconds,
  status,
}: {
  activeDifficultyId: DifficultyId;
  board: Cell[][];
  boardZoom: number;
  coachAdvice: CoachAdvice | null;
  coachEnabled: boolean;
  difficulty: DifficultyConfig;
  gameMode: GameMode;
  hasActiveProgress: boolean;
  interactionMode: InteractionMode;
  minesLeft: number;
  onCellAction: (row: number, col: number) => void;
  onCoachEnabledChange: (enabled: boolean) => void;
  onDifficultySelect: (difficultyId: DifficultyId) => void;
  onFlagCell: (row: number, col: number) => void;
  onInteractionModeChange: (mode: InteractionMode) => void;
  onResetGame: () => void;
  onRevealCell: (row: number, col: number) => void;
  onRightClick: (event: ReactMouseEvent<HTMLButtonElement>, row: number, col: number) => void;
  onZoomChange: (direction: "in" | "out" | "reset") => void;
  progress: number;
  scaledCellSize: number;
  seconds: number;
  status: GameStatus;
}) {
  return (
    <section className="game-card">
      <div className="difficulty-tabs" role="tablist" aria-label="Сложность">
        {difficultyList.map((item) => (
          <button
            key={item.id}
            aria-selected={item.id === activeDifficultyId}
            className={item.id === activeDifficultyId ? "difficulty-tab active" : "difficulty-tab"}
            onClick={() => onDifficultySelect(item.id)}
            role="tab"
            type="button"
          >
            {item.label}
          </button>
        ))}
        {gameMode === "daily" || gameMode === "battle" ? (
          <span className="difficulty-tab daily-badge" role="status">
            {gameMode === "battle" ? "Battle" : "Daily"}
          </span>
        ) : null}
      </div>

      <GameHud minesLeft={minesLeft} onReset={onResetGame} seconds={seconds} status={status} />

      <div className="game-toolbar">
        <div className="mode-rack" aria-label="Инструмент">
          <button
            aria-label="Открыть клетку"
            className={interactionMode === "reveal" ? "mode-chip icon-chip active" : "mode-chip icon-chip"}
            onClick={() => onInteractionModeChange("reveal")}
            type="button"
          >
            <Hash aria-hidden size={16} />
          </button>
          <button
            aria-label="Поставить флаг"
            className={interactionMode === "flag" ? "mode-chip icon-chip active" : "mode-chip icon-chip"}
            onClick={() => onInteractionModeChange("flag")}
            type="button"
          >
            <Flag aria-hidden size={16} />
          </button>
        </div>
        <div className="mode-rack" title="Масштаб">
          <button className="mode-chip" onClick={() => onZoomChange("out")} type="button">
            −
          </button>
          <button className="mode-chip" onClick={() => onZoomChange("reset")} type="button">
            {Math.round(boardZoom * 100)}%
          </button>
          <button className="mode-chip" onClick={() => onZoomChange("in")} type="button">
            +
          </button>
        </div>
        <button
          aria-label={coachEnabled ? "Выключить подсказки" : "Включить подсказки"}
          className={coachEnabled ? "mode-chip icon-chip active" : "mode-chip icon-chip"}
          onClick={() => onCoachEnabledChange(!coachEnabled)}
          type="button"
        >
          <Bot aria-hidden size={16} />
        </button>
      </div>

      {coachEnabled && coachAdvice ? (
        <CoachHint advice={coachAdvice} onFlagCell={onFlagCell} onRevealCell={onRevealCell} />
      ) : null}

      <div className="board-well">
        <div className="board-scroll">
          <div
            className="board-coordinate-grid"
            style={{
              gridTemplateColumns: `2.4rem repeat(${difficulty.cols}, ${scaledCellSize}px)`,
            }}
          >
            <div className="board-coordinate-corner" aria-hidden="true" />
            {Array.from({ length: difficulty.cols }, (_, col) => (
              <div className="board-coordinate-label" key={`col-${col}`} aria-hidden="true">
                C{col + 1}
              </div>
            ))}
            {board.map((row, rowIndex) => (
              <Fragment key={`row-group-${rowIndex}`}>
                <div
                  className="board-coordinate-label board-coordinate-row"
                  aria-hidden="true"
                >
                  R{rowIndex + 1}
                </div>
                {row.map((cell) => (
                  <CellButton
                    key={`${cell.row}-${cell.col}`}
                    cell={cell}
                    coachMark={coachAdvice ? getCoachMark(cell, coachAdvice) : null}
                    onClick={() => onCellAction(cell.row, cell.col)}
                    onRightClick={(event) => onRightClick(event, cell.row, cell.col)}
                  />
                ))}
              </Fragment>
            ))}
          </div>
        </div>
        <p className="board-hint">
          Координаты читаются как ряд и колонка: R1 C8 = первая строка, восьмая колонка.{" "}
          {gameMode === "battle"
            ? "Battle seed · одинаковая доска по ссылке"
            : gameMode === "daily"
            ? `Доска дня · ${getDailyChallengeLabel()}`
            : `${difficulty.rows}×${difficulty.cols} · ${difficulty.mines} мин`}
          {progress > 0 && status === "running" ? ` · ${progress}%` : ""}
          {hasActiveProgress ? " · сохранено" : ""}
        </p>
      </div>
    </section>
  );
}

function CoachHint({
  advice,
  onFlagCell,
  onRevealCell,
}: {
  advice: CoachAdvice;
  onFlagCell: (row: number, col: number) => void;
  onRevealCell: (row: number, col: number) => void;
}) {
  const canReveal = advice.target && (advice.kind === "start" || advice.kind === "open");
  const canFlag = advice.target && advice.kind === "flag";

  return (
    <div className={`coach-panel coach-panel-${advice.tone}`}>
      <p className="coach-message">{advice.message}</p>
      <div className="coach-actions">
        {canReveal ? (
          <button
            className="secondary-action coach-action"
            onClick={() => onRevealCell(advice.target!.row, advice.target!.col)}
            type="button"
          >
            {advice.actionLabel}
          </button>
        ) : null}
        {canFlag ? (
          <button
            className="secondary-action coach-action"
            onClick={() => onFlagCell(advice.target!.row, advice.target!.col)}
            type="button"
          >
            {advice.actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
