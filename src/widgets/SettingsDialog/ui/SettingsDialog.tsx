import styled from 'styled-components';
import { Dialog } from '@/shared/ui/Dialog';
import { ThemeToggle } from '@/features/theme-toggle';
import { SurrenderButton } from '@/features/surrender';

export type SettingsDialogProps = {
  open: boolean;
  onClose: () => void;
  surrender?: {
    canSurrender: boolean;
    disabledReason?: string;
    onSurrender: () => void;
  };
};

export const SettingsDialog = ({ open, onClose, surrender }: SettingsDialogProps) => (
  <Dialog open={open} onClose={onClose} title="Settings">
    <Section>
      <SectionTitle>Theme</SectionTitle>
      <ThemeToggle />
    </Section>

    {surrender && (
      <Section>
        <SectionTitle>Match</SectionTitle>
        <SurrenderButton
          disabled={!surrender.canSurrender}
          disabledReason={surrender.disabledReason}
          onSurrender={() => {
            surrender.onSurrender();
            onClose();
          }}
        />
      </Section>
    )}
  </Dialog>
);

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.muted};
`;
