import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';
import type { CaroState, MatchHistoryEntry, PlayerID } from '@/entities/match';

export type HeadToHeadProps = {
  G: CaroState;
  /** boardgame.io's matchData — one entry per seat with optional name. */
  matchData?: ReadonlyArray<{ id: number; name?: string }>;
  myPlayerID: PlayerID | null;
};

const seatName = (matchData: HeadToHeadProps['matchData'], playerID: PlayerID): string => {
  const seat = matchData?.find(p => String(p.id) === playerID);
  return seat?.name?.trim() || (playerID === '0' ? 'Player X-seat' : 'Player O-seat');
};

const reasonText = (entry: MatchHistoryEntry, winnerName: string | null): string => {
  if (entry.isDraw) return 'Draw — board full';
  if (entry.bySurrender) return `${winnerName ?? 'Winner'} won by surrender`;
  return `${winnerName ?? 'Winner'} got 5 in a row`;
};

const roleLabel = (entry: MatchHistoryEntry, playerID: PlayerID): 'X' | 'O' =>
  playerID === entry.xPlayer ? 'X' : 'O';

export const HeadToHead = ({ G, matchData, myPlayerID }: HeadToHeadProps) => {
  const [expanded, setExpanded] = useState(false);

  const nameA = seatName(matchData, '0');
  const nameB = seatName(matchData, '1');

  const stats = useMemo(() => {
    let aWins = 0;
    let bWins = 0;
    let draws = 0;
    for (const entry of G.matchHistory) {
      if (entry.isDraw) draws++;
      else if (entry.winner === '0') aWins++;
      else if (entry.winner === '1') bWins++;
    }
    return { aWins, bWins, draws, total: G.matchHistory.length };
  }, [G.matchHistory]);

  const headerSubtitle =
    stats.total === 0
      ? `Game #${G.gameNumber} in progress · no completed games yet`
      : `${stats.total} game${stats.total === 1 ? '' : 's'} played`;

  return (
    <Panel>
      <Header>
        <Title>Head-to-head</Title>
        <Subtitle>{headerSubtitle}</Subtitle>
      </Header>

      <Score>
        <SeatBlock $highlight={myPlayerID === '0'}>
          <SeatName>{nameA}</SeatName>
          {myPlayerID === '0' && <YouTag>You</YouTag>}
          <BigCount>{stats.aWins}</BigCount>
        </SeatBlock>
        <Middle>
          <Vs>vs</Vs>
          {stats.draws > 0 && (
            <DrawsTag>
              {stats.draws} draw{stats.draws === 1 ? '' : 's'}
            </DrawsTag>
          )}
        </Middle>
        <SeatBlock $highlight={myPlayerID === '1'}>
          <SeatName>{nameB}</SeatName>
          {myPlayerID === '1' && <YouTag>You</YouTag>}
          <BigCount>{stats.bWins}</BigCount>
        </SeatBlock>
      </Score>

      {G.matchHistory.length > 0 && (
        <Toggle
          type="button"
          onClick={() => setExpanded(x => !x)}
          aria-expanded={expanded}
        >
          {expanded ? '▴ Hide game history' : '▾ Show game history'}
        </Toggle>
      )}

      {expanded && G.matchHistory.length > 0 && (
        <List>
          {[...G.matchHistory]
            .slice()
            .reverse()
            .map(entry => {
              const winnerID = entry.winner;
              const winnerName =
                winnerID === '0' ? nameA : winnerID === '1' ? nameB : null;
              const winnerRole =
                winnerID !== null ? roleLabel(entry, winnerID) : null;
              return (
                <Row key={entry.gameNumber}>
                  <GameNum>#{entry.gameNumber}</GameNum>
                  {entry.isDraw ? (
                    <DrawPill>Draw</DrawPill>
                  ) : winnerRole ? (
                    <RolePill $role={winnerRole}>{winnerRole}</RolePill>
                  ) : null}
                  <Desc>{reasonText(entry, winnerName)}</Desc>
                </Row>
              );
            })}
        </List>
      )}
    </Panel>
  );
};

const Panel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
`;

const Header = styled.div`
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.muted};
`;

const Subtitle = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
`;

const Score = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;

  @media (min-width: ${bp.sm}px) {
    gap: 16px;
  }
`;

const SeatBlock = styled.div<{ $highlight: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px;
  border-radius: 10px;
  background: ${({ theme, $highlight }) => ($highlight ? theme.bg : 'transparent')};
  border: 1px solid ${({ theme, $highlight }) => ($highlight ? theme.primary : 'transparent')};
  min-width: 0;
`;

const SeatName = styled.span`
  font-weight: 700;
  font-size: 14px;
  color: ${({ theme }) => theme.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
`;

const YouTag = styled.span`
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.primary};
  color: white;
  font-weight: 700;
`;

const BigCount = styled.span`
  font-size: 28px;
  font-weight: 900;
  line-height: 1;
  color: ${({ theme }) => theme.text};
  font-variant-numeric: tabular-nums;
`;

const Middle = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
`;

const Vs = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.muted};
  text-transform: uppercase;
  letter-spacing: 0.1em;
`;

const DrawsTag = styled.span`
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: ${({ theme }) => theme.surfaceAlt};
  color: ${({ theme }) => theme.text};
  font-weight: 600;
  white-space: nowrap;
`;

const Toggle = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.muted};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  align-self: flex-start;
  padding: 4px 0;
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const List = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 220px;
  overflow-y: auto;
  border-top: 1px solid ${({ theme }) => theme.border};
  padding-top: 8px;
`;

const Row = styled.li`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 4px;
  font-size: 13px;
`;

const GameNum = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
  min-width: 32px;
`;

const RolePill = styled.span<{ $role: 'X' | 'O' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  font-weight: 800;
  font-size: 13px;
  background: ${({ theme, $role }) => ($role === 'X' ? theme.x : theme.o)};
  color: white;
`;

const DrawPill = styled.span`
  padding: 2px 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.surfaceAlt};
  color: ${({ theme }) => theme.text};
  font-weight: 700;
  font-size: 12px;
`;

const Desc = styled.span`
  color: ${({ theme }) => theme.text};
  flex: 1;
`;
