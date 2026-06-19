import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';
import { Button } from '@/shared/ui/Button';
import { CreateRoomDialog } from '@/features/create-room';
import { RoomList } from '@/widgets/RoomList';
import { SettingsDialog } from '@/widgets/SettingsDialog';

export const LobbyPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <Page>
      <Header>
        <TitleArea>
          <Title>Caro Lobby</Title>
          <Subtitle>Five-in-a-row. Create a room or watch a live game.</Subtitle>
        </TitleArea>
        <HeaderActions>
          <SettingsBtn type="button" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
            ⚙
          </SettingsBtn>
          <CreateBtn onClick={() => setDialogOpen(true)} size="lg">
            + Create room
          </CreateBtn>
        </HeaderActions>
      </Header>

      <SectionTitle>Active rooms</SectionTitle>
      <RoomList />

      <CreateRoomDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={matchID => navigate(`/match/${matchID}`)}
      />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Page>
  );
};

const Page = styled.main`
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px 12px 48px;
  display: flex;
  flex-direction: column;
  gap: 18px;

  @media (min-width: ${bp.md}px) {
    padding: 32px 24px 64px;
    gap: 24px;
  }
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (min-width: ${bp.md}px) {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
`;

const TitleArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 28px;
  letter-spacing: -0.02em;

  @media (min-width: ${bp.md}px) {
    font-size: 36px;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.muted};
  font-size: 14px;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const CreateBtn = styled(Button)`
  flex: 1;
  @media (min-width: ${bp.md}px) {
    flex: 0 0 auto;
  }
`;

const SettingsBtn = styled.button`
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${({ theme }) => theme.primary};
    color: white;
  }
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.muted};
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;
