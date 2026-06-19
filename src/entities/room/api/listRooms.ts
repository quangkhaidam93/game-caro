import { CARO_GAME_NAME, getLobbyClient } from '@/shared/api/lobbyClient';
import type { Room } from '../model/types';

export const listRooms = async (): Promise<Room[]> => {
  const res = await getLobbyClient().listMatches(CARO_GAME_NAME);
  return (res.matches ?? []) as unknown as Room[];
};
