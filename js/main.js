const boardElement = document.getElementById("board");
const gridElement = document.getElementById("grid");
const tilesElement = document.getElementById("tiles");
const scoreElement = document.getElementById("score");
const undoButton = document.getElementById("undo-button");
const restartButton = document.getElementById("restart-button");
const leadersButton = document.getElementById("leaders-button");
const gameOverElement = document.getElementById("game-over");
const gameOverMessage = document.getElementById("game-over-message");
const nameInput = document.getElementById("name-input");
const saveButton = document.getElementById("save-button");
const newGameButton = document.getElementById("new-game-button");
const leadersModal = document.getElementById("leaders-modal");
const leadersBody = document.getElementById("leaders-body");
const closeLeadersButton = document.getElementById("close-leaders-button");

let board = [];
let score = 0;
let previousState = null;
let isGameOver = false;
let tileElements = {};
let touchStartX = 0;
let touchStartY = 0;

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

function saveGame() {
  saveGameState({
    board: boardToValues(board),
    score: score,
    previousState: previousState,
    isGameOver: isGameOver
  });
}

function startNewGame() {
  board = createStartBoard();
  score = 0;
  previousState = null;
  isGameOver = false;
  hideGameOver();
  clearTiles();
  render([]);
  saveGame();
}

function loadGame() {
  const state = loadGameState();
  if (state === null) {
    startNewGame();
    return;
  }
  board = boardFromValues(state.board);
  score = state.score;
  previousState = state.previousState;
  isGameOver = state.isGameOver;
  render([]);
  if (isGameOver) {
    showGameOver();
  }
}

function makeMove(direction) {
  if (isGameOver || !leadersModal.classList.contains("hidden")) {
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

  saveGame();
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
  saveGame();
}

function showGameOver() {
  gameOverMessage.textContent = "Игра окончена! Ваш счёт: " + score;
  nameInput.value = "";
  nameInput.classList.remove("hidden");
  saveButton.classList.remove("hidden");
  gameOverElement.classList.remove("hidden");
}

function hideGameOver() {
  gameOverElement.classList.add("hidden");
}

function saveResult() {
  const name = nameInput.value.trim();
  if (name === "") {
    nameInput.focus();
    return;
  }
  addLeader(name, score);
  nameInput.classList.add("hidden");
  saveButton.classList.add("hidden");
  gameOverMessage.textContent = "Ваш рекорд сохранен";
}

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

function showLeaders() {
  const leaders = getLeaders();
  leadersBody.innerHTML = "";

  if (leaders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "Пока нет рекордов";
    row.appendChild(cell);
    leadersBody.appendChild(row);
  }

  for (let i = 0; i < leaders.length; i++) {
    const row = document.createElement("tr");
    addCell(row, i + 1);
    addCell(row, leaders[i].name);
    addCell(row, leaders[i].score);
    addCell(row, leaders[i].date);
    leadersBody.appendChild(row);
  }

  leadersModal.classList.remove("hidden");
}

function hideLeaders() {
  leadersModal.classList.add("hidden");
}

document.addEventListener("keydown", function (event) {
  if (event.target === nameInput) {
    return;
  }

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

boardElement.addEventListener("touchstart", function (event) {
  touchStartX = event.touches[0].clientX;
  touchStartY = event.touches[0].clientY;
});

boardElement.addEventListener("touchend", function (event) {
  const diffX = event.changedTouches[0].clientX - touchStartX;
  const diffY = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(diffX) < 30 && Math.abs(diffY) < 30) {
    return;
  }

  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX > 0) {
      makeMove("right");
    } else {
      makeMove("left");
    }
  } else {
    if (diffY > 0) {
      makeMove("down");
    } else {
      makeMove("up");
    }
  }
});

restartButton.addEventListener("click", startNewGame);
newGameButton.addEventListener("click", startNewGame);
undoButton.addEventListener("click", undoMove);
saveButton.addEventListener("click", saveResult);
leadersButton.addEventListener("click", showLeaders);
closeLeadersButton.addEventListener("click", hideLeaders);

leadersModal.addEventListener("click", function (event) {
  if (event.target === leadersModal) {
    hideLeaders();
  }
});

createGrid();
loadGame();
