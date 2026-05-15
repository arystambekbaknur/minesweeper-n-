import {
  type Cell,
} from "@/lib/minesweeper";
import {
  type ReplayAction,
} from "@/lib/storage";
import {
  type CoachMark,
} from "@/lib/coach";

export const numberColors = [
  "",
  "text-sky-500",
  "text-emerald-500",
  "text-rose-500",
  "text-violet-500",
  "text-amber-500",
  "text-cyan-500",
  "text-fuchsia-500",
  "text-slate-500",
];

export function getCellContent(cell: Cell): string {
  if (cell.isRevealed) {
    if (cell.isMine) {
      return "✹";
    }
    return cell.adjacentMines > 0 ? String(cell.adjacentMines) : "";
  }

  return cell.isFlagged ? "⚑" : "•";
}

export function getCellLabel(cell: Cell): string {
  if (cell.isRevealed) {
    if (cell.isMine) {
      return cell.isExploded ? "Взорванная мина" : "Мина";
    }

    return cell.adjacentMines > 0
      ? `Открыта клетка, рядом ${cell.adjacentMines} мин`
      : "Открыта пустая клетка";
  }

  return cell.isFlagged ? "Клетка с флагом" : "Закрытая клетка";
}

export function getBoardCellClassName(
  cell: Cell,
  coachMark: CoachMark | null = null
): string {
  const coachClassName = coachMark ? ` coach-cell-${coachMark}` : "";

  if (!cell.isRevealed) {
    const baseClassName = cell.isFlagged
      ? "board-cell board-cell-hidden board-cell-flagged"
      : "board-cell board-cell-hidden";
    return `${baseClassName}${coachClassName}`;
  }

  if (cell.isMine) {
    const baseClassName = cell.isExploded
      ? "board-cell board-cell-open board-cell-mine board-cell-mine-hit"
      : "board-cell board-cell-open board-cell-mine";
    return `${baseClassName}${coachClassName}`;
  }

  const baseClassName = cell.adjacentMines > 0
    ? "board-cell board-cell-open board-cell-number"
    : "board-cell board-cell-open board-cell-clear";
  return `${baseClassName}${coachClassName}`;
}

export function getReplayCellClassName(cell: Cell, action: ReplayAction | null): string {
  const baseClassName = getBoardCellClassName(cell);
  if (!action || action.row !== cell.row || action.col !== cell.col) {
    return baseClassName;
  }

  if (action.result === "mine") {
    return `${baseClassName} replay-cell-active replay-cell-mistake`;
  }
  if (action.kind === "flag") {
    return `${baseClassName} replay-cell-active replay-cell-flag-action`;
  }

  return `${baseClassName} replay-cell-active replay-cell-risk`;
}
