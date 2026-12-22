import { tr } from '../../core/i18n.js';
import { readGraph } from './model.js';
import { BUILDERS, LINE_CODE, SUMMARY_CODE } from './steps.js';

/** Monta um grafo com o desenho dado (área de 400 × 260). */
const drawn = (text, pos) => ({ ...readGraph(text).graph, ...(pos ? { pos } : {}) });

/** O ciclo de `k` vértices, na ordem em que é percorrido. */
export function cycleGraph(k) {
  const vertices = [...'ABCDEFGH'.slice(0, k)];
  return { vertices, edges: vertices.map((v, i) => [v, vertices[(i + 1) % k]]), k };
}

export const CROSS = drawn('{A, X} {A, Y} {B, X} {B, Z} {C, Y}', {
  A: [100, 45], B: [100, 130], C: [100, 215], X: [300, 45], Y: [300, 130], Z: [300, 215],
});
const SIX_POS = {
  1: [100, 45], 2: [100, 130], 3: [100, 215], 4: [300, 45], 5: [300, 130], 6: [300, 215],
};
/** O exemplo numerado da BFS. */
export const SIX = drawn('{1, 4} {1, 5} {2, 5} {2, 6} {3, 4} {3, 6}', SIX_POS);
export const SQUARE = drawn('{A, B} {B, C} {C, D} {A, D}', {
  A: [100, 90], B: [300, 40], C: [300, 190], D: [100, 215],
});
export const TRIANGLE = drawn('{A, B} {A, C} {B, C} {C, D}', {
  A: [180, 45], B: [90, 195], C: [265, 195], D: [360, 195],
});
export const PARTS = drawn('{A, B} {C, D} {C, E} {D, E} F', {
  A: [40, 90], B: [130, 90], C: [230, 50], D: [180, 190], E: [280, 190], F: [360, 90],
});
/** Um quadrado com uma cauda: o exemplo da detecção de ciclos. */
export const KITE = drawn('{A, B} {B, C} {C, D} {A, D} {D, E}', {
  A: [50, 125], B: [160, 45], C: [270, 125], D: [160, 205], E: [350, 205],
});
export const TREE = drawn('{A, B} {B, C} {B, D}', {
  A: [60, 130], B: [180, 130], C: [310, 55], D: [310, 205],
});
export const DIAGONAL = drawn('{A, B} {B, C} {C, D} {A, D} {A, C}', {
  A: [90, 50], B: [310, 50], C: [310, 210], D: [90, 210],
});
/** A rede de conflitos entre seis serviços. */
export const SERVICES = drawn('{A, B} {A, D} {B, C} {C, F} {D, E} {E, F}', {
  A: [100, 45], B: [300, 45], C: [100, 130], D: [300, 130], E: [100, 215], F: [300, 215],
});
export const SERVICE_NAMES = {
  A: 'API', B: tr('Banco', 'Database'), C: 'Cache', D: tr('Fila', 'Queue'), E: tr('Monitor', 'Monitor'), F: 'Backup',
};
export const PAIRS = drawn('{A, B} {C, D}', {
  A: [80, 60], B: [80, 200], C: [320, 60], D: [320, 200],
});

/** U com os vértices dados; o resto fica em W. */
export const split = (graph, inU) => ({ ...graph, side: Object.fromEntries(graph.vertices.map((v) => [v, inU.includes(v) ? 0 : 1])) });

export const DEFAULT_DATA = {
  definicao: split(CROSS, ['A', 'B', 'C']),
  ciclos: cycleGraph(3),
  bfs: SIX,
  dfs: KITE,
  comparar: SQUARE,
  turnos: { ...SERVICES, novos: [['A', 'C']], names: SERVICE_NAMES },
  erros: PARTS,
};

const BIPARTITE = tr('Bipartição', 'Bipartiteness');
const CYCLES = tr('Ciclos', 'Cycles');
const PRACTICE = tr('PO e erros', 'OR and mistakes');

const LINEAR = tr('Com listas de adjacência: cada vértice é processado uma vez e cada aresta é examinada no máximo duas. O espaço é o vetor por vértice mais a fila ou a pilha.', 'With adjacency lists: each vertex is processed once and each edge is examined at most twice. The space is one array per vertex plus the queue or the stack.');

export const algorithms = [
  {
    id: 'definicao', number: '01', group: BIPARTITE, menuLabel: tr('Grafo bipartido', 'Bipartite graph'),
    title: tr('Grafo bipartido: dois conjuntos', 'Bipartite graph: two sets'),
    description: tr('G é bipartido quando V pode ser dividido em dois conjuntos disjuntos, U e W, de modo que toda aresta tenha um extremo em U e o outro em W.', 'G is bipartite when V can be split into two disjoint sets, U and W, so that every edge has one endpoint in U and the other in W.'),
    interaction: tr('Clique em um vértice para trocá-lo de lado e confira a partição de novo.', 'Click a vertex to move it to the other side and check the partition again.'),
    complexity: { time: 'O(E)', space: 'O(V)', note: tr('Conferir uma partição dada custa uma passada pelas arestas. Achar uma é o trabalho da BFS.', 'Checking a given partition costs one pass over the edges. Finding one is the job of BFS.') },
    pseudocode: LINE_CODE.definicao,
  },
  {
    id: 'ciclos', number: '02', group: BIPARTITE, menuLabel: tr('Ciclo par e ímpar', 'Even and odd cycles'),
    title: tr('Ciclos pares e ímpares', 'Even and odd cycles'),
    description: tr('Um grafo é bipartido se, e somente se, não tem ciclo de comprimento ímpar. Ao percorrer um ciclo os lados se alternam, e só um número par de arestas volta ao lado inicial.', 'A graph is bipartite if, and only if, it has no cycle of odd length. Along a cycle the sides alternate, and only an even number of edges gets back to the starting side.'),
    interaction: tr('Mude o comprimento do ciclo e veja quando a última aresta entra em conflito.', 'Change the length of the cycle and see when the last edge causes a conflict.'),
    complexity: { time: 'O(k)', space: 'O(k)', note: tr('k é o número de arestas do ciclo.', 'k is the number of edges of the cycle.') },
    pseudocode: LINE_CODE.ciclos,
  },
  {
    id: 'bfs', number: '03', group: BIPARTITE, menuLabel: tr('2-coloração com BFS', '2-coloring with BFS'),
    title: tr('Bipartição com BFS: a 2-coloração', 'Bipartiteness with BFS: 2-coloring'),
    description: tr('Cada vértice recebe a cor oposta à de quem o descobriu (−1 é "sem cor"). Se uma aresta ligar duas cores iguais, o grafo não é bipartido. A busca reinicia em cada componente.', 'Each vertex gets the color opposite to that of whoever discovered it (−1 is "no color"). If an edge joins two equal colors, the graph is not bipartite. The search restarts in each component.'),
    interaction: tr('Acompanhe a fila e o vetor cor[]. Teste o triângulo e o grafo desconexo.', 'Follow the queue and the color[] array. Try the triangle and the disconnected graph.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: LINEAR },
    pseudocode: LINE_CODE.bfs,
  },
  {
    id: 'dfs', number: '04', group: CYCLES, menuLabel: tr('Detectar ciclo com DFS', 'Detect a cycle with DFS'),
    title: tr('Detecção de ciclos com DFS e vértice pai', 'Cycle detection with DFS and the parent vertex'),
    description: tr('Um vizinho já visitado que não é o pai revela um ciclo. O pai precisa ser ignorado porque a mesma aresta aparece nas duas listas de adjacência.', 'A visited neighbor that is not the parent reveals a cycle. The parent must be ignored because the same edge appears in both adjacency lists.'),
    interaction: tr('Observe a pilha de chamadas e o momento em que a aresta para o pai é ignorada.', 'Watch the call stack and the moment the edge to the parent is ignored.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('A pilha de chamadas pode chegar a V quadros; em grafos muito fundos, uma DFS iterativa evita o estouro.', 'The call stack can reach V frames; on very deep graphs an iterative DFS avoids the overflow.') },
    pseudocode: LINE_CODE.dfs,
  },
  {
    id: 'comparar', number: '05', group: CYCLES, menuLabel: tr('Bipartido × ciclo', 'Bipartite × cycle'), summary: true,
    title: tr('Duas perguntas estruturais', 'Two structural questions'),
    description: tr('"É bipartido?" e "tem ciclo?" são testes independentes. Uma árvore é bipartida; um grafo bipartido pode ter ciclos, desde que sejam pares.', '"Is it bipartite?" and "does it have a cycle?" are independent tests. A tree is bipartite; a bipartite graph may have cycles, as long as they are even.'),
    interaction: tr('Compare a árvore, o quadrado, o quadrado com diagonal e o triângulo.', 'Compare the tree, the square, the square with a diagonal and the triangle.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Cada teste é uma busca no grafo inteiro.', 'Each test is one search over the whole graph.') },
    pseudocode: SUMMARY_CODE.comparar,
  },
  {
    id: 'turnos', number: '06', group: PRACTICE, menuLabel: tr('Dois turnos', 'Two shifts'),
    title: tr('PO: manutenção em dois turnos', 'OR: maintenance in two shifts'),
    description: tr('Serviços em conflito não podem entrar em manutenção no mesmo turno. Há uma divisão em dois turnos exatamente quando o grafo de conflitos é bipartido.', 'Conflicting services cannot be maintained in the same shift. A split into two shifts exists exactly when the conflict graph is bipartite.'),
    interaction: tr('Clique em dois serviços para acrescentar um conflito, ou digite os novos conflitos.', 'Click two services to add a conflict, or type the new conflicts.'),
    complexity: { time: 'O(q·(V + E))', space: 'O(V)', note: tr('q é o número de conflitos novos; a 2-coloração só é refeita quando um deles cai dentro de um turno.', 'q is the number of new conflicts; the 2-coloring is only redone when one of them falls inside a shift.') },
    pseudocode: LINE_CODE.turnos,
  },
  {
    id: 'erros', number: '07', group: PRACTICE, menuLabel: tr('Erros frequentes', 'Common mistakes'), summary: true,
    title: tr('Erros frequentes', 'Common mistakes'),
    description: tr('Testar só a primeira componente, tratar qualquer ciclo como ciclo ímpar, colorir ao retirar da fila e contar a aresta para o pai como ciclo.', 'Testing only the first component, treating any cycle as an odd one, coloring on dequeue and counting the edge to the parent as a cycle.'),
    interaction: tr('Troque de grafo para ver em quais casos cada erro passa despercebido.', 'Change the graph to see where each mistake goes unnoticed.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Os erros não mudam a ordem do custo, só o resultado ou o trabalho repetido.', 'The mistakes do not change the order of the cost, only the result or the repeated work.') },
    pseudocode: SUMMARY_CODE.erros,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
