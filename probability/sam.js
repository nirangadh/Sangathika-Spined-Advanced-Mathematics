// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Probability library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A sample space is an array of outcomes. An event is a function that takes an outcome
// and returns true or false: true for the outcomes in the event.

// page 01: outcomes. Every pair (x, y) with x from the list a and y from the list b,
// first x, then y. Two spins of a dial with the marks 1 to 6 make 6 × 6 = 36 pairs,
// and (2, 5) and (5, 2) are two different pairs.
// outcomes([1, 2], [1, 2]) is [[1, 1], [1, 2], [2, 1], [2, 2]].
function outcomes(a, b){
  var out = [];
  a.forEach(function(x){
    b.forEach(function(y){ out.push([x, y]); });
  });
  return out;
}

// page 01: prob. The probability of an event when every outcome in the space is equally
// likely: the outcomes in the event, divided by all the outcomes. It is 0 for an event
// that never happens and 1 for an event that always happens.
// prob(outcomes(dial, dial), function(o){ return o[0] + o[1] === 7; }) is 6/36 = 1/6.
function prob(space, event){
  if (space.length === 0) return 0;
  return space.filter(event).length / space.length;
}
