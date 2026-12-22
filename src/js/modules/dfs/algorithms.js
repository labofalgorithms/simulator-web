import { tr } from '../../core/i18n.js';
import { compareVertex, readGraph } from '../bfs/model.js';
import {
  FOREST, ITERATIVE, LATE_MARK, PATH, RECURSIVE,
} from './pseudocode.js';
import { BUILDERS, STACK_LIMIT, SUMMARY_CODE } from './steps.js';

/** Monta um grafo com o desenho dado (área de 400 × 260). */
const drawn = (text, pos, directed = false) => ({
  ...readGraph(text, directed).graph, ...(pos ? { pos } : {}), directed,
});

const NET_POS = {
  A: [35, 145], B: [137, 70], C: [137, 222], D: [233, 35], E: [322, 35], F: [233, 133], G: [365, 176],
};
const NET_EDGES = '{A, B} {A, C} {B, D} {B, F} {C, G} {D, E} {E, G} {F, G}';
/** A rede de sete instalações do material. */
export const NETWORK = drawn(NET_EDGES, NET_POS);
/** A mesma rede sem os três enlaces que chegam a G. */
export const NETWORK_CUT = drawn('{A, B} {A, C} {B, D} {B, F} {D, E} G', NET_POS);

export const DIGRAPH = drawn('(A, B) (A, C) (B, D) (C, D) (D, E) (E, B) (F, A)', {
  F: [30, 40], A: [70, 135], B: [170, 55], C: [170, 215], D: [275, 135], E: [370, 55],
}, true);
export const TREE = drawn('{A, B} {A, C} {B, D} {B, E} {C, F}', {
  A: [200, 35], B: [110, 125], C: [290, 125], D: [55, 220], E: [165, 220], F: [335, 220],
});
export const ROUTING = drawn('{S, A} {S, B} {A, C} {A, D} {B, D} {C, T} {D, T} {C, D}', {
  S: [35, 130], A: [145, 40], B: [145, 220], C: [255, 40], D: [255, 220], T: [365, 130],
});
export const RING = drawn('{A, B} {B, C} {C, D} {D, E} {E, F} {A, F}', {
  A: [200, 35], B: [330, 85], C: [330, 185], D: [200, 230], E: [70, 185], F: [70, 85],
});
export const PIECES = drawn('{A, B} {B, C} {A, C} {D, E} F', {
  A: [45, 70], B: [145, 70], C: [95, 185], D: [235, 70], E: [235, 190], F: [345, 130],
});
export const TRIANGLE = drawn('{A, B} {A, C} {B, C}', { A: [60, 190], B: [200, 55], C: [340, 190] });
export const DIAMOND = drawn('(A, B) (A, C) (B, D) (C, D) (D, E)', {
  A: [35, 130], B: [140, 50], C: [140, 210], D: [255, 130], E: [365, 130],
}, true);

const network = (extra = {}) => ({ ...NETWORK, s: 'A', ...extra });
/** Na varredura completa as falhas são enlaces desligados do mesmo desenho (índices em `edges`). */
const failures = (graph, pairs) => pairs.map(([a, b]) => graph.edges.findIndex(([u, v]) => u === a && v === b));

export const DEFAULT_DATA = {
  dfs: network(),
  iterativa: network(),
  caminho: network({ t: 'G' }),
  comparar: network({ t: 'G' }),
  ordem: network(),
  floresta: { ...NETWORK, down: failures(NETWORK, [['C', 'G'], ['E', 'G'], ['F', 'G']]) },
  marcar: network(),
};

export const sortVertices = (list) => [...list].sort(compareVertex);

const SEARCH = tr('Busca em profundidade', 'Depth-first search');
const ANALYSIS = tr('Comparações', 'Comparisons');
const LIMITS = tr('Alcance e erros', 'Reach and mistakes');

export const algorithms = [
  {
    id: 'dfs', number: '01', group: SEARCH, menuLabel: tr('DFS recursiva', 'Recursive DFS'),
    title: tr('Busca em profundidade recursiva (DFS)', 'Recursive depth-first search (DFS)'),
    description: tr('A DFS segue um vizinho não visitado até o fim e só então volta. Cada chamada fica na pilha; o vértice é branco antes de ser descoberto, cinza enquanto é explorado e preto quando termina. d é o instante de descoberta e f o de término.', 'DFS follows an unvisited neighbor all the way down and only then comes back. Each call stays on the stack; a vertex is white before being discovered, gray while being explored and black when done. d is the discovery time and f the finishing time.'),
    interaction: tr('Use os exemplos, digite o seu grafo ou clique em um vértice para torná-lo a origem. Os vizinhos são visitados em ordem alfabética.', 'Use the examples, type your own graph or click a vertex to make it the source. Neighbors are visited in alphabetical order.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Com listas de adjacência, cada vértice é descoberto no máximo uma vez e cada aresta é examinada até duas vezes. Com matriz, O(V²). Recursão muito profunda pode estourar a pilha.', 'With adjacency lists, each vertex is discovered at most once and each edge examined at most twice. With a matrix, O(V²). Very deep recursion may overflow the stack.') },
    pseudocode: RECURSIVE.code,
  },
  {
    id: 'iterativa', number: '02', group: SEARCH, menuLabel: tr('DFS com pilha', 'DFS with a stack'),
    title: tr('Busca em profundidade iterativa', 'Iterative depth-first search'),
    description: tr('A mesma busca sem recursão: uma pilha guarda o caminho em exploração e proximo[v] guarda o próximo vizinho a examinar. Empilhar equivale a chamar; desempilhar, a retornar.', 'The same search without recursion: a stack keeps the path being explored and next[v] keeps the next neighbor to examine. Pushing is calling; popping is returning.'),
    interaction: tr('Compare a pilha, os pais e os tempos com o simulador 01 no mesmo grafo: são iguais.', 'Compare the stack, the parents and the times with simulator 01 on the same graph: they are the same.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Com o índice proximo[v], cada vértice é empilhado uma única vez.', 'With the next[v] index, each vertex is pushed only once.') },
    pseudocode: ITERATIVE.code,
  },
  {
    id: 'caminho', number: '03', group: SEARCH, menuLabel: tr('Reconstruir o caminho', 'Rebuild the path'),
    title: tr('Reconstrução do caminho', 'Path reconstruction'),
    description: tr('Se t foi visitado, o vetor de pais dá uma rota: parte-se de t, sobe-se de pai em pai até s e inverte-se a lista. É uma rota viável, não necessariamente a mais curta.', 'If t was visited, the parent array gives a route: start at t, climb from parent to parent up to s and reverse the list. It is a feasible route, not necessarily the shortest.'),
    interaction: tr('Escolha origem e destino (ou clique no destino). Experimente um destino inalcançável.', 'Choose source and target (or click the target). Try an unreachable target.'),
    complexity: { time: 'O(V)', space: 'O(V)', note: tr('Só a reconstrução; a busca que preenche pai custa O(V + E).', 'Reconstruction only; the search that fills parent costs O(V + E).') },
    pseudocode: PATH.code,
  },
  {
    id: 'comparar', number: '04', group: ANALYSIS, menuLabel: 'DFS × BFS', summary: true,
    title: tr('DFS × BFS no mesmo grafo', 'DFS × BFS on the same graph'),
    description: tr('As duas buscas visitam a mesma região a partir de s, mas em outra ordem: a DFS usa pilha e vai fundo; a BFS usa fila e vai por níveis. Só a BFS garante a rota com menos arestas.', 'Both searches visit the same region from s, in a different order: DFS uses a stack and goes deep; BFS uses a queue and goes level by level. Only BFS guarantees the route with the fewest edges.'),
    interaction: tr('Escolha origem e destino e compare as árvores e as rotas.', 'Choose source and target and compare the trees and the routes.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('As duas têm o mesmo custo com listas de adjacência.', 'Both cost the same with adjacency lists.') },
    pseudocode: SUMMARY_CODE.comparar,
  },
  {
    id: 'ordem', number: '05', group: ANALYSIS, menuLabel: tr('Ordem dos vizinhos', 'Neighbor order'), summary: true,
    title: tr('Influência da ordem dos vizinhos', 'Effect of the neighbor order'),
    description: tr('A ordem em que os vizinhos são lidos decide por onde a DFS desce primeiro. Em um grafo com ciclo, ela muda os tempos, a ordem de descoberta e até a árvore; o conjunto alcançado não muda.', 'The order in which neighbors are read decides where DFS goes down first. In a graph with a cycle it changes the times, the discovery order and even the tree; the reached set does not change.'),
    interaction: tr('Compare o exemplo da árvore com um grafo com ciclo.', 'Compare the tree example with a graph with a cycle.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Ordenar as listas não faz parte do custo da busca.', 'Sorting the lists is not part of the search cost.') },
    pseudocode: SUMMARY_CODE.ordem,
  },
  {
    id: 'floresta', number: '06', group: LIMITS, menuLabel: tr('Falhas e floresta', 'Failures and forest'),
    title: tr('Falhas de enlaces e floresta de busca', 'Link failures and search forest'),
    description: tr('Uma DFS só visita o que é alcançável da origem. Reiniciando em cada vértice que sobrar branco, obtém-se uma floresta; sem direção, cada árvore é uma componente conexa.', 'A DFS only visits what is reachable from the source. Restarting at every vertex left white gives a forest; without direction, each tree is a connected component.'),
    interaction: tr('Clique no × de um enlace para derrubá-lo (e no + para religar) e veja quantas árvores aparecem.', 'Click the × on a link to take it down (and + to restore it) and see how many trees appear.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('A varredura completa continua linear: cada vértice é visitado uma vez no total.', 'The full scan is still linear: each vertex is visited once overall.') },
    pseudocode: FOREST.code,
  },
  {
    id: 'marcar', number: '07', group: LIMITS, menuLabel: tr('Marcar depois da recursão', 'Marking after recursion'),
    title: tr('Erro comum: marcar depois da recursão', 'Common mistake: marking after the recursion'),
    description: tr(`Se o vértice só é marcado depois de explorar os vizinhos, a busca volta para quem a chamou e não termina. Aqui ela é interrompida com ${STACK_LIMIT} chamadas abertas.`, `If a vertex is only marked after its neighbors are explored, the search goes back to its caller and never ends. Here it is stopped at ${STACK_LIMIT} open calls.`),
    interaction: tr('Compare o grafo com ciclo com o grafo dirigido sem ciclo, em que a busca termina mas repete trabalho.', 'Compare the graph with a cycle with the directed acyclic graph, where the search ends but repeats work.'),
    complexity: { time: tr('pode não terminar', 'may not end'), space: tr('sem limite', 'unbounded'), note: tr('Sem ciclo a busca termina, mas pode repetir o mesmo trecho muitas vezes.', 'With no cycle the search ends, but may repeat the same part many times.') },
    pseudocode: LATE_MARK.code,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
