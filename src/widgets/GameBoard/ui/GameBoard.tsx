import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import type { BoardProps as BgioBoardProps } from 'boardgame.io/react';
import { Board, MatchStatus, roleOf } from '@/entities/match';
import type { CaroState, PlayerID } from '@/entities/match';
import { getCredentialsForMatch } from '@/entities/player';
import { Button } from '@/shared/ui/Button';
import { bp } from '@/shared/config/breakpoints';
import { ZoomControls, useBoardZoom } from '@/features/board-zoom';
import { useFollowOpponentMove } from '@/features/follow-opponent-move';
import { ResultAnimation } from '@/features/result-animation';
import { RematchButton } from '@/features/rematch';
import { SettingsDialog } from '@/widgets/SettingsDialog';
import { ViewersSection } from '@/widgets/ViewersSection';
import { HeadToHead } from '@/widgets/HeadToHead';
import { usePresence, useViewers } from '@/features/track-presence';

type Props = BgioBoardProps<CaroState>;

const isPlayerID = (id: string | null | undefined): id is PlayerID =>
  id === '0' || id === '1';

export const GameBoard = (props: Props) => {
  const { G, ctx, moves, playerID, isActive, matchID, matchData } = props;
  const navigate = useNavigate();
  const zoom = useBoardZoom();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [overlayDismissedFor, setOverlayDismissedFor] = useState<number | null>(null);

  const me: PlayerID | null = isPlayerID(playerID) ? playerID : null;
  const isOver = G.winner !== null || G.isDraw;
  const disabled = me == null || !isActive || isOver;
  const lastMover = G.lastMove != null ? G.cells[G.lastMove] : null;

  const { pulseIdx } = useFollowOpponentMove({
    scrollerRef,
    cellPx: zoom.cellPx,
    boardSize: G.boardSize,
    lastMove: G.lastMove,
    lastMover,
    myPlayerID: me,
  });

  const composedScrollerRef = useCallback(
    (el: HTMLDivElement | null) => {
      scrollerRef.current = el;
      zoom.bindZoom(el);
    },
    [zoom],
  );

  const onCellClick = useCallback(
    (idx: number) => {
      if (disabled) return;
      moves.placeStone(idx);
    },
    [disabled, moves],
  );

  const canSurrender = me != null && !isOver && isActive;
  const surrenderDisabledReason = isOver
    ? 'Match already ended'
    : me == null
    ? 'Spectators cannot surrender'
    : !isActive
    ? 'Wait for your turn to surrender'
    : undefined;

  const playerName = useMemo(() => {
    if (matchID == null) return null;
    if (me != null) return getCredentialsForMatch(matchID)?.playerName ?? null;
    return null;
  }, [matchID, me]);

  const spectating = me == null;
  const spectatorName = useMemo(() => {
    try {
      const raw = window.localStorage.getItem('caro.profile');
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string };
        if (parsed?.name) return parsed.name;
      }
    } catch {
      /* ignore */
    }
    return 'Spectator';
  }, []);

  usePresence({
    matchID,
    name: spectating ? spectatorName : null,
    active: spectating,
  });
  const { viewers } = useViewers({ matchID });

  const showOverlay = isOver && overlayDismissedFor !== G.gameNumber;

  const result = useMemo(() => {
    if (!isOver) return null;
    if (G.isDraw) {
      return { kind: 'draw' as const, title: "It's a draw", subtitle: 'Board is full — no five-in-a-row.' };
    }
    if (G.winner == null) return null;
    const winnerRole = roleOf(G, G.winner);
    if (me == null) {
      return {
        kind: 'draw' as const,
        title: `Player ${winnerRole} wins`,
        subtitle: G.surrenderedBy != null ? 'by surrender' : '5 in a row',
      };
    }
    const won = G.winner === me;
    return won
      ? {
          kind: 'win' as const,
          title: 'You won!',
          subtitle: G.surrenderedBy != null ? 'Opponent surrendered.' : 'Five in a row.',
        }
      : {
          kind: 'lose' as const,
          title: 'You lost',
          subtitle: G.surrenderedBy === me ? 'You surrendered.' : 'Opponent got five in a row.',
        };
  }, [isOver, G, me]);

  return (
    <Root>
      <TopBar>
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
          ← Lobby
        </Button>
        <ZoomControls
          cellPx={zoom.cellPx}
          canZoomIn={zoom.canZoomIn}
          canZoomOut={zoom.canZoomOut}
          onZoomIn={zoom.zoomIn}
          onZoomOut={zoom.zoomOut}
          onReset={zoom.reset}
        />
        <SettingsBtn type="button" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          ⚙
        </SettingsBtn>
      </TopBar>

      <MatchStatus G={G} currentPlayer={ctx.currentPlayer} myPlayerID={me} />

      <HeadToHead G={G} matchData={matchData} myPlayerID={me} />

      <ViewersSection viewers={viewers} />

      {isOver && me != null && (
        <PostGameActions>
          <RematchButton
            myPlayerID={me}
            rematchVotes={G.rematchVotes}
            onVote={() => moves.voteRematch()}
            onCancel={() => moves.cancelRematch()}
          />
          <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
            Back to lobby
          </Button>
        </PostGameActions>
      )}

      <Scroller ref={composedScrollerRef}>
        <BoardWrap>
          <Board
            boardSize={G.boardSize}
            cellPx={zoom.cellPx}
            cells={G.cells}
            lastMove={G.lastMove}
            pulseIdx={pulseIdx}
            disabled={disabled}
            xPlayer={G.xPlayer}
            onCellClick={onCellClick}
          />
        </BoardWrap>
      </Scroller>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        surrender={
          me != null
            ? {
                canSurrender,
                disabledReason: surrenderDisabledReason,
                onSurrender: () => moves.surrender(),
              }
            : undefined
        }
      />

      {result && showOverlay && (
        <ResultAnimation
          kind={result.kind}
          title={result.title}
          subtitle={result.subtitle}
          actions={
            <>
              {me != null && playerName && (
                <RematchButton
                  myPlayerID={me}
                  rematchVotes={G.rematchVotes}
                  onVote={() => moves.voteRematch()}
                  onCancel={() => moves.cancelRematch()}
                />
              )}
              <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
                Back to lobby
              </Button>
              <DismissBtn type="button" onClick={() => setOverlayDismissedFor(G.gameNumber)}>
                View final board
              </DismissBtn>
            </>
          }
        />
      )}
    </Root>
  );
};

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  padding: 12px;
  box-sizing: border-box;
  background: ${({ theme }) => theme.bg};

  @media (min-width: ${bp.md}px) {
    padding: 16px;
    gap: 14px;
  }
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  & > :first-child {
    margin-right: auto;
  }
`;

const SettingsBtn = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:hover {
    background: ${({ theme }) => theme.primary};
    color: white;
  }

  @media (min-width: ${bp.md}px) {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }
`;

const Scroller = styled.div`
  flex: 1;
  overflow: auto;
  overscroll-behavior: contain;
  background: ${({ theme }) => theme.bg};
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  -webkit-overflow-scrolling: touch;
  max-height: calc(100dvh - 360px);

  @media (min-width: ${bp.md}px) {
    max-height: calc(100dvh - 340px);
  }
`;

const BoardWrap = styled.div`
  display: inline-block;
  padding: 8px;
`;

const PostGameActions = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;

  @media (min-width: ${bp.sm}px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const DismissBtn = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.muted};
  font-size: 13px;
  text-decoration: underline;
  cursor: pointer;
  padding: 8px;
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;
