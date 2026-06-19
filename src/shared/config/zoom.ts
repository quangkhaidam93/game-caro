export const MIN_CELL_PX = 16;
export const MAX_CELL_PX = 56;
export const DEFAULT_CELL_PX = 28;
export const ZOOM_STEP_PX = 4;

export const clampCellPx = (n: number): number =>
  Math.max(MIN_CELL_PX, Math.min(MAX_CELL_PX, Math.round(n)));

export const ZOOM_STORAGE_KEY = 'caro.zoom.cellPx';
