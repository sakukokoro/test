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

import { createStage, randomTetromino } from '@/lib/tetris';

const linePoints = [40, 100, 300, 1200];
const tSpinPoints = [400, 800, 1200, 1600];

const Tetris = () => {
  const [dropTime, setDropTime] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [score, setScore] = useState(0);
  const [rows, setRows] = useState(0);
  const [level, setLevel] = useState(0);

  const { player, updatePlayerPos, resetPlayer, playerRotate, checkCollision, isTSpin } = usePlayer();
  const [ghostPlayer, setGhostPlayer] = useState(player);
  const { stage, setStage, rowsCleared } = useStage(player, ghostPlayer, resetPlayer);
  
  const [nextTetromino, setNextTetromino] = useState(randomTetromino());

  const calculateGhostPlayer = useCallback(() => {
    if (!checkCollision(player, stage, { x: 0, y: 0 })) {
      let newY = player.pos.y;
      while (!checkCollision(player, stage, { x: 0, y: newY - player.pos.y + 1 })) {
        newY++;
      }
      setGhostPlayer({ ...player, pos: { ...player.pos, y: newY } });
    }
  }, [player, stage, checkCollision]);

  useEffect(() => {
    calculateGhostPlayer();
  }, [player, calculateGhostPlayer]);

  const startGame = () => {
    setStage(createStage());
    setDropTime(1000);
    resetPlayer();
    setGameOver(false);
    setScore(0);
    setRows(0);
    setLevel(0);
    setGameStarted(true);
    setIsPaused(false);
    setNextTetromino(randomTetromino());
  };

  const togglePause = () => {
    if (gameStarted && !gameOver) {
      setIsPaused(prev => !prev);
    }
  };

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 }) && !isPaused) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const drop = () => {
    if (isPaused || gameOver) return;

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
    if (isPaused) return;
    setDropTime(null);
    setScore(prev => prev + 1);
    drop();
  };

  const hardDrop = () => {
    if (isPaused) return;
    calculateGhostPlayer();
    const dropDistance = ghostPlayer.pos.y - player.pos.y;
    setScore(prev => prev + dropDistance * 2);
    updatePlayerPos({ x: 0, y: dropDistance, collided: true });
  };

  const keyUp = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver && gameStarted && !isPaused) {
      if (keyCode === 40) { // Down arrow
        setDropTime(1000 / (level + 1) + 200);
      }
    }
  }

  const move = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver && gameStarted) {
        if (keyCode === 80) { // P key for pause
            togglePause();
            return;
        }
        if (isPaused) return;

      if (keyCode === 37) { // Left arrow
        movePlayer(-1);
      } else if (keyCode === 39) { // Right arrow
        movePlayer(1);
      } else if (keyCode === 40) { // Down arrow
        dropPlayer();
      } else if (keyCode === 38) { // Up arrow
        playerRotate(stage, 1);
      } else if (keyCode === 32) { // Space bar for hard drop
        hardDrop();
      }
    }
  };

  useEffect(() => {
    if (rowsCleared > 0) {
        if (isTSpin(stage)) {
            setScore(prev => prev + tSpinPoints[rowsCleared] * (level + 1));
        } else {
            setScore(prev => prev + linePoints[rowsCleared - 1] * (level + 1));
        }
        setRows(prev => prev + rowsCleared);
    }
  }, [rowsCleared, level, isTSpin, stage]);

  useEffect(() => {
    if (player.collided) {
        resetPlayer();
    }
  }, [player.collided, resetPlayer]);


  useInterval(() => {
    if (!isPaused) {
      drop();
    }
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
        <GameInfo 
            score={score} 
            lines={rows} 
            level={level} 
            nextTetromino={nextTetromino}
            onPause={togglePause}
            isPaused={isPaused} 
        />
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

export default Tetris;
