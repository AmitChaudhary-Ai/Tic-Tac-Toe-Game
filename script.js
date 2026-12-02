const cells = [...document.querySelectorAll(".cell")];
const statusText = document.querySelector("#status");
const resetButton = document.querySelector("#reset");
const modeSelect = document.querySelector("#mode");
const difficultySelect = document.querySelector("#difficulty");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let computerThinking = false;

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function getWinner(position) {
  for (const [a, b, c] of winningLines) {
    if (
      position[a] &&
      position[a] === position[b] &&
      position[a] === position[c]
    ) {
      return position[a];
    }
  }
  return null;
}

function renderBoard() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.disabled = Boolean(board[index]) || gameOver || computerThinking;
    cell.setAttribute(
      "aria-label",
      `Khaana ${index + 1}${board[index] ? `: ${board[index]}` : ""}`
    );
  });
}

function finishIfNeeded() {
  const winner = getWinner(board);

  if (winner) {
    statusText.textContent =
      modeSelect.value === "computer" && winner === "O"
        ? "Computer jeet gaya!"
        : `${winner} jeet gaya!`;
    gameOver = true;
    renderBoard();
    return true;
  }

  if (board.every(Boolean)) {
    statusText.textContent = "Game draw ho gaya!";
    gameOver = true;
    renderBoard();
    return true;
  }

  return false;
}

function placeMove(index) {
  if (board[index] || gameOver) return;

  board[index] = currentPlayer;
  renderBoard();

  if (finishIfNeeded()) return;

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `${currentPlayer} ki baari`;
}

function computerMove() {
  computerThinking = true;
  statusText.textContent = "Computer soch raha hai...";
  renderBoard();

  setTimeout(() => {
    const move =
      difficultySelect.value === "hard"
        ? findBestMove()
        : findEasyMove();

    computerThinking = false;
    placeMove(move);
  }, 350);
}

function findEasyMove() {
  const emptyCells = board
    .map((value, index) => (value === "" ? index : -1))
    .filter(index => index !== -1);

  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function findBestMove() {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < board.length; i++) {
    if (board[i] !== "") continue;

    board[i] = "O";
    const score = minimax(board, 0, false);
    board[i] = "";

    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return bestMove;
}

function minimax(position, depth, isMaximizing) {
  const winner = getWinner(position);

  if (winner === "O") return 10 - depth;
  if (winner === "X") return depth - 10;
  if (position.every(Boolean)) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let i = 0; i < position.length; i++) {
      if (position[i] !== "") continue;

      position[i] = "O";
      bestScore = Math.max(
        bestScore,
        minimax(position, depth + 1, false)
      );
      position[i] = "";
    }

    return bestScore;
  }

  let bestScore = Infinity;

  for (let i = 0; i < position.length; i++) {
    if (position[i] !== "") continue;

    position[i] = "X";
    bestScore = Math.min(
      bestScore,
      minimax(position, depth + 1, true)
    );
    position[i] = "";
  }

  return bestScore;
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    if (gameOver || computerThinking || board[index]) return;

    placeMove(index);

    if (
      !gameOver &&
      modeSelect.value === "computer" &&
      currentPlayer === "O"
    ) {
      computerMove();
    }
  });
});

function resetGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  computerThinking = false;
  statusText.textContent = "X ki baari";
  renderBoard();
}

resetButton.addEventListener("click", resetGame);
modeSelect.addEventListener("change", resetGame);
difficultySelect.addEventListener("change", resetGame);

// Computer level sirf computer mode mein chahiye.
function updateDifficultyVisibility() {
  const computerMode = modeSelect.value === "computer";
  difficultySelect.disabled = !computerMode;
}

modeSelect.addEventListener("change", updateDifficultyVisibility);
updateDifficultyVisibility();
renderBoard();