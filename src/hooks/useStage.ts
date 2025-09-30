import { useState, useEffect } from 'react';
import { createStage } from '@/lib/tetris';

type Player = {
    pos: {
        x: number;
        y: number;
    };
    tetromino: (string | number)[][];
    collided: boolean;
};

export const useStage = (player: Player, ghostPlayer: Player, resetPlayer: () => void) => {
    const [stage, setStage] = useState(createStage());
    const [rowsCleared, setRowsCleared] = useState(0);

    useEffect(() => {
        setRowsCleared(0);

        const sweepRows = (newStage: any[][]): any[][] => {
            return newStage.reduce((ack, row) => {
                if (row.findIndex((cell: any[]) => cell[0] === 0) === -1) {
                    setRowsCleared(prev => prev + 1);
                    ack.unshift(new Array(newStage[0].length).fill([0, 'clear']));
                    return ack;
                }
                ack.push(row);
                return ack;
            }, [] as any[][]);
        }

        const updateStage = (prevStage: any[][]) => {
            const newStage = prevStage.map(row =>
                row.map((cell: any[]) => (cell[1] === 'clear' ? [0, 'clear'] : cell))
            );

            // Draw the ghost tetromino
            ghostPlayer.tetromino.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value !== 0) {
                        if (newStage[y + ghostPlayer.pos.y] && newStage[y + ghostPlayer.pos.y][x + ghostPlayer.pos.x]) {
                            newStage[y + ghostPlayer.pos.y][x + ghostPlayer.pos.x] = [
                                value,
                                'ghost',
                            ];
                        }
                    }
                });
            });

            // Draw the player tetromino
            player.tetromino.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value !== 0) {
                        if (newStage[y + player.pos.y] && newStage[y + player.pos.y][x + player.pos.x]) {
                            newStage[y + player.pos.y][x + player.pos.x] = [
                                value,
                                `${player.collided ? 'merged' : 'clear'}`,
                            ];
                        }
                    }
                });
            });

            if (player.collided) {
                resetPlayer();
                return sweepRows(newStage);
            }

            return newStage;
        };

        setStage(prev => updateStage(prev));
    }, [player, ghostPlayer, resetPlayer]);

    return { stage, setStage, rowsCleared };
};
