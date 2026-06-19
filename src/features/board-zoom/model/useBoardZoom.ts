import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CELL_PX,
  MIN_CELL_PX,
  MAX_CELL_PX,
  ZOOM_STEP_PX,
  ZOOM_STORAGE_KEY,
  clampCellPx,
} from '@/shared/config/zoom';
import { bp } from '@/shared/config/breakpoints';

const readStoredCellPx = (): number => {
  try {
    const raw = window.localStorage.getItem(ZOOM_STORAGE_KEY);
    if (raw) {
      const n = Number(raw);
      if (Number.isFinite(n)) return clampCellPx(n);
    }
  } catch {
    /* ignore */
  }
  const fallback =
    typeof window !== 'undefined' && window.innerWidth < bp.md
      ? MIN_CELL_PX + ZOOM_STEP_PX
      : DEFAULT_CELL_PX;
  return clampCellPx(fallback);
};

export interface UseBoardZoom {
  cellPx: number;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  bindZoom: (el: HTMLElement | null) => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
}

export const useBoardZoom = (): UseBoardZoom => {
  const [cellPx, setCellPx] = useState<number>(() =>
    typeof window === 'undefined' ? DEFAULT_CELL_PX : readStoredCellPx(),
  );
  const cellPxRef = useRef(cellPx);
  cellPxRef.current = cellPx;

  const boundElRef = useRef<HTMLElement | null>(null);
  const detachRef = useRef<(() => void) | null>(null);
  const pinchStartRef = useRef<{ distance: number; cellPx: number } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ZOOM_STORAGE_KEY, String(cellPx));
    } catch {
      /* ignore */
    }
  }, [cellPx]);

  useEffect(
    () => () => {
      detachRef.current?.();
      detachRef.current = null;
      boundElRef.current = null;
    },
    [],
  );

  const zoomIn = useCallback(() => setCellPx(prev => clampCellPx(prev + ZOOM_STEP_PX)), []);
  const zoomOut = useCallback(() => setCellPx(prev => clampCellPx(prev - ZOOM_STEP_PX)), []);
  const reset = useCallback(() => setCellPx(clampCellPx(DEFAULT_CELL_PX)), []);

  const bindZoom = useCallback((el: HTMLElement | null) => {
    if (boundElRef.current === el) return;
    detachRef.current?.();
    detachRef.current = null;
    boundElRef.current = el;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setCellPx(prev => clampCellPx(prev + (e.deltaY < 0 ? ZOOM_STEP_PX : -ZOOM_STEP_PX)));
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = { distance: Math.hypot(dx, dy), cellPx: cellPxRef.current };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinchStartRef.current) return;
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const distance = Math.hypot(dx, dy);
      const ratio = distance / pinchStartRef.current.distance;
      setCellPx(clampCellPx(pinchStartRef.current.cellPx * ratio));
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinchStartRef.current = null;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    detachRef.current = () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  return {
    cellPx,
    zoomIn,
    zoomOut,
    reset,
    bindZoom,
    canZoomIn: cellPx < MAX_CELL_PX,
    canZoomOut: cellPx > MIN_CELL_PX,
  };
};
