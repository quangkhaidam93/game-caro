export const socketURL = (): string => {
  if (typeof window === 'undefined') return 'http://localhost:8000';
  const isDev = window.location.port === '5173';
  return isDev ? 'http://localhost:8000' : `${window.location.protocol}//${window.location.host}`;
};

export const lobbyHttpURL = (): string => socketURL();
