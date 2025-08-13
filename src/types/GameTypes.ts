import { Chess } from 'chess.js';

export interface GameContextType {
  game: Chess;
  board: Array<Array<any>>;
  turn: 'w' | 'b';
  gameStatus: string;
  lastMove: { from: string; to: string } | null;
  moveHistory: string[];
  updateGame: () => void;
  makeMove: (from: string, to: string) => boolean;
  resetGame: () => void;
  undoMove: () => void;
  offerDraw: () => void;
  surrenderGame: () => void;
}