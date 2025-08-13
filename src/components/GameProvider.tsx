import React, { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { Chess } from 'chess.js';
import { GameContext } from '../contexts/GameContext';
import type { GameContextType } from '../types/GameTypes';

interface GameProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'chess-game-state';

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const [game] = useState(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        const chessGame = new Chess();
        
        if (parsedState.history && parsedState.history.length > 0) {
          for (let i = 0; i < parsedState.history.length; i++) {
            const move = parsedState.history[i];
            try {
              chessGame.move(move);
            } catch (e) {
              break;
            }
          }
        } else if (parsedState.fen) {
          chessGame.load(parsedState.fen);
        }
        
        return chessGame;
      } catch (error) {
      }
    }
    return new Chess();
  });
  
  const [board, setBoard] = useState(game.board());
  const [turn, setTurn] = useState<'w' | 'b'>(game.turn());
  const [gameStatus, setGameStatus] = useState<string>('');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        return parsedState.lastMove || null;
      } catch {
        return null;
      }
    }
    return null;
  });
  const [moveHistory, setMoveHistory] = useState<string[]>(() => {
    return game.history();
  });

  const saveGameState = useCallback(() => {
    try {
      const gameState = {
        fen: game.fen(),
        lastMove: lastMove,
        history: game.history()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (error) {
    }
  }, [game, lastMove]);

  const updateGame = useCallback(() => {
    setBoard([...game.board()]);
    setTurn(game.turn());
    
    setMoveHistory(game.history());
    
    if (game.isGameOver()) {
      let status = '';
      if (game.isCheckmate()) {
        status = `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins!`;
      } else if (game.isDraw()) {
        status = 'Draw!';
      } else if (game.isStalemate()) {
        status = 'Stalemate!';
      } else if (game.isThreefoldRepetition()) {
        status = 'Draw by threefold repetition!';
      } else if (game.isInsufficientMaterial()) {
        status = 'Draw by insufficient material!';
      }
      setGameStatus(status);
    } else if (game.inCheck()) {
      setGameStatus('Check!');
    } else {
      setGameStatus('');
    }
    
    saveGameState();
  }, [game, saveGameState]);

  const makeMove = useCallback((from: string, to: string): boolean => {
    try {
      const move = game.move({
        from,
        to,
        promotion: 'q'
      });
      
      if (move) {
        setLastMove({ from, to });
        updateGame();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [game, updateGame]);

  const resetGame = useCallback(() => {
    game.reset();
    setLastMove(null);
    setMoveHistory([]);
    updateGame();
    localStorage.removeItem(STORAGE_KEY);
  }, [game, updateGame]);

  const undoMove = useCallback(() => {
    game.undo();
    setLastMove(null);
    updateGame();
  }, [game, updateGame]);

  const offerDraw = useCallback(() => {
    setGameStatus('Draw offered by agreement');
    saveGameState();
  }, [saveGameState]);

  const surrenderGame = useCallback(() => {
    const winner = game.turn() === 'w' ? 'Black' : 'White';
    setGameStatus(`${winner} wins by resignation!`);
    saveGameState();
  }, [game, saveGameState]);

  const value: GameContextType = {
    game,
    board,
    turn,
    gameStatus,
    lastMove,
    moveHistory,
    updateGame,
    makeMove,
    resetGame,
    undoMove,
    offerDraw,
    surrenderGame
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};