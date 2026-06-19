import styled from 'styled-components';
import { Button } from '@/shared/ui/Button';
import type { PlayerID } from '@/entities/match';

export type RematchButtonProps = {
  myPlayerID: PlayerID;
  rematchVotes: Record<PlayerID, boolean>;
  onVote: () => void;
  onCancel: () => void;
};

export const RematchButton = ({ myPlayerID, rematchVotes, onVote, onCancel }: RematchButtonProps) => {
  const opponent: PlayerID = myPlayerID === '0' ? '1' : '0';
  const meVoted = rematchVotes[myPlayerID];
  const oppVoted = rematchVotes[opponent];

  if (meVoted) {
    return (
      <Wrap>
        <Button variant="secondary" fullWidth disabled>
          {oppVoted ? 'Starting next game…' : '⏳ Waiting for opponent…'}
        </Button>
        <CancelBtn type="button" onClick={onCancel}>
          Withdraw rematch request
        </CancelBtn>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <Button fullWidth onClick={onVote}>
        ↻ {oppVoted ? 'Accept rematch' : 'Play again'}
      </Button>
      {oppVoted && <Hint>Opponent wants a rematch.</Hint>}
    </Wrap>
  );
};

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Hint = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
  text-align: center;
`;

const CancelBtn = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.muted};
  font-size: 12px;
  text-decoration: underline;
  cursor: pointer;
  padding: 4px;
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;
