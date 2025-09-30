"use client";

import React, { useState, useCallback, useEffect } from 'react';

import GameBoard from './game/GameBoard';
import GameInfo from './game/GameInfo';
import { Button } from './ui/button';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { usePlayer } from '@/hooks/usePlayer';
import { useStage } from '@/hooks/useStage';
import { useInterval } from '@/hooks/useInterval';

import { createStage, TETROMINOS, randomTetromino } from '@/lib/tetris';

const linePoints = [40, 100, 300, 1200];

const Tetris = () => {
  const [dropTime, setDropTime] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const [score, setScore] = useState(0);
  const [rows, setRows] = useState(0);
  const [level, setLevel] = useState(0);

  const { player, updatePlayerPos, resetPlayer, playerRotate, checkCollision } = usePlayer();
  const { stage, setStage, rowsCleared } = useStage(player, resetPlayer);
  
  const [nextTetromino, setNextTetromino] = useState(randomTetromino());

  const startGame = () => {
    setStage(createStage());
    setDropTime(1000);
    resetPlayer();
    setGameOver(false);
    setScore(0);
    setRows(0);
    setLevel(0);
    setGameStarted(true);
    setNextTetromino(randomTetromino());
  };

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 })) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const drop = () => {
    if (rows > (level + 1) * 10) {
      setLevel(prev => prev + 1);
      setDropTime(1000 / (level + 1) + 200);
    }
    if (!checkCollision(player, stage, { x: 0, y: 1 })) {
      updatePlayerPos({ x: 0, y: 1, collided: false });
    } else {
      if (player.pos.y < 1) {
        setGameOver(true);
        setDropTime(null);
      }
      updatePlayerPos({ x: 0, y: 0, collided: true });
    }
  };
  
  const dropPlayer = () => {
    setDropTime(null);
    drop();
  };

  const keyUp = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver && gameStarted) {
      if (keyCode === 40) { // Down arrow
        setDropTime(1000 / (level + 1) + 200);
      }
    }
  }

  const move = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver && gameStarted) {
      if (keyCode === 37) { // Left arrow
        movePlayer(-1);
      } else if (keyCode === 39) { // Right arrow
        movePlayer(1);
      } else if (keyCode === 40) { // Down arrow
        dropPlayer();
      } else if (keyCode === 38) { // Up arrow
        playerRotate(stage, 1);
      }
    }
  };

  useEffect(() => {
    if (rowsCleared > 0) {
        setScore(prev => prev + linePoints[rowsCleared - 1] * (level + 1));
        setRows(prev => prev + rowsCleared);
    }
  }, [rowsCleared, level]);

  useEffect(() => {
    if (player.collided) {
        const newTetromino = nextTetromino;
        setNextTetromino(randomTetromino());
        
        const newPlayerState = {
            pos: { x: 4, y: 0 },
            tetromino: newTetromino.shape,
            collided: false,
        };

        if (checkCollision(newPlayerState, stage, { x: 0, y: 0 })) {
            setGameOver(true);
            setDropTime(null);
        }

        resetPlayer();
        // Manually update player to use next tetromino
        // This is a bit of a hack to get around the useCallback in usePlayer
        setPlayer(newPlayerState)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.collided]);


  useInterval(() => {
    drop();
  }, dropTime);

  const GameArea = () => (
    <div
        className="flex flex-col md:flex-row gap-4 w-full max-w-4xl"
        role="button"
        tabIndex={0}
        onKeyDown={e => move(e)}
        onKeyUp={keyUp}
      >
        <GameBoard stage={stage} />
        <GameInfo score={score} lines={rows} level={level} nextTetromino={nextTetromino} />
    </div>
  )

  return (
    <div className="flex flex-col items-center p-4 rounded-lg bg-card shadow-lg">
      <AlertDialog open={gameOver}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Game Over</AlertDialogTitle>
            <AlertDialogDescription>
              Your final score is {score}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={startGame}>Play Again</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {gameStarted ? (
        <GameArea />
      ) : (
        <div className="flex flex-col items-center justify-center h-[70vh] w-[80vw] max-w-4xl">
            <h2 className="text-2xl font-semibold mb-4">Welcome to Tetris!</h2>
            <Button onClick={startGame} size="lg">Start Game</Button>
        </div>
      )}
    </div>
  );
};

// A workaround to set player state outside of the hook
const setPlayer = (p: any) => usePlayer.prototype.setPlayer(p);

export default Tetris;
