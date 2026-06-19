import { useState } from 'react';
import styled from 'styled-components';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

export type SurrenderButtonProps = {
  onSurrender: () => void;
  disabled?: boolean;
  disabledReason?: string;
};

export const SurrenderButton = ({ onSurrender, disabled, disabledReason }: SurrenderButtonProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button
        variant="danger"
        fullWidth
        disabled={disabled}
        onClick={() => setConfirmOpen(true)}
        title={disabled ? disabledReason : undefined}
      >
        🏳 Surrender
      </Button>
      {disabled && disabledReason && <Hint>{disabledReason}</Hint>}

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Surrender this match?"
      >
        <Body>
          <p>Your opponent will win. This cannot be undone.</p>
        </Body>
        <Actions>
          <Button variant="ghost" fullWidth onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              setConfirmOpen(false);
              onSurrender();
            }}
          >
            Yes, surrender
          </Button>
        </Actions>
      </Dialog>
    </>
  );
};

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  & > p {
    margin: 0;
    color: ${({ theme }) => theme.muted};
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const Hint = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
  text-align: center;
`;
