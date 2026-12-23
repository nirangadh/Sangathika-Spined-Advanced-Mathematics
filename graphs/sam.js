// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// The Graphs library. Each function is added by the lesson that introduces it,
// and later lessons call it rather than redefining it. Read top to bottom, it is the
// leaf's grammar: one rule at a time, in the order you meet them.
// A graph is a plain object: { vertices: ["A", "B", ...], edges: [["A", "B"], ...], directed: false }.
// An edge of a graph that is not directed is an unordered pair: ["A", "B"] and ["B", "A"]
// are the same edge.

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
