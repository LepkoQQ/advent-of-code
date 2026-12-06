import { loadInput } from "../utils.ts";

const input = loadInput(import.meta.url);
const testInput1_1 = `
#...#
.....
.....
.....
#...#

.#..#
.....
.....
.#..#
.....

.....
.....
.##..
.##..
.....

#.###
.##.#
##.##
.#.#.
.##.#
`
  .trim()
  .split("\n\n");
const testAnswer1_1 = 1;
const testInput1_2 = `
#..#
.##.
.##.
#..#

#...#
.....
..#.#
.....
#.#.#

#...#..
.......
..#...#
.......
#...#..
.......
..#...#

.##..
.##.#
.....
#.##.
..##.
`
  .trim()
  .split("\n\n");
const testAnswer1_2 = 2;
const testInput1_3 = `
#.#.#
.....
#.#.#
.....
#.#.#
`.trim();
const testAnswer1_3 = 5;
const testInput1_4 = `
#####
#####
#####
#####
#####
`.trim();
const testAnswer1_4 = 30;
const testInput2_1 = `
#...#
.....
.....
.....
#...#

.#...
....#
.....
#....
...#.

..#..
.....
#...#
.....
..#..

....#..
.......
#......
.......
......#
.......
..#....
`
  .trim()
  .split("\n\n");
const testAnswer2_1 = 1;
const testInput2_2 = `
#..#..#
.......
.......
#..#..#
.......
.......
#..#..#

..#....
....#..
.#....#
...#...
#....#.
..#....
....#..
`
  .trim()
  .split("\n\n");
const testAnswer2_2 = 6;
const testInput2_3 = `
#.###
.##.#
##.##
.#.#.
.##.#
`.trim();
const testAnswer2_3 = 5;
const testInput2_4 = `
#######
#######
#######
#######
#######
#######
#######
`.trim();
const testAnswer2_4 = 196;

function countSquares(input: string): number {
  const lines = input.split("\n");
  const h = lines.length;
  const w = lines[0].length;
  let count = 0;
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      if (lines[y][x] === "#") {
        const maxD = Math.min(h - y, w - x);
        for (let d = 1; d < maxD; d++) {
          if (
            lines[y + d][x] === "#" &&
            lines[y][x + d] === "#" &&
            lines[y + d][x + d] === "#"
          ) {
            count++;
          }
        }
      }
    }
  }
  return count;
}

function countRotSquares(input: string): number {
  const lines = input.split("\n");
  const h = lines.length;
  const w = lines[0].length;
  let count = 0;
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      if (lines[y][x] === "#") {
        const maxW = w - x;
        const maxH = h - y;
        for (let dy = 0; dy < maxH; dy++) {
          for (let dx = 1; dx < maxW; dx++) {
            if (lines[y + dy][x + dx] === "#") {
              const dy2 = dx;
              const dx2 = -dy;
              if (
                lines[y + dy2]?.[x + dx2] === "#" &&
                lines[y + dy + dy2]?.[x + dx + dx2] === "#"
              ) {
                count++;
              }
            }
          }
        }
      }
    }
  }
  return count;
}

console.log("day-03");

console.log("Test 1.1:");
for (const input of testInput1_1) {
  console.log(countSquares(input), "==", testAnswer1_1);
}
console.log("Test 1.2:");
for (const input of testInput1_2) {
  console.log(countSquares(input), "==", testAnswer1_2);
}
console.log("Test 1.3:", countSquares(testInput1_3), "==", testAnswer1_3);
console.log("Test 1.4:", countSquares(testInput1_4), "==", testAnswer1_4);
console.log("Part 1:", countSquares(input));

console.log("Test 2.1:");
for (const input of testInput2_1) {
  console.log(countRotSquares(input), "==", testAnswer2_1);
}
console.log("Test 2.2:");
for (const input of testInput2_2) {
  console.log(countRotSquares(input), "==", testAnswer2_2);
}
console.log("Test 2.3:", countRotSquares(testInput2_3), "==", testAnswer2_3);
console.log("Test 2.4:", countRotSquares(testInput2_4), "==", testAnswer2_4);
console.log("Part 2:", countRotSquares(input));
