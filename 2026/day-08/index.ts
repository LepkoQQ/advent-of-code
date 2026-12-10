import { loadInput } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput = `
Seed: abcde
Password start: 60
Password length: 8
`.trim();
const testAnswer1 = "dceacbed";
const testAnswer2 = "edebcaac";

console.log("day-08");

function parseInput(input: string) {
  let seed = "";
  let start = 0;
  let length = 0;

  const lines = input.split("\n");
  for (const line of lines) {
    const [key, value] = line.split(": ");
    if (key === "Seed") {
      seed = value;
    } else if (key === "Password start") {
      start = parseInt(value, 10);
    } else if (key === "Password length") {
      length = parseInt(value, 10);
    }
  }

  return { seed, start, length };
}

function anticrypt(input: string) {
  const { seed, start, length } = parseInput(input);

  let extended = seed;
  let i = 1;
  while (extended.length < start + length) {
    const next = extended
      .slice(i - 1, i - 1 + i)
      .split("")
      .reverse()
      .join("");
    extended += next;
    i++;
  }

  return extended.slice(start - 1, start - 1 + length);
}

console.log("Test 1:", anticrypt(testInput), "==", testAnswer1);
console.log("Part 1:", anticrypt(input));

const HUNDRED_TRILLION = 100000000000000;

function anticryptLarge(input: string) {
  const { seed, start, length } = parseInput(input);
  const actualStart = start + HUNDRED_TRILLION;

  function lengthAfterSteps(stepCount: number) {
    return seed.length + (stepCount * (stepCount + 1)) / 2;
  }

  let numSteps = 1;
  while (lengthAfterSteps(numSteps) < actualStart + length) {
    numSteps++;
  }

  function charAt(position: number) {
    let step = numSteps;
    while (step > 0) {
      const previousLength = lengthAfterSteps(step - 1);
      if (position <= previousLength) {
        step--;
      } else {
        const offsetInAppendedChunk = position - previousLength;
        position = 2 * step - offsetInAppendedChunk;
        step--;
      }
    }
    return seed[position - 1];
  }

  let answer = "";
  for (let i = 0; i < length; i++) {
    const position = actualStart + i;
    answer += charAt(position);
  }

  return answer;
}

console.log("Test 2:", anticryptLarge(testInput), "==", testAnswer2);
console.log("Part 2:", anticryptLarge(input));
