import { useState } from 'react';
import styled from 'styled-components';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Input';
import {
  DEFAULT_BOARD_SIZE,
  MAX_BOARD_SIZE,
  MIN_BOARD_SIZE,
  clampBoardSize,
} from '@/shared/config/boardSize';
import { errorMessage } from '@/shared/lib/errorMessage';
import { getProfile, saveProfile } from '@/entities/player';
import { createRoom } from '../api/createRoom';

export type CreateRoomDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (matchID: string) => void;
};

export const CreateRoomDialog = ({ open, onClose, onCreated }: CreateRoomDialogProps) => {
  const [boardSize, setBoardSize] = useState<number>(DEFAULT_BOARD_SIZE);
  const [name, setName] = useState<string>(() => getProfile()?.name ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a name — you join the room as a player.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      saveProfile({ name: trimmedName });
      const creds = await createRoom({ boardSize, playerName: trimmedName });
      onCreated(creds.matchID);
      onClose();
    } catch (e) {
      setError(errorMessage(e, 'Failed to create room'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Create a new room">
      <Body>
        <Input
          label="Your name"
          placeholder="e.g. Alice"
          autoFocus
          value={name}
          maxLength={24}
          onChange={e => setName(e.target.value)}
          hint="You'll join this room as a player. Your seat (X or O) is assigned randomly."
        />
        <Input
          label={`Board size (${MIN_BOARD_SIZE}–${MAX_BOARD_SIZE})`}
          hint="Default 30. Larger boards take more screen — pinch or use the zoom controls in-game."
          type="number"
          inputMode="numeric"
          min={MIN_BOARD_SIZE}
          max={MAX_BOARD_SIZE}
          value={boardSize}
          onChange={e => setBoardSize(clampBoardSize(Number(e.target.value) || DEFAULT_BOARD_SIZE))}
        />
        <Presets>
          {[15, 20, 25, 30, 40].map(n => (
            <Preset
              type="button"
              key={n}
              $active={boardSize === n}
              onClick={() => setBoardSize(n)}
            >
              {n}×{n}
            </Preset>
          ))}
        </Presets>
        {error && <Error>{error}</Error>}
      </Body>
      <Actions>
        <Button variant="ghost" onClick={onClose} disabled={submitting} fullWidth>
          Cancel
        </Button>
        <Button onClick={submit} disabled={submitting} fullWidth>
          {submitting ? 'Creating…' : 'Create & enter'}
        </Button>
      </Actions>
    </Dialog>
  );
};

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Presets = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Preset = styled.button<{ $active: boolean }>`
  flex: 1 1 60px;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.primary : 'transparent')};
  color: ${({ theme, $active }) => ($active ? 'white' : theme.text)};
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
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
