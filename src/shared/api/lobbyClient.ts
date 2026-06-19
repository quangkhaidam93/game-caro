import { LobbyClient } from 'boardgame.io/client';
import { lobbyHttpURL } from './socketURL';

let instance: LobbyClient | null = null;

export const getLobbyClient = (): LobbyClient => {
  if (!instance) instance = new LobbyClient({ server: lobbyHttpURL() });
  return instance;
};

export const CARO_GAME_NAME = 'caro';
