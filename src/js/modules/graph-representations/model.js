// As representações de um grafo simples (sem laços nem arestas repetidas), sem DOM. A leitura do texto
// vem de Fundamentos de Grafos.
import { NAMES, parseGraph } from '../graph-basics/graph.js';

export const MAX_EDGES = 16;
export const STRUCTURES = ['matriz', 'lista', 'arestas'];

/** A ordem importa só no grafo dirigido: sem direção, AB e BA são a mesma aresta. */
export const edgeKey = ([u, v], directed) => (directed || u < v ? `${u}${v}` : `${v}${u}`);

export function uniqueEdges(edges, directed) {
  const seen = new Set();
  return edges.filter((edge) => {
    const key = edgeKey(edge, directed);
    if (edge[0] === edge[1] || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const isWeighted = (edges) => edges.some((edge) => edge.length > 2);

/** Listas de adjacência: `{ A: [{ to: 'B', w: 4 }], ... }`, na ordem em que as arestas entram. */
export function adjacency({ vertices, edges }, directed) {
  const lists = Object.fromEntries(vertices.map((v) => [v, []]));
  for (const [u, v, w] of uniqueEdges(edges, directed)) {
    lists[u].push({ to: v, w });
    if (!directed) lists[v].push({ to: u, w });
  }
  return lists;
}

/** Células preenchidas da matriz de adjacência: `{ 'A:B': 1 }` (ou o peso). */
export function matrixCells({ edges }, directed) {
  const cells = {};
  const weighted = isWeighted(edges);
  for (const [u, v, w] of uniqueEdges(edges, directed)) {
    const value = weighted ? w ?? 1 : 1;
    cells[`${u}:${v}`] = value;
    if (!directed) cells[`${v}:${u}`] = value;
  }
  return cells;
}

/** Máximo de arestas de um grafo simples sem laços. */
export const maxEdges = (n, directed) => (directed ? n * (n - 1) : (n * (n - 1)) / 2);

/**
 * Lê o texto do editor. Devolve `{ graph }` ou `{ error }`, com `error` em um destes casos:
 * 'format', 'brackets', 'loop', 'repeated' ou 'size'.
 */
export function readGraph(text, directed) {
  const { graph, error } = parseGraph(text, directed);
  if (error) return { error };
  if (graph.edges.some(([u, v]) => u === v)) return { error: 'loop' };
  if (uniqueEdges(graph.edges, directed).length < graph.edges.length) return { error: 'repeated' };
  if (graph.edges.length > MAX_EDGES) return { error: 'size' };
  return { graph };
}

export { NAMES };
