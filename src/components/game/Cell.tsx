import React from 'react';
import { TETROMINOS } from '@/lib/tetris';

type CellProps = {
  type: keyof typeof TETROMINOS | 0;
  state?: 'clearing' | 'ghost';
};

const Cell: React.FC<CellProps> = ({ type, state }) => {
  const color = TETROMINOS[type as keyof typeof TETROMINOS]?.color || '240, 5%, 15%';
  const isFilled = type !== 0;
  const isGhost = state === 'ghost';

  const cellStyle: React.CSSProperties = {
    width: 'auto',
    aspectRatio: '1 / 1',
    backgroundColor: `rgba(${color}, ${isGhost ? 0.2 : isFilled ? 0.8 : 0})`,
    borderStyle: 'solid',
    borderColor: `rgba(${color}, ${isGhost ? 0.5 : isFilled ? 1 : 0})`,
    borderWidth: isGhost ? '1px' : isFilled ? '4px' : '0px',
    borderBottomColor: `rgba(${color}, ${isGhost ? 0.2 : isFilled ? 0.1 : 0})`,
    borderRightColor: `rgba(${color}, ${isGhost ? 0.5 : isFilled ? 1 : 0})`,
    borderTopColor: `rgba(${color}, ${isGhost ? 0.5 : isFilled ? 1 : 0})`,
    borderLeftColor: `rgba(${color}, ${isGhost ? 0.3 : isFilled ? 0.3 : 0})`,
  };

  return <div style={cellStyle} className={state === 'clearing' ? 'clearing' : ''}/>;
};

export default React.memo(Cell);
