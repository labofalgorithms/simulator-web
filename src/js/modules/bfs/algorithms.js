import { tr } from '../../core/i18n.js';
import { compareVertex, readGraph } from './model.js';
import {
  BFS, LATE_MARK, METRICS, PATH, TIME,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

/** Monta um grafo com o desenho dado (área de 400 × 260). */
const drawn = (text, pos) => ({ ...readGraph(text, false).graph, ...(pos ? { pos } : {}) });

const ROUTER_POS = {
  R1: [30, 120], R2: [112, 62], R3: [112, 188], R4: [194, 30], R5: [194, 110], R6: [194, 200], R7: [288, 130], R8: [370, 130], R9: [360, 40],
};
const ROUTER_EDGES = '{R1, R2} {R1, R3} {R2, R4} {R2, R5} {R3, R6} {R4, R5} {R4, R7} {R6, R7} {R7, R8}';
export const ROUTERS = drawn(ROUTER_EDGES, ROUTER_POS);
export const ROUTERS_ISOLATED = drawn(`${ROUTER_EDGES} R9`, ROUTER_POS);

export const VISIT_ORDER = drawn('{B, M} {B, U} {B, Z} {M, X} {X, A} {U, R} {U, T} {R, J}', {
  B: [125, 30], M: [40, 95], U: [200, 95], Z: [350, 95], X: [40, 165], R: [160, 165], T: [260, 165], A: [40, 232], J: [160, 232],
});
export const LEVELS = drawn('{A, B} {A, C} {B, D} {B, E} {C, E} {C, F} {E, G}', {
  A: [30, 130], B: [130, 70], C: [130, 190], D: [250, 35], E: [250, 130], F: [250, 225], G: [370, 130],
});
export const TREE = drawn('{A, B} {A, C} {B, C} {B, D} {C, E}', {
  A: [50, 130], B: [200, 55], C: [200, 205], D: [345, 55], E: [345, 205],
});
export const ROUTING = drawn('{S, A} {S, B} {A, C} {A, D} {B, D} {C, T} {D, T} {C, D}', {
  S: [35, 130], A: [145, 40], B: [145, 220], C: [255, 40], D: [255, 220], T: [365, 130],
});
export const DETOUR = drawn('{A, B, 2} {B, C, 2} {A, C, 10}', { A: [60, 190], B: [200, 55], C: [340, 190] });
export const ROUTING_TIMES = drawn('{S, A, 9} {S, B, 2} {A, C, 8} {A, D, 3} {B, D, 2} {C, T, 9} {D, T, 3} {C, D, 1}', ROUTING.pos);

export const DEFAULT_DATA = {
  bfs: { ...ROUTERS, directed: false, s: 'R1' },
  caminho: {
    ...ROUTERS, directed: false, s: 'R1', t: 'R8',
  },
  metricas: { ...ROUTERS_ISOLATED, directed: false, s: 'R1' },
  marcar: { ...ROUTERS, directed: false, s: 'R1' },
  custo: {
    ...DETOUR, directed: false, s: 'A', t: 'C', route: 'A>B>C',
  },
};

export const sortVertices = (list) => [...list].sort(compareVertex);

const SEARCH = tr('Busca em largura', 'Breadth-first search');
const LIMITS = tr('Erros e limites', 'Mistakes and limits');

export const algorithms = [
  {
    id: 'bfs', number: '01', group: SEARCH, menuLabel: tr('Busca em largura', 'Breadth-first search'),
    title: tr('Busca em largura (BFS)', 'Breadth-first search (BFS)'),
    description: tr('A partir da origem s, a BFS explora o grafo por níveis com uma fila: descobrir é marcar e enfileirar; processar é retirar da fila e examinar os vizinhos. Cada descoberta grava a distância e o predecessor.', 'Starting at the source s, BFS explores the graph level by level with a queue: to discover is to mark and enqueue; to process is to dequeue and examine the neighbors. Each discovery records the distance and the predecessor.'),
    interaction: tr('Use os exemplos, digite o seu grafo ou clique em um vértice para torná-lo a origem. Os vizinhos são visitados em ordem alfabética.', 'Use the examples, type your own graph or click a vertex to make it the source. Neighbors are visited in alphabetical order.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Com listas de adjacência, cada vértice entra na fila no máximo uma vez e cada aresta é examinada até duas vezes. Com matriz de adjacência, o pior caso é O(V²).', 'With adjacency lists, each vertex enters the queue at most once and each edge is examined at most twice. With an adjacency matrix, the worst case is O(V²).') },
    pseudocode: BFS.code,
  },
  {
    id: 'caminho', number: '02', group: SEARCH, menuLabel: tr('Reconstruir o caminho', 'Rebuild the path'),
    title: tr('Reconstrução do caminho', 'Path reconstruction'),
    description: tr('Depois da busca, o caminho mínimo sai do vetor de predecessores: parte-se do destino t, segue-se pai[v] até a origem e inverte-se a lista. Serve, por exemplo, para rotear com o menor número de conexões.', 'After the search, the shortest path comes out of the predecessor array: start at the target t, follow parent[v] back to the source and reverse the list. It routes, for example, with the fewest connections.'),
    interaction: tr('Escolha origem e destino (ou clique no destino). Experimente origem igual ao destino e um destino inalcançável.', 'Choose source and target (or click the target). Try source equal to target and an unreachable target.'),
    complexity: { time: 'O(V)', space: 'O(V)', note: tr('Só a reconstrução; a busca que preenche pai custa O(V + E).', 'Reconstruction only; the search that fills parent costs O(V + E).') },
    pseudocode: PATH.code,
  },
  {
    id: 'metricas', number: '03', group: SEARCH, menuLabel: tr('Alcance e distância', 'Reach and distance'),
    title: tr('Alcance e maior distância', 'Reach and largest distance'),
    description: tr('O vetor dist responde duas perguntas sobre a rede: quantos vértices a origem alcança (dist diferente de ∞) e qual é o mais distante deles, em número de conexões.', 'The dist array answers two questions about the network: how many vertices the source reaches (dist other than ∞) and how far the farthest one is, in connections.'),
    interaction: tr('Mude a origem e compare a maior distância. Experimente a rede com um roteador isolado.', 'Change the source and compare the largest distance. Try the network with an isolated router.'),
    complexity: { time: 'O(V)', space: 'O(1)', note: tr('Uma passada pelo vetor dist, depois da busca.', 'One pass over the dist array, after the search.') },
    pseudocode: METRICS.code,
  },
  {
    id: 'marcar', number: '04', group: LIMITS, menuLabel: tr('Marcar tarde demais', 'Marking too late'),
    title: tr('Erro comum: marcar ao desenfileirar', 'Common mistake: marking on dequeue'),
    description: tr('Se o vértice só é marcado quando sai da fila, outro pode descobri-lo de novo enquanto ele espera. A fila ganha cópias, e a distância e o predecessor são sobrescritos por valores piores.', 'If a vertex is only marked when it leaves the queue, another one may discover it again while it waits. The queue gets copies, and the distance and the predecessor are overwritten with worse values.'),
    interaction: tr('Acompanhe a fila e a tabela e compare com o simulador 01 no mesmo grafo.', 'Watch the queue and the table and compare with simulator 01 on the same graph.'),
    complexity: { time: tr('pior que O(V + E)', 'worse than O(V + E)'), space: 'O(E)', note: tr('A fila pode chegar a O(E) entradas, e um vértice repetido tem a lista percorrida de novo.', 'The queue may reach O(E) entries, and a repeated vertex has its list scanned again.') },
    pseudocode: LATE_MARK.code,
  },
  {
    id: 'custo', number: '05', group: LIMITS, menuLabel: tr('Conexões ou tempo?', 'Connections or time?'),
    title: tr('Menor caminho não é menor custo', 'Fewest edges is not lowest cost'),
    description: tr('A BFS minimiza o número de conexões. Quando cada aresta tem um tempo diferente, a rota com menos saltos pode ser a mais lenta: compare a rota dela com outra.', 'BFS minimizes the number of connections. When each edge has a different time, the route with fewer hops may be the slowest: compare its route with another one.'),
    interaction: tr('Escolha origem, destino e a rota comparada. A lista vem ordenada da mais rápida para a mais lenta.', 'Choose source, target and the compared route. The list is ordered from the fastest to the slowest.'),
    complexity: { time: 'O(V)', space: 'O(1)', note: tr('É o custo de somar uma rota. Achar a de menor tempo exige um algoritmo para pesos, que fica para depois.', 'This is the cost of adding up one route. Finding the fastest one needs an algorithm for weights, which comes later.') },
    pseudocode: TIME.code,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
