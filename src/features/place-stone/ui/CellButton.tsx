import { memo, useCallback } from 'react';
import styled, { keyframes, css } from 'styled-components';
import type { CellValue, PlayerID } from '@/entities/match';

export type CellButtonProps = {
  idx: number;
  value: CellValue;
  highlight: boolean;
  pulse: boolean;
  cellPx: number;
  disabled: boolean;
  xPlayer: PlayerID;
  onClick: (idx: number) => void;
};

export const CellButton = memo(function CellButton({
  idx,
  value,
  highlight,
  pulse,
  cellPx,
  disabled,
  xPlayer,
  onClick,
}: CellButtonProps) {
  const handle = useCallback(() => onClick(idx), [idx, onClick]);
  const isX = value !== null && value === xPlayer;
  const isO = value !== null && value !== xPlayer;
  return (
    <Cell
      type="button"
      $px={cellPx}
      $highlight={highlight}
      $pulse={pulse}
      $role={isX ? 'X' : isO ? 'O' : null}
      disabled={disabled}
      onClick={handle}
      aria-label={
        value == null
          ? `empty cell ${idx}`
          : `cell ${idx} occupied by ${isX ? 'X' : 'O'}`
      }
    >
      {isX ? '×' : isO ? '○' : ''}
    </Cell>
  );
});

const pulseAnim = keyframes`
  0%   { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.85); }
  70%  { box-shadow: 0 0 0 14px rgba(250, 204, 21, 0); }
  100% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0); }
`;

const Cell = styled.button<{
  $px: number;
  $highlight: boolean;
  $pulse: boolean;
  $role: 'X' | 'O' | null;
}>`
  width: ${p => p.$px}px;
  height: ${p => p.$px}px;
  padding: 0;
  border: none;
  background: ${({ theme, $highlight }) => ($highlight ? theme.cellHover : theme.cellBg)};
  color: ${({ theme, $role }) => ($role === 'X' ? theme.x : $role === 'O' ? theme.o : 'transparent')};
  font-size: ${p => Math.max(10, Math.round(p.$px * 0.72))}px;
  line-height: 1;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: ${({ $highlight, theme }) =>
    $highlight ? `inset 0 0 0 2px ${theme.highlight}` : 'none'};
  transition: background 80ms ease;
  touch-action: manipulation;
  ${({ $pulse }) =>
    $pulse &&
    css`
      animation: ${pulseAnim} 1.8s ease-out;
      z-index: 1;
    `}

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.cellHover};
  }
  &:disabled {
    cursor: ${({ $role }) => ($role ? 'default' : 'not-allowed')};
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: -2px;
  }
`;
