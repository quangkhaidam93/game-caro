import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';

export type ZoomControlsProps = {
  cellPx: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

export const ZoomControls = ({
  cellPx,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onReset,
}: ZoomControlsProps) => (
  <Bar role="toolbar" aria-label="Zoom controls">
    <ZoomBtn type="button" onClick={onZoomOut} disabled={!canZoomOut} aria-label="Zoom out">
      −
    </ZoomBtn>
    <Level aria-live="polite">{cellPx}px</Level>
    <ZoomBtn type="button" onClick={onZoomIn} disabled={!canZoomIn} aria-label="Zoom in">
      +
    </ZoomBtn>
    <ResetBtn type="button" onClick={onReset} aria-label="Reset zoom">
      ⟲
    </ResetBtn>
  </Bar>
);

const Bar = styled.div`
  position: fixed;
  right: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  z-index: 20;

  @media (min-width: ${bp.md}px) {
    position: static;
    box-shadow: none;
    padding: 4px;
    margin-left: auto;
  }
`;

const ZoomBtn = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: none;
  background: ${({ theme }) => theme.surfaceAlt};
  color: ${({ theme }) => theme.text};
  font-size: 22px;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.primary};
    color: white;
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (min-width: ${bp.md}px) {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
`;

const ResetBtn = styled(ZoomBtn)`
  font-size: 18px;
`;

const Level = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.muted};
  min-width: 36px;
  text-align: center;
`;
