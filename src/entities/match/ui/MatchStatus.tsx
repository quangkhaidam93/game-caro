import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';
import type { CaroState, PlayerID } from '../model/types';
import { roleOf } from '../model/types';

export type MatchStatusProps = {
  G: CaroState;
  currentPlayer: string;
  myPlayerID: PlayerID | null;
};

export const MatchStatus = ({ G, currentPlayer, myPlayerID }: MatchStatusProps) => {
  const isOver = G.winner !== null || G.isDraw;

  if (isOver) {
    if (G.isDraw) {
      return <Banner $tone="draw">It's a draw — board full.</Banner>;
    }
    if (G.winner != null) {
      const winnerRole = roleOf(G, G.winner);
      const won = G.winner === myPlayerID;
      return (
        <Banner $tone={won ? 'win' : myPlayerID == null ? 'draw' : 'loss'}>
          {myPlayerID == null
            ? `Player ${winnerRole} wins${G.surrenderedBy != null ? ' (by surrender)' : ''}`
            : won
            ? `You won${G.surrenderedBy != null ? ' (opponent surrendered)' : ' — 5 in a row.'}`
            : `Player ${winnerRole} wins${G.surrenderedBy === myPlayerID ? ' — you surrendered' : ''}.`}
        </Banner>
      );
    }
  }

  const myRole = roleOf(G, myPlayerID);
  const currentRole = roleOf(G, currentPlayer);
  const yours = myPlayerID != null && currentPlayer === myPlayerID;

  const roleText =
    myPlayerID == null ? 'Spectating' : `You are ${myRole}`;
  const turnText =
    myPlayerID == null
      ? `Turn: ${currentRole}`
      : yours
      ? 'Your turn'
      : `Waiting for ${currentRole}`;

  return (
    <Bar>
      <Role>{roleText}</Role>
      <Turn>{turnText}</Turn>
      <Meta>
        Game #{G.gameNumber} · {G.boardSize}×{G.boardSize} · 5-in-a-row
      </Meta>
    </Bar>
  );
};

const Bar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  background: ${({ theme }) => theme.surface};
  border-radius: 10px;

  @media (min-width: ${bp.sm}px) {
    flex-direction: row;
    align-items: center;
    gap: 16px;
    padding: 12px 16px;
  }
`;

const Role = styled.span`
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const Turn = styled.span`
  color: ${({ theme }) => theme.muted};
  @media (min-width: ${bp.sm}px) {
    margin-left: auto;
  }
`;

const Meta = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
`;

const Banner = styled.div<{ $tone: 'win' | 'loss' | 'draw' }>`
  padding: 14px 16px;
  border-radius: 10px;
  font-weight: 700;
  text-align: center;
  background: ${({ theme, $tone }) =>
    $tone === 'win' ? theme.success : $tone === 'loss' ? theme.danger : theme.surfaceAlt};
  color: white;
`;
