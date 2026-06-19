import type { CellValue } from './types';

const DIRECTIONS: Array<[number, number]> = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];

const WIN_LENGTH = 5;

export const checkWin = (
  cells: CellValue[],
  boardSize: number,
  lastMove: number,
): string | null => {
  const player = cells[lastMove];
  if (player == null) return null;

  const row = Math.floor(lastMove / boardSize);
  const col = lastMove % boardSize;

  for (const [dr, dc] of DIRECTIONS) {
    let count = 1;

    for (let step = 1; step < WIN_LENGTH; step++) {
      const r = row + dr * step;
      const c = col + dc * step;
      if (r < 0 || r >= boardSize || c < 0 || c >= boardSize) break;
      if (cells[r * boardSize + c] !== player) break;
      count++;
    }
    for (let step = 1; step < WIN_LENGTH; step++) {
      const r = row - dr * step;
      const c = col - dc * step;
      if (r < 0 || r >= boardSize || c < 0 || c >= boardSize) break;
      if (cells[r * boardSize + c] !== player) break;
      count++;
    }

    if (count >= WIN_LENGTH) return player;
  }

  return null;
};
