import { loadInput, mult, sum, dirs4 } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput = `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`.trim();
const testAnswer1 = 48384;
const testAnswer2 = mult([21, 16, 34]);

console.log("day-10");

const PATH = ".";
const CRYSTAL = "#";
const ROBOT = "@";
const SHELTER = "S";

type Tile = typeof PATH | typeof CRYSTAL | typeof ROBOT | typeof SHELTER;
type Grid = Tile[][];
type Pos = [number, number];

function parseInput(input: string): Grid[] {
  return input
    .split("\n\n")
    .map((block) => block.split("\n").map((line) => line.split("") as Tile[]));
}

function printGrid(grid: Grid, pos?: Pos[]) {
  console.log("");
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const tile = row[x];
      if (pos && pos.some(([px, py]) => x === px && y === py)) {
        process.stdout.write(`\x1b[31m${tile}\x1b[0m`);
      } else {
        process.stdout.write(tile);
      }
    }
    console.log("");
  }
  console.log("");
}

function moveRobotToShelter(grid: Grid, robot: Pos): number {
  const h = grid.length;
  const w = grid[0].length;

  let minSteps = Infinity;

  function dfs(pos: Pos, from: Pos, steps: number) {
    const [fx, fy] = from;
    const dirs = dirs4().filter(([dx, dy]) => dx !== fx || dy !== fy);
    for (const [dx, dy] of dirs) {
      const [x, y] = pos;
      const nx = x + dx;
      const ny = y + dy;
      if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
        const nextTile = grid[ny][nx];
        if (nextTile === SHELTER) {
          minSteps = Math.min(minSteps, steps + 1);
        } else if (nextTile === PATH) {
          dfs([nx, ny], [-dx, -dy], steps + 1);
        }
      }
    }
  }

  dfs(robot, [0, 0], 0);

  return minSteps;
}

function moveRobots(grid: Grid) {
  const robots = grid.flatMap((row, y) =>
    row
      .map((tile, x) => (tile === ROBOT ? ([x, y] as Pos) : null))
      .filter((p) => p !== null),
  );
  const steps: number[] = [];
  for (const robot of robots) {
    steps.push(moveRobotToShelter(grid, robot));
  }
  return sum(steps);
}

function moveAllRobots(input: string) {
  const grids = parseInput(input);
  const steps: number[] = [];
  for (const grid of grids) {
    steps.push(moveRobots(grid));
  }
  return mult(steps);
}

console.log("Test 1:", moveAllRobots(testInput), "==", testAnswer1);
console.log("Part 1:", moveAllRobots(input));

// The maze is a set of disconnected components, each holding one robot and its
// shelter, but all robots share the same moves. Search over all robots at once
// with A*, using exact distances for every pair of robots as the heuristic.
function astar(grid: Grid, robots: Pos[], shelters: Pos[]): number {
  const h = grid.length;
  const w = grid[0].length;
  const cellCount = w * h;

  const next = dirs4().map(([dx, dy]) => {
    const table = new Int32Array(cellCount);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = x + dx;
        const ny = y + dy;
        const blocked =
          nx < 0 || nx >= w || ny < 0 || ny >= h || grid[ny][nx] === CRYSTAL;
        table[y * w + x] = blocked ? y * w + x : ny * w + nx;
      }
    }
    return table;
  });

  // Local cell index within each robot's component.
  const local = new Int32Array(cellCount).fill(-1);
  const sizes: number[] = [];
  const cellsOf: number[][] = [];
  for (const [rx, ry] of robots) {
    const cells = [ry * w + rx];
    local[ry * w + rx] = 0;
    for (let i = 0; i < cells.length; i++) {
      for (const table of next) {
        const n = table[cells[i]];
        if (local[n] === -1) {
          local[n] = cells.length;
          cells.push(n);
        }
      }
    }
    sizes.push(cells.length);
    cellsOf.push(cells);
  }

  const goalCells = robots.map((_, i) => {
    const shelter = shelters.find(([sx, sy]) =>
      cellsOf[i].includes(sy * w + sx),
    );
    if (!shelter) throw new Error("Robot without a shelter");
    return shelter[1] * w + shelter[0];
  });

  // Exact distance to the goal for each pair of robots (reverse BFS).
  const pairs: [number, number, Int32Array][] = [];
  for (let i = 0; i < robots.length; i++) {
    for (let j = i + 1; j < robots.length; j++) {
      const sj = sizes[j];
      const total = sizes[i] * sj;
      const reverse: number[][] = Array.from({ length: total }, () => []);
      for (let a = 0; a < sizes[i]; a++) {
        for (let b = 0; b < sj; b++) {
          for (const table of next) {
            const na = local[table[cellsOf[i][a]]];
            const nb = local[table[cellsOf[j][b]]];
            reverse[na * sj + nb].push(a * sj + b);
          }
        }
      }
      const dist = new Int32Array(total).fill(-1);
      const goal = local[goalCells[i]] * sj + local[goalCells[j]];
      dist[goal] = 0;
      const queue = [goal];
      for (let q = 0; q < queue.length; q++) {
        for (const prev of reverse[queue[q]]) {
          if (dist[prev] === -1) {
            dist[prev] = dist[queue[q]] + 1;
            queue.push(prev);
          }
        }
      }
      pairs.push([i, j, dist]);
    }
  }

  const heuristic = (cells: number[]) => {
    let result = 0;
    for (const [i, j, dist] of pairs) {
      const d = dist[local[cells[i]] * sizes[j] + local[cells[j]]];
      if (d === -1) return Infinity;
      if (d > result) result = d;
    }
    return result;
  };

  const encode = (cells: number[]) => String.fromCharCode(...cells);
  const decode = (key: string) => Array.from(key, (c) => c.charCodeAt(0));

  const startCells = robots.map(([x, y]) => y * w + x);
  const goal = encode(goalCells);
  const startKey = encode(startCells);

  const gScore = new Map<string, number>([[startKey, 0]]);
  const closed = new Set<string>();
  const buckets: string[][] = [];
  const startH = heuristic(startCells);
  if (startH === Infinity) throw new Error("No way to fill all shelters");
  buckets[startH] = [startKey];

  for (let f = 0; f < buckets.length; f++) {
    const bucket = buckets[f];
    if (!bucket) continue;
    while (bucket.length > 0) {
      const key = bucket.pop()!;
      if (closed.has(key)) continue;
      closed.add(key);
      const g = gScore.get(key)!;
      if (key === goal) return g;

      const cells = decode(key);
      for (const table of next) {
        const moved = cells.map((c) => table[c]);
        const nextKey = encode(moved);
        if (g + 1 >= (gScore.get(nextKey) ?? Infinity)) continue;
        const nextH = heuristic(moved);
        if (nextH === Infinity) continue;
        gScore.set(nextKey, g + 1);
        (buckets[g + 1 + nextH] ??= []).push(nextKey);
      }
    }
  }

  throw new Error("No way to fill all shelters");
}

function moveGroup(grid: Grid) {
  const h = grid.length;
  const w = grid[0].length;

  const robots = grid.flatMap((row, y) =>
    row
      .map((tile, x) => (tile === ROBOT ? ([x, y] as Pos) : null))
      .filter((p) => p !== null),
  );
  const shelters = grid.flatMap((row, y) =>
    row
      .map((tile, x) => (tile === SHELTER ? ([x, y] as Pos) : null))
      .filter((p) => p !== null),
  );

  return astar(grid, robots, shelters);
}

function moveAllGroups(input: string) {
  const grids = parseInput(input);
  const steps: number[] = [];
  for (const grid of grids) {
    steps.push(moveGroup(grid));
  }
  return mult(steps);
}

console.log("Test 2:", moveAllGroups(testInput), "==", testAnswer2);
console.log("Part 2:", moveAllGroups(input));
