import React from 'react';
import { motion } from 'framer-motion';

interface ChessPieceProps {
  piece: string;
  color: 'w' | 'b';
  isSelected?: boolean;
  isPossibleCapture?: boolean;
  draggable?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

const ChessPiece: React.FC<ChessPieceProps> = ({ 
  piece, 
  color, 
  isSelected = false,
  isPossibleCapture = false,
  draggable = false,
  onDragStart,
  onDragEnd
}) => {
  const getPieceSrc = () => {
    const pieceMap: { [key: string]: string } = {
      'k': 'K',
      'q': 'Q',
      'r': 'R',
      'b': 'B',
      'n': 'N',
      'p': 'P'
    };
    
    const pieceSymbol = pieceMap[piece.toLowerCase()];
    if (!pieceSymbol) return '';
    
    return `/pieces/${color}${pieceSymbol}.svg`;
  };

  return (
    <motion.div 
      className={`chess-piece ${isPossibleCapture ? 'possible-capture' : ''}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ 
        scale: isSelected ? 1.1 : 1, 
        opacity: 1,
        y: isSelected ? -5 : 0
      }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ 
        type: "spring", 
        stiffness: 500, 
        damping: 30 
      }}
      whileHover={{ scale: 1.05 }}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      style={{
        width: '85%',
        height: '85%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: draggable ? 'grab' : 'pointer',
        position: 'relative',
        zIndex: isSelected ? 10 : 1,
        transition: 'all 0.2s ease',
        userSelect: 'none',
        background: isSelected 
          ? 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%)'
          : 'transparent',
        borderRadius: '50%',
        border: isSelected ? '2px solid rgba(255, 215, 0, 0.6)' : '2px solid transparent'
      }}
    >
      <img 
        src={getPieceSrc()}
        alt={`${color === 'w' ? 'White' : 'Black'} ${piece.toUpperCase()}`}
        style={{
          width: '90%',
          height: '90%',
          objectFit: 'contain',
          transition: 'all 0.2s ease'
        }}
        draggable={false}
      />
      {isPossibleCapture && (
        <div className="capture-indicator" />
      )}
    </motion.div>
  );
};

export default ChessPiece;