import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../hooks/useGame';
import ChessPiece from './ChessPiece';
import './ChessBoard.css';

const BASE_FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const BASE_RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

type Square = 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6' | 'a7' | 'a8' |
              'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6' | 'b7' | 'b8' |
              'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c7' | 'c8' |
              'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'd6' | 'd7' | 'd8' |
              'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'e6' | 'e7' | 'e8' |
              'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8' |
              'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7' | 'g8' |
              'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'h7' | 'h8';


interface ChessBoardProps {
  learnMode: boolean;
  flipped?: boolean;
  onGameOver?: (result: string) => void;
}

const ChessBoard: React.FC<ChessBoardProps> = ({ 
  learnMode, 
  flipped = false,
  onGameOver
}) => {
  const { game, board, turn, gameStatus, lastMove, makeMove } = useGame();
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<Square[]>([]);
  const [attackedSquares, setAttackedSquares] = useState<Square[]>([]);
  const [draggedPiece, setDraggedPiece] = useState<{ square: Square; piece: any } | null>(null);

  const files = flipped ? [...BASE_FILES].reverse() : BASE_FILES;
  const ranks = flipped ? [...BASE_RANKS].reverse() : BASE_RANKS;
  
  const displayBoard = flipped ? [...board].reverse().map(row => [...row].reverse()) : board;

  useEffect(() => {
    if (gameStatus) {
      onGameOver?.(gameStatus);
    }
  }, [gameStatus, onGameOver]);

  const getSquareColor = (row: number, col: number): string => {
    return (row + col) % 2 === 0 ? 'light' : 'dark';
  };

  const getSquareName = (row: number, col: number): Square => {
    return `${files[col]}${ranks[row]}` as Square;
  };

  const getPieceAtSquare = (square: Square) => {
    return game.get(square);
  };

  const highlightPossibleMoves = (square: Square) => {
    if (!learnMode) return;
    
    const moves = game.moves({ square, verbose: true });
    const moveSquares = moves.map(move => move.to);
    setPossibleMoves(moveSquares);
  };

  const clearHighlights = () => {
    setPossibleMoves([]);
  };

  const handleDragStart = (square: Square, piece: any) => {
    if (piece && piece.color === game.turn()) {
      setDraggedPiece({ square, piece });
      setSelectedSquare(square);
      if (learnMode) {
        highlightPossibleMoves(square);
      }
    }
  };

  const handleDragEnd = () => {
    setDraggedPiece(null);
    setSelectedSquare(null);
    clearHighlights();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetSquare: Square) => {
    if (draggedPiece && draggedPiece.square !== targetSquare) {
      makeMove(draggedPiece.square, targetSquare);
    }
    handleDragEnd();
  };

  const getAttackedSquares = useCallback(() => {
    if (!learnMode) return [];
    
    const currentPlayerColor = turn;
    const opponentColor = currentPlayerColor === 'w' ? 'b' : 'w';
    
    const allSquares: Square[] = [];
    for (let rank = 1; rank <= 8; rank++) {
      for (const file of BASE_FILES) {
        const square = `${file}${rank}` as Square;
        const piece = game.get(square);
        if (piece && piece.color === opponentColor) {
          const moves = game.moves({ square, verbose: true });
          moves.forEach(move => {
            const targetPiece = game.get(move.to);
            if (targetPiece && targetPiece.color === currentPlayerColor) {
              allSquares.push(move.to);
            }
          });
        }
      }
    }
    
    return [...new Set(allSquares)];
  }, [learnMode, turn, game]);

  useEffect(() => {
    if (learnMode) {
      setAttackedSquares(getAttackedSquares());
    } else {
      setAttackedSquares([]);
    }
  }, [turn, learnMode, board, getAttackedSquares]);


  const handleSquareClick = (row: number, col: number) => {
    if (game.isGameOver()) return;

    const square = getSquareName(row, col);
    const piece = getPieceAtSquare(square);

    if (selectedSquare === null) {
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
        highlightPossibleMoves(square);
      }
    } else {
      if (piece && piece.color === game.turn() && square !== selectedSquare) {
        setSelectedSquare(square);
        highlightPossibleMoves(square);
      } else {
        makeMove(selectedSquare, square);
        
        setSelectedSquare(null);
        clearHighlights();
      }
    }
  };

  return (
    <div className="chess-board-container">      
      <div className="chess-board">
        <AnimatePresence>
          {ranks.map((rank, row) => (
            files.map((file, col) => {
              const square = getSquareName(row, col);
              const piece = displayBoard[row][col];
              const isSelected = selectedSquare === square;
              const isPossibleMove = possibleMoves.includes(square);
              const isLastMoveFrom = lastMove?.from === square;
              const isLastMoveTo = lastMove?.to === square;
              const isAttacked = attackedSquares.includes(square);
              
              return (
                <motion.div
                  key={square}
                  className={`square ${getSquareColor(row, col)} 
                    ${isSelected ? 'selected' : ''} 
                    ${isPossibleMove ? 'possible-move' : ''}
                    ${isLastMoveFrom || isLastMoveTo ? 'last-move' : ''}
                    ${isAttacked ? 'attacked' : ''}
                    ${game.inCheck() && piece?.type === 'k' && piece?.color === game.turn() ? 'king-in-check' : ''}`}
                  onClick={() => handleSquareClick(row, col)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(square)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {row === 7 && (
                    <div className="file-label">{file}</div>
                  )}
                  {col === 0 && (
                    <div className="rank-label">{rank}</div>
                  )}
                  
                  {isPossibleMove && !piece && (
                    <motion.div 
                      className="move-indicator"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    />
                  )}
                  
                  {piece && (
                    <ChessPiece
                      piece={piece.type}
                      color={piece.color}
                      isSelected={isSelected}
                      isPossibleCapture={isPossibleMove}
                      draggable={piece.color === game.turn()}
                      onDragStart={() => handleDragStart(square, piece)}
                      onDragEnd={handleDragEnd}
                    />
                  )}
                </motion.div>
              );
            })
          ))}
        </AnimatePresence>
      </div>
      
      
      <div className="turn-indicator">
        Current turn: <span className={turn === 'w' ? 'white-turn' : 'black-turn'}>
          {turn === 'w' ? 'White' : 'Black'}
        </span>
      </div>
    </div>
  );
};

export default ChessBoard;