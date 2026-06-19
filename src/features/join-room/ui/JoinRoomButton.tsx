import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Input';
import { getProfile, saveProfile } from '@/entities/player';
import { errorMessage } from '@/shared/lib/errorMessage';
import type { Room } from '@/entities/room';
import { joinRoom } from '../api/joinRoom';

export type JoinRoomButtonProps = {
  room: Room;
  disabled?: boolean;
};

export const JoinRoomButton = ({ room, disabled }: JoinRoomButtonProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(() => getProfile()?.name ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      saveProfile({ name: trimmed });
      await joinRoom(room, trimmed);
      setOpen(false);
      navigate(`/match/${room.matchID}`);
    } catch (e) {
      setError(errorMessage(e, 'Failed to join'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={disabled} fullWidth>
        Join
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Join room #${room.matchID.slice(0, 6).toUpperCase()}`}>
        <Body>
          <Input
            label="Your name"
            placeholder="e.g. Alice"
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') submit();
            }}
            maxLength={24}
          />
          {error && <Error>{error}</Error>}
        </Body>
        <Actions>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting} fullWidth>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting} fullWidth>
            {submitting ? 'Joining…' : 'Join room'}
          </Button>
        </Actions>
      </Dialog>
    </>
  );
};

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const Error = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.danger};
  font-size: 13px;
`;
