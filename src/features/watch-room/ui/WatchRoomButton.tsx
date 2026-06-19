import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui/Button';

export type WatchRoomButtonProps = {
  matchID: string;
};

export const WatchRoomButton = ({ matchID }: WatchRoomButtonProps) => {
  const navigate = useNavigate();
  return (
    <Button variant="secondary" onClick={() => navigate(`/match/${matchID}/watch`)} fullWidth>
      Watch
    </Button>
  );
};
