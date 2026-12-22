// Bipartição e ciclos sem passos. Os vértices podem ser letras (A, B, R1) ou um dígito (0 a 9), como nos
// exemplos numéricos. Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

import { readNotation } from '../graph-basics/graph.js';
import {
  MAX_EDGES, MAX_VERTICES, adjacency, compareVertex, edgeIndex,
} from '../bfs/model.js';

// Grupo sem captura: `readNotation` usa o miolo da expressão dentro das próprias capturas.
export const LABEL = /^(?:[A-Z]\d{0,2}|\d)$/;

/** Como `readGraph` de `bfs/model.js`, aceitando também vértices numéricos. */
export function readGraph(text) {
  const { vertices, edges, error } = readNotation(text, false, LABEL);
  if (error) return { error };
  if (edges.some(([u, v]) => u === v)) return { error: 'loop' };
  if (edges.some(([u, v], i) => edgeIndex(edges, false, u, v) !== i)) return { error: 'repeated' };
  if (vertices.size > MAX_VERTICES) return { error: 'vertices' };
  if (edges.length > MAX_EDGES) return { error: 'edges' };
  return { graph: { vertices: [...vertices].sort(compareVertex), edges } };
}

/**
 * 2-coloração por BFS em todas as componentes. Para no primeiro conflito, em `conflict: [u, v]`.
 * `color` é −1 nos vértices não alcançados.
 */
export function twoColor(graph) {
  const adj = adjacency(graph, false);
  const color = Object.fromEntries(graph.vertices.map((v) => [v, -1]));
  const parent = Object.fromEntries(graph.vertices.map((v) => [v, null]));
  for (const s of graph.vertices) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    for (let head = 0; head < queue.length; head += 1) {
      const u = queue[head];
      for (const v of adj[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          parent[v] = u;
          queue.push(v);
        } else if (color[v] === color[u]) return { ok: false, color, parent, conflict: [u, v] };
      }
    }
  }
  return { ok: true, color, parent, conflict: null };
}

/** O ciclo que a aresta {u, v} fecha com a floresta de busca: sobe de u e de v até o ancestral comum. */
export function closedCycle(parent, u, v) {
  const up = (x) => {
    const path = [x];
    while (parent[path.at(-1)]) path.push(parent[path.at(-1)]);
    return path;
  };
  const left = up(u);
  const right = up(v);
  const meet = left.find((x) => right.includes(x));
  return [...left.slice(0, left.indexOf(meet) + 1), ...right.slice(0, right.indexOf(meet)).reverse()];
}

/** O primeiro ciclo que a DFS com vértice pai encontra, ou `null`. */
export function findCycle(graph) {
  const adj = adjacency(graph, false);
  const seen = new Set();
  const stack = [];
  const visit = (u, pai) => {
    seen.add(u);
    stack.push(u);
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        const found = visit(v, u);
        if (found) return found;
      } else if (v !== pai) return stack.slice(stack.indexOf(v));
    }
    stack.pop();
    return null;
  };
  for (const s of graph.vertices) {
    if (seen.has(s)) continue;
    const found = visit(s, null);
    if (found) return found;
  }
  return null;
}

/** Os índices das arestas de um ciclo dado pela lista de vértices. */
export const cycleEdges = (graph, cycle) => (cycle ?? []).map((u, i) => edgeIndex(graph.edges, false, u, cycle[(i + 1) % cycle.length]));

/** Coloração atribuída só na retirada da fila (o erro): quantas inserções a fila recebe. */
export function lateColoring(graph) {
  const adj = adjacency(graph, false);
  const color = {};
  let pushes = 0;
  for (const s of graph.vertices) {
    if (color[s] !== undefined) continue;
    const queue = [[s, 0]];
    pushes += 1;
    for (let head = 0; head < queue.length; head += 1) {
      const [u, c] = queue[head];
      if (color[u] !== undefined) continue;
      color[u] = c;
      for (const v of adj[u]) {
        if (color[v] === undefined) {
          queue.push([v, 1 - c]);
          pushes += 1;
        }
      }
    }
  }
  return { pushes };
}

/** O que cada erro frequente responde, ao lado das respostas certas. */
export function mistakes(graph) {
  const right = twoColor(graph);
  const cycle = findCycle(graph);
  // Só a primeira componente: a que contém o primeiro vértice.
  const adj = adjacency(graph, false);
  const first = new Set(graph.vertices.slice(0, 1));
  first.forEach((u) => adj[u].forEach((v) => first.add(v)));
  const part = {
    vertices: graph.vertices.filter((v) => first.has(v)),
    edges: graph.edges.filter(([u]) => first.has(u)),
  };
  return {
    bipartite: right.ok,
    cycle,
    first: { vertices: part.vertices, bipartite: twoColor(part).ok },
    anyCycle: !cycle,
    late: lateColoring(graph).pushes,
    parentEdge: graph.edges.length > 0,
  };
}
