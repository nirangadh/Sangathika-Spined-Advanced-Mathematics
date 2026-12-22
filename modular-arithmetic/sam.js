// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Modular arithmetic library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A dial of n marks is numbered 0 to n - 1, with 0 at the top, counting clockwise.
// Every number is a whole number.

// page 01: mod. Where a dial of n marks lands: the remainder r in a = q n + r, with
// 0 <= r < n, for negative a too. JavaScript's a % n keeps the sign of a (-3 % 26 is -3),
// so one more turn is added and the remainder taken again: mod(-3, 26) is 23.
function mod(a, n){ return ((a % n) + n) % n; }

// page 02: congruent. Whether a and b land on the same mark of a dial of n, written
// a ≡ b (mod n): exactly when their difference is whole turns, so mod(a - b, n) is 0.
// congruent(17, 10, 7) is true; congruent(17, 10, 5) is false.
function congruent(a, b, n){ return mod(a - b, n) === 0; }

// page 03: toNumbers. The letters of a text as marks of the alphabet dial, A = 0 to Z = 25.
// Small letters count as capitals; spaces, digits and signs are dropped.
// toNumbers("Hi!") is [7, 8].
function toNumbers(text){
  var out = [], s = String(text).toUpperCase();
  for (var i = 0; i < s.length; i++){
    var c = s.charCodeAt(i) - 65;
    if (c >= 0 && c < 26) out.push(c);
  }
  return out;
}

// page 03: toLetters. Marks of the alphabet dial back into capital letters. Each number is
// first wrapped onto the dial with mod, so 26 is A again and -1 is Z.
// toLetters([7, 8]) is "HI".
function toLetters(list){
  return list.map(function(x){ return String.fromCharCode(65 + mod(x, 26)); }).join("");
}

// page 03: caesar. The shift cipher: every letter turns k marks on round the alphabet dial.
// A shift by k is undone by a shift by 26 - k, or by -k, which lands on the same mark.
// caesar("HELLO", 3) is "KHOOR", and caesar("KHOOR", 23) is "HELLO" again.
function caesar(text, k){
  return toLetters(toNumbers(text).map(function(x){ return mod(x + k, 26); }));
}

// page 04: timesMap. Times a as a machine on the marks of a dial of n: the list of where
// each mark 0 to n - 1 lands. Every mark appears once in a shuffle; in a merge some appear
// twice or more and others never. timesMap(5, 6) is [0, 5, 4, 3, 2, 1]; timesMap(2, 6) is
// [0, 2, 4, 0, 2, 4].
function timesMap(a, n){
  var out = [];
  for (var k = 0; k < n; k++) out.push(mod(a * k, n));
  return out;
}

// page 05: gcd. The greatest common divisor of a and b: the largest whole number that
// divides both. Euclid's algorithm: a number divides a and b exactly when it divides b and
// mod(a, b), so the pair (a, b) is replaced by (b, mod(a, b)) until the second number is 0.
// gcd(26, 10) runs 26, 10, 6, 4, 2, 0 and is 2; gcd(3, 26) is 1, so 3 and 26 are coprime.
function gcd(a, b){
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0){ var r = mod(a, b); a = b; b = r; }
  return a;
}

// page 06: egcd. The extended Euclidean algorithm: the greatest common divisor g of a and b,
// with whole amounts x and y such that x a + y b = g (Bézout's identity). It runs Euclid's
// ladder and carries, beside each remainder r, the amounts that make r from a and b. The first
// two rows are a = 1 a + 0 b and b = 0 a + 1 b; each new row is the row two above, take away
// q times the row just above, where q is the quotient that made the new remainder.
// egcd(26, 10) is [2, 2, -5], since 2 × 26 - 5 × 10 = 2; egcd(26, 9) is [1, -1, 3].
function egcd(a, b){
  var r0 = Math.abs(a), r1 = Math.abs(b), x0 = 1, x1 = 0, y0 = 0, y1 = 1;
  while (r1 !== 0){
    var r2 = mod(r0, r1), q = (r0 - r2) / r1;
    var x2 = x0 - q * x1, y2 = y0 - q * y1;
    r0 = r1; r1 = r2; x0 = x1; x1 = x2; y0 = y1; y1 = y2;
  }
  return [r0, a < 0 ? 0 - x0 : x0, b < 0 ? 0 - y0 : y0];
}

// page 07: modInverse. The modular inverse of a on a dial of n: the mark b, from 0 to n - 1,
// with a b landing on 1, so that times b undoes times a. It exists exactly when gcd(a, n) = 1:
// then egcd gives x a + y n = 1, and y n is whole turns, so x a lands on 1 and b is mod(x, n).
// Otherwise times a merges, nothing undoes it, and modInverse returns null.
// modInverse(3, 26) is 9, since 3 × 9 = 27 lands on 1; modInverse(2, 26) is null.
function modInverse(a, n){
  var r = egcd(mod(a, n), n);
  return r[0] === 1 ? mod(r[1], n) : null;
}
