export type CellValue = string | null;

export type PlayerID = '0' | '1';

export interface MatchHistoryEntry {
  gameNumber: number;
  /** Winning playerID, null if drawn. */
  winner: PlayerID | null;
  isDraw: boolean;
  /** True when the game ended because a player surrendered. */
  bySurrender: boolean;
  /** playerID who surrendered, if applicable. */
  surrenderedBy: PlayerID | null;
  /** Who was X in this game (roles re-randomize between games). */
  xPlayer: PlayerID;
}

export interface CaroState {
  cells: CellValue[];
  boardSize: number;
  lastMove: number | null;

  /** playerID who plays X (the other plays O). */
  xPlayer: PlayerID;
  /** playerID who moves first in the current game. */
  firstPlayer: PlayerID;
  /** Rolling counter — increments at the start of each game in this match. */
  gameNumber: number;

  /** Set when one player has 5 in a row OR surrendered. null while playing. */
  winner: PlayerID | null;
  isDraw: boolean;
  surrenderedBy: PlayerID | null;

  /** Per-player rematch votes after gameover; both true → reset. */
  rematchVotes: Record<PlayerID, boolean>;

  /** Result of every COMPLETED game in this match — appended at the end of each play phase. */
  matchHistory: MatchHistoryEntry[];
}

export interface CaroSetupData {
  boardSize?: number;
}

export const roleOf = (G: Pick<CaroState, 'xPlayer'>, playerID: string | null | undefined): 'X' | 'O' | null => {
  if (playerID == null) return null;
  return playerID === G.xPlayer ? 'X' : 'O';
};
