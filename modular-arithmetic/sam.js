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
