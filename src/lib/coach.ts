import {
  countFlags,
  type Cell,
  type GameStatus,
} from "@/lib/minesweeper";

export type CoachActionKind = "start" | "open" | "flag" | "review" | "complete";
export type CoachTone = "sure" | "estimate" | "warning" | "neutral";
export type CoachMark = "open" | "flag";

export type CoachAdvice = {
  kind: CoachActionKind;
  title: string;
  message: string;
  reason: string;
  confidenceLabel: string;
  tone: CoachTone;
  target?: {
    row: number;
    col: number;
  };
  actionLabel?: string;
};

type CoachConstraint = {
  clue: Cell;
  cellIds: string[];
  minesNeeded: number;
};

export function buildCoachAdvice(
  board: Cell[][],
  totalMines: number,
  status: GameStatus
): CoachAdvice {
  if (status === "won") {
    return {
      kind: "complete",
      title: "Партия закрыта",
      message: "Все безопасные клетки уже открыты.",
      reason: "Coach появится снова в новой партии.",
      confidenceLabel: "Готово",
      tone: "neutral",
    };
  }

  if (status === "lost") {
    return {
      kind: "review",
      title: "Разбор ошибки",
      message: "Посмотрите replay: он покажет ход, на котором риск стал критичным.",
      reason: "После поражения поле раскрыто, поэтому советы по текущему ходу уже не нужны.",
      confidenceLabel: "Replay",
      tone: "warning",
    };
  }

  const openingCell = findOpeningCell(board);
  if (status === "idle" && openingCell) {
    return {
      kind: "start",
      title: "Первый ход безопасен",
      message: `${formatCoachCell(openingCell)} хорошо подходит для старта: первая открытая клетка в этой версии никогда не содержит мину.`,
      reason: "Центральные клетки обычно дают больше информации после первого каскада.",
      confidenceLabel: "100%",
      tone: "sure",
      target: { row: openingCell.row, col: openingCell.col },
      actionLabel: `Открыть ${formatCoachCell(openingCell)}`,
    };
  }

  const constraints = buildCoachConstraints(board);
  const contradiction = findCoachContradiction(constraints);
  if (contradiction) {
    return contradiction;
  }

  const directAdvice = buildDirectCoachAdvice(constraints);
  if (directAdvice) {
    return directAdvice;
  }

  const subsetAdvice = buildSubsetCoachAdvice(constraints);
  if (subsetAdvice) {
    return subsetAdvice;
  }

  return buildRiskCoachAdvice(board, constraints, totalMines);
}

export function getCoachMark(cell: Cell, advice: CoachAdvice): CoachMark | null {
  if (!advice.target || advice.target.row !== cell.row || advice.target.col !== cell.col) {
    return null;
  }

  if (advice.kind === "flag") {
    return "flag";
  }

  if (advice.kind === "start" || advice.kind === "open") {
    return "open";
  }

  return null;
}

function findOpeningCell(board: Cell[][]): Cell | null {
  const cells = board.flat().filter((cell) => !cell.isRevealed && !cell.isFlagged);
  if (cells.length === 0) {
    return null;
  }

  const centerRow = (board.length - 1) / 2;
  const centerCol = (board[0].length - 1) / 2;

  return cells.reduce((bestCell, cell) => {
    const bestDistance = Math.abs(bestCell.row - centerRow) + Math.abs(bestCell.col - centerCol);
    const cellDistance = Math.abs(cell.row - centerRow) + Math.abs(cell.col - centerCol);
    return cellDistance < bestDistance ? cell : bestCell;
  }, cells[0]);
}

function buildCoachConstraints(board: Cell[][]): CoachConstraint[] {
  const constraints: CoachConstraint[] = [];

  for (const row of board) {
    for (const cell of row) {
      if (!cell.isRevealed || cell.isMine || cell.adjacentMines === 0) {
        continue;
      }

      const neighbors = getBoardNeighbors(board, cell.row, cell.col);
      const flaggedCount = neighbors.filter((neighbor) => neighbor.isFlagged).length;
      const closedNeighbors = neighbors.filter(
        (neighbor) => !neighbor.isRevealed && !neighbor.isFlagged
      );

      if (closedNeighbors.length === 0) {
        continue;
      }

      constraints.push({
        clue: cell,
        cellIds: closedNeighbors.map(getCellId),
        minesNeeded: cell.adjacentMines - flaggedCount,
      });
    }
  }

  return constraints;
}

function findCoachContradiction(constraints: CoachConstraint[]): CoachAdvice | null {
  for (const constraint of constraints) {
    if (constraint.minesNeeded < 0) {
      return {
        kind: "review",
        title: "Проверьте флаги",
        message: `Возле ${formatCoachCell(constraint.clue)} стоит больше флагов, чем допускает число ${constraint.clue.adjacentMines}.`,
        reason: "Снимите лишний флаг рядом с этим числом, иначе дальнейшие выводы будут противоречивыми.",
        confidenceLabel: "Ошибка",
        tone: "warning",
      };
    }

    if (constraint.minesNeeded > constraint.cellIds.length) {
      return {
        kind: "review",
        title: "Есть противоречие",
        message: `Возле ${formatCoachCell(constraint.clue)} осталось слишком мало закрытых клеток для числа ${constraint.clue.adjacentMines}.`,
        reason: "Один из соседних флагов, вероятно, стоит не там.",
        confidenceLabel: "Проверка",
        tone: "warning",
      };
    }
  }

  return null;
}

function buildDirectCoachAdvice(constraints: CoachConstraint[]): CoachAdvice | null {
  for (const constraint of constraints) {
    const target = getCellFromId(constraint.cellIds[0]);

    if (constraint.minesNeeded === 0) {
      return {
        kind: "open",
        title: "Есть безопасная клетка",
        message: `${formatCoachCell(target)} можно открыть без риска.`,
        reason: `У числа ${formatCoachCell(constraint.clue)} уже отмечены все мины вокруг, значит остальные соседние закрытые клетки безопасны.`,
        confidenceLabel: "100%",
        tone: "sure",
        target,
        actionLabel: `Открыть ${formatCoachCell(target)}`,
      };
    }

    if (constraint.minesNeeded === constraint.cellIds.length) {
      return {
        kind: "flag",
        title: "Флаг подтверждён",
        message: `${formatCoachCell(target)} должна быть миной по открытым числам.`,
        reason: `У числа ${formatCoachCell(constraint.clue)} осталось ${constraint.minesNeeded} мин и ровно столько же закрытых соседей.`,
        confidenceLabel: "100%",
        tone: "sure",
        target,
        actionLabel: `Флаг ${formatCoachCell(target)}`,
      };
    }
  }

  return null;
}

function buildSubsetCoachAdvice(constraints: CoachConstraint[]): CoachAdvice | null {
  for (const base of constraints) {
    for (const wider of constraints) {
      if (base === wider || base.cellIds.length >= wider.cellIds.length) {
        continue;
      }

      if (!isSubset(base.cellIds, wider.cellIds)) {
        continue;
      }

      const extraIds = wider.cellIds.filter((cellId) => !base.cellIds.includes(cellId));
      const extraMines = wider.minesNeeded - base.minesNeeded;
      if (extraIds.length === 0 || extraMines < 0) {
        continue;
      }

      const target = getCellFromId(extraIds[0]);
      if (extraMines === 0) {
        return {
          kind: "open",
          title: "Логический безопасный ход",
          message: `${formatCoachCell(target)} безопаснее открыть сейчас.`,
          reason: `Сравнение чисел ${formatCoachCell(base.clue)} и ${formatCoachCell(wider.clue)} показывает, что дополнительные клетки во второй группе не содержат мин.`,
          confidenceLabel: "100%",
          tone: "sure",
          target,
          actionLabel: `Открыть ${formatCoachCell(target)}`,
        };
      }

      if (extraMines === extraIds.length) {
        return {
          kind: "flag",
          title: "Флаг по сравнению групп",
          message: `${formatCoachCell(target)} стоит отметить флагом.`,
          reason: `Числа ${formatCoachCell(base.clue)} и ${formatCoachCell(wider.clue)} оставляют все дополнительные клетки второй группы под минами.`,
          confidenceLabel: "100%",
          tone: "sure",
          target,
          actionLabel: `Флаг ${formatCoachCell(target)}`,
        };
      }
    }
  }

  return null;
}

function buildRiskCoachAdvice(
  board: Cell[][],
  constraints: CoachConstraint[],
  totalMines: number
): CoachAdvice {
  const hiddenCells = board.flat().filter((cell) => !cell.isRevealed && !cell.isFlagged);
  if (hiddenCells.length === 0) {
    return {
      kind: "complete",
      title: "Ходов не осталось",
      message: "Все доступные клетки уже открыты или отмечены.",
      reason: "Если партия не завершилась, проверьте флаги.",
      confidenceLabel: "Готово",
      tone: "neutral",
    };
  }

  const remainingMines = Math.max(totalMines - countFlags(board), 0);
  const globalRisk = remainingMines / hiddenCells.length;
  const scoredCells = hiddenCells.map((cell) => {
    const cellId = getCellId(cell);
    const localRisks = constraints
      .filter((constraint) => constraint.cellIds.includes(cellId) && constraint.cellIds.length > 0)
      .map((constraint) => constraint.minesNeeded / constraint.cellIds.length);
    const risk = localRisks.length > 0 ? Math.max(...localRisks) : globalRisk;

    return { cell, risk };
  });
  const safest = scoredCells.reduce((best, item) => (item.risk < best.risk ? item : best));
  const riskiest = scoredCells.reduce((best, item) => (item.risk > best.risk ? item : best));

  if (riskiest.risk >= 0.65 && riskiest.risk - safest.risk > 0.25) {
    const confidence = Math.round(riskiest.risk * 100);
    return {
      kind: "flag",
      title: "Вероятный флаг",
      message: `${formatCoachCell(riskiest.cell)} выглядит как самая опасная закрытая клетка.`,
      reason: "Строгого доказательства нет: это оценка по открытым числам вокруг клетки.",
      confidenceLabel: `${confidence}%`,
      tone: "estimate",
      target: { row: riskiest.cell.row, col: riskiest.cell.col },
      actionLabel: `Флаг ${formatCoachCell(riskiest.cell)}`,
    };
  }

  const safety = Math.round((1 - safest.risk) * 100);
  return {
    kind: "open",
    title: "Лучший риск-ход",
    message: `${formatCoachCell(safest.cell)} сейчас выглядит самым безопасным вариантом.`,
    reason:
      constraints.length > 0
        ? "Гарантии нет: Coach сравнил локальные риски по соседним открытым числам."
        : "Открытых чисел для логики пока мало, поэтому оценка основана на общем числе оставшихся мин.",
    confidenceLabel: `~${safety}%`,
    tone: "estimate",
    target: { row: safest.cell.row, col: safest.cell.col },
    actionLabel: `Открыть ${formatCoachCell(safest.cell)}`,
  };
}

function getBoardNeighbors(board: Cell[][], row: number, col: number): Cell[] {
  const neighbors: Cell[] = [];

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
      if (rowOffset === 0 && colOffset === 0) {
        continue;
      }

      const neighbor = board[row + rowOffset]?.[col + colOffset];
      if (neighbor) {
        neighbors.push(neighbor);
      }
    }
  }

  return neighbors;
}

function getCellId(cell: Pick<Cell, "row" | "col">): string {
  return `${cell.row}:${cell.col}`;
}

function getCellFromId(cellId: string): { row: number; col: number } {
  const [row, col] = cellId.split(":").map(Number);
  return { row, col };
}

function isSubset(candidate: string[], target: string[]): boolean {
  return candidate.every((cellId) => target.includes(cellId));
}

function formatCoachCell(cell: Pick<Cell, "row" | "col">): string {
  return `R${cell.row + 1} C${cell.col + 1}`;
}
