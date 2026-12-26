// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Statistics and data library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A dataset is an array of numbers, with at least one value. A pair of variables is two
// arrays of the same length. Every function divides by n, the number of values.

// page 01: mean. The balance point of a dataset: add the values and divide by how many
// there are. It is the value every member would have if the total were shared out evenly.
// mean([1, 6, 11]) is 6. The fifteen's hours add up to 90, so their mean is 90 / 15 = 6.
function mean(xs){
  var total = 0;
  for (var i = 0; i < xs.length; i++) total += xs[i];
  return total / xs.length;
}

// page 01: median. The middle value of a dataset: sort a copy of it, then take the value
// in the middle, at position (n + 1) / 2 counting from 1. When n is even there are two
// middle values, and the median is their mean. The list given is not changed.
// median([3, 1, 2]) is 2; median([1, 6, 11, 14]) is (6 + 11) / 2 = 8.5.
function median(xs){
  var s = xs.slice().sort(function(a, b){ return a - b; });
  var n = s.length, h = Math.floor(n / 2);
  return n % 2 === 1 ? s[h] : (s[h - 1] + s[h]) / 2;
}

// page 02: deviations. Each value minus the mean of the dataset: how far it sits from the
// balance point, positive above and negative below. The deviations always add up to 0.
// deviations([1, 6, 11]) is [-5, 0, 5].
function deviations(xs){
  var m = mean(xs);
  return xs.map(function(x){ return x - m; });
}

// page 02: sd. The standard deviation: square each deviation, take the mean of the squares
// (the variance), then the square root. It divides by n, the number of values, as every
// function in this leaf does. sd([1, 6, 11]) is the root of 50 / 3, about 4.08; the fifteen's
// hours give the root of 135 / 15 = 9, which is 3.
function sd(xs){
  var d = deviations(xs), total = 0;
  for (var i = 0; i < d.length; i++) total += d[i] * d[i];
  return Math.sqrt(total / d.length);
}

// page 05: zScores. The standard score of every value: its deviation from the mean divided by the standard
// deviation, so a count of standard deviations above (positive) or below (negative) the mean. Standard
// scores have no unit, mean 0 and standard deviation 1. Null when every value is equal, since then the
// standard deviation is 0. zScores([1, 6, 11]) is about [-1.22, 0, 1.22]; the fifteen's hours give
// (hours - 6) / 3, so 11 hours scores 5 / 3, about 1.67.
function zScores(xs){
  var s = sd(xs);
  if (s < 1e-12) return null;
  return deviations(xs).map(function(d){ return d / s; });
}

// page 06: meanPoint. The centre of a cloud of pairs: the mean of the first variable and the
// mean of the second, as one point [x, y]. The two arrays hold one value for each member.
// meanPoint([1, 2, 3], [2, 4, 9]) is [2, 5]; the fifteen's hours and marks give [6, 60].
function meanPoint(xs, ys){
  return [mean(xs), mean(ys)];
}

// page 07: covariance. How two variables lean together: multiply each member's two deviations
// (each value minus the mean of its own list), then take the mean of the products. Positive
// when the cloud leans up, negative when it leans down. It divides by n, as every function in
// this leaf does. covariance([1, 2, 3], [3, 2, 1]) is -2 / 3; the fifteen's hours and marks give
// 540 / 15 = 36; covariance(xs, xs) is the variance of xs, the square of sd(xs).
function covariance(xs, ys){
  var dx = deviations(xs), dy = deviations(ys), total = 0;
  for (var i = 0; i < dx.length; i++) total += dx[i] * dy[i];
  return total / dx.length;
}

// page 08: fitLine. The regression line of ys on xs, the line y = a + b x that makes the sum of
// the squared vertical gaps from the points as small as possible. Its slope is the covariance
// divided by the variance of xs, and it passes through the mean point, which gives the
// intercept. Returned as { a, b }: the intercept and the slope. For the fifteen's hours and
// marks, b = 36 / 9 = 4 and a = 60 - 4 * 6 = 36, so the line is mark = 36 + 4 * hours.
function fitLine(xs, ys){
  var b = covariance(xs, ys) / covariance(xs, xs), c = meanPoint(xs, ys);
  return { a: c[1] - b * c[0], b: b };
}

// page 08: residuals. Each member's gap from a line { a, b }: the value of ys minus the value
// the line predicts, a + b x. Positive above the line, negative below. For the line from
// fitLine the residuals add up to 0. residuals([1, 2, 3], [2, 3, 7], { a: -1, b: 2.5 }) is
// [0.5, -1, 0.5].
function residuals(xs, ys, line){
  return xs.map(function(x, i){ return ys[i] - (line.a + line.b * x); });
}

// page 09: correlation. How tightly two variables lean together, with the units taken out: the
// covariance divided by both standard deviations, which is the mean product of the two lists'
// standard scores. Always from -1 to 1: 1 or -1 only when every point lies on one rising or
// falling line, 0 when the products cancel. Null when either list has every value equal.
// correlation([1, 2, 3], [3, 2, 1]) is -1; the fifteen's hours and marks give 36 / (3 * 16) = 0.75.
function correlation(xs, ys){
  var sx = sd(xs), sy = sd(ys);
  if (sx < 1e-12 || sy < 1e-12) return null;
  return covariance(xs, ys) / (sx * sy);
}

// page 12: covarianceMatrix. Every variance and covariance of a dataset at once. Give it the dataset's
// columns, one array for each variable, all of the same length. The entry in row i and column j is the
// covariance of column i with column j, so the variances sit on the diagonal. Returned as an array of
// rows. It is symmetric: row i, column j equals row j, column i, because a product of two deviations does
// not care which comes first. For the fifteen, covarianceMatrix([hours, marks]) is [[9, 36], [36, 256]];
// with both lists in standard scores it is [[1, 0.75], [0.75, 1]], the correlation matrix.
function covarianceMatrix(cols){
  return cols.map(function(a){
    return cols.map(function(b){ return covariance(a, b); });
  });
}
