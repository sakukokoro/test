import { useState, useCallback } from 'react';

import { TETROMINOS, randomTetromino } from '@/lib/tetris';
import { STAGE_WIDTH } from '@/lib/tetris';
import { WALL_KICK_DATA } from '@/lib/srs';

type Player = {
    pos: {
        x: number;
        y: number;
    };
    tetromino: (string | number)[][];
    type: keyof typeof TETROMINOS;
    rotation: number;
    collided: boolean;
};

export const usePlayer = () => {
    const [player, setPlayer] = useState<Player>({
        pos: { x: 0, y: 0 },
        tetromino: TETROMINOS[0].shape,
        type: 0,
        rotation: 0,
        collided: false,
    });

    const rotate = (matrix: (string | number)[][], dir: number) => {
        const rotatedTetro = matrix.map((_, index) =>
            matrix.map(col => col[index]),
        );
        if (dir > 0) return rotatedTetro.map(row => row.reverse());
        return rotatedTetro.reverse();
    }

    const playerRotate = (stage: any[][], dir: number) => {
        const clonedPlayer = JSON.parse(JSON.stringify(player));
        const newRotation = (clonedPlayer.rotation + dir + 4) % 4;
        clonedPlayer.tetromino = rotate(clonedPlayer.tetromino, dir);

        const rotationKey = `${clonedPlayer.rotation}>${newRotation}`;
        const wallKickOffsets = WALL_KICK_DATA[clonedPlayer.type][rotationKey];

        for (const offset of wallKickOffsets) {
            const [x, y] = offset;
            clonedPlayer.pos.x += x;
            clonedPlayer.pos.y += y;
            if (!checkCollision(clonedPlayer, stage, { x: 0, y: 0 })) {
                clonedPlayer.rotation = newRotation;
                setPlayer(clonedPlayer);
                return;
            }
            clonedPlayer.pos.x -= x;
            clonedPlayer.pos.y -= y;
        }
    }

    const updatePlayerPos = ({ x, y, collided }: { x: number, y: number, collided: boolean }) => {
        setPlayer(prev => ({
            ...prev,
            pos: { x: (prev.pos.x += x), y: (prev.pos.y += y) },
            collided,
        }));
    };

    const resetPlayer = useCallback(() => {
        const newTetromino = randomTetromino();
        setPlayer({
            pos: { x: STAGE_WIDTH / 2 - 1, y: 0 },
            tetromino: newTetromino.shape,
            type: newTetromino.type,
            rotation: 0,
            collided: false,
        });
    }, []);

    const checkCollision = (
        player: Player,
        stage: any[][],
        { x: moveX, y: moveY }: { x: number; y: number }
      ) => {
        for (let y = 0; y < player.tetromino.length; y += 1) {
          for (let x = 0; x < player.tetromino[y].length; x += 1) {
            if (player.tetromino[y][x] !== 0) {
              if (
                !stage[y + player.pos.y + moveY] ||
                !stage[y + player.pos.y + moveY][x + player.pos.x + moveX] ||
                stage[y + player.pos.y + moveY][x + player.pos.x + moveX][1] !==
                  'clear'
              ) {
                return true;
              }
            }
          }
        }
        return false;
      };

    return { player, updatePlayerPos, resetPlayer, playerRotate, checkCollision };
};
