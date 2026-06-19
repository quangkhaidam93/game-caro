import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Client } from 'boardgame.io/react';
import { SocketIO } from 'boardgame.io/multiplayer';
import { Caro } from '@/entities/match';
import { GameBoard } from '@/widgets/GameBoard';
import { socketURL } from '@/shared/api/socketURL';

export const SpectatorPage = () => {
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
  return <CaroClient matchID={matchID} />;
};
