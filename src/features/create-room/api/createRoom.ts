import { CARO_GAME_NAME, getLobbyClient } from '@/shared/api/lobbyClient';
import { clampBoardSize } from '@/shared/config/boardSize';
import { saveCredentials, type MatchCredentials } from '@/entities/player';

export type CreateRoomArgs = {
  boardSize: number;
  playerName: string;
};

export const createRoom = async ({ boardSize, playerName }: CreateRoomArgs): Promise<MatchCredentials> => {
  const size = clampBoardSize(boardSize);
  const created = await getLobbyClient().createMatch(CARO_GAME_NAME, {
    numPlayers: 2,
    setupData: { boardSize: size },
  });
  const joined = await getLobbyClient().joinMatch(CARO_GAME_NAME, created.matchID, {
    playerID: '0',
    playerName,
  });
  const creds: MatchCredentials = {
    matchID: created.matchID,
    playerID: '0',
    credentials: joined.playerCredentials,
    playerName,
  };
  saveCredentials(creds);
  return creds;
};
