import { useCallback, useEffect, useState } from 'react';
import { lobbyHttpURL } from '@/shared/api/socketURL';
import { useInterval } from '@/shared/lib/useInterval';
import type { Viewer } from './types';

export type UseViewersArgs = {
  matchID: string | null | undefined;
  /** Poll interval. Default 4000ms. */
  intervalMs?: number;
};

export const useViewers = ({ matchID, intervalMs = 4000 }: UseViewersArgs): {
  viewers: Viewer[];
  refresh: () => void;
} => {
  const [viewers, setViewers] = useState<Viewer[]>([]);

  const refresh = useCallback(async () => {
    if (!matchID) return;
    try {
      const base = lobbyHttpURL();
      const res = await fetch(`${base}/viewers/${encodeURIComponent(matchID)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { viewers?: Viewer[] };
      setViewers(Array.isArray(data.viewers) ? data.viewers : []);
    } catch {
      /* ignore */
    }
  }, [matchID]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useInterval(refresh, matchID ? intervalMs : null);

  return { viewers, refresh };
};
