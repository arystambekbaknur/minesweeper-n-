"use client";

import { Flag } from "lucide-react";
import {
  type MouseEvent as ReactMouseEvent,
} from "react";

import {
  getBoardCellClassName,
  getCellContent,
  getCellLabel,
  getReplayCellClassName,
  numberColors,
} from "@/lib/board-view";
import {
  type CoachMark,
} from "@/lib/coach";
import {
  type Cell,
} from "@/lib/minesweeper";
import {
  type ReplayAction,
} from "@/lib/storage";

export function CellButton({
  cell,
  coachMark,
  onClick,
  onRightClick,
}: {
  cell: Cell;
  coachMark: CoachMark | null;
  onClick: () => void;
  onRightClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
}) {
  const label = getCellLabel(cell);
  const content = getCellContent(cell);

  return (
    <button
      aria-label={`${label}, R${cell.row + 1} C${cell.col + 1}`}
      className={getBoardCellClassName(cell, coachMark)}
      onClick={onClick}
      onContextMenu={onRightClick}
      title={`R${cell.row + 1} C${cell.col + 1}`}
      type="button"
    >
      {cell.isRevealed ? (
        cell.isMine ? (
          <span className={cell.isExploded ? "text-rose-100" : "text-[var(--foreground)]"}>✹</span>
        ) : cell.adjacentMines > 0 ? (
          <span className={numberColors[cell.adjacentMines]}>{content}</span>
        ) : null
      ) : (
        <span className={cell.isFlagged ? "cell-flag-icon" : "cell-hidden-marker"}>
          {cell.isFlagged ? <Flag aria-hidden="true" size={16} strokeWidth={2.4} /> : content}
        </span>
      )}
    </button>
  );
}

export function ReplayCell({
  cell,
  action,
}: {
  cell: Cell;
  action: ReplayAction | null;
}) {
  const content = getCellContent(cell);

  return (
    <div className={getReplayCellClassName(cell, action)} aria-label={getCellLabel(cell)}>
      {cell.isRevealed ? (
        cell.isMine ? (
          <span className={cell.isExploded ? "text-rose-700" : "text-[var(--foreground)]"}>✹</span>
        ) : cell.adjacentMines > 0 ? (
          <span className={numberColors[cell.adjacentMines]}>{content}</span>
        ) : null
      ) : (
        <span className={cell.isFlagged ? "cell-flag-icon" : "cell-hidden-marker"}>
          {cell.isFlagged ? <Flag aria-hidden="true" size={16} strokeWidth={2.4} /> : content}
        </span>
      )}
    </div>
  );
}

export function StatusPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="status-pill">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function StatsTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-soft)] p-3">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

export function SkinCard({ label, locked }: { label: string; locked: boolean }) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-soft)] p-3">
      <div className="mb-2 h-10 rounded-md bg-[var(--line)] opacity-40" />
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--foreground)]">{label}</p>
          <p className="text-xs text-[var(--muted)]">{locked ? "Pro" : "Открыто"}</p>
        </div>
        <span className="text-xs font-medium text-[var(--muted)]">{locked ? "—" : "✓"}</span>
      </div>
    </div>
  );
}

export function OfferCard({
  title,
  tone,
  items,
}: {
  title: string;
  tone: "soft" | "strong";
  items: string[];
}) {
  return (
    <div
      className={
        tone === "strong"
          ? "rounded-[var(--radius)] border border-[var(--accent-strong)] bg-[var(--panel-soft)] p-3"
          : "rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-soft)] p-3"
      }
    >
      <p className="font-semibold text-[var(--foreground)]">{title}</p>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[var(--muted)]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function AchievementTile({
  label,
  unlocked,
  copy,
  rewardSkinLabel,
}: {
  label: string;
  unlocked: boolean;
  copy: string;
  rewardSkinLabel?: string;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-soft)] p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-[var(--foreground)]">{label}</p>
        <span className="text-xs text-[var(--muted)]">{unlocked ? "✓" : ""}</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{copy}</p>
      {rewardSkinLabel ? (
        <p className="mt-2 text-xs font-medium text-[var(--accent)]">Скин: {rewardSkinLabel}</p>
      ) : null}
    </div>
  );
}
