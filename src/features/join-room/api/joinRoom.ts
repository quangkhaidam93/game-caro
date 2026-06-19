import { CARO_GAME_NAME, getLobbyClient } from '@/shared/api/lobbyClient';
import { saveCredentials } from '@/entities/player';
import type { MatchCredentials } from '@/entities/player';
import type { Room } from '@/entities/room';

export const findEmptySeat = (room: Room): string | null => {
  const seat = room.players.find(p => !p.name);
  return seat ? String(seat.id) : null;
};

export const joinRoom = async (room: Room, playerName: string): Promise<MatchCredentials> => {
  const seatID = findEmptySeat(room);
  if (seatID === null) throw new Error('Room is full');
  const res = await getLobbyClient().joinMatch(CARO_GAME_NAME, room.matchID, {
    playerID: seatID,
    playerName,
  });
  const creds: MatchCredentials = {
    matchID: room.matchID,
    playerID: seatID,
    credentials: res.playerCredentials,
    playerName,
  };
  saveCredentials(creds);
  return creds;
};
