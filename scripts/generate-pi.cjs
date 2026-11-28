const { writeFileSync } = require('node:fs');
const { join } = require('node:path');

const digits = 1_000_000;
const guardDigits = 25;
const chudnovskyConstant = 10_939_058_860_032_000n;

function split(start, end) {
  if (end - start === 1) {
    if (start === 0) return [1n, 1n, 13_591_409n];
    const k = BigInt(start);
    const p = (6n * k - 5n) * (2n * k - 1n) * (6n * k - 1n);
    const q = k ** 3n * chudnovskyConstant;
    const t = p * (13_591_409n + 545_140_134n * k);
    return [p, q, start % 2 === 0 ? t : -t];
  }
  const middle = Math.floor((start + end) / 2);
  const [leftP, leftQ, leftT] = split(start, middle);
  const [rightP, rightQ, rightT] = split(middle, end);
  return [leftP * rightP, leftQ * rightQ, rightQ * leftT + leftP * rightT];
}

function integerSquareRoot(value) {
  const bits = value.toString(2).length;
  let root = 1n << BigInt(Math.ceil(bits / 2));
  let next = (root + value / root) / 2n;
  while (next < root) {
    root = next;
    next = (root + value / root) / 2n;
  }
  return root;
}

const precision = digits + guardDigits;
const scale = 10n ** BigInt(precision);
const [, q, t] = split(0, Math.ceil(precision / 14) + 1);
const pi = (426_880n * integerSquareRoot(10_005n * scale ** 2n) * q / t).toString();
const decimals = pi.slice(1, digits + 1);
writeFileSync(join(__dirname, '../dist/pi-data.js'), `const PI_DECIMALS = '${decimals}';\n`);
