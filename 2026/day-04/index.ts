import { loadInput } from "../utils";

const input = loadInput(import.meta.url);
const testInput1 = `
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
`.trim();
const testAnswer1 = 16;
const testInput2 = `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
`.trim();
const testAnswer2 = 16;

console.log("day-04");

function shortestRepeatedSubstring(barcode: string): number {
  l1: for (let i = 1; i < barcode.length; i++) {
    const overlay = barcode.split("");
    const sub = barcode.split("").slice(0, i);
    l2: for (let j = i; j < barcode.length; j += i) {
      const len = Math.min(sub.length, overlay.length - j);
      for (let k = 0; k < len; k++) {
        if (overlay[j + k] === "?") {
          overlay[j + k] = sub[k];
          continue;
        }
        if (sub[k] === "?") {
          sub[k] = overlay[j + k];
          continue;
        }
        if (overlay[j + k] === sub[k]) {
          continue;
        }
        continue l1;
      }
    }
    return i;
  }
  return barcode.length;
}

function numPerLine(input: string): number {
  const barcodes = input.split("\n");
  let lengths: number[] = [];
  for (const barcode of barcodes) {
    lengths.push(shortestRepeatedSubstring(barcode));
  }
  return lengths.reduce((prev, curr) => prev + curr, 0);
}

function numOneLine(input: string): number {
  const barcode = input.replaceAll("\n", "");
  return shortestRepeatedSubstring(barcode);
}

console.log("Test 1:", numPerLine(testInput1), "==", testAnswer1);
console.log("Part 1:", numPerLine(input));

console.log("Test 2:", numOneLine(testInput2), "==", testAnswer2);
console.log("Part 2:", numOneLine(input));
