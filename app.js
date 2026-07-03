// ═════════════════════════════════════════════════════════════════════
//  SUDOKU GENERATOR — backtracking with unique solution guarantee
// ═════════════════════════════════════════════════════════════════════

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isValid(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num) return false;
    if (grid[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (grid[r][c] === num) return false;
  return true;
}

function fillGrid(grid) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const nums = shuffle([1,2,3,4,5,6,7,8,9]);
        for (const n of nums) {
          if (isValid(grid, r, c, n)) {
            grid[r][c] = n;
            if (fillGrid(grid)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateCompleteGrid() {
  const grid = Array.from({length: 9}, () => Array(9).fill(0));
  fillGrid(grid);
  return grid;
}

function countSolutions(grid, limit) {
  if (limit === undefined) limit = 2;
  let count = 0;
  const g = grid.map(row => [...row]);

  function solve() {
    if (count >= limit) return;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c] === 0) {
          for (let n = 1; n <= 9; n++) {
            if (isValid(g, r, c, n)) {
              g[r][c] = n;
              solve();
              if (count >= limit) return;
              g[r][c] = 0;
            }
          }
          return;
        }
      }
    }
    count++;
  }

  solve();
  return count;
}

function createPuzzle(solution, numGivens) {
  const puzzle = solution.map(row => [...row]);
  const toRemove = 81 - numGivens;
  const positions = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      positions.push([r, c]);
  shuffle(positions);

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= toRemove) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(puzzle, 2) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup;
    }
  }
  return puzzle;
}

// ═════════════════════════════════════════════════════════════════════
//  GAME STATE
// ═════════════════════════════════════════════════════════════════════

const CONFIG = {
  easy:   { givensMin: 46, givensMax: 52, hints: 5 },
  medium: { givensMin: 38, givensMax: 45, hints: 3 },
  hard:   { givensMin: 28, givensMax: 36, hints: 1 },
};

const DIFFICULTY_POINT_MULTIPLIER = { easy: 1, medium: 1.5, hard: 2 };

const Game = {
  difficulty: 'medium',
  complexity: 42,
  givensMin: 38,
  givensMax: 45,
  solution: null,
  puzzle: null,
  board: null,
  given: null,

  selectedRow: -1,
  selectedCol: -1,
  history: [],
  timerSeconds: 0,
  timerInterval: null,
  isRunning: false,
  isGameOver: false,
  isWon: false,
  hasStarted: false,

  // New features
  hintsRemaining: 3,
  points: 0,
  wrongAttempts: 0,
  maxWrong: 3,
  mistakeCells: new Set(),       // "r,c" strings — cells where a wrong guess was already made
  fiftyPercentCheered: false,
};

// ═════════════════════════════════════════════════════════════════════
//  GAME LOGIC
// ═════════════════════════════════════════════════════════════════════

function startNewGame() {
  stopTimer();
  Game.history = [];
  Game.selectedRow = -1;
  Game.selectedCol = -1;
  Game.isGameOver = false;
  Game.isWon = false;
  Game.hasStarted = false;
  Game.timerSeconds = 0;
  Game.points = 0;
  Game.wrongAttempts = 0;
  Game.mistakeCells = new Set();
  Game.fiftyPercentCheered = false;

  const cfg = CONFIG[Game.difficulty];
  Game.givensMin = cfg.givensMin;
  Game.givensMax = cfg.givensMax;
  Game.complexity = Math.max(Game.givensMin, Math.min(Game.givensMax, Game.complexity));
  Game.hintsRemaining = cfg.hints;

  Game.solution = generateCompleteGrid();
  Game.puzzle = createPuzzle(Game.solution, Game.complexity);

  Game.board = Game.puzzle.map(row => [...row]);
  Game.given = Game.puzzle.map(row => row.map(v => v !== 0));

  // Clear cheer toasts if any
  document.querySelectorAll('.cheer-toast').forEach(el => el.remove());
  render();
}

function stopTimer() {
  if (Game.timerInterval) {
    clearInterval(Game.timerInterval);
    Game.timerInterval = null;
  }
  Game.isRunning = false;
}

function startTimer() {
  if (Game.isRunning || Game.isGameOver || Game.isWon) return;
  Game.isRunning = true;
  Game.timerInterval = setInterval(() => {
    Game.timerSeconds++;
    document.getElementById('timer-display').textContent = '⏱ ' + formatTime(Game.timerSeconds);
  }, 1000);
}

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return m + ':' + s;
}

function selectCell(row, col) {
  if (Game.isGameOver || Game.isWon) return;
  if (row < 0 || row > 8 || col < 0 || col > 8) {
    Game.selectedRow = -1;
    Game.selectedCol = -1;
    render();
    return;
  }
  Game.selectedRow = row;
  Game.selectedCol = col;
  render();
}

function enterNumber(num) {
  if (Game.isGameOver || Game.isWon) return;
  const { selectedRow: r, selectedCol: c } = Game;
  if (r < 0 || c < 0) return;
  if (Game.given[r][c]) return;

  const cellKey = r + ',' + c;
  if (!Game.hasStarted) {
    Game.hasStarted = true;
    startTimer();
  }

  const correct = Game.solution[r][c];
  if (num === correct) {
    // Correct move
    Game.history.push({ r, c, prev: Game.board[r][c], next: num });
    Game.board[r][c] = num;
    calculatePoints();

    // Check win
    if (checkWin()) {
      onWin();
      return;
    }

    // Check for 50% cheer
    const pct = getCompletionPercent();
    if (pct >= 50 && !Game.fiftyPercentCheered) {
      Game.fiftyPercentCheered = true;
      showCheer('🔥 Halfway there!', 'Keep going, you got this');
    }

    render();
  } else {
    // Wrong move — count only if this specific cell hasn't had a mistake before
    if (!Game.mistakeCells.has(cellKey)) {
      Game.mistakeCells.add(cellKey);
      Game.wrongAttempts++;
    }

    Game.history.push({ r, c, prev: Game.board[r][c], next: num, wrong: true });
    Game.board[r][c] = num;
    render();
    flashWrong(r, c);

    setTimeout(() => {
      Game.board[r][c] = 0;
      Game.history = Game.history.filter(h => !(h.r === r && h.c === c && h.wrong));
      render();

      if (Game.wrongAttempts >= Game.maxWrong) {
        onLose();
      }
    }, 500);
  }
}

function flashWrong(r, c) {
  const cells = document.querySelectorAll('.sudoku-cell');
  const idx = r * 9 + c;
  if (cells[idx]) {
    cells[idx].classList.add('wrong');
    setTimeout(() => cells[idx].classList.remove('wrong'), 500);
  }
}

function checkWin() {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (Game.board[r][c] !== Game.solution[r][c])
        return false;
  return true;
}

// ═════════════════════════════════════════════════════════════════════
//  POINTS SYSTEM
// ═════════════════════════════════════════════════════════════════════

function calculatePoints() {
  const filled = countFilledCells();
  const totalToFill = 81 - countGivenCells();

  // Base points per correct fill: start at 100, decay to 40 over time
  const elapsed = Game.timerSeconds;
  const timeFactor = Math.max(0.4, 1 - (elapsed / 600)); // 10 min = 0 decay floor
  const basePoints = Math.round(100 * timeFactor);

  // Difficulty multiplier
  const mult = DIFFICULTY_POINT_MULTIPLIER[Game.difficulty] || 1;

  // Points are earned only once per cell (when it's newly filled)
  // We track this by looking at the last history entry
  // Each correct fill adds points
  const lastAction = Game.history[Game.history.length - 1];
  if (lastAction && !lastAction.wrong && !lastAction.hinted && lastAction.prev === 0) {
    const cellPoints = Math.round(basePoints * mult);
    Game.points += cellPoints;
  }
  // Hints give reduced points
  if (lastAction && lastAction.hinted && lastAction.prev === 0) {
    const cellPoints = Math.round(basePoints * mult * 0.3);
    Game.points += cellPoints;
  }
}

function countFilledCells() {
  let count = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (Game.board[r][c] !== 0) count++;
  return count;
}

function countGivenCells() {
  let count = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (Game.given[r][c]) count++;
  return count;
}

function getCompletionPercent() {
  const filled = countFilledCells();
  const given = countGivenCells();
  const total = 81;
  return Math.round(((filled) / total) * 100);
}

// ═════════════════════════════════════════════════════════════════════
//  CHEER TOAST
// ═════════════════════════════════════════════════════════════════════

function showCheer(title, sub) {
  const existing = document.querySelectorAll('.cheer-toast');
  existing.forEach(el => el.remove());

  const toast = document.createElement('div');
  toast.className = 'cheer-toast';
  toast.innerHTML = `<div>${title}</div><div class="cheer-toast-sub">${sub || ''}</div>`;
  document.body.appendChild(toast);

  // Force reflow
  void toast.offsetWidth;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 2000);
}

// ═════════════════════════════════════════════════════════════════════
//  WIN / LOSE
// ═════════════════════════════════════════════════════════════════════

function onWin() {
  Game.isWon = true;
  Game.isRunning = false;
  stopTimer();

  // Bonus points for time remaining
  const timeBonus = Math.max(0, Math.round((600 - Game.timerSeconds) * 0.5));
  Game.points += timeBonus;

  // Update modal
  document.getElementById('win-time').textContent = '⏱ ' + formatTime(Game.timerSeconds);
  document.getElementById('win-diff').textContent = 'Difficulty: ' + Game.difficulty.charAt(0).toUpperCase() + Game.difficulty.slice(1);
  document.getElementById('win-points').textContent = '⭐ Points: ' + Game.points;
  document.getElementById('win-modal').classList.remove('hidden');

  // 100% congratulations cheer
  showCheer('🎉 Congratulations!', 'Puzzle solved! +' + timeBonus + ' time bonus');
}

function onLose() {
  Game.isGameOver = true;
  Game.isRunning = false;
  stopTimer();
  document.getElementById('lose-modal').classList.remove('hidden');
}

// ═════════════════════════════════════════════════════════════════════
//  ACTIONS
// ═════════════════════════════════════════════════════════════════════

function doHint() {
  if (Game.isGameOver || Game.isWon) return;
  if (Game.hintsRemaining <= 0) return;

  const emptyCells = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (!Game.given[r][c] && Game.board[r][c] !== Game.solution[r][c]) {
        emptyCells.push([r, c]);
      }
    }
  }
  if (emptyCells.length === 0) return;

  const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const correct = Game.solution[r][c];

  if (!Game.hasStarted) {
    Game.hasStarted = true;
    startTimer();
  }

  Game.history.push({ r, c, prev: Game.board[r][c], next: correct, hinted: true });
  Game.board[r][c] = correct;
  Game.hintsRemaining--;
  calculatePoints();

  // Check for 50% cheer
  const pct = getCompletionPercent();
  if (pct >= 50 && !Game.fiftyPercentCheered) {
    Game.fiftyPercentCheered = true;
    showCheer('🔥 Halfway there!', 'Keep going, you got this');
  }

  if (checkWin()) {
    onWin();
    return;
  }
  render();
}

function doUndo() {
  if (Game.isGameOver || Game.isWon) return;
  if (Game.history.length === 0) return;

  const last = Game.history.pop();
  if (Game.given[last.r][last.c]) return;
  Game.board[last.r][last.c] = last.prev;
  render();
}

function doErase() {
  if (Game.isGameOver || Game.isWon) return;
  const { selectedRow: r, selectedCol: c } = Game;
  if (r < 0 || c < 0) return;
  if (Game.given[r][c]) return;
  if (Game.board[r][c] === 0) return;

  let idx = -1;
  for (let i = Game.history.length - 1; i >= 0; i--) {
    if (Game.history[i].r === r && Game.history[i].c === c) { idx = i; break; }
  }
  const prev = idx >= 0 ? Game.history[idx].prev : 0;
  if (idx >= 0) Game.history.splice(idx, 1);
  Game.board[r][c] = prev;
  render();
}

function modifyComplexity(delta) {
  let newVal = Game.complexity + delta;
  newVal = Math.max(Game.givensMin, Math.min(Game.givensMax, newVal));
  if (newVal === Game.complexity) return;
  Game.complexity = newVal;
  startNewGame();
}

function setDifficulty(diff) {
  if (diff === Game.difficulty) return;
  Game.difficulty = diff;
  const cfg = CONFIG[diff];
  Game.complexity = Math.round((cfg.givensMin + cfg.givensMax) / 2);
  startNewGame();
}

// ═════════════════════════════════════════════════════════════════════
//  RENDER
// ═════════════════════════════════════════════════════════════════════

function render() {
  renderBoard();
  renderNumpad();
  renderStatus();
  renderProgress();
  renderPoints();
}

function renderBoard() {
  const boardEl = document.getElementById('sudoku-board');
  boardEl.innerHTML = '';

  const selected = Game.selectedRow >= 0 && Game.selectedCol >= 0;
  const selR = Game.selectedRow;
  const selC = Game.selectedCol;
  const selNum = selected ? Game.board[selR][selC] : 0;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('button');
      cell.className = 'sudoku-cell';
      cell.classList.add('row-' + r, 'col-' + c);
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.setAttribute('aria-label', `Row ${r+1} Column ${c+1}`);

      const val = Game.board[r][c];
      if (val !== 0) {
        cell.textContent = val;
        if (Game.given[r][c]) {
          cell.classList.add('given');
        } else if (Game.history.some(h => h.r === r && h.c === c && h.hinted)) {
          cell.classList.add('hinted');
        } else {
          cell.classList.add('user');
        }
      }

      // Highlighting
      if (selected) {
        if (r === selR || c === selC ||
            (Math.floor(r/3) === Math.floor(selR/3) && Math.floor(c/3) === Math.floor(selC/3))) {
          if (r !== selR || c !== selC) {
            cell.classList.add('highlighted');
          }
        }
        if (selNum !== 0 && val === selNum && (r !== selR || c !== selC)) {
          cell.classList.add('same-number');
        }
        if (r === selR && c === selC) {
          cell.classList.add('selected');
        }
      }

      cell.addEventListener('click', () => {
        selectCell(r, c);
      });

      boardEl.appendChild(cell);
    }
  }
}

function renderNumpad() {
  const nums = {};
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (Game.given[r][c] || Game.board[r][c] !== 0)
        nums[Game.board[r][c]] = (nums[Game.board[r][c]] || 0) + 1;

  document.querySelectorAll('.numpad-btn').forEach(btn => {
    const n = parseInt(btn.dataset.num);
    if (n && nums[n] && nums[n] >= 9) {
      btn.classList.add('completed');
    } else {
      btn.classList.remove('completed');
    }
  });
}

function renderStatus() {
  document.getElementById('timer-display').textContent = '⏱ ' + formatTime(Game.timerSeconds);

  for (let i = 0; i < 3; i++) {
    const dot = document.getElementById('wrong-' + i);
    if (dot) {
      dot.className = 'wrong-dot ' + (i < Game.wrongAttempts ? 'active' : 'inactive');
    }
  }

  document.getElementById('hints-display').textContent = '💡 Hints: ' + Game.hintsRemaining;
  document.getElementById('complexity-label').textContent = Game.complexity;

  document.querySelectorAll('.diff-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.diff === Game.difficulty);
  });
}

function renderProgress() {
  const pct = getCompletionPercent();
  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = pct + '%';
}

function renderPoints() {
  const el = document.getElementById('points-display');
  if (el) el.textContent = '⭐ ' + Game.points;
}

// ═════════════════════════════════════════════════════════════════════
//  EVENT BINDING
// ═════════════════════════════════════════════════════════════════════

function init() {
  // Difficulty tabs
  document.querySelectorAll('.diff-tab').forEach(tab => {
    tab.addEventListener('click', () => setDifficulty(tab.dataset.diff));
  });

  // Complexity buttons
  document.getElementById('complexity-down').addEventListener('click', () => modifyComplexity(-1));
  document.getElementById('complexity-up').addEventListener('click', () => modifyComplexity(1));

  // Numpad
  document.querySelectorAll('.numpad-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = parseInt(btn.dataset.num);
      if (n >= 1 && n <= 9) enterNumber(n);
    });
  });
  document.getElementById('btn-erase').addEventListener('click', doErase);

  // Action buttons
  document.getElementById('btn-hint').addEventListener('click', doHint);
  document.getElementById('btn-undo').addEventListener('click', doUndo);
  document.getElementById('btn-new').addEventListener('click', () => startNewGame());

  // Modals
  document.getElementById('win-play-again').addEventListener('click', () => {
    document.getElementById('win-modal').classList.add('hidden');
    startNewGame();
  });
  document.getElementById('lose-restart').addEventListener('click', () => {
    document.getElementById('lose-modal').classList.add('hidden');
    startNewGame();
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (key >= '1' && key <= '9') {
      e.preventDefault();
      enterNumber(parseInt(key));
      return;
    }

    if (key === 'Backspace' || key === 'Delete') {
      e.preventDefault();
      doErase();
      return;
    }

    let dr = 0, dc = 0;
    if (key === 'ArrowUp') dr = -1;
    else if (key === 'ArrowDown') dr = 1;
    else if (key === 'ArrowLeft') dc = -1;
    else if (key === 'ArrowRight') dc = 1;
    else return;

    e.preventDefault();
    let { selectedRow: r, selectedCol: c } = Game;
    if (r < 0 || c < 0) { r = 0; c = 0; }
    r = Math.max(0, Math.min(8, r + dr));
    c = Math.max(0, Math.min(8, c + dc));
    selectCell(r, c);

    const idx = r * 9 + c;
    const cells = document.querySelectorAll('.sudoku-cell');
    if (cells[idx]) cells[idx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  // Click outside to deselect
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sudoku-cell') && !e.target.closest('.numpad-btn')) {
      Game.selectedRow = -1;
      Game.selectedCol = -1;
      render();
    }
  });

  // Start game
  startNewGame();
}

document.addEventListener('DOMContentLoaded', init);
