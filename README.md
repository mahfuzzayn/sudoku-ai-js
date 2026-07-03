# 🧩 Sudoku

Live link: https://sudoku-js-maza.netlify.app/

A fully-featured Sudoku game built with vanilla JavaScript and TailwindCSS, featuring a neobrutalism design.

## Features

- **3 Difficulty Levels** — Easy, Medium, Hard with adjustable complexity (number of given cells)
- **Unique Solution Guarantee** — Backtracking generator with solution counter ensures every puzzle has exactly one solution
- **Points System** — Earn points based on speed, difficulty, and correct fills. Time bonus on completion
- **Completion Bar** — Live progress bar showing percentage complete
- **Block-Based Mistake System** — One mistake per 3x3 block locks that block (no more 3-strike limit)
- **Hints** — Auto-fills a random empty cell with the correct answer
- **Undo & Erase** — Step back through history or clear individual cells
- **Timer** — Tracks elapsed time, starts on first move
- **Cheer Toasts** — Celebration at 50% completion and 100% puzzle solved
- **Keyboard Controls** — Arrow keys to navigate, 1-9 to enter, Backspace to erase
- **Responsive** — Works on all devices, touch-friendly numpad
- **Neobrutalism Design** — Bold borders, offset shadows, press animations

## Live Demo

**[Play Sudoku →](https://mahfuzzayn.github.io/sudoku-js-maza/)**

## Tech Stack

- Vanilla JavaScript (no frameworks)
- TailwindCSS (via CDN)
- CSS with custom neobrutalism design system
- Command Code (Deepseek V4 Pro)

## Project Structure

```
├── index.html    — Main HTML with game UI
├── style.css     — All styles
├── app.js        — Game logic, generator, and UI binding
└── README.md     — This file
```

## How It Works

1. A complete valid 9×9 grid is generated using a backtracking algorithm
2. Cells are removed one by one while ensuring the puzzle still has a unique solution
3. Players fill in cells by selecting them and using the numpad or keyboard
4. One wrong guess per 3×3 box blocks that entire box — all 9 boxes blocked = game over
5. Points are calculated from time elapsed × difficulty multiplier × cell value
6. Completion percentage updates in real-time with cheers at milestones

## Local Development

Clone the repo and open `index.html` in any browser — no build step required.

```
git clone https://github.com/mahfuzzayn/sudoku-ai-maza.git
cd sudoku-ai-maza
open index.html
```

## Author

**Mahfuz Zayn** — [GitHub](https://github.com/mahfuzzayn)

## License

MIT
