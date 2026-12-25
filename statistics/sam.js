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
