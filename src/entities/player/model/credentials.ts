import type { MatchCredentials, PlayerProfile } from './types';

const CREDS_KEY = 'caro.matchCredentials';
const PROFILE_KEY = 'caro.profile';

const readMap = (): Record<string, MatchCredentials> => {
  try {
    const raw = window.localStorage.getItem(CREDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MatchCredentials>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const writeMap = (map: Record<string, MatchCredentials>): void => {
  try {
    window.localStorage.setItem(CREDS_KEY, JSON.stringify(map));
  } catch {
    /* quota or private mode */
  }
};

export const getCredentialsForMatch = (matchID: string): MatchCredentials | null =>
  readMap()[matchID] ?? null;

export const allCredentials = (): MatchCredentials[] => Object.values(readMap());

export const saveCredentials = (creds: MatchCredentials): void => {
  const map = readMap();
  map[creds.matchID] = creds;
  writeMap(map);
};

export const clearCredentialsForMatch = (matchID: string): void => {
  const map = readMap();
  delete map[matchID];
  writeMap(map);
};

export const getProfile = (): PlayerProfile | null => {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as PlayerProfile) : null;
  } catch {
    return null;
  }
};

export const saveProfile = (profile: PlayerProfile): void => {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
};
