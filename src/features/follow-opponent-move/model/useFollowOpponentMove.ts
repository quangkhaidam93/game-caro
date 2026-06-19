import { useEffect, useRef, useState, type RefObject } from 'react';

export type FollowOpponentMoveArgs = {
  scrollerRef: RefObject<HTMLElement>;
  cellPx: number;
  boardSize: number;
  lastMove: number | null;
  /** playerID of the cell at lastMove (i.e. who just moved). */
  lastMover: string | null;
  /** This client's playerID. null for spectators. */
  myPlayerID: string | null;
};

const PULSE_MS = 1800;

export const useFollowOpponentMove = ({
  scrollerRef,
  cellPx,
  boardSize,
  lastMove,
  lastMover,
  myPlayerID,
}: FollowOpponentMoveArgs): { pulseIdx: number | null } => {
  const prevMoveRef = useRef<number | null>(lastMove);
  const [pulseIdx, setPulseIdx] = useState<number | null>(null);

  useEffect(() => {
    const changed = prevMoveRef.current !== lastMove;
    prevMoveRef.current = lastMove;
    if (!changed) return;
    if (lastMove === null || lastMover === null) return;
    const isOpponent = lastMover !== myPlayerID;
    if (!isOpponent) return;

    setPulseIdx(lastMove);
    const t = window.setTimeout(() => setPulseIdx(null), PULSE_MS);

    const el = scrollerRef.current;
    if (el) {
      const row = Math.floor(lastMove / boardSize);
      const col = lastMove % boardSize;
      const targetLeft = col * (cellPx + 1) + cellPx / 2 - el.clientWidth / 2;
      const targetTop = row * (cellPx + 1) + cellPx / 2 - el.clientHeight / 2;
      el.scrollTo({
        left: Math.max(0, targetLeft),
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });
    }

    return () => window.clearTimeout(t);
  }, [lastMove, lastMover, myPlayerID, boardSize, cellPx, scrollerRef]);

  return { pulseIdx };
};
