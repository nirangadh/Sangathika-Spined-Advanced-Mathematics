// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Functions library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A function of one number is written here as a JavaScript function of one number.
// A function given by its pairs is a list of [input, output] pairs.

// page 01: isFunction. True when the pairs describe a function: no input appears
// with two different outputs. Two inputs may share an output, and the same pair
// written twice is still one pair.
// isFunction([[-2, 4], [-1, 1], [1, 1], [2, 4]]) is true: 1 and 4 are shared.
// isFunction([[9, 3], [9, -3]]) is false: the input 9 has two outputs.
function isFunction(pairs){
  var seen = new Map();
  for (var i = 0; i < pairs.length; i++){
    var x = pairs[i][0], y = pairs[i][1];
    if (seen.has(x) && seen.get(x) !== y) return false;
    seen.set(x, y);
  }
  return true;
}

// page 02: rangeOf. The different outputs that f gives on a list of inputs, sorted
// from smallest to largest: the range of f on those inputs. An input the machine cannot
// take, where JavaScript gives NaN (as Math.sqrt(-4) does) or an infinity (as 1 / 0
// does), is outside the domain and is skipped. Equal outputs are counted once.
// rangeOf(x => x * x, [-2, -1, 0, 1, 2]) is [0, 1, 4]: 1 and 4 are each given twice.
// rangeOf(Math.sqrt, [-4, 0, 1, 4]) is [0, 1, 2]: the input -4 is skipped.
function rangeOf(f, inputs){
  var outs = [];
  for (var i = 0; i < inputs.length; i++){
    var y = f(inputs[i]);
    if (typeof y !== 'number' || !isFinite(y)) continue;
    if (y === 0) y = 0;
    if (outs.indexOf(y) < 0) outs.push(y);
  }
  return outs.sort(function(a, b){ return a - b; });
}

// page 03: graphPoints. The points (x, f(x)) of the graph of f at n + 1 equally spaced
// inputs from a to b, both ends included: the dots you would plot by hand. An input the
// machine cannot take, where JavaScript gives NaN or an infinity, has no point above it
// and is left out, as rangeOf leaves it out.
// graphPoints(x => x * x, -2, 2, 4) is [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]].
// graphPoints(x => 1 / x, -2, 2, 4) is [[-2, -0.5], [-1, -1], [1, 1], [2, 0.5]]: no point above 0.
function graphPoints(f, a, b, n){
  var pts = [];
  for (var i = 0; i <= n; i++){
    var x = a + (b - a) * i / n;
    if (x === 0) x = 0;
    var y = f(x);
    if (typeof y !== 'number' || !isFinite(y)) continue;
    if (y === 0) y = 0;
    pts.push([x, y]);
  }
  return pts;
}
