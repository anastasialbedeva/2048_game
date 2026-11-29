const gridElement = document.getElementById("grid");
const tilesElement = document.getElementById("tiles");
const scoreElement = document.getElementById("score");
const undoButton = document.getElementById("undo-button");
const restartButton = document.getElementById("restart-button");
const gameOverElement = document.getElementById("game-over");
const gameOverMessage = document.getElementById("game-over-message");
const newGameButton = document.getElementById("new-game-button");

let board = [];
let score = 0;
let previousState = null;
let isGameOver = false;
let tileElements = {};

function createGrid() {
  for (let i = 0; i < SIZE * SIZE; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    gridElement.appendChild(cell);
  }
}

function getTileClass(tile) {
  let className = "tile tile-" + tile.value;
  if (tile.value > 2048) {
    className = "tile tile-super";
  }
  if (tile.isNew) {
    className = className + " tile-new";
  }
  if (tile.isMerged) {
    className = className + " tile-merged";
  }
  return className;
}

function setTilePosition(element, row, col) {
  element.style.setProperty("--row", row);
  element.style.setProperty("--col", col);
}

function createTileElement(tile) {
  const element = document.createElement("div");
  setTilePosition(element, tile.row, tile.col);
  tilesElement.appendChild(element);
  tileElements[tile.id] = element;
  return element;
}

function renderTiles(removedTiles) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const tile = board[row][col];
      if (tile !== null) {
        let element = tileElements[tile.id];
        if (element === undefined) {
          element = createTileElement(tile);
        }
        element.className = getTileClass(tile);
        element.textContent = tile.value;
        setTilePosition(element, tile.row, tile.col);
      }
    }
  }

  for (let i = 0; i < removedTiles.length; i++) {
    const tile = removedTiles[i];
    const element = tileElements[tile.id];
    if (element !== undefined) {
      element.classList.add("tile-removed");
      setTilePosition(element, tile.row, tile.col);
      delete tileElements[tile.id];
      setTimeout(function () {
        element.remove();
      }, 150);
    }
  }
}

function clearTiles() {
  tilesElement.innerHTML = "";
  tileElements = {};
}

function updateScore() {
  scoreElement.textContent = score;
}

function updateUndoButton() {
  undoButton.disabled = previousState === null || isGameOver;
}

function render(removedTiles) {
  renderTiles(removedTiles);
  updateScore();
  updateUndoButton();
}

function startNewGame() {
  board = createStartBoard();
  score = 0;
  previousState = null;
  isGameOver = false;
  hideGameOver();
  clearTiles();
  render([]);
}

function makeMove(direction) {
  if (isGameOver) {
    return;
  }

  const oldState = { board: boardToValues(board), score: score };
  const result = moveTiles(board, direction);
  if (!result.moved) {
    return;
  }

  board = result.board;
  score = score + result.points;
  previousState = oldState;
  addNewTiles(board, 1, 2);
  render(result.removed);

  if (!canMove(board)) {
    isGameOver = true;
    updateUndoButton();
    showGameOver();
  }
}

function undoMove() {
  if (previousState === null || isGameOver) {
    return;
  }
  board = boardFromValues(previousState.board);
  score = previousState.score;
  previousState = null;
  clearTiles();
  render([]);
}

function showGameOver() {
  gameOverMessage.textContent = "Игра окончена! Ваш счёт: " + score;
  gameOverElement.classList.remove("hidden");
}

function hideGameOver() {
  gameOverElement.classList.add("hidden");
}

document.addEventListener("keydown", function (event) {
  let direction = null;
  if (event.key === "ArrowLeft") {
    direction = "left";
  } else if (event.key === "ArrowRight") {
    direction = "right";
  } else if (event.key === "ArrowUp") {
    direction = "up";
  } else if (event.key === "ArrowDown") {
    direction = "down";
  }

  if (direction !== null) {
    event.preventDefault();
    makeMove(direction);
  }
});

restartButton.addEventListener("click", startNewGame);
newGameButton.addEventListener("click", startNewGame);
undoButton.addEventListener("click", undoMove);
createGrid();
startNewGame();
