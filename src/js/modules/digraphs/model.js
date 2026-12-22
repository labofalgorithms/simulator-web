// Dígrafos sem passos: busca com três estados, ordem viável e o que cada erro frequente responde. Sem DOM:
// os passos, a tela e os scripts de conferência usam as mesmas funções.

import { adjacency, compareVertex, edgeIndex } from '../bfs/model.js';

export const [WHITE, GRAY, BLACK] = [0, 1, 2];

/**
 * DFS que procura um ciclo, devolvendo o caminho que o revelou (ou `null`). As opções existem para os
 * erros frequentes: `closes(cor, v, pai)` decide o que conta como ciclo, `roots` de onde a busca parte e
 * `early` pinta de preto antes dos sucessores.
 */
function search(graph, { closes, roots = graph.vertices, early = false } = {}) {
  const adj = adjacency(graph, true);
  const color = Object.fromEntries(graph.vertices.map((v) => [v, WHITE]));
  const stack = [];
  const visit = (u, parent) => {
    color[u] = early ? BLACK : GRAY;
    stack.push(u);
    for (const v of adj[u]) {
      if (closes ? closes(color[v], v, parent) : color[v] === GRAY) return stack.includes(v) ? stack.slice(stack.indexOf(v)) : [u, v];
      if (color[v] === WHITE) {
        const found = visit(v, u);
        if (found) return found;
      }
    }
    color[u] = BLACK;
    stack.pop();
    return null;
  };
  for (const s of roots) {
    if (color[s] !== WHITE) continue;
    const found = visit(s, null);
    if (found) return found;
  }
  return null;
}

/** O primeiro ciclo dirigido que a DFS encontra, na ordem em que é percorrido, ou `null`. */
export const directedCycle = (graph) => search(graph);

/** Os índices dos arcos de um ciclo (ou de um caminho fechado) dado pela lista de vértices. */
export const cycleArcs = (graph, cycle) => (cycle ?? [])
  .map((u, i) => edgeIndex(graph.edges, true, u, cycle[(i + 1) % cycle.length]))
  .filter((i) => i >= 0);

/** Uma ordem que respeita todos os arcos (a menor em ordem alfabética), ou `null` quando há ciclo. */
export function validOrder({ vertices, edges }) {
  const into = Object.fromEntries(vertices.map((v) => [v, 0]));
  edges.forEach(([, v]) => { into[v] += 1; });
  const ready = vertices.filter((v) => !into[v]);
  const order = [];
  while (ready.length) {
    ready.sort(compareVertex);
    const u = ready.shift();
    order.push(u);
    edges.forEach(([a, b]) => {
      if (a !== u) return;
      into[b] -= 1;
      if (!into[b]) ready.push(b);
    });
  }
  return order.length === vertices.length ? order : null;
}

/** As respostas certa e erradas para "há ciclo dirigido?" no mesmo dígrafo. */
export function mistakes(graph) {
  const doubled = { vertices: graph.vertices, edges: [...graph.edges] };
  graph.edges.forEach(([u, v]) => { if (edgeIndex(doubled.edges, true, v, u) < 0) doubled.edges.push([v, u]); });
  return {
    right: directedCycle(graph),
    reversed: search(doubled),
    visited: search(graph, { closes: (color) => color !== WHITE }),
    single: search(graph, { roots: graph.vertices.slice(0, 1) }),
    parent: search(graph, { closes: (color, v, parent) => color !== WHITE && v !== parent }),
    early: search(graph, { early: true }),
    doubled,
  };
}

/** Os vértices alcançados a partir de `s` por caminhos dirigidos (o próprio `s` incluído). */
export function reachable(graph, s) {
  const adj = adjacency(graph, true);
  const seen = new Set([s]);
  seen.forEach((u) => adj[u].forEach((v) => seen.add(v)));
  return seen;
}
