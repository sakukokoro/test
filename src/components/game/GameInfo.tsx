import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Cell from './Cell';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space } from 'lucide-react';

type GameInfoProps = {
  score: number;
  lines: number;
  level: number;
  nextTetromino: {
    shape: (string | number)[][];
  };
  onPause: () => void;
  isPaused: boolean;
};

const NextBlock: React.FC<{ tetromino: { shape: (string | number)[][] } }> = ({ tetromino }) => {
    const shape = tetromino.shape.filter(row => row.some(cell => cell !== 0));
    const width = shape[0]?.length || 0;
    const height = shape.length;
  
    return (
      <div
        className="grid gap-px"
        style={{
          gridTemplateRows: `repeat(${height}, 1fr)`,
          gridTemplateColumns: `repeat(${width}, 1fr)`,
        }}
      >
        {shape.map((row, y) =>
          row.map((cell, x) => <Cell key={`${y}-${x}`} type={cell as any} />)
        )}
      </div>
    );
};

const GameControls = () => (
    <Card>
        <CardHeader>
            <CardTitle>Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <ArrowLeft className="w-5 h-5" /> Move Left
            </div>
            <div className="flex items-center gap-2">
                <ArrowRight className="w-5 h-5" /> Move Right
            </div>
            <div className="flex items-center gap-2">
                <ArrowDown className="w-5 h-5" /> Soft Drop
            </div>
            <div className="flex items-center gap-2">
                <ArrowUp className="w-5 h-5" /> Rotate
            </div>
            <div className="flex items-center gap-2">
                <Space className="w-5 h-5" /> Hard Drop
            </div>
        </CardContent>
    </Card>
);

const GameInfo: React.FC<GameInfoProps> = ({ score, lines, level, nextTetromino, onPause, isPaused }) => {
  return (
    <div className="w-full md:w-64 space-y-4">
        <Card>
            <CardHeader>
                <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                <div>
                    <p className="text-sm text-muted-foreground">Score</p>
                    <p className="text-2xl font-bold text-accent">{score}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Lines</p>
                    <p className="text-lg font-semibold">{lines}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Level</p>
                    <p className="text-lg font-semibold">{level}</p>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
            <CardTitle>Next</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center items-center h-24">
            {nextTetromino && <NextBlock tetromino={nextTetromino} />}
            </CardContent>
        </Card>
        <Button onClick={onPause} className="w-full">
            {isPaused ? 'Resume' : 'Pause'}
        </Button>
        <GameControls />
    </div>
  );
};

export default GameInfo;
