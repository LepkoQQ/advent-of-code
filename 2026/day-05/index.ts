import { loadInput, sum } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput = `
[9] [*9] [/2] [1->9] [oct] [bksp]
`.trim();
const testAnswer1 = 4268;
const testAnswer2 = 35332647;

console.log("day-05");

function parseInput(input: string): string[] {
  return input.split(" ").map((s) => s.replace(/\[|\]/g, ""));
}

function allMaxThreeCombinations(arr: string[]): string[][] {
  let result: string[][] = [];
  for (let i = 0; i < arr.length; i++) {
    if (
      arr[i][0] === "*" ||
      arr[i][0] === "/" ||
      arr[i] === "bksp" ||
      arr[i] === "oct" ||
      (arr[i].includes("->") && arr[i][0] !== "0")
    ) {
      continue;
    }
    result.push([arr[i]]);
    for (let j = 0; j < arr.length; j++) {
      result.push([arr[i], arr[j]]);
      for (let k = 0; k < arr.length; k++) {
        result.push([arr[i], arr[j], arr[k]]);
      }
    }
  }
  return result;
}

function pushButton(value: string, btn: string): string {
  let newValue;
  if (btn[0] === "*") {
    newValue = String(Number(value) * Number(btn.slice(1)));
  } else if (btn[0] === "/") {
    newValue = String(Math.floor(Number(value) / Number(btn.slice(1))));
  } else if (btn === "bksp") {
    newValue = value.slice(0, -1);
  } else if (btn === "oct") {
    newValue = Number(value).toString(8);
  } else if (btn.includes("->")) {
    const [from, to] = btn.split("->");
    if (from === "0" && value === "") {
      newValue = to;
    } else {
      newValue = value.replaceAll(from, to);
    }
  } else {
    newValue = value + btn;
  }
  newValue = newValue.replace(/^0+/, "");
  if (newValue.length > 4) {
    newValue = value;
  }
  return newValue;
}

function calculateCombination(combination: string[]): number {
  let result = "";
  for (const btn of combination) {
    result = pushButton(result, btn);
  }
  return Number(result);
}

function allThreePresses(input: string): number {
  const btns = parseInput(input);
  const combinations = allMaxThreeCombinations(btns);
  let result = new Set<number>();
  result.add(0);
  for (const combination of combinations) {
    result.add(calculateCombination(combination));
  }
  return sum(Array.from(result));
}

console.log("Test 1:", allThreePresses(testInput), "==", testAnswer1);
console.log("Part 1:", allThreePresses(input));

function allPresses(input: string): number {
  const btns = parseInput(input);
  const seen = new Set<string>();
  const cache = new Map<string, string>();
  const queue: string[] = [""];

  do {
    const value = queue.shift()!;
    for (const btn of btns) {
      if (!cache.has(`${value}|${btn}`)) {
        let result = pushButton(value, btn);

        cache.set(`${value}|${btn}`, result);
        seen.add(result);
        queue.push(result);
      }
    }
  } while (queue.length);

  return sum(Array.from(seen).map(Number));
}

console.log("Test 2:", allPresses(testInput), "==", testAnswer2);
console.log("Part 2:", allPresses(input));
