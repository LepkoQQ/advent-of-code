import { loadInput, sum } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput = `
acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359
`.trim();
const testAnswer1 = 3545;
const testAnswer2 = 40;

console.log("day-11");

const ITEM_ID = 2026;

type Inst = {
  op: "+" | "-";
  value: number;
  cond?: {
    op: "<" | ">";
    value: number;
  };
};
type Range = {
  min: number;
  max: number;
};
function rtk(range: Range): string {
  return `${range.min},${range.max}`;
}
function ktr(key: string): Range {
  const [min, max] = key.split(",").map(Number);
  return { min, max };
}

function parseInput(input: string): Inst[] {
  return input.split("\n").map((line) => {
    const [strOp, strCond] = line.slice(6).split(" if ");
    const inst: Inst = strOp.includes("acc + ")
      ? { op: "+", value: parseInt(strOp.slice(6), 10) }
      : { op: "-", value: parseInt(strOp.slice(0, -6), 10) };
    if (strCond) {
      inst.cond = strCond.includes("acc < ")
        ? { op: "<", value: parseInt(strCond.slice(6), 10) }
        : { op: ">", value: parseInt(strCond.slice(6), 10) };
    }
    return inst;
  });
}

function run(input: string) {
  const insts = parseInput(input);
  let acc = ITEM_ID;
  for (const inst of insts) {
    if (inst.cond) {
      if (
        (inst.cond.op === "<" && acc >= inst.cond.value) ||
        (inst.cond.op === ">" && acc <= inst.cond.value)
      ) {
        continue;
      }
    }
    if (inst.op === "+") {
      acc += inst.value;
    }
    if (inst.op === "-") {
      acc = inst.value - acc;
    }
  }
  return acc;
}

console.log("Test 1:", run(testInput), "==", testAnswer1);
console.log("Part 1:", run(input));

function runReverse(input: string) {
  const insts = parseInput(input);

  const ranges = new Map<string, number>();
  ranges.set(rtk({ min: -Infinity, max: Infinity }), 1);

  for (const inst of insts) {
    const trueRanges = new Map<string, number>();
    const falseRanges = new Map<string, number>();

    if (inst.cond) {
      for (const [key, count] of ranges.entries()) {
        const range = ktr(key);
        if (inst.cond.op === "<") {
          if (range.min >= inst.cond.value) {
            const c = falseRanges.get(key) ?? 0;
            falseRanges.set(key, c + count);
          } else if (range.max < inst.cond.value) {
            const c = trueRanges.get(key) ?? 0;
            trueRanges.set(key, c + count);
          } else {
            const trueKey = rtk({ min: range.min, max: inst.cond.value - 1 });
            const falseKey = rtk({ min: inst.cond.value, max: range.max });
            const cTrue = trueRanges.get(trueKey) ?? 0;
            const cFalse = falseRanges.get(falseKey) ?? 0;
            trueRanges.set(trueKey, cTrue + count);
            falseRanges.set(falseKey, cFalse + count);
          }
        } else {
          if (range.max <= inst.cond.value) {
            const c = falseRanges.get(key) ?? 0;
            falseRanges.set(key, c + count);
          } else if (range.min > inst.cond.value) {
            const c = trueRanges.get(key) ?? 0;
            trueRanges.set(key, c + count);
          } else {
            const trueKey = rtk({ min: inst.cond.value + 1, max: range.max });
            const falseKey = rtk({ min: range.min, max: inst.cond.value });
            const cTrue = trueRanges.get(trueKey) ?? 0;
            const cFalse = falseRanges.get(falseKey) ?? 0;
            trueRanges.set(trueKey, cTrue + count);
            falseRanges.set(falseKey, cFalse + count);
          }
        }
      }
    } else {
      trueRanges.clear();
      ranges.forEach((count, key) => {
        trueRanges.set(key, count);
      });
    }

    if (inst.op === "+") {
      ranges.clear();
      for (const [key, count] of trueRanges.entries()) {
        const range = ktr(key);
        const newKey = rtk({
          min: range.min + inst.value,
          max: range.max + inst.value,
        });
        ranges.set(newKey, count);
      }
    } else {
      ranges.clear();
      for (const [key, count] of trueRanges.entries()) {
        const range = ktr(key);
        const newKey = rtk({
          min: inst.value - range.max,
          max: inst.value - range.min,
        });
        ranges.set(newKey, count);
      }
    }

    for (const [key, count] of falseRanges.entries()) {
      const c = ranges.get(key) ?? 0;
      ranges.set(key, c + count);
    }
  }

  const counts = ranges
    .entries()
    .filter(([key, count]) => {
      const range = ktr(key);
      return range.min <= ITEM_ID && range.max >= ITEM_ID;
    })
    .map(([key, count]) => count)
    .toArray();
  return sum(counts);
}

console.log("Test 2:", runReverse(testInput), "==", testAnswer2);
console.log("Part 2:", runReverse(input));
