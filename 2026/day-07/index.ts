import { loadInput } from "../utils.ts";
import GLPK, { type LP, type Options } from "glpk.js/node";

const input = loadInput(import.meta.url);
const testInput = `
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
`.trim();
const testAnswer1 = "10185,13797";

console.log("day-07");

function parseInput(input: string): string[][] {
  return input.split("\n").map((line) => line.split(" is "));
}

function findCoords(
  name: string,
  entries: string[][],
  coords: Record<string, [number, number]>,
): [number, number] {
  if (coords[name]) {
    return coords[name];
  }
  const es = entries.filter(([n]) => n === name);
  for (const [n, inst] of es) {
    if (inst.startsWith("at ")) {
      const [x, y] = inst.slice(3).split(",").map(Number);
      coords[name] = [x, y];
      return coords[name];
    }
    if (inst.includes(" from ")) {
      const [left, right] = inst.split(" from ");
      const [dx, dy] = left.split(",").map(Number);
      const [rx, ry] = findCoords(right, entries, coords);
      coords[name] = [rx + dx, ry + dy];
      return coords[name];
    }
    if (inst.startsWith("between ")) {
      const [a, b] = inst
        .slice(8)
        .split(" and ")
        .map((n) => findCoords(n, entries, coords));
      const [dx, dy] = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
      coords[name] = [a[0] + dx, a[1] + dy];
      return coords[name];
    }
  }
  throw new Error(`not found: ${name}`);
}

function findShovel(input: string) {
  const entries = parseInput(input);
  const coords: Record<string, [number, number]> = {};
  return findCoords("SHOVEL", entries, coords).join(",");
}

console.log("Test 1:", findShovel(testInput), "==", testAnswer1);
console.log("Part 1:", findShovel(input));

async function solveForX(input: string) {
  const entries = parseInput(input);

  const glpk = await GLPK();
  const glpkOptions: Options = {
    msglev: glpk.GLP_MSG_OFF,
    presol: true,
  };

  const constraints: LP["subjectTo"] = [];
  for (const [name, inst] of entries) {
    if (inst.startsWith("at ")) {
      const [x, y] = inst.slice(3).split(",").map(Number);
      constraints.push(
        {
          name: `${name}_x`,
          vars: [{ name: `${name}_x`, coef: 1 }],
          bnds: { type: glpk.GLP_FX, ub: x, lb: x },
        },
        {
          name: `${name}_y`,
          vars: [{ name: `${name}_y`, coef: 1 }],
          bnds: { type: glpk.GLP_FX, ub: y, lb: y },
        },
      );
    } else if (inst.includes(" from ")) {
      const [left, right] = inst.split(" from ");
      const [dx, dy] = left.split(",").map(Number);
      constraints.push(
        {
          name: `${name}_x`,
          vars: [
            { name: `${name}_x`, coef: 1 },
            { name: `${right}_x`, coef: -1 },
          ],
          bnds: { type: glpk.GLP_FX, ub: dx, lb: dx },
        },
        {
          name: `${name}_y`,
          vars: [
            { name: `${name}_y`, coef: 1 },
            { name: `${right}_y`, coef: -1 },
          ],
          bnds: { type: glpk.GLP_FX, ub: dy, lb: dy },
        },
      );
    } else if (inst.startsWith("between ")) {
      const [a, b] = inst.slice(8).split(" and ");
      constraints.push(
        {
          name: `${name}_x`,
          vars: [
            { name: `${name}_x`, coef: 2 },
            { name: `${a}_x`, coef: -1 },
            { name: `${b}_x`, coef: -1 },
          ],
          bnds: { type: glpk.GLP_FX, ub: 0, lb: 0 },
        },
        {
          name: `${name}_y`,
          vars: [
            { name: `${name}_y`, coef: 2 },
            { name: `${a}_y`, coef: -1 },
            { name: `${b}_y`, coef: -1 },
          ],
          bnds: { type: glpk.GLP_FX, ub: 0, lb: 0 },
        },
      );
    }
  }

  const problem: LP = {
    name: "LP",
    objective: {
      direction: glpk.GLP_MIN,
      name: "obj",
      vars: [],
    },
    subjectTo: [...constraints],
  };

  const result = glpk.solve(problem, glpkOptions);
  if (result.result.status === glpk.GLP_OPT) {
    return `${result.result.vars["X_x"]},${result.result.vars["X_y"]}`;
  }

  throw new Error("No solution found");
}

console.log("Part 2:", await solveForX(input));
