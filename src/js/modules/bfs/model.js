// Grafos da Busca em Largura. Os vértices têm rótulos curtos (A, B, R1, R8...) e os grafos são simples.
// Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

import { edgeText, readNotation } from '../graph-basics/graph.js';

export const MAX_VERTICES = 10;
export const MAX_EDGES = 16;
export const MAX_ROUTES = 40;
export const LABEL = /^[A-Z]\d{0,2}$/;

/** Ordem alfabética, com R2 antes de R10. */
export const compareVertex = (a, b) => (a[0] === b[0] ? Number(a.slice(1) || 0) - Number(b.slice(1) || 0) : a.localeCompare(b));

/** O índice da aresta que leva de `u` a `v` (sem direção, vale nos dois sentidos), ou -1. */
export const edgeIndex = (edges, directed, u, v) => edges.findIndex(([a, b]) => (a === u && b === v) || (!directed && a === v && b === u));

/**
 * Lê "{R1, R2} {R1, R3} R9" (não dirigido) ou "(R1, R2) R9" (dirigido), com o peso como terceiro valor.
 * Devolve `{ graph }` ou `{ error }`, com `error` em `format`, `brackets`, `loop`, `repeated`, `vertices`
 * ou `edges`.
 */
export function readGraph(text, directed) {
  const { vertices, edges, error } = readNotation(text, directed, LABEL);
  if (error) return { error };
  if (edges.some(([u, v]) => u === v)) return { error: 'loop' };
  if (edges.some(([u, v], i) => edgeIndex(edges, directed, u, v) !== i)) return { error: 'repeated' };
  if (vertices.size > MAX_VERTICES) return { error: 'vertices' };
  if (edges.length > MAX_EDGES) return { error: 'edges' };
  return { graph: { vertices: [...vertices].sort(compareVertex), edges } };
}

export function formatGraph({ vertices, edges, directed }) {
  const used = new Set(edges.flatMap(([u, v]) => [u, v]));
  return [...edges.map((edge) => edgeText(edge, directed)), ...vertices.filter((v) => !used.has(v))].join(' ');
}

/** Listas de adjacência com os vizinhos em ordem alfabética. */
export function adjacency({ vertices, edges }, directed) {
  const adj = Object.fromEntries(vertices.map((v) => [v, []]));
  for (const [u, v] of edges) {
    adj[u].push(v);
    if (!directed) adj[v].push(u);
  }
  vertices.forEach((v) => adj[v].sort(compareVertex));
  return adj;
}

/** A busca em largura, sem passos: ordem de visita, distâncias (`null` é ∞) e predecessores. */
export function bfs(graph, s, directed) {
  const adj = adjacency(graph, directed);
  const dist = Object.fromEntries(graph.vertices.map((v) => [v, null]));
  const parent = { ...dist };
  dist[s] = 0;
  const queue = [s];
  for (let head = 0; head < queue.length; head += 1) {
    const u = queue[head];
    for (const v of adj[u]) {
      if (dist[v] !== null) continue;
      dist[v] = dist[u] + 1;
      parent[v] = u;
      queue.push(v);
    }
  }
  return { order: queue, dist, parent };
}

/** O caminho de `s` até `t` pelos predecessores; lista vazia quando `t` não é alcançável. */
export function pathTo({ dist, parent }, t) {
  if (dist[t] === null) return [];
  const path = [];
  for (let v = t; v !== null; v = parent[v]) path.push(v);
  return path.reverse();
}

export const routeTime = ({ edges }, directed, path) => path.slice(1)
  .reduce((total, v, i) => total + (edges[edgeIndex(edges, directed, path[i], v)][2] ?? 1), 0);

/** Todas as rotas sem vértice repetido de `s` a `t`, da mais rápida para a mais lenta. */
export function simpleRoutes(graph, s, t, directed = false) {
  const adj = adjacency(graph, directed);
  const routes = [];
  const walk = (path) => {
    const u = path.at(-1);
    if (u === t) { routes.push(path); return; }
    for (const v of adj[u]) if (!path.includes(v)) walk([...path, v]);
  };
  walk([s]);
  return routes
    .map((path) => ({ path, time: routeTime(graph, directed, path) }))
    .sort((a, b) => a.time - b.time || a.path.length - b.path.length)
    .slice(0, MAX_ROUTES)
    .map(({ path }) => path);
}
