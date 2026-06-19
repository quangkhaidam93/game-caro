import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '@/shared/ui/Button';
import { useInterval } from '@/shared/lib/useInterval';
import { bp } from '@/shared/config/breakpoints';
import { RoomCard, listRooms } from '@/entities/room';
import type { Room } from '@/entities/room';
import { getCredentialsForMatch } from '@/entities/player';
import { JoinRoomButton, findEmptySeat } from '@/features/join-room';
import { WatchRoomButton } from '@/features/watch-room';

const POLL_MS = 2000;

export const RoomList = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    try {
      const list = await listRooms();
      list.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      setRooms(list);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useInterval(refresh, POLL_MS);

  if (loading) return <Empty>Loading rooms…</Empty>;
  if (error) return <Empty>⚠️ {error}</Empty>;
  if (rooms.length === 0)
    return <Empty>No rooms yet. Create one to get started!</Empty>;

  return (
    <Grid>
      {rooms.map(room => {
        const creds = getCredentialsForMatch(room.matchID);
        const seatAvailable = findEmptySeat(room) !== null;
        const finished = !!room.gameover;

        return (
          <RoomCard
            key={room.matchID}
            room={room}
            actions={
              <>
                {creds && !finished ? (
                  <Button onClick={() => navigate(`/match/${room.matchID}`)} fullWidth>
                    Resume as {creds.playerID === '0' ? 'X' : 'O'}
                  </Button>
                ) : seatAvailable && !finished ? (
                  <JoinRoomButton room={room} />
                ) : null}
                <WatchRoomButton matchID={room.matchID} />
              </>
            }
          />
        );
      })}
    </Grid>
  );
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;

  @media (min-width: ${bp.sm}px) {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
`;

const Empty = styled.div`
  padding: 32px 16px;
  text-align: center;
  color: ${({ theme }) => theme.muted};
  background: ${({ theme }) => theme.surface};
  border-radius: 12px;
  border: 1px dashed ${({ theme }) => theme.border};
`;
