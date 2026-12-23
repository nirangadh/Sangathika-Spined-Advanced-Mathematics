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

// page 03: reachable. The vertices that v reaches, v itself included: those at the end of
// some path from v. Along lines a path may use an edge either way; along arrows it goes
// only from tail to head. The search starts at v and keeps taking the next vertex it has
// found, adding every vertex one edge further on that it has not met before.
// For the little web, reachable(W, "A") is ["A", "B", "C"], and reachable(W, "D") is all five.
function reachable(G, v){
  var seen = [v], todo = [v];
  while (todo.length){
    var u = todo.shift();
    G.edges.forEach(function(e){
      var w = null;
      if (e[0] === u) w = e[1];
      else if (!G.directed && e[1] === u) w = e[0];
      if (w !== null && seen.indexOf(w) < 0){ seen.push(w); todo.push(w); }
    });
  }
  return G.vertices.filter(function(w){ return seen.indexOf(w) >= 0; });
}

// page 03: components. The groups of vertices that reach each other both ways, in vertex order.
// Along lines reach always goes both ways, so these are the islands of the graph, and the
// graph is connected exactly when there is one. Along arrows they are the strongly connected
// groups. For the little web, components(W) is [["A", "B", "C"], ["D", "E"]].
function components(G){
  var groups = [], placed = [];
  G.vertices.forEach(function(v){
    if (placed.indexOf(v) >= 0) return;
    var group = reachable(G, v).filter(function(w){ return reachable(G, w).indexOf(v) >= 0; });
    group.forEach(function(w){ placed.push(w); });
    groups.push(group);
  });
  return groups;
}

// page 04: adjacency. The adjacency matrix of G, as an array of rows, in the order of
// G.vertices. Column j lists where the edges of vertex j go: the entry in row i, column j
// is 1 when an edge runs from vertex j to vertex i, and 0 otherwise. An edge with no
// direction runs both ways, so it fills two entries and the matrix is symmetric; an arrow
// fills one. A loop [v, v] puts a 1 on the diagonal.
// For the little web, adjacency(W)[2] is [1, 1, 0, 1, 0]: C is reached from A, B and D.
function adjacency(G){
  var n = G.vertices.length, out = [];
  for (var i = 0; i < n; i++){ out.push([]); for (var j = 0; j < n; j++) out[i].push(0); }
  G.edges.forEach(function(e){
    var j = G.vertices.indexOf(e[0]), i = G.vertices.indexOf(e[1]);
    out[i][j] = 1;
    if (!G.directed) out[j][i] = 1;
  });
  return out;
}

// page 04: spread. The matrix A times the list x, one number per vertex. Read across the
// rows, entry i adds up x[j] for every j with an edge into i, weighted by the entry A[i][j];
// read down the columns, each vertex sends its number along every edge out of it.
// For the little web, spread(adjacency(W), [1, 1, 1, 1, 1]) is [1, 1, 3, 1, 1], the in-degrees.
function spread(A, x){
  return A.map(function(row){
    return row.reduce(function(s, a, j){ return s + a * x[j]; }, 0);
  });
}
