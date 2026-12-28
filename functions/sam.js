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
