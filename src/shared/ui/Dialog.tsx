import { useEffect } from 'react';
import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';

export type DialogProps = {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
};

export const Dialog = ({ open, title, onClose, children }: DialogProps) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <Backdrop role="dialog" aria-modal="true" onClick={onClose}>
      <Panel onClick={e => e.stopPropagation()}>
        {title && <Title>{title}</Title>}
        {children}
      </Panel>
    </Backdrop>
  );
};

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
  z-index: 50;
  padding: 0;
  @media (min-width: ${bp.sm}px) {
    align-items: center;
    padding: 16px;
  }
`;

const Panel = styled.div`
  width: 100%;
  max-width: 100%;
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  border-radius: 16px 16px 0 0;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 90dvh;
  overflow: auto;

  @media (min-width: ${bp.sm}px) {
    max-width: 440px;
    border-radius: 16px;
  }
`;

const Title = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
`;
