import { loadInput } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput = `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`.trim();
const testAnswer1 = 186276;
const testAnswer2 = 193050;

console.log("day-01");

function topThreeIds(input: String, reverse = false) {
  const ids = input.split("\n").map(Number);
  const idCounter: Record<number, number> = {};
  for (const id of ids) {
    idCounter[id] = idCounter[id] ?? 0;
    idCounter[id]++;
  }
  const top3 = Object.entries(idCounter)
    .sort((a, b) => (reverse ? a[1] - b[1] : b[1] - a[1]))
    .slice(0, 3)
    .map(([id, num]) => id)
    .map(Number);
  return top3[0] * top3[1] * top3[2];
}

console.log("Test 1:", topThreeIds(testInput), "==", testAnswer1);
console.log("Part 1:", topThreeIds(input));

console.log("Test 2:", topThreeIds(testInput, true), "==", testAnswer2);
console.log("Part 2:", topThreeIds(input, true));
