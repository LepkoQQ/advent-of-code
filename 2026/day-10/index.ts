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

function astar(grid: Grid, robots: Pos[], shelters: Pos[]): number {
  class BinaryHeap<T> {
    private data: T[] = [];

    constructor(private compare: (a: T, b: T) => number) {}

    push(item: T) {
      this.data.push(item);
      this.data.sort(this.compare);
    }

    pop(): T | undefined {
      return this.data.shift();
    }

    isEmpty(): boolean {
      return this.data.length === 0;
    }
  }

  function pk(p: Pos): string {
    return p.join(",");
  }

  function pks(ps: Pos[]): string {
    return ps.map(pk).join(";");
  }

  function move(grid: Grid, robots: Pos[], dx: number, dy: number): Pos[] {
    return robots.map(([x, y]) => {
      const nx = x + dx;
      const ny = y + dy;
      if (
        ny >= 0 &&
        ny < grid.length &&
        nx >= 0 &&
        nx < grid[0].length &&
        grid[ny][nx] !== CRYSTAL
      ) {
        return [nx, ny] as Pos;
      }
      return [x, y] as Pos;
    });
  }

  const neighbors = dirs4();
  const openSet = new BinaryHeap<[number, Pos[]]>((a, b) => a[0] - b[0]);
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  const actualDistance = new Map<string, number>();
  const heuristic = (pos: Pos[]): number => {
    const dists = pos.map((robot) => {
      const key = pk(robot);
      if (actualDistance.has(key)) {
        return actualDistance.get(key)!;
      }
      const dist = moveRobotToShelter(grid, robot);
      actualDistance.set(key, dist);
      return dist;
    });
    return Math.max(...dists);
  };

  const robotsKey = pks(robots);
  gScore.set(robotsKey, 0);
  fScore.set(robotsKey, heuristic(robots));
  openSet.push([fScore.get(robotsKey)!, robots]);

  while (!openSet.isEmpty()) {
    const [_, current] = openSet.pop()!;
    // console.log("Current:", current);
    const currentKey = pks(current);
    if (
      shelters.every((s) => current.some((r) => r[0] === s[0] && r[1] === s[1]))
    ) {
      return gScore.get(currentKey)!;
    }

    for (const [dx, dy] of neighbors) {
      const next = move(grid, current, dx, dy);
      const nextKey = pks(next);
      const tentativeGScore = gScore.get(currentKey)! + 1;
      if (tentativeGScore >= (gScore.get(nextKey) ?? Number.MAX_SAFE_INTEGER)) {
        continue;
      }
      gScore.set(nextKey, tentativeGScore);
      fScore.set(nextKey, tentativeGScore + heuristic(next));
      openSet.push([fScore.get(nextKey)!, next]);
    }
  }

  throw new Error("No path to any shelter found");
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

  const result = astar(grid, robots, shelters);
  console.log(result);

  return result;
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
// console.log("Part 2:", moveAllGroups(input));
