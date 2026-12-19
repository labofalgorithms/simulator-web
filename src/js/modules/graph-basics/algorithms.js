import { tr } from '../../core/i18n.js';
import {
  DEGREES_CODE, DIRECTED_CODE, FAILURE_CODE, WALK_CODE,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

/** Desenhos usados como exemplo: posições em uma área de 400 × 260. */
export const LAYOUTS = {
  campus: {
    A: [50, 100], B: [200, 45], C: [340, 100], D: [145, 215], E: [315, 215],
  },
  directed: {
    A: [50, 90], B: [180, 45], C: [305, 90], D: [180, 215], E: [360, 215],
  },
  walk: {
    A: [45, 130], B: [135, 45], C: [270, 45], D: [355, 130], E: [270, 215], F: [135, 215],
  },
};

const edges = (text) => text.split(' ').map((token) => [token[0], token[1]]);

export const CAMPUS = { vertices: ['A', 'B', 'C', 'D', 'E'], edges: edges('AB AC BC BD CD CE DE'), pos: LAYOUTS.campus };
export const WALK_GRAPH = { vertices: ['A', 'B', 'C', 'D', 'E', 'F'], edges: edges('AB AF BC BF CD CF DE EF CE'), pos: LAYOUTS.walk };
export const ONE_WAY = { vertices: ['A', 'B', 'C', 'D', 'E'], edges: edges('AB AC BC CD DB CE'), pos: LAYOUTS.directed };

export const DEFAULT_DATA = {
  graus: CAMPUS,
  dirigido: ONE_WAY,
  percurso: { ...WALK_GRAPH, seq: ['A', 'B', 'F', 'C', 'B'] },
  // Os enlaces CE e DE (índices 5 e 6) fora do ar, de A até E.
  falha: { ...CAMPUS, down: [5, 6], from: 'A', to: 'E' },
};

const ANATOMY = tr('Anatomia do grafo', 'Anatomy of a graph');
const WALKS = tr('Percursos', 'Walks');
const CONNECTIVITY = tr('Conectividade', 'Connectivity');

export const algorithms = [
  {
    id: 'graus', number: '01', group: ANATOMY, menuLabel: tr('Ordem, tamanho e graus', 'Order, size and degrees'),
    title: tr('Ordem, tamanho e graus', 'Order, size and degrees'),
    description: tr('Um grafo G = (V, E) é um conjunto de vértices ligados por arestas. A ordem é a quantidade de vértices, o tamanho é a quantidade de arestas e o grau de um vértice conta as pontas de aresta que chegam nele. A soma dos graus é o dobro do número de arestas.', 'A graph G = (V, E) is a set of vertices joined by edges. The order is the number of vertices, the size is the number of edges and the degree of a vertex counts the edge ends that touch it. The sum of the degrees is twice the number of edges.'),
    interaction: tr('Clique em um vértice para ver os adjacentes e as arestas incidentes. Experimente os exemplos com arestas paralelas e laços, ou digite o seu grafo.', 'Click a vertex to see its neighbors and incident edges. Try the examples with parallel edges and loops, or type your own graph.'),
    complexity: { time: 'O(n + m)', space: 'O(n)', note: tr('Zerar e somar os contadores custa n voltas cada, e contar as arestas custa m. A memória extra é um contador por vértice.', 'Resetting and adding up the counters takes n turns each, and counting the edges takes m. The extra memory is one counter per vertex.') },
    pseudocode: DEGREES_CODE,
  },
  {
    id: 'dirigido', number: '02', group: ANATOMY, menuLabel: tr('Entrada e saída (dirigido)', 'In and out (directed)'),
    title: tr('Grafo dirigido: entrada e saída', 'Directed graph: in-degree and out-degree'),
    description: tr('Em um grafo dirigido, cada arco (u, w) tem origem u e destino w. O grau de saída de um vértice conta os arcos que saem dele, e o grau de entrada, os que chegam. As duas somas são iguais ao número de arcos.', 'In a directed graph, each arc (u, w) has a tail u and a head w. The out-degree of a vertex counts the arcs leaving it, and the in-degree the arcs arriving. Both sums equal the number of arcs.'),
    interaction: tr('Clique em um vértice para ver para onde ele vai e de onde se chega nele. Inverta um arco no texto e veja as contagens mudarem.', 'Click a vertex to see where it goes and where it is reached from. Reverse an arc in the text and watch the counts change.'),
    complexity: { time: 'O(n + m)', space: 'O(n)', note: tr('Dois contadores por vértice e uma volta por arco.', 'Two counters per vertex and one turn per arc.') },
    pseudocode: DIRECTED_CODE,
  },
  {
    id: 'percurso', number: '03', group: WALKS, menuLabel: tr('Passeio, trilha, caminho e ciclo', 'Walk, trail, path and cycle'),
    title: tr('Passeio, trilha, caminho ou ciclo?', 'Walk, trail, path or cycle?'),
    description: tr('Um passeio é uma sequência de vértices em que cada par consecutivo é ligado por uma aresta. A trilha não repete arestas, o caminho não repete vértices, e o ciclo é uma trilha fechada que não repete os demais vértices.', 'A walk is a sequence of vertices in which each consecutive pair is joined by an edge. A trail repeats no edge, a path repeats no vertex, and a cycle is a closed trail that repeats no other vertex.'),
    interaction: tr('Clique nos vértices para montar a sequência, ou digite-a. Antes de executar, tente dizer a que classes ela pertence.', 'Click the vertices to build the sequence, or type it. Before running it, try to say which classes it belongs to.'),
    complexity: { time: 'O(k · m)', space: 'O(k)', note: tr('k é o tamanho da sequência: para cada trecho, procura-se a aresta entre as m do grafo. Com uma matriz de adjacência, a procura custaria O(1).', 'k is the length of the sequence: for each leg, the edge is searched among the m edges of the graph. With an adjacency matrix, the search would cost O(1).') },
    pseudocode: WALK_CODE,
  },
  {
    id: 'falha', number: '04', group: CONNECTIVITY, menuLabel: tr('Falha de enlaces', 'Link failures'),
    title: tr('Falha de enlaces e componentes', 'Link failures and components'),
    description: tr('Um grafo não dirigido é conexo quando há um caminho entre qualquer par de vértices. Ao remover enlaces, a rede pode se partir em componentes: conjuntos de vértices que só se alcançam entre si.', 'An undirected graph is connected when there is a path between every pair of vertices. Removing links can break the network into components: sets of vertices that can only reach each other.'),
    interaction: tr('Clique no × de um enlace (ou nos botões de enlaces) para derrubá-lo ou religá-lo, e escolha a origem e o destino.', 'Click the × on a link (or the link buttons) to switch it off or on, and choose the source and the target.'),
    complexity: { time: 'O(f · (n + m))', space: 'O(n + m)', note: tr('A cada uma das f falhas as componentes são recalculadas, o que uma busca no grafo faz em O(n + m).', 'After each of the f failures the components are computed again, which a graph search does in O(n + m).') },
    pseudocode: FAILURE_CODE,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
