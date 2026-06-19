import type { Game } from 'boardgame.io';
import { INVALID_MOVE, Stage } from 'boardgame.io/core';
import { checkWin } from './checkWin';
import type { CaroSetupData, CaroState, PlayerID } from './types';
import { DEFAULT_BOARD_SIZE, clampBoardSize } from '@/shared/config/boardSize';

export const CARO_GAME_NAME = 'caro';

export const otherPlayer = (id: PlayerID): PlayerID => (id === '0' ? '1' : '0');

const PLAYERS: readonly PlayerID[] = ['0', '1'] as const;

const randomizeRoles = (random: { Die: (sides: number) => number }) => {
  const xPlayer: PlayerID = random.Die(2) === 1 ? '0' : '1';
  const firstPlayer: PlayerID = random.Die(2) === 1 ? '0' : '1';
  return { xPlayer, firstPlayer };
};

export const Caro: Game<CaroState, Record<string, unknown>, CaroSetupData> = {
  name: CARO_GAME_NAME,
  minPlayers: 2,
  maxPlayers: 2,

  setup: ({ random }, setupData) => {
    const boardSize = clampBoardSize(setupData?.boardSize ?? DEFAULT_BOARD_SIZE);
    const { xPlayer, firstPlayer } = randomizeRoles(random);
    return {
      cells: Array<string | null>(boardSize * boardSize).fill(null),
      boardSize,
      lastMove: null,
      xPlayer,
      firstPlayer,
      gameNumber: 1,
      winner: null,
      isDraw: false,
      surrenderedBy: null,
      rematchVotes: { '0': false, '1': false },
      matchHistory: [],
    };
  },

  phases: {
    play: {
      start: true,
      turn: {
        minMoves: 1,
        maxMoves: 1,
        order: {
          first: ({ G }) => PLAYERS.indexOf(G.firstPlayer),
          next: ({ ctx }) => (ctx.playOrderPos + 1) % ctx.playOrder.length,
        },
      },
      moves: {
        placeStone: ({ G, playerID }, idx: number) => {
          if (G.winner !== null || G.isDraw) return INVALID_MOVE;
          if (playerID !== '0' && playerID !== '1') return INVALID_MOVE;
          if (!Number.isInteger(idx) || idx < 0 || idx >= G.cells.length) return INVALID_MOVE;
          if (G.cells[idx] !== null) return INVALID_MOVE;
          G.cells[idx] = playerID;
          G.lastMove = idx;
          const winner = checkWin(G.cells, G.boardSize, idx);
          if (winner !== null) {
            G.winner = winner as PlayerID;
          } else if (G.cells.every(c => c !== null)) {
            G.isDraw = true;
          }
        },
        surrender: ({ G, playerID }) => {
          if (G.winner !== null || G.isDraw) return INVALID_MOVE;
          if (playerID !== '0' && playerID !== '1') return INVALID_MOVE;
          G.surrenderedBy = playerID;
          G.winner = otherPlayer(playerID);
        },
      },
      endIf: ({ G }) => G.winner !== null || G.isDraw,
      onEnd: ({ G }) => {
        G.matchHistory.push({
          gameNumber: G.gameNumber,
          winner: G.winner,
          isDraw: G.isDraw,
          bySurrender: G.surrenderedBy !== null,
          surrenderedBy: G.surrenderedBy,
          xPlayer: G.xPlayer,
        });
      },
      next: 'review',
    },

    review: {
      turn: {
        activePlayers: { all: Stage.NULL },
      },
      moves: {
        voteRematch: ({ G, playerID }) => {
          if (playerID !== '0' && playerID !== '1') return INVALID_MOVE;
          if (G.winner === null && !G.isDraw) return INVALID_MOVE;
          G.rematchVotes[playerID] = true;
        },
        cancelRematch: ({ G, playerID }) => {
          if (playerID !== '0' && playerID !== '1') return INVALID_MOVE;
          G.rematchVotes[playerID] = false;
        },
      },
      endIf: ({ G }) => G.rematchVotes['0'] && G.rematchVotes['1'],
      onEnd: ({ G, random }) => {
        G.cells = G.cells.map(() => null);
        G.lastMove = null;
        G.winner = null;
        G.isDraw = false;
        G.surrenderedBy = null;
        G.rematchVotes = { '0': false, '1': false };
        G.gameNumber += 1;
        const next = randomizeRoles(random);
        G.xPlayer = next.xPlayer;
        G.firstPlayer = next.firstPlayer;
      },
      next: 'play',
    },
  },

  endIf: () => undefined,
};
