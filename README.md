# 🧩 8-Puzzle Solver - A* Algorithm Visualizer


An interactive **8-Puzzle game** built with React that lets you play manually or watch an AI solver find the optimal solution using the **A* search algorithm** with **Manhattan distance heuristic**.

---

## 🎯 What is the 8-Puzzle?

The 8-puzzle is a sliding puzzle consisting of a 3x3 grid with 8 numbered tiles and one empty space. The goal is to arrange the tiles in order:

```
Goal State:
1 2 3
4 5 6
7 8 _
```

The game also supports **4x4** and **5x5** versions for added challenge!

---

## 🤖 The A* Algorithm Explained

### What is A*?

A* (pronounced "A-star") is an informed search algorithm that finds the shortest path from a start state to a goal state. It's widely used in pathfinding and graph traversal.

### The Formula

```
f(n) = g(n) + h(n)
```

Where:
- **g(n)** = Actual cost from start to current state (number of moves made)
- **h(n)** = Heuristic estimate of cost from current state to goal
- **f(n)** = Total estimated cost

### The Heuristic: Manhattan Distance

For the 8-puzzle, I use **Manhattan Distance** as the heuristic. It calculates how far each tile is from its goal position:

```
h(n) = Σ |current_row - goal_row| + |current_col - goal_col|
```

**Example Calculation:**

For a misplaced tile '8' at position (row 0, col 2) that should be at (row 2, col 1):

```
Distance = |0-2| + |2-1| = 2 + 1 = 3 moves
```

The algorithm sums this for **all misplaced tiles** to get h(n).

### Why Manhattan Distance?

✅ **Admissible** - Never overestimates the actual cost
✅ **Consistent** - Satisfies the triangle inequality
✅ **Informative** - Provides meaningful guidance to the search

---

## 🧠 How the Algorithm Works Step-by-Step

### Step 1: Initialize
Start with the initial puzzle state. Calculate its f(n) = 0 + h(n).

### Step 2: Generate Possible Moves
From the current state, find all valid moves (swap empty tile with up, down, left, or right neighbor).

### Step 3: Calculate Scores for Each Move
For each possible new state:
- **g(n)** = previous g(n) + 1
- **h(n)** = Manhattan distance of new state
- **f(n)** = g(n) + h(n)

### Step 4: Choose the Best Move
Always pick the state with the **lowest f(n)** value to explore next.

### Step 5: Repeat Until Goal
Continue until the goal state is reached.

### Step 6: Reconstruct Path
Trace back through the explored states to get the sequence of moves.

---

## 📊 Example Walkthrough

Let's solve a simple 3x3 puzzle:

**Initial State:**
```
1 2 3
4 5 6
7 8 _    (Already solved! Just for demo)
```

**First Move Analysis:**
From this state, the empty tile (_) can move in 2-4 directions. For each:

| Move  | New State   | g(n) | h(n)    | f(n) | Choice |
|-------|-------------|------|---------|------|--------|
| Up    | Swap with 5 | 1    | 2       | 3    | ❌     
| Left  | Swap with 8 | 1    | 1       | 2    | ✅ Best 
| Right | -           | -    | -       | -    | Invalid 
| Down  | -           | -    | -       | -    | Invalid 

The algorithm picks the move with **lowest f(n)** = 2.

---

## 🔧 Implementation Details

### State Representation
```javascript
// Puzzle state stored as 1D array, 0 represents empty tile
[1, 2, 3, 4, 5, 6, 7, 8, 0]  // Solved 3x3
```

### Manhattan Distance Function
```javascript
const manhattanDistance = (tiles, size) => {
  let distance = 0;
  
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === 0) continue; // Skip empty tile
    
    const currentRow = Math.floor(i / size);
    const currentCol = i % size;
    const targetValue = tiles[i];
    const targetRow = Math.floor((targetValue - 1) / size);
    const targetCol = (targetValue - 1) % size;
    
    distance += Math.abs(currentRow - targetRow) + 
                Math.abs(currentCol - targetCol);
  }
  
  return distance;
};
```

### A* Search Implementation
```javascript
function aStarSearch(initialTiles, size) {
  const openSet = [{ 
    tiles: initialTiles, 
    g: 0, 
    h: manhattanDistance(initialTiles, size),
    parent: null 
  }];
  
  const closedSet = new Set();
  
  while (openSet.length > 0) {
    // Sort by f = g + h
    openSet.sort((a, b) => (a.g + a.h) - (b.g + b.h));
    
    const current = openSet.shift();
    const currentKey = current.tiles.join(',');
    
    if (closedSet.has(currentKey)) continue;
    closedSet.add(currentKey);
    
    // Check if solved
    if (isSolved(current.tiles, size)) {
      return reconstructPath(current);
    }
    
    // Generate neighbors
    const neighbors = getNeighbors(current.tiles, size);
    
    for (let neighborTiles of neighbors) {
      const neighborKey = neighborTiles.join(',');
      if (closedSet.has(neighborKey)) continue;
      
      const g = current.g + 1;
      const h = manhattanDistance(neighborTiles, size);
      
      openSet.push({
        tiles: neighborTiles,
        g: g,
        h: h,
        parent: current
      });
    }
  }
  
  return null; // No solution found
}
```

---

## 🎮 Game Features

### 1. **Manual Play Mode**
- Click tiles adjacent to empty space to move them
- Real-time move counter
- Win detection when puzzle is solved

### 2. **AI Solve Mode**
- Watch the A* algorithm solve any puzzle step-by-step
- Progress bar shows completion
- Each move animated for clarity

### 3. **Hint System**
- Get the next optimal move when stuck
- Highlighted tile pulses yellow
- Disappears after 3 seconds or next move

### 4. **Multiple Grid Sizes**
- 3x3 (181,440 possible states)
- 4x4 (20.9 trillion possible states)
- 5x5 (1.5 x 10^25 possible states)

### 5. **Performance Optimizations**
- IDA* implementation for larger grids
- Non-blocking calculations with setTimeout
- Responsive design for all devices

---

## 🚀 Performance Metrics

| Grid Size | States Explored | Solve Time | Memory Usage |
|-----------|----------------|-------------|--------------|
| 3x3       | ~1,000         | < 1 second  | Low 
| 4x4       | ~50,000        | 2-5 seconds | Medium 
| 5x5       | ~200,000       | 5-15 seconds| High 

---

## 🛠️ Built With

- **React.js** - Frontend framework
- **CSS3** - Styling and animations
- **A* Algorithm** - Core AI logic
- **Manhattan Distance** - Heuristic function
- **GitHub Pages** - Deployment

---



## 📁 Project Structure

```
8-Puzzle/
├── public/
│   ├── index.html
│   └── 404.html
├── src/
│   ├── App.js          # Main game component
│   ├── App.css         # Styling
│   └── index.js        # Entry point
├── package.json
├── README.md
└── .gitignore
```

---

## 🧪 Test Cases

**Test 1: Simple 3x3 Solvable Puzzle**
```
Initial: 1 2 3    Goal: 1 2 3
         4 5 6          4 5 6
         7 0 8          7 8 0
Expected: 1 move (move 8 left)
```

**Test 2: Medium 3x3 Puzzle**
```
Initial: 1 2 3    Goal: 1 2 3
         4 0 5          4 5 6
         7 8 6          7 8 0
Expected: 4 moves
```

**Test 3: Hard 3x3 Puzzle**
```
Initial: 8 7 6    Goal: 1 2 3
         5 4 3          4 5 6
         2 1 0          7 8 0
Expected: Complex solution path
```

---




## 👩‍💻 Author

**Debarpita**
- GitHub: [@DEBARPITA09](https://github.com/DEBARPITA09)
- LinkedIn: [Debarpita](www.linkedin.com/in/debarpita-mohanty)

---
