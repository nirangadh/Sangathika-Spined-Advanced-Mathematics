// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Graphs library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A graph is a plain object: { vertices: ["A", "B", ...], edges: [["A", "B"], ...], directed: false }.
// An edge of a graph that is not directed is an unordered pair: ["A", "B"] and ["B", "A"]
// are the same edge. A directed graph has directed: true, and its edge ["A", "B"] is the
// arrow from A to B, an ordered pair: ["B", "A"] is a different arrow.

// page 01: adjacent. Whether an edge joins u and v. The order of u and v does not matter,
// because an edge is a pair with no direction.
// For the house, adjacent(G, "A", "E") is true and adjacent(G, "A", "C") is false.
function adjacent(G, u, v){
  return G.edges.some(function(e){
    return (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u);
  });
}

// page 01: neighbours. The vertices joined to v by an edge, in the order the edge list
// meets them. Its length is the degree of v: the number of edges at v.
// For the house, neighbours(G, "A") is ["B", "D", "E"], so A has degree 3.
function neighbours(G, v){
  var out = [];
  G.edges.forEach(function(e){
    if (e[0] === v && out.indexOf(e[1]) < 0) out.push(e[1]);
    else if (e[1] === v && out.indexOf(e[0]) < 0) out.push(e[0]);
  });
  return out;
}

// page 02: outDegree. The number of arrows that start at v in a directed graph: the edges
// [v, w], where v is the tail. A loop [v, v] counts once here and once in inDegree.
// For the little web, outDegree(W, "A") is 2: the arrows (A, B) and (A, C).
function outDegree(G, v){
  return G.edges.filter(function(e){ return e[0] === v; }).length;
}

// page 02: inDegree. The number of arrows that end at v in a directed graph: the edges
// [u, v], where v is the head. Over all vertices the in-degrees add up to the number of
// arrows, as the out-degrees do, because every arrow has one tail and one head.
// For the little web, inDegree(W, "C") is 3: from A, B and D.
function inDegree(G, v){
  return G.edges.filter(function(e){ return e[1] === v; }).length;
}
