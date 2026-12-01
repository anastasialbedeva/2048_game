const test = require("node:test");
const assert = require("node:assert");
const game = require("../js/game.js");

function makeLine(values) {
  const line = [];
  for (let i = 0; i < values.length; i++) {
    if (values[i] === 0) {
      line.push(null);
    } else {
      line.push(game.createTile(values[i], 0, i));
    }
  }
  return line;
}

function lineValues(tiles) {
  const values = [];
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === null) {
      values.push(0);
    } else {
      values.push(tiles[i].value);
    }
  }
  return values;
}

test("[4, 4, 4, 4] влево даёт [16, 0, 0, 0] и 32 очка", function () {
  const result = game.slideLine(makeLine([4, 4, 4, 4]));
  assert.deepStrictEqual(lineValues(result.tiles), [16, 0, 0, 0]);
  assert.strictEqual(result.points, 32);
});

test("[16, 16, 2, 2] влево даёт [32, 4, 0, 0] и 36 очков", function () {
  const result = game.slideLine(makeLine([16, 16, 2, 2]));
  assert.deepStrictEqual(lineValues(result.tiles), [32, 4, 0, 0]);
  assert.strictEqual(result.points, 36);
});

test("[4, 4, 0, 0] влево даёт [8, 0, 0, 0] и 8 очков", function () {
  const result = game.slideLine(makeLine([4, 4, 0, 0]));
  assert.deepStrictEqual(lineValues(result.tiles), [8, 0, 0, 0]);
  assert.strictEqual(result.points, 8);
});

test("[2, 2, 2, 2] влево даёт [8, 0, 0, 0] и 16 очков", function () {
  const result = game.slideLine(makeLine([2, 2, 2, 2]));
  assert.deepStrictEqual(lineValues(result.tiles), [8, 0, 0, 0]);
  assert.strictEqual(result.points, 16);
});

test("плитки без пар просто сдвигаются", function () {
  const result = game.slideLine(makeLine([0, 2, 0, 4]));
  assert.deepStrictEqual(lineValues(result.tiles), [2, 4, 0, 0]);
  assert.strictEqual(result.points, 0);
});

test("движение вправо", function () {
  const board = game.boardFromValues([
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ]);
  const result = game.moveTiles(board, "right");
  assert.deepStrictEqual(game.boardToValues(result.board)[0], [0, 0, 0, 4]);
  assert.strictEqual(result.points, 4);
  assert.strictEqual(result.moved, true);
});

test("движение вверх и вниз", function () {
  const values = [
    [2, 0, 0, 0],
    [2, 0, 0, 0],
    [4, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  const up = game.moveTiles(game.boardFromValues(values), "up");
  const down = game.moveTiles(game.boardFromValues(values), "down");
  assert.deepStrictEqual(game.boardToValues(up.board)[0][0], 8);
  assert.deepStrictEqual(game.boardToValues(down.board)[3][0], 8);
});

test("если плитки не сдвинулись, ход не засчитывается", function () {
  const board = game.boardFromValues([
    [2, 4, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ]);
  const result = game.moveTiles(board, "left");
  assert.strictEqual(result.moved, false);
});

test("игра окончена, когда нет ходов", function () {
  const board = game.boardFromValues([
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2]
  ]);
  assert.strictEqual(game.canMove(board), false);
});

test("ход есть, если рядом одинаковые плитки", function () {
  const board = game.boardFromValues([
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 4]
  ]);
  assert.strictEqual(game.canMove(board), true);
});

test("в начале игры на поле от 1 до 3 плиток со значением 2 или 4", function () {
  for (let i = 0; i < 50; i++) {
    const board = game.createStartBoard();
    const values = game.boardToValues(board);
    let count = 0;
    for (let row = 0; row < game.SIZE; row++) {
      for (let col = 0; col < game.SIZE; col++) {
        if (values[row][col] !== 0) {
          count++;
          assert.ok(values[row][col] === 2 || values[row][col] === 4);
        }
      }
    }
    assert.ok(count >= 1 && count <= 3);
  }
});
