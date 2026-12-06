import { loadInput } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput1_1 = "obbvb";
const testInput1_2 = "roygbv";
const testInput1_3 = "vbgyor";
const testInput1_4 = "vvvvvv";
const testAnswer1_1 = 16;
const testAnswer1_2 = 11;
const testAnswer1_3 = 30;
const testAnswer1_4 = 35;
const testInput2_1 = "rybryb";
const testInput2_2 = "vrvbvg";
const testInput2_3 = "groovyyoyo";
const testInput2_4 = "roygbvroygbvroygbv";
const testAnswer2_1 = 32;
const testAnswer2_2 = 33;
const testAnswer2_3 = 55;
const testAnswer2_4 = 103;

console.log("day-02");

const values = "roygbv";

const waypoints = new Proxy([], {
  get(target, prop) {
    const idx = Number(prop);
    return values[idx % values.length];
  },
});

function findNext(waypoints: Array<string>, char: string, cursor: number) {
  let idx = cursor + 1;
  while (waypoints[idx] !== char) {
    idx++;
  }
  return idx;
}

function follow(input: string, sort = false) {
  const program = Array.from(input);
  if (sort) {
    const order = Array.from(values).toReversed();
    order.unshift(order.pop()!);
    program.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
  let cursor = 0;
  for (const char of program) {
    cursor = findNext(waypoints, char, cursor);
  }
  return cursor;
}

console.log("Test 1.1:", follow(testInput1_1), "==", testAnswer1_1);
console.log("Test 1.2:", follow(testInput1_2), "==", testAnswer1_2);
console.log("Test 1.3:", follow(testInput1_3), "==", testAnswer1_3);
console.log("Test 1.4:", follow(testInput1_4), "==", testAnswer1_4);
console.log("Part 1:", follow(input));

console.log("Test 2.1:", follow(testInput2_1, true), "==", testAnswer2_1);
console.log("Test 2.2:", follow(testInput2_2, true), "==", testAnswer2_2);
console.log("Test 2.3:", follow(testInput2_3, true), "==", testAnswer2_3);
console.log("Test 2.4:", follow(testInput2_4, true), "==", testAnswer2_4);
console.log("Part 2:", follow(input, true));
