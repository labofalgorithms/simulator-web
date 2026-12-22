// Entrada de grafos usada por Busca em Largura e Busca em Profundidade: o sorteio e as mensagens de erro
// da notação {u, v} e (u, v).

import { MAX_EDGES, MAX_VERTICES, edgeIndex } from '../bfs/model.js';
import { tr } from '../../core/i18n.js';

export function randomGraph(directed, weighted) {
  const n = 6 + Math.floor(Math.random() * 3);
  const vertices = [...'ABCDEFGH'.slice(0, n)];
  const edges = [];
  const add = (a, b) => { if (a !== b && edgeIndex(edges, false, a, b) < 0) edges.push([a, b]); };
  // Uma árvore geradora garante o grafo conexo; depois vêm algumas arestas, que criam ciclos.
  for (let i = 1; i < n; i += 1) add(vertices[Math.floor(Math.random() * i)], vertices[i]);
  const extra = 2 + Math.floor(Math.random() * 3);
  for (let tries = 0; tries < 200 && edges.length < n - 1 + extra; tries += 1) {
    add(vertices[Math.floor(Math.random() * n)], vertices[Math.floor(Math.random() * n)]);
  }
  return {
    vertices,
    edges: weighted ? edges.map(([u, v]) => [u, v, 1 + Math.floor(Math.random() * 9)]) : edges,
    directed,
  };
}

export const ERRORS = {
  format: (directed) => (directed
    ? tr('Use arcos como (R1, R2) (R1, R3).', 'Use arcs like (R1, R2) (R1, R3).')
    : tr('Use arestas como {R1, R2} {R1, R3}.', 'Use edges like {R1, R2} {R1, R3}.')),
  brackets: (directed) => (directed
    ? tr('Grafo dirigido: escreva cada arco com parênteses, como (R1, R2).', 'Directed graph: write each arc with parentheses, like (R1, R2).')
    : tr('Grafo não dirigido: escreva cada aresta com chaves, como {R1, R2}.', 'Undirected graph: write each edge with braces, like {R1, R2}.')),
  loop: (directed) => (directed
    ? tr('Grafo simples: não use laços como (A, A).', 'Simple graph: do not use self-loops like (A, A).')
    : tr('Grafo simples: não use laços como {A, A}.', 'Simple graph: do not use self-loops like {A, A}.')),
  repeated: (directed) => (directed
    ? tr('Há um arco repetido.', 'There is a repeated arc.')
    : tr('Há uma aresta repetida. {A, B} e {B, A} são a mesma.', 'There is a repeated edge. {A, B} and {B, A} are the same.')),
  vertices: () => tr(`Use no máximo ${MAX_VERTICES} vértices.`, `Use at most ${MAX_VERTICES} vertices.`),
  edges: () => tr(`Use no máximo ${MAX_EDGES} arestas.`, `Use at most ${MAX_EDGES} edges.`),
};
