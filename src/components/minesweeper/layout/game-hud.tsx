"use client";

import { formatDuration } from "@/lib/minesweeper";
import { type GameStatus } from "@/lib/minesweeper";

function hudFace(status: GameStatus): string {
  if (status === "won") {
    return "😎";
  }
  if (status === "lost") {
    return "😵";
  }
  if (status === "running") {
    return "🙂";
  }
  return "🙂";
}

function formatMineCounter(value: number): string {
  const clamped = Math.max(-99, Math.min(999, value));
  const sign = clamped < 0 ? "-" : "";
  const digits = String(Math.abs(clamped)).padStart(3, "0");
  return `${sign}${digits}`.slice(0, 4);
}

function formatTimer(seconds: number): string {
  const clamped = Math.min(seconds, 999);
  return String(clamped).padStart(3, "0");
}

export function GameHud({
  minesLeft,
  onReset,
  seconds,
  status,
}: {
  minesLeft: number;
  onReset: () => void;
  seconds: number;
  status: GameStatus;
}) {
  return (
    <div className="game-hud" role="toolbar" aria-label="Панель игры">
      <div className="hud-counter" aria-label={`Осталось мин: ${minesLeft}`}>
        {formatMineCounter(minesLeft)}
      </div>
      <button
        aria-label="Новая игра"
        className="hud-face"
        onClick={onReset}
        type="button"
      >
        {hudFace(status)}
      </button>
      <div className="hud-counter" aria-label={`Время: ${formatDuration(seconds)}`}>
        {formatTimer(seconds)}
      </div>
    </div>
  );
}
