// Ordenação Topológica sem passos: Kahn, DFS em pós-ordem, conferência de uma ordem e o que cada erro
// frequente responde. Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

import { adjacency } from '../bfs/model.js';
import { directedCycle } from '../digraphs/model.js';

/** Graus de entrada de cada vértice. */
export function indegrees({ vertices, edges }) {
  const into = Object.fromEntries(vertices.map((v) => [v, 0]));
  edges.forEach(([, v]) => { into[v] += 1; });
  return into;
}

/**
 * Kahn com fila FIFO e vizinhos em ordem alfabética; `reverse` percorre os vértices do laço que
 * enfileira as fontes de trás para frente. `early` é o erro de enfileirar na primeira vez que o vértice
 * é alcançado, antes de o grau chegar a zero. Com ciclo, a ordem devolvida fica incompleta.
 */
export function kahn(graph, { reverse = false, early = false } = {}) {
  const adj = adjacency(graph, true);
  const into = indegrees(graph);
  const roots = reverse ? [...graph.vertices].reverse() : graph.vertices;
  const queue = roots.filter((v) => !into[v]);
  for (let head = 0; head < queue.length; head += 1) {
    for (const v of adj[queue[head]]) {
      into[v] -= 1;
      if (early ? !queue.includes(v) : !into[v]) queue.push(v);
    }
  }
  return queue;
}

/** A DFS em pós-ordem invertida: `{ post, order }`, com `order` nula quando há ciclo. */
export function dfsOrder(graph) {
  if (directedCycle(graph)) return { post: [], order: null };
  const adj = adjacency(graph, true);
  const seen = new Set();
  const post = [];
  const visit = (u) => {
    seen.add(u);
    adj[u].forEach((v) => { if (!seen.has(v)) visit(v); });
    post.push(u);
  };
  graph.vertices.forEach((u) => { if (!seen.has(u)) visit(u); });
  return { post, order: [...post].reverse() };
}

/**
 * Confere uma ordem proposta: `{ ok, reason, index, edge }`, com `reason` em `size`, `vertex` (fora de V ou
 * repetido) e `edge` (aresta violada).
 */
export function checkOrder({ vertices, edges }, order) {
  if (order.length !== vertices.length) return { ok: false, reason: 'size' };
  const seen = new Set();
  for (let i = 0; i < order.length; i += 1) {
    if (!vertices.includes(order[i]) || seen.has(order[i])) return { ok: false, reason: 'vertex', index: i };
    seen.add(order[i]);
  }
  const edge = edges.findIndex(([u, v]) => order.indexOf(u) > order.indexOf(v));
  return edge < 0 ? { ok: true } : { ok: false, reason: 'edge', edge };
}

/** A aresta que a ordem viola, olhando só as arestas (vértices ausentes passam despercebidos). */
export const violated = ({ edges }, order) => edges.findIndex(([u, v]) => {
  const [a, b] = [order.indexOf(u), order.indexOf(v)];
  return a >= 0 && b >= 0 && a > b;
});

/** O grafo com todas as arestas ao contrário. */
export const reversed = ({ vertices, edges }) => ({ vertices, edges: edges.map(([u, v]) => [v, u]) });
