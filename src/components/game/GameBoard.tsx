import React from 'react';
import Cell from './Cell';
import { STAGE_WIDTH } from '@/lib/tetris';

type GameBoardProps = {
  stage: (string | number)[][][];
};

const GameBoard: React.FC<GameBoardProps> = ({ stage }) => {
  return (
    <div
      className="grid gap-px bg-card-foreground/50 border-4 border-card-foreground/80 rounded-lg shadow-inner"
      style={{
        gridTemplateRows: `repeat(${stage.length}, 1fr)`,
        gridTemplateColumns: `repeat(${STAGE_WIDTH}, 1fr)`,
      }}
    >
      {stage.map(row =>
        row.map((cell, x) => <Cell key={x} type={cell[0] as any} state={cell[1]}/>)
      )}
    </div>
  );
};

export default GameBoard;
