// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Linear Algebra library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A vector is a pair [x, y]. A 2 x 2 matrix is a list of four numbers read row by row:
// [a, b, c, d] means the rows (a, b) and (c, d).

// page 01: vec. A vector is a size and a direction, written as its two components.
function vec(x, y){ return [x, y]; }

// page 01: sub. Tip minus tail: u minus v is the move from the tip of v to the tip of u.
function sub(u, v){ return [u[0] - v[0], u[1] - v[1]]; }

// page 01: len. Pythagoras turns components into a length.
function len(v){ return Math.hypot(v[0], v[1]); }

// page 01: bearing. Degrees clockwise from north, the way a ship's officer reads direction.
function bearing(v){ return ((90 - Math.atan2(v[1], v[0]) * 180 / Math.PI) % 360 + 360) % 360; }

// page 02: add. One move, then the other: add the easts, add the norths.
function add(u, v){ return [u[0] + v[0], u[1] + v[1]]; }

// page 02: scale. Multiply each component by k: same line, new length.
function scale(k, v){ return [k * v[0], k * v[1]]; }

// page 03: combine. A recipe: a copies of u plus b copies of v. The span of u and v
// is every point this can return, for every pair of numbers a and b.
function combine(a, u, b, v){ return add(scale(a, u), scale(b, v)); }

// page 04: zeroRecipe. Amounts, one per arrow in the list and not all zero, whose recipe
// lands on the origin; or null when only the all-zero recipe does. Arrows in the plane.
// It looks in three places, in order: a zero arrow; two arrows on one line (one is a
// multiple of the other); and, with every pair on different lines, the third arrow, which
// the first two reach by page 3's elimination (every recipe divides by the number d).
function zeroRecipe(list){
  var eps = 1e-9, n = list.length, out = list.map(function(){ return 0; });
  for (var i = 0; i < n; i++) if (len(list[i]) < eps){ out[i] = 1; return out; }
  for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++){
    var a = list[i], b = list[j];
    if (Math.abs(a[0] * b[1] - a[1] * b[0]) > eps) continue;
    var k = Math.abs(b[0]) > Math.abs(b[1]) ? a[0] / b[0] : a[1] / b[1];   // a = k b
    out[i] = 1; out[j] = -k; return out;
  }
  if (n < 3) return null;
  var u = list[0], v = list[1], t = list[2], d = u[0] * v[1] - u[1] * v[0];
  out[0] = (t[0] * v[1] - t[1] * v[0]) / d;    // t = out[0] u + out[1] v
  out[1] = (u[0] * t[1] - u[1] * t[0]) / d;
  out[2] = -1; return out;
}

// page 04: independent. The definition, as code: only the zero recipe makes zero.
function independent(list){ return zeroRecipe(list) === null; }

// page 05: isBasis. A basis spans the space and is independent. In the plane, one arrow spans
// only a line and three are never independent, so a basis is exactly two independent arrows.
function isBasis(list){ return list.length === 2 && independent(list); }

// page 05: coords. The coordinates of x in a basis [b1, b2]: the amounts of the one recipe
// that lands on x, found by page 3's elimination (both divide by the number d). Null when
// the list is not a basis, because then a point has no recipe, or more than one.
function coords(x, list){
  if (!isBasis(list)) return null;
  var u = list[0], v = list[1], d = u[0] * v[1] - u[1] * v[0];
  return [(x[0] * v[1] - x[1] * v[0]) / d, (u[0] * x[1] - u[1] * x[0]) / d];
}

// page 06: dot. Multiply matching components and add: two arrows in, one number out. It is
// the length of u times the shadow of v on u's line, so it is positive when the arrows point
// partly the same way, zero exactly when they are perpendicular, and negative when they oppose.
// It works for arrows with any number of components, so it serves in space as well.
function dot(u, v){ var s = 0; for (var i = 0; i < u.length; i++) s += u[i] * v[i]; return s; }

// page 06: angle. The angle between two arrows in degrees, from 0 to 180, read from the second
// description: dot(u, v) = |u| |v| cos θ. Each length is the square root of an arrow's dot with itself.
function angle(u, v){
  var c = dot(u, v) / Math.sqrt(dot(u, u) * dot(v, v));
  return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
}

// page 07: matrix. A linear machine is decided by where it sends i = (1, 0) and j = (0, 1).
// Write those two landing points side by side as columns, and that is the machine's matrix.
function matrix(a, b){ return [a[0], b[0], a[1], b[1]]; }

// page 07: apply. A matrix moves a vector: x copies of the first column plus y copies of the second.
// (x, y) is x steps of i and y steps of j, and the machine keeps that recipe, with i and j moved.
function apply(A, v){ return [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]]; }

// page 08: row. Row k of a matrix (k = 1 or 2), read across, as an arrow. Each output number of
// apply is one row's dot product with the input: apply(A, v) equals [dot(row(A, 1), v), dot(row(A, 2), v)].
function row(A, k){ return k === 1 ? [A[0], A[1]] : [A[2], A[3]]; }

// page 08: column. Column k of a matrix (k = 1 or 2), read down: where i (k = 1) or j (k = 2) lands.
function column(A, k){ return k === 1 ? [A[0], A[2]] : [A[1], A[3]]; }

// page 08: transpose. Rows become columns: the first row of A is the first column of its transpose.
function transpose(A){ return [A[0], A[2], A[1], A[3]]; }

// page 09: compose. One machine after another is a machine. compose(A, B) is B first, then A, written AB:
// its columns are where A sends the columns of B, because they are where i and j end up.
function compose(A, B){ return matrix(apply(A, column(B, 1)), apply(A, column(B, 2))); }

// fruit, homogeneous coordinates: lift. A point of the plane, written one floor up: (x, y) becomes
// (x, y, 1). A 3 x 3 matrix is a list of nine numbers read row by row, as the 2 x 2 ones are.
function lift(v){ return [v[0], v[1], 1]; }

// fruit, homogeneous coordinates: drop. Back down to the plane: divide by the last number, which is 1
// for every point that a slide or a lifted machine has moved, and keep the first two.
function drop(p){ return [p[0] / p[2], p[1] / p[2]]; }

// fruit, homogeneous coordinates: affine. The machine A, followed by a slide by t, as one 3 x 3 matrix:
// A in the top left, t in the last column, and the bottom row (0, 0, 1), which keeps the 1 a 1.
function affine(A, t){ return [A[0], A[1], t[0], A[2], A[3], t[1], 0, 0, 1]; }

// fruit, homogeneous coordinates: slide. A slide by t: the machine that does nothing, then t.
function slide(t){ return affine(matrix(vec(1, 0), vec(0, 1)), t); }

// fruit, homogeneous coordinates: apply3. A 3 x 3 matrix moves a point: each output number is one row
// dotted with the input, as page 8 read a 2 x 2 matrix.
function apply3(M, p){ return [dot(M.slice(0, 3), p), dot(M.slice(3, 6), p), dot(M.slice(6, 9), p)]; }

// fruit, homogeneous coordinates: compose3. B first, then A, as page 9's compose: column k of the
// product is A times column k of B. The three columns are then written out row by row.
function compose3(A, B){
  var c = [0, 1, 2].map(function(k){ return apply3(A, [B[k], B[3 + k], B[6 + k]]); });
  return [c[0][0], c[1][0], c[2][0], c[0][1], c[1][1], c[2][1], c[0][2], c[1][2], c[2][2]];
}

// page 10: det. How much the matrix stretches area: (top-left)(bottom-right) minus (top-right)(bottom-left).
// Negative when the machine flips the plane, and zero when it crushes the plane onto a line or a point.
function det(A){ return A[0] * A[3] - A[1] * A[2]; }

// page 11: solve. Which inputs does A send to b? When det(A) is not 0, exactly one: inverse(A) times b
// (page 12's inverse, just below). When det(A) is 0, the machine reaches only a line, or only the origin, so
// there is no answer when b is off it; when b is on it, endlessly many: x, and x plus any multiple of step,
// an input the machine sends to the origin. Step is null when A sends every input to the origin.
function solve(A, b){
  var eps = 1e-9, inv = inverse(A);
  if (inv) return { count: 1, x: apply(inv, b) };
  var c1 = column(A, 1), c2 = column(A, 2);
  if (len(c1) < eps && len(c2) < eps) return len(b) < eps ? { count: Infinity, x: [0, 0], step: null } : { count: 0 };
  var first = len(c1) >= eps, u = first ? c1 : c2;
  if (Math.abs(u[0] * b[1] - u[1] * b[0]) > eps * Math.max(1, len(u) * len(b))) return { count: 0 };
  var k = dot(b, u) / dot(u, u) + 0;                                // b is k copies of the column u
  if (!first) return { count: Infinity, x: [0, k], step: [1, 0] };
  var m = dot(c2, c1) / dot(c1, c1);                                // the second column is m copies of the first
  return { count: Infinity, x: [k, 0], step: [0 - m, 1] };
}

// page 12: inverse. The machine that undoes A: swap the two numbers on the main diagonal, change the
// signs of the other two, and divide by det(A). Null when det(A) is 0, because a crushed plane cannot be uncrushed.
function inverse(A){
  var d = det(A);
  if (Math.abs(d) < 1e-9) return null;
  return [A[3], -A[1], -A[2], A[0]].map(function(x){ return x / d + 0; });   // + 0 writes -0 as 0
}

// fruit, Hill cipher: inverseMod. Page 12's inverse, on a dial of n marks: swap the diagonal, change the
// signs of the other two, and multiply by the partner of det(A) instead of dividing by det(A), wrapping
// every entry onto the dial. Null when det(A) has no partner on the dial, because then the key merges pairs.
// It calls mod and modInverse from the Modular arithmetic library, so a page that uses it loads both.
function inverseMod(A, n){
  var e = modInverse(det(A), n);
  if (e === null) return null;
  return [A[3], -A[1], -A[2], A[0]].map(function(x){ return mod(e * x, n); });
}

// fruit, Hill cipher: hill. Seal a text with a 2 x 2 key K on the alphabet dial: the letters become
// marks (A = 0 to Z = 25), an X is added if the count is odd, each pair (x, y) is moved by K as page 8
// moves a vector, and the result is wrapped back onto the dial. Opening is sealing with inverseMod(K, 26).
function hill(text, K){
  var m = toNumbers(text), out = [];
  if (m.length % 2) m.push(23);
  for (var i = 0; i < m.length; i += 2){
    var w = apply(K, [m[i], m[i + 1]]);
    out.push(mod(w[0], 26), mod(w[1], 26));
  }
  return toLetters(out);
}

// page 13: eliminate. Solve n equations in n unknowns, A x = b, with A an array of rows: take a multiple of one
// equation from the others until each unknown is left in one equation, then read the answers off. Before each
// step the equation whose number in that column is largest is moved up, which keeps the rounding small. Null
// when A crushes space (det 0), because then there is no single answer. It also clears the numbers above each
// pivot, so no back substitution is left (Gauss-Jordan elimination); the regression fruit used it before page 13.
// eliminate([[2, 1], [1, 2]], [4, 5]) is [1, 2], the answer page 11's solve gives for S and (4, 5).
function eliminate(A, b){
  var n = b.length, M = A.map(function(r, i){ return r.slice().concat([b[i]]); }), i, j, k;
  for (k = 0; k < n; k++){
    var p = k;
    for (i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    var big = 0;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) big = Math.max(big, Math.abs(A[i][j]));
    if (Math.abs(M[p][k]) <= 1e-12 * (big || 1)) return null;
    var t = M[k]; M[k] = M[p]; M[p] = t;
    for (i = 0; i < n; i++){
      if (i === k) continue;
      var f = M[i][k] / M[k][k];
      for (j = k; j <= n; j++) M[i][j] -= f * M[k][j];
    }
  }
  return M.map(function(r, i){ return r[n] / r[i] + 0; });
}

// page 13: echelon. Gaussian elimination as it is done by hand, step by step, on A x = b with A an array of rows.
// Work down the columns. In each, the first row from here down whose number in that column is not 0 is swapped
// up if it is not already in place, and becomes the pivot row; a multiple of it is taken from every row below, so
// that the column holds 0 under the pivot. Each step keeps the answers, because it can be undone. Returns the
// steps ({ swap: [i, j] } or { take: k, from: i, to: j }, rows counted from 0, with the rows after the step),
// the staircase of rows at the end (row echelon form, b as the last number of each row), the pivots as
// [row, column], the rank (how many pivots survive) and the count of answers: 1, 0 (a row reads 0 = c with c
// not 0) or Infinity. echelon([[2, 1], [1, 2]], [4, 5]) takes 0.5 of row 1 from row 2, leaving 1.5 y = 3.
function echelon(A, b){
  var n = A.length, m = A[0].length, M = A.map(function(r, i){ return r.slice().concat([b[i]]); });
  var steps = [], pivots = [], r = 0, big = 0, i, j, c;
  for (i = 0; i < n; i++) for (j = 0; j < m; j++) big = Math.max(big, Math.abs(A[i][j]));
  var eps = 1e-12 * (big || 1);
  function copy(){ return M.map(function(q){ return q.map(function(x){ return Math.abs(x) <= eps ? 0 : x + 0; }); }); }
  for (c = 0; c < m && r < n; c++){
    var p = -1;
    for (i = r; i < n; i++) if (Math.abs(M[i][c]) > eps){ p = i; break; }
    if (p < 0) continue;
    if (p !== r){ var t = M[r]; M[r] = M[p]; M[p] = t; steps.push({ swap: [r, p], rows: copy() }); }
    for (i = r + 1; i < n; i++){
      if (Math.abs(M[i][c]) <= eps) continue;
      var k = M[i][c] / M[r][c];
      for (j = c; j <= m; j++) M[i][j] -= k * M[r][j];
      M[i][c] = 0;
      steps.push({ take: k, from: r, to: i, rows: copy() });
    }
    pivots.push([r, c]); r++;
  }
  var rows = copy(), none = rows.some(function(q){ return q.slice(0, m).every(function(x){ return x === 0; }) && q[m] !== 0; });
  return { steps: steps, rows: rows, pivots: pivots, rank: pivots.length, count: none ? 0 : (pivots.length === m ? 1 : Infinity) };
}

// page 14: rank. How many dimensions the machine reaches: the dimension of its column space, the span of
// its columns. 2 when det(A) is not 0, 1 when the columns lie on one line, 0 when both columns are (0, 0).
function rank(A){
  if (Math.abs(det(A)) > 1e-9) return 2;
  return len(column(A, 1)) > 1e-9 || len(column(A, 2)) > 1e-9 ? 1 : 0;
}

// page 14: nullSpace. Every input the machine sends to (0, 0): the answers of A x = 0, from page 11's solve.
// It returns the directions that span them: none when only (0, 0) goes there, one for a line, and i and j
// when every input does. rank(A) + nullSpace(A).length is always 2, the dimension of the inputs.
function nullSpace(A){
  var s = solve(A, vec(0, 0));
  if (s.count === 1) return [];
  return s.step ? [s.step] : [vec(1, 0), vec(0, 1)];
}

// page 15: project. The projection of b onto the span of the columns in cols (one arrow, or two arrows that
// point two ways), with arrows of any number of components: the closest point p, found from one fact, that the
// error e = b - p is perpendicular to every column. For one column a, that gives the amount dot(a, b) / dot(a, a).
// For two, the facts dot(a1, e) = 0 and dot(a2, e) = 0 are the two numbers of Aᵀ(b - A x) = 0: two equations
// for the two amounts, solved with page 12's inverse. Returns the amounts x, the point p and the error e; null
// when the columns lie on one line, because then p has more than one recipe.
function project(b, cols){
  var x;
  if (cols.length === 1){
    if (dot(cols[0], cols[0]) < 1e-12) return null;
    x = [dot(cols[0], b) / dot(cols[0], cols[0])];
  } else {
    var a = cols[0], c = cols[1], inv = inverse([dot(a, a), dot(a, c), dot(c, a), dot(c, c)]);
    if (!inv) return null;
    x = apply(inv, [dot(a, b), dot(c, b)]);
  }
  var p = b.map(function(bi, i){ var s = 0; for (var k = 0; k < cols.length; k++) s += x[k] * cols[k][i]; return s + 0; });
  return { x: x, p: p, e: b.map(function(bi, i){ return bi - p[i] + 0; }) };
}

// page 16: normalEquations. The normal equations AᵀA x = Aᵀb, for two columns and a target b, each an arrow
// with one number for every equation. AᵀA holds every column dotted with every column, written row by row as
// a 2 x 2 matrix; Aᵀb holds every column dotted with b. Page 11's solve(AtA, Atb) then gives the least-squares
// recipe, the same amounts as page 15's project(b, cols).x: the error is perpendicular to both columns.
function normalEquations(cols, b){
  var a = cols[0], c = cols[1];
  return { AtA: [dot(a, a), dot(a, c), dot(c, a), dot(c, c)], Atb: [dot(a, b), dot(c, b)] };
}

// page 17: normalise. An arrow shrunk or stretched to length 1, keeping its direction: divide each number by
// the length, the square root of the arrow's dot with itself. Any number of components. Null for the zero
// arrow, which has no direction. normalise(vec(3, 4)) is [0.6, 0.8].
function normalise(v){
  var L = Math.sqrt(dot(v, v));
  if (L < 1e-12) return null;
  return v.map(function(x){ return x / L + 0; });
}

// page 17: gramSchmidt. Straighten a list of arrows, in order, into orthonormal arrows (perpendicular, each of
// length 1) that span the same space. From each arrow take away its shadow on every arrow already made (page 15's
// foot: on a unit arrow q the shadow of a is dot(a, q) copies of q), then shrink what is left to length 1. Null when
// an arrow depends on the ones before it, because then nothing is left to shrink. Arrows of any number of components.
// gramSchmidt([vec(3, 4), vec(-1, 1)]) is [[0.6, 0.8], [-0.8, 0.6]], up to rounding in the last digit.
function gramSchmidt(list){
  var qs = [];
  for (var k = 0; k < list.length; k++){
    var a = list[k], r = a.slice();
    qs.forEach(function(q){ var s = dot(a, q); r = r.map(function(x, i){ return x - s * q[i]; }); });
    if (Math.sqrt(dot(r, r)) <= 1e-9 * Math.max(1, Math.sqrt(dot(a, a)))) return null;
    qs.push(normalise(r));
  }
  return qs;
}

// page 18: eigen. The directions a matrix only stretches, from det(A - λI) = 0.
// Returns the trace, determinant, discriminant, a kind ('two', 'one', 'scalar', 'complex')
// and the eigenvalue and unit direction of each eigenvector it finds.
function eigen(A){
  var a = A[0], b = A[1], c = A[2], d = A[3], eps = 1e-9;
  var tr = a + d, dt = det(A), disc = tr * tr - 4 * dt;
  function unit(v){ var L = len(v); return [v[0] / L, v[1] / L]; }
  var out = { tr: tr, det: dt, disc: disc };
  if (Math.abs(b) <= eps && Math.abs(c) <= eps){
    if (Math.abs(a - d) <= eps){ out.kind = 'scalar'; out.pairs = [{ l: a, v: null }]; return out; }
    out.kind = 'two'; out.pairs = [{ l: a, v: [1, 0] }, { l: d, v: [0, 1] }].sort(function(p, q){ return q.l - p.l; }); return out;
  }
  if (disc < -eps){ out.kind = 'complex'; out.re = tr / 2; out.im = Math.sqrt(-disc) / 2; out.pairs = []; return out; }
  var s = Math.sqrt(Math.max(disc, 0));
  function dir(l){ return Math.abs(b) > eps ? [b, l - a] : [l - d, c]; }
  if (s <= eps){ out.kind = 'one'; out.pairs = [{ l: tr / 2, v: unit(dir(tr / 2)) }]; return out; }
  var l1 = (tr + s) / 2, l2 = (tr - s) / 2;
  out.kind = 'two'; out.pairs = [{ l: l1, v: unit(dir(l1)) }, { l: l2, v: unit(dir(l2)) }];
  return out;
}

// page 19: diagonalise. A matrix read in the grid of its eigenvectors: A = P D P⁻¹, with the eigenvectors as
// the columns of P and the eigenvalues, in the same order, on the main diagonal of D. Null when A has no basis
// of eigenvectors (one eigen-direction only, or none that is real), because then P has no inverse.
function diagonalise(A){
  var e = eigen(A);
  if (e.kind === 'scalar') return { P: matrix(vec(1, 0), vec(0, 1)), D: A.slice() };
  if (e.kind !== 'two') return null;
  var a = e.pairs[0], b = e.pairs[1];
  return { P: matrix(a.v, b.v), D: [a.l, 0, 0, b.l] };
}

// page 19: matrixPower. A run n times. When A can be diagonalised, A to the power n is P Dⁿ P⁻¹: in A A the
// P⁻¹ P in the middle is I, so only the eigenvalues are raised to the power n. Otherwise compose A n times.
function matrixPower(A, n){
  var d = diagonalise(A), out = matrix(vec(1, 0), vec(0, 1));
  if (d) return compose(d.P, compose([Math.pow(d.D[0], n), 0, 0, Math.pow(d.D[3], n)], inverse(d.P)));
  for (var k = 0; k < n; k++) out = compose(A, out);
  return out;
}

// page 20: isSymmetric. A matrix equals its transpose when the number in row 1, column 2 equals the number in
// row 2, column 1: the entries are mirrored across the main diagonal. isSymmetric(matrix(vec(2, 1), vec(1, 2))) is true.
function isSymmetric(A){ return Math.abs(A[1] - A[2]) < 1e-9; }

// page 20: spectral. A symmetric matrix as a stretch along perpendicular axes: A = Q D Qᵀ, with orthonormal
// eigenvectors as the columns of Q and the real eigenvalues, in the same order, on the main diagonal of D. It is
// page 19's diagonalise: for a symmetric matrix the unit eigenvectors it returns are already perpendicular, so
// the inverse of P is its transpose. Null when A is not symmetric. spectral(S).D is [3, 0, 0, 1].
function spectral(A){
  if (!isSymmetric(A)) return null;
  var d = diagonalise(A);
  return d ? { Q: d.P, D: d.D } : null;
}

// page 21: svd. The singular value decomposition: every matrix A is U Σ Vᵀ, a turn, a stretch along the axes, then a
// turn or a mirror. AᵀA is symmetric (page 20), so page 20's spectral gives its perpendicular unit eigenvectors: they
// are the columns of V, the arrows of the dial that A sends furthest and least far, and V is made a turn. The square
// roots of the eigenvalues, largest first, are the singular values on the diagonal of Σ (Sigma), the radii of the
// ellipse A makes from the dial. Each column of U is A times a column of V, divided by its singular value; when a
// singular value is 0, that column of U is a quarter turn from the first. svd(H).Sigma is about [1.618, 0, 0, 0.618].
function svd(A){
  var s = spectral(compose(transpose(A), A)), V = s.Q, l1 = Math.max(s.D[0], 0), l2 = Math.max(s.D[3], 0);
  if (l2 > l1){ V = matrix(column(V, 2), column(V, 1)); var t = l1; l1 = l2; l2 = t; }
  if (det(V) < 0) V = matrix(column(V, 1), scale(-1, column(V, 2)));
  var s1 = Math.sqrt(l1), s2 = Math.sqrt(l2), u1, u2;
  u1 = s1 > 1e-9 ? scale(1 / s1, apply(A, column(V, 1))) : vec(1, 0);
  u2 = s2 > 1e-9 * Math.max(1, s1) ? scale(1 / s2, apply(A, column(V, 2))) : vec(-u1[1], u1[0]);
  if (s2 <= 1e-9 * Math.max(1, s1)) s2 = 0;
  return { U: matrix(u1, u2), Sigma: [s1, 0, 0, s2], V: V };
}

// fruit, PageRank: googleMatrix. The Google matrix of a directed graph G with damping factor d, as an
// array of rows in the order of G.vertices, column = from, so that each column adds up to 1. Column j:
// with chance d the surfer follows one of vertex j's arrows, each as likely as the others, and with
// chance 1 - d it jumps to any of the n vertices, so every entry gets (1 - d) / n. A vertex with no
// arrows out, a dead end, jumps to any vertex: its column is 1 / n everywhere. It calls adjacency and
// outDegree from the Graphs library, which the fruit loads too.
// For the little web W, googleMatrix(W, 0.85)[2] is [0.455, 0.88, 0.03, 0.455, 0.03]: C's row.
function googleMatrix(G, d){
  var n = G.vertices.length, L = adjacency(G), out = [];
  var k = G.vertices.map(function(v){ return outDegree(G, v); });
  for (var i = 0; i < n; i++){
    out.push([]);
    for (var j = 0; j < n; j++) out[i].push(k[j] ? d * L[i][j] / k[j] + (1 - d) / n : 1 / n);
  }
  return out;
}

// fruit, PageRank: pageRank. The PageRank of every vertex of G: start from equal shares and take
// steps steps of the chain whose transition matrix is googleMatrix(G, d), with chainRun from the
// Probability library. This is power iteration: the split heads for the eigenvector of the Google
// matrix with eigenvalue 1, scaled so that its entries add up to 1.
// For the little web, pageRank(W, 0.85, 100) is about [0.327, 0.169, 0.350, 0.087, 0.067].
function pageRank(G, d, steps){
  var n = G.vertices.length, start = G.vertices.map(function(){ return 1 / n; });
  return chainRun(googleMatrix(G, d), start, steps);
}

// fruit, linear regression: powerColumns. The columns 1, x, x squared, up to x to the power k, for a list xs:
// one column for each term of a polynomial model. powerColumns([2, 3], 2) is [[1, 1], [2, 3], [4, 9]].
function powerColumns(xs, k){
  var out = [];
  for (var j = 0; j <= k; j++) out.push(xs.map(function(x){ return Math.pow(x, j); }));
  return out;
}

// fruit, linear regression: leastSquares. Least squares with any number of columns, each an arrow with one
// number for every equation: the columns of the design matrix X. The normal equations XᵀX x = Xᵀb hold every
// column dotted with every column, and every column dotted with b; page 13's eliminate solves them. Returns
// the amounts x, the fit p = X x (the projection of b onto the column space, as page 15's project gives for
// one or two columns) and the error e = b - p, which is perpendicular to every column. Null when the columns
// are dependent, because then the amounts are not unique. With the fifteen's hours and marks,
// leastSquares(powerColumns(hours, 1), marks).x is [36, 4], Statistics lesson 8's line.
function leastSquares(cols, b){
  var XtX = cols.map(function(a){ return cols.map(function(c){ return dot(a, c); }); });
  var x = eliminate(XtX, cols.map(function(a){ return dot(a, b); }));
  if (!x) return null;
  var p = b.map(function(bi, i){ var s = 0; for (var k = 0; k < cols.length; k++) s += x[k] * cols[k][i]; return s + 0; });
  return { x: x, p: p, e: b.map(function(bi, i){ return bi - p[i] + 0; }) };
}

// fruit, PCA: principalComponents. Principal component analysis of a dataset with two columns, one array for
// each variable, such as the fifteen's hours and marks. The Statistics library's covarianceMatrix gives C, which
// is symmetric, so page 20's spectral writes it as Q D Qᵀ, the larger variance first. The columns of Q are the
// principal directions, perpendicular and of length 1, with Q made a turn. Each member's scores are Qᵀ times its
// deviations from the mean point: its coordinates along the two directions. D holds the variances of the scores,
// whose covariance is 0, and kept is the share of the total variance that the first direction keeps. It needs the
// Statistics library too. For the fifteen, principalComponents([hours, marks]).Q is about
// [0.141, -0.990, 0.990, 0.141], .D is about [261.14, 0, 0, 3.86] and .kept is about 0.985.
function principalComponents(cols){
  var S = covarianceMatrix(cols), s = spectral([S[0][0], S[0][1], S[1][0], S[1][1]]);
  if (!s) return null;
  var Q = s.Q, c = meanPoint(cols[0], cols[1]), Qt, scores = [[], []], tot = s.D[0] + s.D[3];
  if (det(Q) < 0) Q = matrix(column(Q, 1), scale(-1, column(Q, 2)));
  Qt = transpose(Q);
  cols[0].forEach(function(x, i){ var z = apply(Qt, sub(vec(x, cols[1][i]), c)); scores[0].push(z[0]); scores[1].push(z[1]); });
  return { centre: c, Q: Q, D: s.D, scores: scores, kept: tot > 0 ? s.D[0] / tot : 1 };
}

// fruit, image compression: svdPieces. The singular value decomposition of a matrix of any shape, given as a list
// of rows, such as a grey picture with one number for each dot. Page 21 found V from the eigenvectors of AᵀA; for a
// large matrix it is steadier to turn the columns of A themselves, two at a time, by the one rotation that makes
// the pair perpendicular (Jacobi's method), and to sweep over every pair until all are perpendicular. The turns,
// collected, are the columns of V. The column lengths are the singular values, largest first, and each column
// divided by its length is a column of U. Returns { rows, cols, sigma, u, v }, keeping only the singular values that
// are not 0, so that A is the sum of the pieces sigma[k] u[k] v[k]ᵀ (page 21's Layer 5). Each v is signed so that
// its numbers add up to 0 or more. svdPieces([[1, 1], [0, 1]]).sigma is about [1.618, 0.618], page 18's shear.
function svdPieces(A){
  var m = A.length, n = A[0].length, W = [], V = [], i, j, k, sweep, turned;
  for (j = 0; j < n; j++){
    W.push(A.map(function(r){ return r[j]; }));
    V.push([]); for (k = 0; k < n; k++) V[j].push(j === k ? 1 : 0);
  }
  function turnPair(X, p, q, c, s){
    for (var t = 0; t < X[p].length; t++){ var a = X[p][t], b = X[q][t]; X[p][t] = c * a - s * b; X[q][t] = s * a + c * b; }
  }
  for (sweep = 0; sweep < 60; sweep++){
    turned = false;
    for (i = 0; i < n - 1; i++) for (j = i + 1; j < n; j++){
      var a = dot(W[i], W[i]), b = dot(W[j], W[j]), g = dot(W[i], W[j]);
      if (Math.abs(g) <= 1e-15 * Math.sqrt(a * b) || Math.abs(g) < 1e-300) continue;
      turned = true;
      var z = (b - a) / (2 * g), t = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t);
      turnPair(W, i, j, c, c * t); turnPair(V, i, j, c, c * t);
    }
    if (!turned) break;
  }
  var order = W.map(function(w, j){ return { s: Math.sqrt(dot(w, w)), j: j }; }).sort(function(x, y){ return y.s - x.s; });
  var top = order.length ? order[0].s : 0, out = { rows: m, cols: n, sigma: [], u: [], v: [] };
  order.forEach(function(o){
    if (o.s <= 1e-12 * Math.max(top, 1e-300)) return;
    var u = W[o.j].map(function(x){ return x / o.s; }), v = V[o.j].slice(), sum = v.reduce(function(x, y){ return x + y; }, 0);
    if (sum < 0){ u = u.map(function(x){ return -x; }); v = v.map(function(x){ return -x; }); }
    out.sigma.push(o.s); out.u.push(u); out.v.push(v);
  });
  return out;
}

// fruit, image compression: lowRank. The matrix rebuilt from the first k pieces that svdPieces returns, as a list of
// rows: the number in row i, column j is the sum of sigma u[i] v[j] over those pieces. Its rank is k, and no matrix of
// rank k is closer to A: the sum of the squared misses is the sum of the squares of the singular values left out
// (Eckart and Young, 1936). lowRank(svdPieces(A), 4) is the closest picture to A made of 4 pieces.
function lowRank(P, k){
  var out = [], i, j, t, K = Math.min(k, P.sigma.length);
  for (i = 0; i < P.rows; i++){
    out.push([]);
    for (j = 0; j < P.cols; j++){ var s = 0; for (t = 0; t < K; t++) s += P.sigma[t] * P.u[t][i] * P.v[t][j]; out[i].push(s + 0); }
  }
  return out;
}
