import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [size, setSize] = useState(3);
  const [tiles, setTiles] = useState([]);
  const [emptyPos, setEmptyPos] = useState({ row: 0, col: 0 });
  const [userMoves, setUserMoves] = useState(0);
  const [solution, setSolution] = useState([]);
  const [isSolving, setIsSolving] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [hint, setHint] = useState(null);
  const [winByUser, setWinByUser] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  // Initialize puzzle
  useEffect(() => {
    initializePuzzle();
  }, [size]);

  const initializePuzzle = () => {
    const totalTiles = size * size;
    const newTiles = Array.from({ length: totalTiles }, (_, i) => i + 1);
    newTiles[totalTiles - 1] = 0;
    
    let shuffled = shufflePuzzle(newTiles);
    setTiles(shuffled);
    setEmptyPos(findEmptyPosition(shuffled));
    setUserMoves(0);
    setGameWon(false);
    setWinByUser(false);
    setSolution([]);
    setShowSolution(false);
    setHint(null);
  };

  const shufflePuzzle = (tiles) => {
    let shuffled = [...tiles];
    const moves = size === 3 ? 50 : size === 4 ? 100 : 150;
    for (let i = 0; i < moves; i++) {
      const possibleMoves = getPossibleMoves(shuffled);
      const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
      shuffled = makeMove(shuffled, randomMove.row, randomMove.col);
    }
    return shuffled;
  };

  const findEmptyPosition = (tiles) => {
    const index = tiles.indexOf(0);
    return {
      row: Math.floor(index / size),
      col: index % size
    };
  };

  const getPossibleMoves = (currentTiles) => {
    const emptyIndex = currentTiles.indexOf(0);
    const emptyRow = Math.floor(emptyIndex / size);
    const emptyCol = emptyIndex % size;
    const moves = [];

    const directions = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 }
    ];

    directions.forEach(dir => {
      const newRow = emptyRow + dir.row;
      const newCol = emptyCol + dir.col;
      if (newRow >= 0 && newRow < size && newCol >= 0 && newCol < size) {
        moves.push({ row: newRow, col: newCol });
      }
    });

    return moves;
  };

  const makeMove = (currentTiles, clickRow, clickCol) => {
    const emptyIndex = currentTiles.indexOf(0);
    const emptyRow = Math.floor(emptyIndex / size);
    const emptyCol = emptyIndex % size;
    
    if (Math.abs(clickRow - emptyRow) + Math.abs(clickCol - emptyCol) !== 1) {
      return currentTiles;
    }

    const newTiles = [...currentTiles];
    const clickIndex = clickRow * size + clickCol;
    
    [newTiles[emptyIndex], newTiles[clickIndex]] = [newTiles[clickIndex], newTiles[emptyIndex]];
    
    return newTiles;
  };

  const handleTileClick = (row, col) => {
    if (isSolving || gameWon || isCalculating) return;

    const newTiles = makeMove(tiles, row, col);
    
    if (JSON.stringify(newTiles) !== JSON.stringify(tiles)) {
      setTiles(newTiles);
      setEmptyPos(findEmptyPosition(newTiles));
      setUserMoves(userMoves + 1);
      setHint(null);
      
      const isSolved = checkSolved(newTiles);
      if (isSolved) {
        setGameWon(true);
        setWinByUser(true);
      }
    }
  };

  const checkSolved = (currentTiles) => {
    const totalTiles = size * size;
    for (let i = 0; i < totalTiles - 1; i++) {
      if (currentTiles[i] !== i + 1) return false;
    }
    return currentTiles[totalTiles - 1] === 0;
  };

  // Optimized IDA* algorithm for faster solving
  const solvePuzzle = () => {
    setIsCalculating(true);
    
    // Use setTimeout to prevent UI freeze
    setTimeout(() => {
      const solution = idaStarSearch(tiles, size);
      
      if (solution && solution.length > 0) {
        setSolution(solution);
        setShowSolution(true);
        setIsSolving(true);
        setWinByUser(false);
        setCurrentStep(0);
        animateSolution(solution);
      } else {
        alert("No solution found! Try shuffling again.");
      }
      
      setIsCalculating(false);
    }, 100);
  };

  // IDA* algorithm - much faster for larger puzzles
  const idaStarSearch = (initialTiles, puzzleSize) => {
    const size = puzzleSize;
    let threshold = manhattanDistance(initialTiles, size);
    const path = [initialTiles];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    while (true) {
      let minF = Infinity;
      const result = search(path, 0, threshold, directions, size);
      
      if (result.found) {
        return result.path.slice(1); // Exclude initial state
      }
      
      if (result.minF === Infinity) {
        return null;
      }
      
      threshold = result.minF;
    }
  };

  const search = (path, g, threshold, directions, size) => {
    const current = path[path.length - 1];
    const h = manhattanDistance(current, size);
    const f = g + h;
    
    if (f > threshold) {
      return { found: false, minF: f };
    }
    
    if (checkSolved(current)) {
      return { found: true, path: [...path] };
    }
    
    let minF = Infinity;
    const emptyIndex = current.indexOf(0);
    const emptyRow = Math.floor(emptyIndex / size);
    const emptyCol = emptyIndex % size;
    
    for (const [dr, dc] of directions) {
      const newRow = emptyRow + dr;
      const newCol = emptyCol + dc;
      
      if (newRow >= 0 && newRow < size && newCol >= 0 && newCol < size) {
        const newTiles = [...current];
        const swapIndex = newRow * size + newCol;
        [newTiles[emptyIndex], newTiles[swapIndex]] = [newTiles[swapIndex], newTiles[emptyIndex]];
        
        // Avoid revisiting previous state
        if (path.length > 1 && arraysEqual(newTiles, path[path.length - 2])) {
          continue;
        }
        
        path.push(newTiles);
        const result = search(path, g + 1, threshold, directions, size);
        
        if (result.found) {
          return result;
        }
        
        if (result.minF < minF) {
          minF = result.minF;
        }
        
        path.pop();
      }
    }
    
    return { found: false, minF };
  };

  const manhattanDistance = (tiles, size) => {
    let distance = 0;
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] === 0) continue;
      
      const currentRow = Math.floor(i / size);
      const currentCol = i % size;
      const targetValue = tiles[i];
      const targetRow = Math.floor((targetValue - 1) / size);
      const targetCol = (targetValue - 1) % size;
      
      distance += Math.abs(currentRow - targetRow) + Math.abs(currentCol - targetCol);
    }
    return distance;
  };

  const arraysEqual = (a, b) => {
    return a.length === b.length && a.every((val, idx) => val === b[idx]);
  };

  const getHint = () => {
    if (isSolving || gameWon || isCalculating) return;
    
    setIsCalculating(true);
    
    setTimeout(() => {
      const solution = idaStarSearch(tiles, size);
      
      if (solution && solution.length > 0) {
        const nextState = solution[0];
        const emptyIndex = tiles.indexOf(0);
        const nextEmptyIndex = nextState.indexOf(0);
        
        const hintRow = Math.floor(nextEmptyIndex / size);
        const hintCol = nextEmptyIndex % size;
        const hintValue = tiles[nextEmptyIndex];
        
        setHint({
          row: hintRow,
          col: hintCol,
          value: hintValue
        });
        
        setTimeout(() => setHint(null), 3000);
      }
      
      setIsCalculating(false);
    }, 100);
  };

  const animateSolution = async (solutionPath) => {
    for (let i = 0; i < solutionPath.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      setTiles(solutionPath[i]);
      setEmptyPos(findEmptyPosition(solutionPath[i]));
      setCurrentStep(i + 1);
      setUserMoves(prev => prev + 1);
    }
    setIsSolving(false);
    setGameWon(true);
  };

  const resetPuzzle = () => {
    initializePuzzle();
    setIsSolving(false);
    setShowSolution(false);
    setHint(null);
    setIsCalculating(false);
  };

  return (
    <div className="app">
      <h1 className="title">🎮 8-Puzzle Game</h1>
      
      <div className="controls">
        <div className="size-selector">
          <label>Grid Size: </label>
          <select 
            value={size} 
            onChange={(e) => setSize(parseInt(e.target.value))}
            disabled={isSolving || isCalculating}
          >
            <option value={3}>3x3</option>
            <option value={4}>4x4</option>
            <option value={5}>5x5</option>
          </select>
        </div>
        
        <div className="stats">
          <div className="move-counter">📊 Moves: {userMoves}</div>
          {gameWon && winByUser && (
            <div className="win-message">🎉 You Win! 🎉</div>
          )}
        </div>
        
        <div className="buttons">
          <button onClick={resetPuzzle} className="btn reset-btn" disabled={isCalculating}>
            🔄 New Game
          </button>
          <button 
            onClick={getHint} 
            className="btn hint-btn"
            disabled={isSolving || gameWon || isCalculating}
          >
            {isCalculating ? '⏳' : '💡'} Hint
          </button>
          <button 
            onClick={solvePuzzle} 
            className="btn solve-btn"
            disabled={isSolving || gameWon || isCalculating}
          >
            {isCalculating ? '⏳' : '🤖'} Solve It!
          </button>
        </div>
      </div>

      <div className="game-container">
        <div 
          className="puzzle-grid" 
          style={{ 
            gridTemplateColumns: `repeat(${size}, 1fr)`,
          }}
        >
          {tiles.map((value, index) => {
            const row = Math.floor(index / size);
            const col = index % size;
            const isEmpty = value === 0;
            const isHinted = hint && hint.row === row && hint.col === col;
            
            return (
              <div
                key={index}
                className={`tile ${isEmpty ? 'empty' : ''} ${gameWon && winByUser ? 'win' : ''} ${isHinted ? 'hint' : ''}`}
                onClick={() => handleTileClick(row, col)}
              >
                {!isEmpty && value}
              </div>
            );
          })}
        </div>

        {hint && (
          <div className="hint-message">
            💡 Move tile {hint.value}
          </div>
        )}

        {showSolution && solution.length > 0 && (
          <div className="solution-info">
            <div className="solution-steps">
              Step {currentStep} of {solution.length}
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${(currentStep / solution.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="instructions">
        <h3>📝 How to Play:</h3>
        <p>Click on any tile adjacent to the empty space to move it.</p>
        <p>Arrange the tiles in order from 1 to {size * size - 1}.</p>
        <p>Click "Hint" to see the next move!</p>
        <p>Click "Solve It!" to watch the AI solve it!</p>
      </div>
    </div>
  );
};

export default App;