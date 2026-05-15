export type DifficultyId = "quick" | "classic" | "expert";

export type GameStatus = "idle" | "running" | "won" | "lost";

export type Cell = {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  isExploded: boolean;
};

export type DifficultyConfig = {
  id: DifficultyId;
  label: string;
  rows: number;
  cols: number;
  mines: number;
  tagline: string;
  accent: string;
  targetTime: string;
};

export type RevealResult = {
  board: Cell[][];
  exploded: boolean;
  revealedCount: number;
};

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  quick: {
    id: "quick",
    label: "Quick / 02",
    rows: 8,
    cols: 8,
    mines: 10,
    tagline: "Короткий прогон для чтения базовых паттернов и быстрых решений.",
    accent: "#69e2ff",
    targetTime: "02 min window",
  },
  classic: {
    id: "classic",
    label: "Classic / 16",
    rows: 16,
    cols: 16,
    mines: 40,
    tagline: "Сбалансированное поле для стабильного темпа, флагов и расчёта риска.",
    accent: "#ffb84d",
    targetTime: "05 min focus",
  },
  expert: {
    id: "expert",
    label: "Expert / 30",
    rows: 16,
    cols: 30,
    mines: 99,
    tagline: "Широкий pressure-board для длинной сессии и плотного информационного потока.",
    accent: "#7c9cff",
    targetTime: "10 min deep run",
  },
};

export function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
      isExploded: false,
    }))
  );
}

export function initializeBoard(
  config: DifficultyConfig,
  firstRow: number,
  firstCol: number,
  templateBoard?: Cell[][],
  random: () => number = Math.random
): Cell[][] {
  const board = createEmptyBoard(config.rows, config.cols);
  const totalCells = config.rows * config.cols;
  const protectedZone = collectProtectedZone(config.rows, config.cols, firstRow, firstCol);
  const protectedIds =
    totalCells - protectedZone.length >= config.mines
      ? new Set(protectedZone.map(([row, col]) => `${row}:${col}`))
      : new Set([`${firstRow}:${firstCol}`]);

  let planted = 0;
  while (planted < config.mines) {
    const row = Math.floor(random() * config.rows);
    const col = Math.floor(random() * config.cols);
    const id = `${row}:${col}`;

    if (protectedIds.has(id) || board[row][col].isMine) {
      continue;
    }

    board[row][col].isMine = true;
    planted += 1;
  }

  return board.map((row) =>
    row.map((cell) => {
      const templateCell = templateBoard?.[cell.row]?.[cell.col];

      return {
        ...cell,
        isFlagged: templateCell?.isFlagged ?? false,
        adjacentMines: getNeighborCoords(config.rows, config.cols, cell.row, cell.col).filter(
          ([neighborRow, neighborCol]) => board[neighborRow][neighborCol].isMine
        ).length,
      };
    })
  );
}

export function revealCell(board: Cell[][], row: number, col: number): RevealResult {
  const current = board[row]?.[col];
  if (!current || current.isFlagged || current.isRevealed) {
    return { board, exploded: false, revealedCount: 0 };
  }

  const nextBoard = cloneBoard(board);
  const queue: Array<[number, number]> = [[row, col]];
  let revealedCount = 0;

  while (queue.length > 0) {
    const [activeRow, activeCol] = queue.pop()!;
    const activeCell = nextBoard[activeRow][activeCol];

    if (activeCell.isFlagged || activeCell.isRevealed) {
      continue;
    }

    activeCell.isRevealed = true;
    revealedCount += 1;

    if (activeCell.isMine) {
      activeCell.isExploded = true;
      return {
        board: revealAllMines(nextBoard),
        exploded: true,
        revealedCount,
      };
    }

    if (activeCell.adjacentMines > 0) {
      continue;
    }

    for (const [neighborRow, neighborCol] of getNeighborCoords(
      nextBoard.length,
      nextBoard[0].length,
      activeRow,
      activeCol
    )) {
      const neighbor = nextBoard[neighborRow][neighborCol];
      if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
        queue.push([neighborRow, neighborCol]);
      }
    }
  }

  return { board: nextBoard, exploded: false, revealedCount };
}

export function toggleFlag(board: Cell[][], row: number, col: number): Cell[][] {
  const cell = board[row]?.[col];
  if (!cell || cell.isRevealed) {
    return board;
  }

  const nextBoard = cloneBoard(board);
  nextBoard[row][col].isFlagged = !nextBoard[row][col].isFlagged;
  return nextBoard;
}

export function revealAllMines(board: Cell[][]): Cell[][] {
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      isRevealed: cell.isRevealed || cell.isMine,
    }))
  );
}

export function isBoardCleared(board: Cell[][], mines: number): boolean {
  const totalCells = board.length * board[0].length;
  let revealedSafeCells = 0;

  for (const row of board) {
    for (const cell of row) {
      if (cell.isRevealed && !cell.isMine) {
        revealedSafeCells += 1;
      }
    }
  }

  return revealedSafeCells === totalCells - mines;
}

export function countFlags(board: Cell[][]): number {
  let total = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.isFlagged) {
        total += 1;
      }
    }
  }
  return total;
}

export function countRevealed(board: Cell[][]): number {
  let total = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.isRevealed) {
        total += 1;
      }
    }
  }
  return total;
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function collectProtectedZone(
  rows: number,
  cols: number,
  row: number,
  col: number
): Array<[number, number]> {
  return [[row, col], ...getNeighborCoords(rows, cols, row, col)];
}

function getNeighborCoords(
  rows: number,
  cols: number,
  row: number,
  col: number
): Array<[number, number]> {
  const neighbors: Array<[number, number]> = [];

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
      if (rowOffset === 0 && colOffset === 0) {
        continue;
      }

      const nextRow = row + rowOffset;
      const nextCol = col + colOffset;

      if (nextRow >= 0 && nextRow < rows && nextCol >= 0 && nextCol < cols) {
        neighbors.push([nextRow, nextCol]);
      }
    }
  }

  return neighbors;
}

function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}
