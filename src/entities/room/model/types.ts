export interface RoomPlayer {
  id: number;
  name?: string;
}

export interface Room {
  matchID: string;
  gameName: string;
  players: RoomPlayer[];
  setupData?: { boardSize?: number };
  createdAt?: number;
  updatedAt?: number;
  gameover?: unknown;
}
