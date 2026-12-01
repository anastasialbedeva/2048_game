const SIZE = 4;
let nextTileId = 1;

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function randomTileValue() {
  if (Math.random() < 0.9) {
    return 2;
  }
  return 4;
}

function createTile(value, row, col) {
  const tile = {
    id: nextTileId,
    value: value,
    row: row,
    col: col,
    isNew: true,
    isMerged: false,
    target: null
  };
  nextTileId++;
  return tile;
}

function createEmptyBoard() {
  const board = [];
  for (let row = 0; row < SIZE; row++) {
    const line = [];
    for (let col = 0; col < SIZE; col++) {
      line.push(null);
    }
    board.push(line);
  }
  return board;
}

function getEmptyCells(board) {
  const cells = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === null) {
        cells.push({ row: row, col: col });
      }
    }
  }
  return cells;
}

function addRandomTile(board) {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) {
    return;
  }
  const cell = emptyCells[randomInt(emptyCells.length)];
  board[cell.row][cell.col] = createTile(randomTileValue(), cell.row, cell.col);
}

function addNewTiles(board, min, max) {
  const count = min + randomInt(max - min + 1);
  for (let i = 0; i < count; i++) {
    addRandomTile(board);
  }
}

function createStartBoard() {
  const board = createEmptyBoard();
  addNewTiles(board, 1, 3);
  return board;
}

function getPosition(index, step, direction) {
  if (direction === "left") {
    return { row: index, col: step };
  }
  if (direction === "right") {
    return { row: index, col: SIZE - 1 - step };
  }
  if (direction === "up") {
    return { row: step, col: index };
  }
  return { row: SIZE - 1 - step, col: index };
}

function getFinalTile(tile) {
  let current = tile;
  while (current.target !== null) {
    current = current.target;
  }
  return current;
}

function mergeTiles(first, second) {
  const tile = createTile(first.value * 2, first.row, first.col);
  tile.isNew = false;
  tile.isMerged = true;
  first.target = tile;
  second.target = tile;
  return tile;
}

function slideLine(line) {
  let tiles = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== null) {
      tiles.push(line[i]);
    }
  }

  const removed = [];
  let points = 0;
  let hasMerge = true;

  while (hasMerge) {
    hasMerge = false;
    const result = [];
    let i = 0;
    while (i < tiles.length) {
      if (i + 1 < tiles.length && tiles[i].value === tiles[i + 1].value) {
        const merged = mergeTiles(tiles[i], tiles[i + 1]);
        removed.push(tiles[i]);
        removed.push(tiles[i + 1]);
        result.push(merged);
        points = points + merged.value;
        hasMerge = true;
        i = i + 2;
      } else {
        result.push(tiles[i]);
        i = i + 1;
      }
    }
    tiles = result;
  }

  while (tiles.length < SIZE) {
    tiles.push(null);
  }

  return { tiles: tiles, removed: removed, points: points };
}

function moveTiles(board, direction) {
  const newBoard = createEmptyBoard();
  let removed = [];
  let points = 0;
  let moved = false;

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] !== null) {
        board[row][col].isNew = false;
        board[row][col].isMerged = false;
      }
    }
  }

  for (let index = 0; index < SIZE; index++) {
    const line = [];
    for (let step = 0; step < SIZE; step++) {
      const position = getPosition(index, step, direction);
      line.push(board[position.row][position.col]);
    }

    const result = slideLine(line);
    points = points + result.points;
    removed = removed.concat(result.removed);

    for (let step = 0; step < SIZE; step++) {
      const tile = result.tiles[step];
      if (tile !== null) {
        const position = getPosition(index, step, direction);
        if (tile.row !== position.row || tile.col !== position.col) {
          moved = true;
        }
        tile.row = position.row;
        tile.col = position.col;
        newBoard[position.row][position.col] = tile;
      }
    }
  }

  for (let i = 0; i < removed.length; i++) {
    const finalTile = getFinalTile(removed[i]);
    removed[i].row = finalTile.row;
    removed[i].col = finalTile.col;
  }

  if (removed.length > 0) {
    moved = true;
  }

  return { board: newBoard, removed: removed, points: points, moved: moved };
}

function canMove(board) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const tile = board[row][col];
      if (tile === null) {
        return true;
      }
      if (col + 1 < SIZE && board[row][col + 1] !== null && board[row][col + 1].value === tile.value) {
        return true;
      }
      if (row + 1 < SIZE && board[row + 1][col] !== null && board[row + 1][col].value === tile.value) {
        return true;
      }
    }
  }
  return false;
}

function boardToValues(board) {
  const values = [];
  for (let row = 0; row < SIZE; row++) {
    const line = [];
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === null) {
        line.push(0);
      } else {
        line.push(board[row][col].value);
      }
    }
    values.push(line);
  }
  return values;
}

function boardFromValues(values) {
  const board = createEmptyBoard();
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (values[row][col] !== 0) {
        const tile = createTile(values[row][col], row, col);
        tile.isNew = false;
        board[row][col] = tile;
      }
    }
  }
  return board;
}

if (typeof module !== "undefined") {
  module.exports = {
    SIZE: SIZE,
    createTile: createTile,
    createEmptyBoard: createEmptyBoard,
    getEmptyCells: getEmptyCells,
    addNewTiles: addNewTiles,
    createStartBoard: createStartBoard,
    slideLine: slideLine,
    moveTiles: moveTiles,
    canMove: canMove,
    boardToValues: boardToValues,
    boardFromValues: boardFromValues
  };
}
