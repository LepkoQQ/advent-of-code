import { loadInput, dirs4 } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput1_1 = `
...#..
......
F...F.
L..7..
......
...#..
`.trim();
const testAnswer1_1 = 290521;
const testAnswer2_1 = 662985;
const testInput1_2 = `
F-7
|#|
L-J
`.trim();
const testAnswer1_2 = 50104;
const testInput1_3 = `
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
`.trim();
const testAnswer1_3 = 1853455;
const testAnswer2_3 = 2663193;

console.log("day-09");

const SHAPES = ["F", "7", "L", "J", "|", "-"];

function parseInput(input: string) {
  return input.split("\n").map((line) => line.split(""));
}

function connsToChar(conns: [number, number][]) {
  const left = conns.find(([dx, dy]) => dx === -1);
  const right = conns.find(([dx, dy]) => dx === 1);
  const up = conns.find(([dx, dy]) => dy === -1);
  const down = conns.find(([dx, dy]) => dy === 1);
  if (left && up) return "J";
  if (left && down) return "7";
  if (right && up) return "L";
  if (right && down) return "F";
  if (left && right) return "-";
  if (up && down) return "|";
  throw new Error("Invalid connections");
}

function charToConns(char: string): [number, number][] {
  const left: [number, number] = [-1, 0];
  const right: [number, number] = [1, 0];
  const up: [number, number] = [0, -1];
  const down: [number, number] = [0, 1];
  if (char === "F") return [right, down];
  if (char === "7") return [left, down];
  if (char === "L") return [right, up];
  if (char === "J") return [left, up];
  if (char === "|") return [up, down];
  if (char === "-") return [left, right];
  return [];
}

function deduceTraces(grid: string[][]) {
  let changed = false;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const cell = grid[y][x];
      if (cell === ".") {
        if (x === 0 && y === 0) {
          grid[y][x] = "F";
          continue;
        }

        let conns: [number, number][] = [];
        const ds = dirs4();

        for (const [dx, dy] of ds) {
          const nx = x + dx;
          const ny = y + dy;
          if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length) {
            const n = grid[ny][nx];
            if (
              (dy === 1 && (n === "L" || n === "J" || n === "|")) ||
              (dx === 1 && (n === "7" || n === "J" || n === "-")) ||
              (dy === -1 && (n === "F" || n === "7" || n === "|")) ||
              (dx === -1 && (n === "F" || n === "L" || n === "-"))
            ) {
              conns.push([dx, dy]);
            }
          }
        }

        if (conns.length === 2) {
          grid[y][x] = connsToChar(conns);
          changed = true;
          continue;
        }

        for (const [dx, dy] of ds) {
          const nx = x + dx;
          const ny = y + dy;
          if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length) {
            const n = grid[ny][nx];
            if (n === ".") {
              conns.push([dx, dy]);
            }
          }
        }

        if (conns.length === 2) {
          grid[y][x] = connsToChar(conns);
          changed = true;
        }
      }
    }
  }
  return changed;
}

function canConnect(grid: string[][], x: number, y: number, shape: string) {
  const conns = charToConns(shape);
  const required: [number, number][] = [];
  const possible: [number, number][] = [];
  for (const [dx, dy] of dirs4()) {
    const nx = x + dx;
    const ny = y + dy;
    if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length) {
      const n = grid[ny][nx];
      if (n === ".") {
        possible.push([dx, dy]);
        continue;
      }
      const nConns = charToConns(n);
      const hasConn = nConns.some(([cdx, cdy]) => cdx === -dx && cdy === -dy);
      if (hasConn) {
        required.push([dx, dy]);
      }
    }
  }
  const all = [...required, ...possible];
  if (
    !required.every(([rdx, rdy]) =>
      conns.some(([dx, dy]) => dx === rdx && dy === rdy),
    )
  ) {
    return false;
  }
  if (
    !conns.every(([dx, dy]) =>
      all.some(([adx, ady]) => adx === dx && ady === dy),
    )
  ) {
    return false;
  }
  return true;
}

function isInvalidLoop(
  grid: string[][],
  x: number,
  y: number,
  loopLength: number,
) {
  const shape = grid[y][x];
  let conns = charToConns(shape);
  let nx = x;
  let ny = y;
  let length = 0;

  while (true) {
    nx = nx + conns[0][0];
    ny = ny + conns[0][1];
    length++;
    if (nx === x && ny === y) {
      return length !== loopLength;
    }
    if (ny < 0 || ny >= grid.length || nx < 0 || nx >= grid[ny].length) {
      return false;
    }
    const n = grid[ny][nx];
    if (n === ".") {
      return false;
    }
    const from = [-conns[0][0], -conns[0][1]];
    conns = charToConns(n).filter(
      ([dx, dy]) => dx !== from[0] || dy !== from[1],
    );
  }
}

function solveLoop(grid: string[][]) {
  const h = grid.length;
  const w = grid[0].length;

  const numObstacles = grid.flat().filter((c) => c === "#").length;
  const loopLength = h * w - numObstacles;
  const start = [0, 0];
  start[0] = grid[start[1]].findIndex((cell) => cell !== "#" && cell !== ".");

  const missingCoords = grid.flatMap((row, y) =>
    row
      .map((cell, x) => (cell === "." ? ([x, y] as [number, number]) : null))
      .filter((c) => c !== null),
  );

  function backtrack(index: number): boolean {
    if (index === missingCoords.length) {
      return true;
    }

    const [x, y] = missingCoords[index];

    for (const shape of SHAPES) {
      if (!canConnect(grid, x, y, shape)) {
        continue;
      }
      grid[y][x] = shape;
      if (isInvalidLoop(grid, x, y, loopLength)) {
        grid[y][x] = ".";
        continue;
      }
      if (backtrack(index + 1)) {
        return true;
      }
      grid[y][x] = ".";
    }

    return false;
  }

  backtrack(0);

  return grid;
}

function calcTime(grid: string[][]) {
  const cost: Record<string, number> = {
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
  };
  let time = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const factor = 1 + y + x * 1000;
      time += (cost[grid[y][x]] || 0) * factor;
    }
  }
  return time;
}

function printTime(input: string, continous = false) {
  let grid = parseInput(input);
  while (deduceTraces(grid)) {}
  if (continous) {
    grid = solveLoop(grid);
  }
  return calcTime(grid);
}

console.log("Test 1.1:", printTime(testInput1_1), "==", testAnswer1_1);
console.log("Test 1.2:", printTime(testInput1_2), "==", testAnswer1_2);
console.log("Test 1.3:", printTime(testInput1_3), "==", testAnswer1_3);
console.log("Part 1:", printTime(input));

console.log("Test 2.1:", printTime(testInput1_1, true), "==", testAnswer2_1);
console.log("Test 2.3:", printTime(testInput1_3, true), "==", testAnswer2_3);
console.log("Part 2:", printTime(input, true));
