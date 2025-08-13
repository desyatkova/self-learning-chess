import { useState } from 'react'
import { motion } from 'framer-motion'
import { GameProvider } from './components/GameProvider'
import { useGame } from './hooks/useGame'
import ChessBoard from './components/ChessBoard'
import './App.css'

const ChessGame = () => {
  const [learnMode, setLearnMode] = useState(true)
  const [gameResult, setGameResult] = useState<string>('')
  const { resetGame, undoMove, turn, moveHistory } = useGame();

  const handleNewGame = () => {
    resetGame();
    setGameResult('')
  }

  const handleUndo = () => {
    undoMove();
  }


  const handleGameOver = (result: string) => {
    setGameResult(result)
  }

  return (
    <div className="app">
      <div className="app-header">
        <h1 className="app-title">
          <span className="chess-icon">♔</span>
          Two Player Chess
          <span className="chess-icon">♚</span>
        </h1>
        <p className="app-subtitle">Play chess face-to-face with dual board views</p>
      </div>

      <div className="side-menu">
        <div className="menu-item" onClick={handleNewGame}>
          New Game
        </div>
        <div className="menu-item" onClick={handleUndo}>
          Undo Move
        </div>
        
        <label className="menu-item toggle-item">
          <input
            type="checkbox"
            checked={learnMode}
            onChange={(e) => setLearnMode(e.target.checked)}
            className="toggle-input"
          />
          <span className="toggle-slider"></span>
          <span className="toggle-text">Learn Mode</span>
        </label>

        <div className="menu-section">
          <div className="menu-title">Game Info</div>
          <div className="game-info">
            <div className="active-player">
              {turn === 'w' ? 'White to move' : 'Black to move'}
            </div>
          </div>
        </div>

        <div className="menu-section">
          <div className="menu-title">Move History</div>
          <div className="move-list-vertical">
            {moveHistory.length === 0 ? (
              <div className="no-moves">No moves</div>
            ) : (
              moveHistory.map((move, index) => (
                <div key={index} className="move-item-vertical">
                  {index + 1}. {move}
                </div>
              ))
            )}
          </div>
        </div>

        {gameResult && (
          <motion.div 
            className="game-result-side"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500 }}
          >
            {gameResult}
          </motion.div>
        )}
      </div>

      <div className="main-content">
        <div className="boards-layout">
          <motion.div
            className="traffic-light-moving"
            animate={{
              x: turn === 'w' ? 0 : 720,
            }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 25,
              duration: 0.8
            }}
          >
            <motion.div
              className="light-circle"
              animate={{
                backgroundColor: turn === 'w' ? '#4CAF50' : '#F44336',
                scale: [1, 1.3, 1]
              }}
              transition={{
                backgroundColor: { duration: 0.3 },
                scale: { duration: 0.6, times: [0, 0.5, 1] }
              }}
            />
          </motion.div>

          <motion.div
            className="board-section white-side"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="player-label">
              White Player
            </div>
            <ChessBoard
              learnMode={learnMode}
              flipped={false}
              onGameOver={handleGameOver}
            />
          </motion.div>

          <motion.div
            className="board-section black-side"
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="player-label">
              Black Player
            </div>
            <ChessBoard
              learnMode={learnMode}
              flipped={true}
              onGameOver={handleGameOver}
            />
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <GameProvider>
      <ChessGame />
    </GameProvider>
  );
}

export default App
