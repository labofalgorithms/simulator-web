// Componentes conexas sem passos, sobre os grafos de rótulos curtos de `bfs/model.js`.
// Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

import { bfs, edgeIndex, pathTo } from '../bfs/model.js';

/** Rótulos 0, 1, 2... na ordem dos vértices; `parts[id]` lista a componente na ordem de descoberta. */
export function labelComponents(graph) {
  const label = Object.fromEntries(graph.vertices.map((v) => [v, -1]));
  const parts = [];
  const tree = [];
  for (const root of graph.vertices) {
    if (label[root] !== -1) continue;
    const { order, parent } = bfs(graph, root, false);
    order.forEach((v) => {
      label[v] = parts.length;
      if (parent[v]) tree.push(edgeIndex(graph.edges, false, parent[v], v));
    });
    parts.push(order);
  }
  return {
    label, parts, tree, k: parts.length,
  };
}

/** Um caminho de `u` até `v` (o de menos arestas); lista vazia quando não há. */
export const pathBetween = (graph, u, v) => pathTo(bfs(graph, u, false), v);

/** Corta os trechos repetidos de um passeio e deixa um caminho com as mesmas pontas. */
export function toPath(walk) {
  const path = [];
  for (const v of walk) {
    const seen = path.indexOf(v);
    if (seen >= 0) path.length = seen;
    path.push(v);
  }
  return path;
}

/** Os índices das arestas percorridas por um caminho. */
export const pathEdges = (graph, path) => path.slice(1).map((v, i) => edgeIndex(graph.edges, false, path[i], v));
