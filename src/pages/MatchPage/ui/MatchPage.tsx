import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Client } from 'boardgame.io/react';
import { SocketIO } from 'boardgame.io/multiplayer';
import { Caro } from '@/entities/match';
import { getCredentialsForMatch } from '@/entities/player';
import { GameBoard } from '@/widgets/GameBoard';
import { socketURL } from '@/shared/api/socketURL';

export const MatchPage = () => {
  const { matchID } = useParams<{ matchID: string }>();

  const CaroClient = useMemo(
    () =>
      Client({
        game: Caro,
        board: GameBoard,
        multiplayer: SocketIO({ server: socketURL() }),
        debug: false,
      }),
    [],
  );

  if (!matchID) return <Navigate to="/" replace />;
  const creds = getCredentialsForMatch(matchID);
  if (!creds) return <Navigate to={`/match/${matchID}/watch`} replace />;

  return (
    <CaroClient
      matchID={matchID}
      playerID={creds.playerID}
      credentials={creds.credentials}
    />
  );
};
