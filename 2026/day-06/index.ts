import { loadInput, dirs4 } from "../utils.ts";

const input = loadInput(import.meta.url);
const inputId = 2026;
const inputCoords = `
1=47,30
2=29,59
3=56,35
`.trim();

const testInput = `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`.trim();
const testAnswer1 = 6;
const testId = 7;
const testCoords = `
1=11,20
2=10,22
3=12,20
`.trim();
const testAnswer2 = "12,22";

console.log("day-06");

function parseConnections(input: string): Map<number, Set<number>> {
  const pairs = input
    .split("\n")
    .map((line) => {
      const [from, to] = line.split("-");
      return to
        .split(",")
        .map(Number)
        .map((x) => [Number(from), x]);
    })
    .flat();
  const conns = new Map<number, Set<number>>();
  for (const [from, to] of pairs) {
    if (!conns.has(from)) {
      conns.set(from, new Set());
    }
    conns.get(from)!.add(to);
    if (!conns.has(to)) {
      conns.set(to, new Set());
    }
    conns.get(to)!.add(from);
  }
  return conns;
}

function makeGrid(input: string): string[][] {
  const conns = parseConnections(input);

  const gridSize = Math.sqrt(conns.size);
  const grid = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => "."),
  );

  const seen = new Set<number>();
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      if (i === 0 && j === 0) {
        const [startKey, startValues] = conns
          .entries()
          .find(([key, value]) => value.size === 2)!;
        seen.add(startKey);
        grid[i][j] = startKey.toString();
        const neighbors = startValues.values();
        const n1 = neighbors.next().value!;
        seen.add(n1);
        const n2 = neighbors.next().value!;
        seen.add(n2);
        grid[i][j + 1] = n1.toString();
        grid[i + 1][j] = n2.toString();
      } else {
        for (const dir of dirs4()) {
          const ni = i + dir[0];
          const nj = j + dir[1];
          if (
            ni >= 0 &&
            ni < gridSize &&
            nj >= 0 &&
            nj < gridSize &&
            grid[ni][nj] === "."
          ) {
            const currNeighbors: number[] = [];
            for (const dir2 of dirs4()) {
              const ni2 = ni + dir2[0];
              const nj2 = nj + dir2[1];
              if (
                ni2 >= 0 &&
                ni2 < gridSize &&
                nj2 >= 0 &&
                nj2 < gridSize &&
                grid[ni2][nj2] !== "."
              ) {
                currNeighbors.push(Number(grid[ni2][nj2]));
              }
            }
            const candidate = conns
              .entries()
              .find(
                ([key, value]) =>
                  !seen.has(key) &&
                  currNeighbors.every((neighbor) => value.has(neighbor)),
              );
            if (candidate) {
              const [key, value] = candidate;
              seen.add(key);
              grid[ni][nj] = key.toString();
            }
          }
        }
      }
    }
  }
  return grid;
}

function gridCenter(input: string): number {
  const grid = makeGrid(input);
  const gridW = grid[0].length;
  const gridH = grid.length;
  const centerId = Number(grid[Math.floor(gridH / 2)][Math.floor(gridW / 2)]);
  return centerId;
}

console.log("Test 1:", gridCenter(testInput), "==", testAnswer1);
console.log("Part 1:", gridCenter(input));

function getPos(grid: string[][], key: number): [number, number] {
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === key.toString()) {
        return [i, j];
      }
    }
  }
  throw new Error(`Key ${key} not found in grid`);
}

function flipGrid(grid: string[][]): string[][] {
  const newGrid = Array.from({ length: grid[0].length }, () =>
    Array.from({ length: grid.length }, () => "."),
  );
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      newGrid[grid.length - 1 - i][j] = grid[i][j];
    }
  }
  return newGrid;
}

function rotateGrid(grid: string[][]): string[][] {
  const newGrid = Array.from({ length: grid[0].length }, () =>
    Array.from({ length: grid.length }, () => "."),
  );
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      newGrid[j][grid.length - 1 - i] = grid[i][j];
    }
  }
  return newGrid;
}

function offsetsMatch(
  grid: string[][],
  coords: Map<number, number[]>,
): number[] | null {
  const pos1 = getPos(grid, 1);
  const pos2 = getPos(grid, 2);
  const pos3 = getPos(grid, 3);
  const correctPos1 = coords.get(1)!;
  const correctPos2 = coords.get(2)!;
  const correctPos3 = coords.get(3)!;
  const offset1 = [correctPos1[0] - pos1[0], correctPos1[1] - pos1[1]];
  const offset2 = [correctPos2[0] - pos2[0], correctPos2[1] - pos2[1]];
  const offset3 = [correctPos3[0] - pos3[0], correctPos3[1] - pos3[1]];

  if (
    offset1[0] === offset2[0] &&
    offset1[1] === offset2[1] &&
    offset1[0] === offset3[0] &&
    offset1[1] === offset3[1]
  ) {
    return offset1;
  }
  return null;
}

function gridPos(input: string, input2: string, id: number): string {
  const grid = makeGrid(input);
  const coords = new Map(
    input2
      .split("\n")
      .map((line) => line.split("="))
      .map(([key, value]) => [Number(key), value.split(",").map(Number)]),
  );

  for (let rotCount = 0; rotCount < 4; rotCount++) {
    let rotatedGrid = grid;
    for (let r = 0; r < rotCount; r++) {
      rotatedGrid = rotateGrid(rotatedGrid);
    }

    let matchingOffset = offsetsMatch(rotatedGrid, coords);
    if (matchingOffset) {
      const posId = getPos(rotatedGrid, id);
      const adjustedPosId = [
        posId[0] + matchingOffset[0],
        posId[1] + matchingOffset[1],
      ];
      return `${adjustedPosId[0]},${adjustedPosId[1]}`;
    }

    let flippedXGrid = flipGrid(rotatedGrid);

    matchingOffset = offsetsMatch(flippedXGrid, coords);
    if (matchingOffset) {
      const posId = getPos(flippedXGrid, id);
      const adjustedPosId = [
        posId[0] + matchingOffset[0],
        posId[1] + matchingOffset[1],
      ];
      return `${adjustedPosId[0]},${adjustedPosId[1]}`;
    }
  }

  throw new Error("No matching offset found");
}

console.log(
  "Test 2:",
  gridPos(testInput, testCoords, testId),
  "==",
  testAnswer2,
);
console.log("Part 2:", gridPos(input, inputCoords, inputId));
