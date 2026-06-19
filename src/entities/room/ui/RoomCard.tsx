import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';
import type { Room } from '../model/types';

export type RoomCardProps = {
  room: Room;
  actions: React.ReactNode;
};

const playerLabel = (idx: number) => (idx === 0 ? 'X' : 'O');

export const RoomCard = ({ room, actions }: RoomCardProps) => {
  const seated = room.players.filter(p => p.name).length;
  const boardSize = room.setupData?.boardSize ?? 30;
  const status = room.gameover ? 'Finished' : seated < 2 ? 'Waiting' : 'In progress';

  return (
    <Card>
      <Header>
        <Id>#{room.matchID.slice(0, 6).toUpperCase()}</Id>
        <Status $active={!room.gameover}>{status}</Status>
      </Header>
      <Meta>{boardSize}×{boardSize} · 5-in-a-row</Meta>
      <Seats>
        {room.players.map(p => (
          <Seat key={p.id} $filled={!!p.name}>
            <SeatRole>{playerLabel(p.id)}</SeatRole>
            <SeatName>{p.name ?? 'empty'}</SeatName>
          </Seat>
        ))}
      </Seats>
      <Actions>{actions}</Actions>
    </Card>
  );
};

const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;

  @media (min-width: ${bp.sm}px) {
    padding: 16px 18px;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Id = styled.div`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const Status = styled.span<{ $active: boolean }>`
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 999px;
  background: ${({ theme, $active }) => ($active ? theme.primary : theme.surfaceAlt)};
  color: white;
`;

const Meta = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.muted};
`;

const Seats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const Seat = styled.div<{ $filled: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  background: ${({ theme }) => theme.bg};
  border: 1px dashed ${({ theme, $filled }) => ($filled ? 'transparent' : theme.border)};
  opacity: ${({ $filled }) => ($filled ? 1 : 0.7)};
`;

const SeatRole = styled.span`
  font-weight: 700;
  color: ${({ theme }) => theme.primary};
`;

const SeatName = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.text};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
  & > * {
    flex: 1 1 140px;
  }
`;
