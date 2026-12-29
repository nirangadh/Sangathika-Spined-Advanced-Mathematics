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

// page 04: lineThrough. The linear function whose graph passes through the two points
// p = [x1, y1] and q = [x2, y2], returned as [m, c] for the line y = mx + c. The slope m
// is the rise over the run, (y2 - y1) / (x2 - x1), with both differences taken in the same
// order; the intercept c is then y1 - m x1, the output for the input 0. Two points one above
// the other fix a vertical line, which is not the graph of a function: it has no slope,
// and the answer is null.
// lineThrough([0, 100], [5, 400]) is [60, 100]: 60 for each step of 1, and 100 at the input 0.
// lineThrough([1, 3], [3, 9]) is [3, 0]: the line passes through the origin.
// lineThrough([2, 5], [2, 9]) is null: a vertical line.
function lineThrough(p, q){
  if (p[0] === q[0]) return null;
  var m = (q[1] - p[1]) / (q[0] - p[0]);
  var c = p[1] - m * p[0];
  if (m === 0) m = 0;
  if (c === 0) c = 0;
  return [m, c];
}

// page 05: after. The chain of two machines, f after g: the function that runs g first
// and feeds its output to f, written f ∘ g and read "f after g". The machine written
// first runs last, because the input stands on the right: (f ∘ g)(x) = f(g(x)).
// after makes a new machine and runs nothing by itself. A middle number that f cannot
// take gives NaN or an infinity, as rangeOf and graphPoints expect, with one catch to
// check by hand: 1 / (1 / 0) is 0 in JavaScript, so a jam in the middle can be hidden.
// after(x => x * x, x => x - 1)(4) is 9: 4 - 1 = 3, then 3 squared.
// after(x => x - 1, x => x * x)(4) is 15: 4 squared is 16, then 16 - 1.
function after(f, g){
  return function(x){ return f(g(x)); };
}

// page 06: isOneToOne. True when no two different inputs on the list give the same
// output: then each output names the one input that reached it. One shared output is
// enough for false. An input the machine cannot take, where JavaScript gives NaN or an
// infinity, is outside the domain and is skipped, as rangeOf skips it. A list can catch
// two inputs sharing, but true says nothing about inputs that are not on the list.
// isOneToOne(x => 2 * x + 3, [-3, -2, -1, 0, 1, 2, 3]) is true: seven outputs, all different.
// isOneToOne(x => x * x, [-3, -2, -1, 0, 1, 2, 3]) is false: -3 and 3 both give 9.
// isOneToOne(x => x * x, [0, 1, 2, 3]) is true, on these four inputs only.
function isOneToOne(f, inputs){
  var seen = new Map();
  for (var i = 0; i < inputs.length; i++){
    var x = inputs[i], y = f(x);
    if (typeof y !== 'number' || !isFinite(y)) continue;
    if (y === 0) y = 0;
    if (seen.has(y) && seen.get(y) !== x) return false;
    seen.set(y, x);
  }
  return true;
}

// page 07: invert. The undo of f on the inputs from lo to hi, for an f that keeps rising
// or keeps falling there: a new machine that takes an output y and finds the input x with
// f(x) = y. It finds it as a computer does when no rule for the undo is known, by halving:
// the input lies between lo and hi; try the middle, keep the half on whose ends f(x) - y
// changes sign, and repeat until the half cannot be cut again. An output that f does not
// give on [lo, hi] gives NaN, so the undo's domain is the range of f there.
// invert(x => 2 * x + 3, -10, 10)(7) is 2: the undo of 2x + 3 is (x - 3) / 2.
// invert(x => x * x * x + x, -2, 2)(10) is 2, a machine with no simple rule for its undo.
// invert(x => x * x, 0, 3)(2) is 1.414213562373095, the square root of 2.
// invert(x => x * x, 0, 3)(16) is NaN: on 0 to 3, x * x gives nothing above 9.
function invert(f, lo, hi){
  return function(y){
    var a = lo, b = hi, fa = f(a) - y, fb = f(b) - y;
    if (fa === 0) return a;
    if (fb === 0) return b;
    if (!(fa * fb < 0)) return NaN;
    for (var i = 0; i < 200; i++){
      var m = (a + b) / 2;
      if (m === a || m === b) break;
      var fm = f(m) - y;
      if (fm === 0) return m;
      if ((fm < 0) === (fa < 0)){ a = m; fa = fm; } else { b = m; }
    }
    return Math.abs(fa) <= Math.abs(f(b) - y) ? a : b;
  };
}

// page 08: shiftGraph. The machine f moved right by h and up by k: the function
// x -> f(x - h) + k. The output move acts as it looks: k is added to every output, so
// the graph rises by k. The input move acts in reverse: the new machine at x does what f
// did at x - h, so every point of the graph appears h further right. A negative h moves
// it left, and a negative k moves it down.
// shiftGraph(x => x * x, 2, 1)(2) is 1: the lowest point of the bowl is now above 2.
// shiftGraph(x => x * x, 2, 1)(0) is 5: (0 - 2) squared, plus 1.
function shiftGraph(f, h, k){
  return function(x){ return f(x - h) + k; };
}

// page 08: stretchGraph. The machine f stretched up by a and sideways by b: the function
// x -> a f(x / b). Every output is multiplied by a, so the graph is stretched away from the
// input axis; every point moves b times as far from the output axis. A factor between 0 and
// 1 squeezes instead, and a factor of -1 reflects: a = -1 turns the graph upside down, and
// b = -1 flips it left to right. b must not be 0.
// stretchGraph(x => x * x, 0.5, 1)(4) is 8: half of 16.
// stretchGraph(x => x * x, 1, 2)(4) is 4: (4 / 2) squared, so the point (2, 4) moved out to (4, 4).
// stretchGraph(Math.sqrt, 1, -1)(-9) is 3: the square root, flipped, takes the negative inputs.
function stretchGraph(f, a, b){
  return function(x){ return a * f(x / b); };
}

// page 10: piecewise. A machine built from pieces, each with its own rule on its own part of
// the domain. pieces is a list of [upTo, f] pairs in order: an input x is run by the first
// piece whose upTo is above x, so each piece covers the inputs from the break point before it
// up to, but not including, its own upTo. A break point therefore belongs to the piece that
// starts there. The last upTo is usually Infinity; an input above every upTo gives NaN.
// piecewise([[0, x => -x], [Infinity, x => x]])(-3) is 3: the absolute value, in two pieces.
// piecewise([[500000, x => 0], [1000000, x => 0.1 * (x - 500000)],
//            [Infinity, x => 50000 + 0.2 * (x - 1000000)]])(1200000) is 90000.
function piecewise(pieces){
  return function(x){
    for (var i = 0; i < pieces.length; i++){
      if (x < pieces[i][0]) return pieces[i][1](x);
    }
    return NaN;
  };
}
