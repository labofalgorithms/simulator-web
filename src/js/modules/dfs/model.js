// A busca em profundidade sem passos, sobre os grafos de rótulos curtos de `bfs/model.js`.
// Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

import { adjacency, edgeIndex } from '../bfs/model.js';

export const COLORS = { white: 'white', gray: 'gray', black: 'black' };

/** Listas de adjacência em ordem alfabética, ou na ordem inversa. */
export function neighbors(graph, directed, descending = false) {
  const adj = adjacency(graph, directed);
  if (descending) Object.values(adj).forEach((list) => list.reverse());
  return adj;
}

/**
 * DFS a partir de `roots` (na ordem dada, pulando quem já foi visitado). Devolve ordem de descoberta,
 * ordem de retorno, pais, tempos `d` e `f` (0 é "não definido") e a raiz de cada árvore.
 */
export function dfs(graph, roots, directed, descending = false) {
  const adj = neighbors(graph, directed, descending);
  const fill = (value) => Object.fromEntries(graph.vertices.map((v) => [v, value]));
  const result = {
    order: [], finish: [], parent: fill(null), d: fill(0), f: fill(0), trees: [],
  };
  let time = 0;
  const visit = (v) => {
    time += 1;
    result.d[v] = time;
    result.order.push(v);
    result.trees.at(-1).push(v);
    for (const u of adj[v]) {
      if (result.d[u]) continue;
      result.parent[u] = v;
      visit(u);
    }
    time += 1;
    result.f[v] = time;
    result.finish.push(v);
  };
  for (const root of roots) {
    if (result.d[root]) continue;
    result.trees.push([]);
    visit(root);
  }
  return result;
}

/** O caminho da raiz até `t` pelos pais; lista vazia quando `t` não foi descoberto. */
export function treePath({ parent, d }, t) {
  if (!d[t]) return [];
  const path = [];
  for (let v = t; v !== null; v = parent[v]) path.push(v);
  return path.reverse();
}

/** Os índices das arestas pai → filho. */
export const treeEdges = (graph, directed, parent) => new Set(graph.vertices
  .filter((v) => parent[v])
  .map((v) => edgeIndex(graph.edges, directed, parent[v], v)));
