import { useEffect, useMemo } from 'react';
import { lobbyHttpURL } from '@/shared/api/socketURL';

const VIEWER_ID_KEY = 'caro.viewerID';

const ensureViewerID = (): string => {
  try {
    let id = window.sessionStorage.getItem(VIEWER_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36);
      window.sessionStorage.setItem(VIEWER_ID_KEY, id);
    }
    return id;
  } catch {
    return Math.random().toString(36).slice(2);
  }
};

export type UsePresenceArgs = {
  matchID: string | null | undefined;
  name: string | null | undefined;
  /** Only heartbeat when true (e.g. matchID known). */
  active?: boolean;
  /** Heartbeat interval in ms. Default 5000 (server TTL is 15s). */
  intervalMs?: number;
};

export const usePresence = ({
  matchID,
  name,
  active = true,
  intervalMs = 5000,
}: UsePresenceArgs): void => {
  const viewerID = useMemo(() => ensureViewerID(), []);
  const trimmedName = (name ?? '').trim();

  useEffect(() => {
    if (!active || !matchID || !trimmedName) return;
    let cancelled = false;
    const base = lobbyHttpURL();
    const url = `${base}/viewers/${encodeURIComponent(matchID)}`;

    const ping = async () => {
      try {
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: viewerID, name: trimmedName }),
          keepalive: true,
        });
      } catch {
        /* network blip — try again on next tick */
      }
    };

    ping();
    const interval = window.setInterval(() => {
      if (!cancelled) ping();
    }, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      try {
        fetch(`${url}?id=${encodeURIComponent(viewerID)}`, {
          method: 'DELETE',
          keepalive: true,
        }).catch(() => undefined);
      } catch {
        /* ignore */
      }
    };
  }, [active, matchID, trimmedName, viewerID, intervalMs]);
};

export const getOwnViewerID = (): string => ensureViewerID();
