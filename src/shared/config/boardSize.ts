export const DEFAULT_BOARD_SIZE = 30;
export const MIN_BOARD_SIZE = 10;
export const MAX_BOARD_SIZE = 40;

export const clampBoardSize = (n: number): number =>
  Math.max(MIN_BOARD_SIZE, Math.min(MAX_BOARD_SIZE, Math.round(n)));
