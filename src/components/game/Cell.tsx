import React from 'react';
import { TETROMINOS } from '@/lib/tetris';

type CellProps = {
  type: keyof typeof TETROMINOS | 0;
  state?: string;
};

const Cell: React.FC<CellProps> = ({ type, state }) => {
  const color = TETROMINOS[type as keyof typeof TETROMINOS]?.color || '240, 5%, 15%';
  const isFilled = type !== 0;

  const cellStyle: React.CSSProperties = {
    width: 'auto',
    aspectRatio: '1 / 1',
    backgroundColor: `rgba(${color}, ${isFilled ? 0.8 : 0})`,
    borderStyle: 'solid',
    borderColor: `rgba(${color}, ${isFilled ? 1 : 0})`,
    borderWidth: isFilled ? '4px' : '0px',
    borderBottomColor: `rgba(${color}, ${isFilled ? 0.1 : 0})`,
    borderRightColor: `rgba(${color}, ${isFilled ? 1 : 0})`,
    borderTopColor: `rgba(${color}, ${isFilled ? 1 : 0})`,
    borderLeftColor: `rgba(${color}, ${isFilled ? 0.3 : 0})`,
  };

  return <div style={cellStyle} className={state === 'clearing' ? 'clearing' : ''}/>;
};

export default React.memo(Cell);
