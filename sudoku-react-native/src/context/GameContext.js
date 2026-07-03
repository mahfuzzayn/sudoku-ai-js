import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import { generateCompleteGrid, createPuzzle } from '../utils/sudoku';
import { DIFFICULTY_CONFIG, DIFFICULTY_POINT_MULTIPLIER, MAX_WRONG } from '../utils/constants';

const GameContext = createContext(null);

const initialState = {
  difficulty: 'medium',
  complexity: 42,
  solution: null,
  puzzle: null,
  board: null,
  given: null,
  selectedRow: -1,
  selectedCol: -1,
  history: [],
  timerSeconds: 0,
  isGameOver: false,
  isWon: false,
  hasStarted: false,
  hintsRemaining: 3,
  points: 0,
  wrongAttempts: 0,
  mistakeCells: [],
  fiftyPercentCheered: false,
  showWinModal: false,
  showLoseModal: false,
  cheerToast: null,
};

function getInitComplexity(diff) {
  const cfg = DIFFICULTY_CONFIG[diff];
  return Math.round((cfg.givensMin + cfg.givensMax) / 2);
}

function generateNewGameState(difficulty, complexity) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const clamped = Math.max(cfg.givensMin, Math.min(cfg.givensMax, complexity));
  const solution = generateCompleteGrid();
  const puzzle = createPuzzle(solution, clamped);
  const board = puzzle.map((row) => [...row]);
  const given = puzzle.map((row) => row.map((v) => v !== 0));

  return {
    solution,
    puzzle,
    board,
    given,
    complexity: clamped,
    hintsRemaining: cfg.hints,
    selectedRow: -1,
    selectedCol: -1,
    history: [],
    timerSeconds: 0,
    isGameOver: false,
    isWon: false,
    hasStarted: false,
    points: 0,
    wrongAttempts: 0,
    mistakeCells: [],
    fiftyPercentCheered: false,
    showWinModal: false,
    showLoseModal: false,
    cheerToast: null,
  };
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'NEW_GAME': {
      const diff = action.difficulty || state.difficulty;
      const comp = action.complexity !== undefined ? action.complexity : getInitComplexity(diff);
      return {
        ...state,
        difficulty: diff,
        ...generateNewGameState(diff, comp),
      };
    }
    case 'SET_DIFFICULTY': {
      const diff = action.difficulty;
      if (diff === state.difficulty) return state;
      const comp = getInitComplexity(diff);
      return {
        ...state,
        difficulty: diff,
        ...generateNewGameState(diff, comp),
      };
    }
    case 'MODIFY_COMPLEXITY': {
      const cfg = DIFFICULTY_CONFIG[state.difficulty];
      const newVal = Math.max(cfg.givensMin, Math.min(cfg.givensMax, state.complexity + action.delta));
      if (newVal === state.complexity) return state;
      return {
        ...state,
        ...generateNewGameState(state.difficulty, newVal),
      };
    }
    case 'SELECT_CELL':
      return {
        ...state,
        selectedRow: action.row,
        selectedCol: action.col,
      };
    case 'DESELECT_CELL':
      return { ...state, selectedRow: -1, selectedCol: -1 };
    case 'TICK':
      return { ...state, timerSeconds: state.timerSeconds + 1 };
    case 'START_GAME':
      return { ...state, hasStarted: true };
    case 'ENTER_NUMBER': {
      const { row, col, num } = action;
      if (state.isGameOver || state.isWon) return state;
      if (row < 0 || col < 0) return state;
      if (state.given[row][col]) return state;

      const correct = state.solution[row][col];
      const cellKey = `${row},${col}`;

      if (num === correct) {
        const newHistory = [...state.history, { r: row, c: col, prev: state.board[row][col], next: num }];
        const newBoard = state.board.map((r) => [...r]);
        newBoard[row][col] = num;

        // Calculate points
        let newPoints = state.points;
        const elapsed = state.timerSeconds;
        const timeFactor = Math.max(0.4, 1 - elapsed / 600);
        const basePoints = Math.round(100 * timeFactor);
        const mult = DIFFICULTY_POINT_MULTIPLIER[state.difficulty] || 1;
        if (state.board[row][col] === 0) {
          newPoints += Math.round(basePoints * mult);
        }

        // Check win
        let won = true;
        for (let r = 0; r < 9 && won; r++)
          for (let c = 0; c < 9 && won; c++)
            if (newBoard[r][c] !== state.solution[r][c]) won = false;

        if (won) {
          const timeBonus = Math.max(0, Math.round((600 - state.timerSeconds) * 0.5));
          return {
            ...state,
            board: newBoard,
            history: newHistory,
            points: newPoints + timeBonus,
            isWon: true,
            hasStarted: true,
            showWinModal: true,
            cheerToast: { title: '🎉 Congratulations!', sub: `Puzzle solved! +${timeBonus} time bonus` },
          };
        }

        // Check 50%
        const filled = newBoard.flat().filter((v) => v !== 0).length;
        const pct = Math.round((filled / 81) * 100);
        const cheered = state.fiftyPercentCheered;
        let cheer = null;
        if (pct >= 50 && !cheered) {
          cheer = { title: '🔥 Halfway there!', sub: 'Keep going, you got this' };
        }

        return {
          ...state,
          board: newBoard,
          history: newHistory,
          points: newPoints,
          hasStarted: true,
          fiftyPercentCheered: cheered || pct >= 50,
          cheerToast: cheer,
        };
      } else {
        // Wrong
        const isNewMistake = !state.mistakeCells.includes(cellKey);
        const newMistakeCells = isNewMistake ? [...state.mistakeCells, cellKey] : state.mistakeCells;
        const newWrongAttempts = isNewMistake ? state.wrongAttempts + 1 : state.wrongAttempts;
        const newBoard = state.board.map((r) => [...r]);
        newBoard[row][col] = num;
        const newHistory = [...state.history, { r: row, c: col, prev: state.board[row][col], next: num, wrong: true }];

        if (newWrongAttempts >= MAX_WRONG) {
          return {
            ...state,
            board: newBoard,
            history: newHistory,
            wrongAttempts: newWrongAttempts,
            mistakeCells: newMistakeCells,
            hasStarted: true,
            isGameOver: true,
            showLoseModal: true,
            wrongCell: { row, col },
          };
        }

        return {
          ...state,
          board: newBoard,
          history: newHistory,
          wrongAttempts: newWrongAttempts,
          mistakeCells: newMistakeCells,
          hasStarted: true,
          wrongCell: { row, col },
        };
      }
    }
    case 'REVERT_WRONG': {
      const { row, col } = action;
      const newBoard = state.board.map((r) => [...r]);
      newBoard[row][col] = 0;
      const newHistory = state.history.filter(
        (h) => !(h.r === row && h.c === col && h.wrong)
      );
      return { ...state, board: newBoard, history: newHistory, wrongCell: null };
    }
    case 'CLEAR_WRONG_CELL':
      return { ...state, wrongCell: null };
    case 'DO_HINT': {
      if (state.isGameOver || state.isWon) return state;
      if (state.hintsRemaining <= 0) return state;

      const emptyCells = [];
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++)
          if (!state.given[r][c] && state.board[r][c] !== state.solution[r][c])
            emptyCells.push([r, c]);

      if (emptyCells.length === 0) return state;

      const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const correct = state.solution[r][c];
      const newBoard = state.board.map((row) => [...row]);
      newBoard[r][c] = correct;
      const newHistory = [...state.history, { r, c, prev: state.board[r][c], next: correct, hinted: true }];

      let newPoints = state.points;
      const elapsed = state.timerSeconds;
      const timeFactor = Math.max(0.4, 1 - elapsed / 600);
      const basePoints = Math.round(100 * timeFactor);
      const mult = DIFFICULTY_POINT_MULTIPLIER[state.difficulty] || 1;
      if (state.board[r][c] === 0) {
        newPoints += Math.round(basePoints * mult * 0.3);
      }

      // Check win
      let won = true;
      for (let rr = 0; rr < 9 && won; rr++)
        for (let cc = 0; cc < 9 && won; cc++)
          if (newBoard[rr][cc] !== state.solution[rr][cc]) won = false;

      if (won) {
        const timeBonus = Math.max(0, Math.round((600 - state.timerSeconds) * 0.5));
        return {
          ...state,
          board: newBoard,
          history: newHistory,
          hintsRemaining: state.hintsRemaining - 1,
          points: newPoints + timeBonus,
          isWon: true,
          hasStarted: true,
          showWinModal: true,
          cheerToast: { title: '🎉 Congratulations!', sub: `Puzzle solved! +${timeBonus} time bonus` },
        };
      }

      const filled = newBoard.flat().filter((v) => v !== 0).length;
      const pct = Math.round((filled / 81) * 100);
      const cheered = state.fiftyPercentCheered;
      let cheer = null;
      if (pct >= 50 && !cheered) {
        cheer = { title: '🔥 Halfway there!', sub: 'Keep going, you got this' };
      }

      return {
        ...state,
        board: newBoard,
        history: newHistory,
        hintsRemaining: state.hintsRemaining - 1,
        points: newPoints,
        hasStarted: true,
        fiftyPercentCheered: cheered || pct >= 50,
        cheerToast: cheer,
      };
    }
    case 'DO_UNDO': {
      if (state.isGameOver || state.isWon) return state;
      if (state.history.length === 0) return state;
      const newHistory = [...state.history];
      const last = newHistory.pop();
      if (state.given[last.r][last.c]) return state;
      const newBoard = state.board.map((r) => [...r]);
      newBoard[last.r][last.c] = last.prev;
      return { ...state, board: newBoard, history: newHistory };
    }
    case 'DO_ERASE': {
      const { row, col } = action;
      if (state.isGameOver || state.isWon) return state;
      if (row < 0 || col < 0) return state;
      if (state.given[row][col]) return state;
      if (state.board[row][col] === 0) return state;

      const newHistory = [...state.history];
      let idx = -1;
      for (let i = newHistory.length - 1; i >= 0; i--) {
        if (newHistory[i].r === row && newHistory[i].c === col) {
          idx = i;
          break;
        }
      }
      const prev = idx >= 0 ? newHistory[idx].prev : 0;
      if (idx >= 0) newHistory.splice(idx, 1);
      const newBoard = state.board.map((r) => [...r]);
      newBoard[row][col] = prev;
      return { ...state, board: newBoard, history: newHistory };
    }
    case 'CLOSE_WIN_MODAL':
      return { ...state, showWinModal: false };
    case 'CLOSE_LOSE_MODAL':
      return { ...state, showLoseModal: false };
    case 'CLEAR_CHEER':
      return { ...state, cheerToast: null };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, {
    ...initialState,
    ...generateNewGameState('medium', getInitComplexity('medium')),
  });

  const timerRef = useRef(null);

  useEffect(() => {
    if (state.hasStarted && !state.isGameOver && !state.isWon && !timerRef.current) {
      timerRef.current = setInterval(() => {
        dispatch({ type: 'TICK' });
      }, 1000);
    }
    if ((state.isGameOver || state.isWon) && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.hasStarted, state.isGameOver, state.isWon]);

  const newGame = useCallback((difficulty) => {
    dispatch({ type: 'NEW_GAME', difficulty });
  }, []);

  const setDifficulty = useCallback((difficulty) => {
    dispatch({ type: 'SET_DIFFICULTY', difficulty });
  }, []);

  const modifyComplexity = useCallback((delta) => {
    dispatch({ type: 'MODIFY_COMPLEXITY', delta });
  }, []);

  const selectCell = useCallback((row, col) => {
    dispatch({ type: 'SELECT_CELL', row, col });
  }, []);

  const deselectCell = useCallback(() => {
    dispatch({ type: 'DESELECT_CELL' });
  }, []);

  const enterNumber = useCallback((num) => {
    dispatch({ type: 'ENTER_NUMBER', row: state.selectedRow, col: state.selectedCol, num });
  }, [state.selectedRow, state.selectedCol]);

  const revertWrong = useCallback((row, col) => {
    dispatch({ type: 'REVERT_WRONG', row, col });
  }, []);

  const clearWrongCell = useCallback(() => {
    dispatch({ type: 'CLEAR_WRONG_CELL' });
  }, []);

  const doHint = useCallback(() => {
    dispatch({ type: 'DO_HINT' });
  }, []);

  const doUndo = useCallback(() => {
    dispatch({ type: 'DO_UNDO' });
  }, []);

  const doErase = useCallback(() => {
    dispatch({ type: 'DO_ERASE', row: state.selectedRow, col: state.selectedCol });
  }, [state.selectedRow, state.selectedCol]);

  const closeWinModal = useCallback(() => {
    dispatch({ type: 'CLOSE_WIN_MODAL' });
  }, []);

  const closeLoseModal = useCallback(() => {
    dispatch({ type: 'CLOSE_LOSE_MODAL' });
  }, []);

  const clearCheer = useCallback(() => {
    dispatch({ type: 'CLEAR_CHEER' });
  }, []);

  const getCompletionPercent = useCallback(() => {
    const filled = state.board.flat().filter((v) => v !== 0).length;
    return Math.round((filled / 81) * 100);
  }, [state.board]);

  const getNumberCounts = useCallback(() => {
    const nums = {};
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++)
        if (state.given[r][c] || state.board[r][c] !== 0)
          nums[state.board[r][c]] = (nums[state.board[r][c]] || 0) + 1;
    return nums;
  }, [state.board, state.given]);

  const formatTime = useCallback((secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }, []);

  const value = {
    ...state,
    newGame,
    setDifficulty,
    modifyComplexity,
    selectCell,
    deselectCell,
    enterNumber,
    revertWrong,
    clearWrongCell,
    doHint,
    doUndo,
    doErase,
    closeWinModal,
    closeLoseModal,
    clearCheer,
    getCompletionPercent,
    getNumberCounts,
    formatTime,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
