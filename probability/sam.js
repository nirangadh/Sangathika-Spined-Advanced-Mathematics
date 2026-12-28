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

// page 02: isDistribution. True when the list p is a probability distribution: every
// chance is from 0 to 1, and all the chances add up to 1. The sum is allowed to miss 1
// by 10⁻⁹, because a computer stores 1/3 a little short: 1/2 + 1/3 + 1/6 comes out
// as 0.9999999999999999.
// isDistribution([1/2, 1/3, 1/6]) is true; isDistribution([0.5, 0.4, 0.3]) is false (1.2).
function isDistribution(p){
  if (!Array.isArray(p) || p.length === 0) return false;
  var total = 0;
  for (var i = 0; i < p.length; i++){
    if (!(p[i] >= 0 && p[i] <= 1)) return false;
    total += p[i];
  }
  return Math.abs(total - 1) <= 1e-9;
}

// page 02: sampleFrom. One random try of the distribution p: returns the position of the
// outcome, 0 for the first, chosen with the chances in p. It lays the chances end to end
// from 0 to 1, like slices round a rim, draws a random number from 0 to 1 and returns the
// slice it falls in. rand is the source of random numbers; it is Math.random unless a
// fixed, repeatable source is given.
// sampleFrom([1/2, 1/3, 1/6]) is 0 about half the time, 1 a third and 2 a sixth.
function sampleFrom(p, rand){
  var u = (rand || Math.random)(), run = 0, last = 0;
  for (var i = 0; i < p.length; i++){
    if (p[i] > 0) last = i;
    run += p[i];
    if (u < run) return i;
  }
  return last;
}

// page 03: condProb. The conditional probability of event a given event b, when every
// outcome in the space is equally likely: keep only the outcomes in b (the room), and
// return the share of them in which a also happens. It is the outcomes in both, divided
// by the outcomes in b. If no outcome is in b, the room is empty and there is no answer,
// so it returns NaN.
// With S = outcomes(dial, dial): condProb(S, first spin is 6, total is 8) is 1/5, and
// condProb(S, total is 8, first spin is 6) is 1/6. The order matters.
function condProb(space, a, b){
  var room = space.filter(b);
  if (room.length === 0) return NaN;
  return room.filter(a).length / room.length;
}

// page 04: totalProb. The law of total probability. cases lists the chances of the cases,
// which must not overlap and must cover every outcome; chances lists the event's chance
// in each case, in the same order. The answer adds each case's chance times the event's
// chance in that case: one road into the event for each case.
// One person from 3,000 in Town A and 27,000 in Town B: totalProb([0.1, 0.9], [0.9, 0.2])
// is 0.1 × 0.9 + 0.9 × 0.2 = 0.27, the chance of living in Town A next year. It is the
// first row of the two towns' matrix, (0.9, 0.2), dotted with this year's split.
function totalProb(cases, chances){
  var total = 0;
  for (var i = 0; i < cases.length; i++) total += cases[i] * chances[i];
  return total;
}

// page 05: chainStep. One step of a Markov chain. M is the transition matrix, stored as
// an array of rows, with column j listing where state j goes: the entry in row i,
// column j is the chance of moving to state i, given that the chain is in state j now.
// Each column adds up to 1. p is the split now, one chance per state; the answer is the
// split one step later, M times p: each new chance is a row of M dotted with p, lesson 4's
// law of total probability.
// The two towns: chainStep([[0.9, 0.2], [0.1, 0.8]], [0.1, 0.9]) is [0.27, 0.73].
function chainStep(M, p){
  var next = [];
  for (var i = 0; i < M.length; i++){
    var total = 0;
    for (var j = 0; j < p.length; j++) total += M[i][j] * p[j];
    next.push(total);
  }
  return next;
}

// page 05: chainRun. n steps of the chain: chainStep applied n times, which is M to the
// power n times p. Started from one state for certain, it gives a column of Mⁿ: the
// chances of each state n steps after that state.
// chainRun([[0.9, 0.2], [0.1, 0.8]], [1, 0], 2) is [0.83, 0.17] (shown as 0.8300000000000001).
function chainRun(M, p, n){
  var now = p.slice();
  for (var k = 0; k < n; k++) now = chainStep(M, now);
  return now;
}

// page 07: isIndependent. True when the events a and b are independent, in a sample space
// of equally likely outcomes: the chance of both is the product of their chances,
// P(a and b) = P(a) × P(b), so knowing that one happened leaves the other's chance as it was.
// It compares whole counts, (outcomes in both) × (all outcomes) against (outcomes in a) ×
// (outcomes in b), so that no rounding can spoil the test.
// With S = outcomes(dial, dial): isIndependent(S, first spin is 6, total is 7) is true
// (1/36 = 1/6 × 1/6), and isIndependent(S, first spin is 6, total is 8) is false
// (1/36, not 1/6 × 5/36). Two events that cannot happen together, each with a chance above
// 0, are never independent: a double and a total of 7 give false.
function isIndependent(space, a, b){
  var na = 0, nb = 0, both = 0;
  space.forEach(function(o){
    var x = a(o), y = b(o);
    if (x) na++;
    if (y) nb++;
    if (x && y) both++;
  });
  return both * space.length === na * nb;
}

// page 08: bayes. Bayes' theorem for a cause and its evidence. prior is the chance of the
// cause before the evidence, P(C); hit is the chance of the evidence when the cause is
// there, P(E | C); falseHit is the chance of the evidence when it is not, P(E | not C).
// The answer is the chance of the cause given the evidence, P(C | E): the road into the
// evidence through the cause, divided by every road into the evidence, lesson 4's law of
// total probability. If the evidence can never happen, there is no answer, so it returns NaN.
// An invented condition that 1 person in 1,000 has, and a test that is positive for 99% of
// people with it and 1% of people without it: bayes(0.001, 0.99, 0.01) is 99/1,098 ≈ 0.090.
function bayes(prior, hit, falseHit){
  var road = prior * hit, every = road + (1 - prior) * falseHit;
  if (every === 0) return NaN;
  return road / every;
}

// fruit, spam filter: smoothed. The share of n training emails that contain a word, with
// one added to the count and two to the total (add-one smoothing), so that a word seen in
// none of them gets a small chance instead of 0, and a word seen in all of them a chance
// below 1. smoothed(0, 10) is 1/12 ≈ 0.083, and smoothed(4, 10) is 5/12 ≈ 0.417.
function smoothed(count, n){
  return (count + 1) / (n + 2);
}

// fruit, spam filter: naiveBayes. Bayes' theorem for many pieces of evidence that are
// independent given the cause. prior is P(C); hits lists P(Eᵢ | C) for each piece of
// evidence and falseHits lists P(Eᵢ | not C). The chances along each road are multiplied,
// and the answer is the road through the cause divided by both roads, P(C | every Eᵢ).
// It is lesson 8's bayes applied once per piece, in any order. With no evidence it returns
// the prior, and if the evidence can never happen it returns NaN.
// Two words of an invented email, prize (in 4 of 10 spam emails, 1 of 10 others) and
// click (8 of 10 and 2 of 10): naiveBayes(0.5, [0.4, 0.8], [0.1, 0.2]) is 16/17 ≈ 0.941.
function naiveBayes(prior, hits, falseHits){
  var road = prior, other = 1 - prior;
  for (var i = 0; i < hits.length; i++){ road *= hits[i]; other *= falseHits[i]; }
  if (road + other === 0) return NaN;
  return road / (road + other);
}
