import { memo } from 'react';
import styled from 'styled-components';
import { CellButton } from '@/features/place-stone';
import type { CellValue, PlayerID } from '../model/types';

export type BoardProps = {
  boardSize: number;
  cellPx: number;
  cells: CellValue[];
  lastMove: number | null;
  pulseIdx: number | null;
  disabled: boolean;
  xPlayer: PlayerID;
  onCellClick: (idx: number) => void;
};

export const Board = memo(function Board({
  boardSize,
  cellPx,
  cells,
  lastMove,
  pulseIdx,
  disabled,
  xPlayer,
  onCellClick,
}: BoardProps) {
  return (
    <Grid $size={boardSize} $cellPx={cellPx} role="grid" aria-label={`${boardSize} by ${boardSize} Caro board`}>
      {cells.map((value, idx) => (
        <CellButton
          key={idx}
          idx={idx}
          value={value}
          highlight={idx === lastMove}
          pulse={idx === pulseIdx}
          cellPx={cellPx}
          disabled={disabled || value !== null}
          xPlayer={xPlayer}
          onClick={onCellClick}
        />
      ))}
    </Grid>
  );
});

const Grid = styled.div<{ $size: number; $cellPx: number }>`
  display: grid;
  grid-template-columns: repeat(${p => p.$size}, ${p => p.$cellPx}px);
  grid-auto-rows: ${p => p.$cellPx}px;
  gap: 1px;
  padding: 1px;
  background: ${({ theme }) => theme.gridLine};
  width: max-content;
`;
