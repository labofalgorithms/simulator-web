import { tr } from '../../core/i18n.js';
import { compareVertex, readGraph } from '../bfs/model.js';
import { COUNT, LABELING, LINKS, SINGLE } from './pseudocode.js';
import { BUILDERS, SUMMARY_CODE } from './steps.js';

/** Monta um grafo com o desenho dado (área de 400 × 260). */
const drawn = (text, pos) => ({ ...readGraph(text, false).graph, ...(pos ? { pos } : {}) });

const NET_POS = {
  A: [32, 60], B: [118, 60], C: [118, 190], D: [32, 190], E: [188, 60], F: [274, 60], G: [274, 190], H: [188, 190], I: [360, 125],
};
/** A rede de nove sensores do material. */
export const NETWORK = drawn('{A, B} {A, D} {B, C} {C, D} {E, F} {F, G} {G, H} I', NET_POS);
/** Componentes com os nomes intercalados: os rótulos não seguem a posição no desenho. */
export const MIXED = drawn('{A, F} {C, F} {B, D} {B, G} {D, G} E', {
  A: [40, 55], F: [110, 130], C: [40, 205], B: [200, 55], D: [160, 190], G: [255, 165], E: [350, 100],
});
export const ISOLATED = drawn('A B C', { A: [70, 130], B: [200, 130], C: [330, 130] });
export const LINE = drawn('{A, B} {B, C}', { A: [70, 130], B: [200, 130], C: [330, 130] });
export const EMPTY = { vertices: [], edges: [] };

export const DEFAULT_DATA = {
  relacao: { ...NETWORK, u: 'A', v: 'C', w: 'D' },
  busca: { ...NETWORK, s: 'A' },
  contar: NETWORK,
  rotular: NETWORK,
  comparar: NETWORK,
  enlaces: { ...NETWORK, novos: [['B', 'E'], ['G', 'I']] },
  erros: NETWORK,
};

export const sortVertices = (list) => [...list].sort(compareVertex);

const CONCEPT = tr('Conectividade', 'Connectivity');
const ALGORITHM = tr('Algoritmo', 'Algorithm');
const PRACTICE = tr('Rede e erros', 'Network and mistakes');

const LINEAR = tr('Com listas de adjacência: o laço externo é O(V), cada vértice entra uma vez na fila e cada aresta é examinada duas vezes. Com matriz, O(V²).', 'With adjacency lists: the outer loop is O(V), each vertex enters the queue once and each edge is examined twice. With a matrix, O(V²).');

export const algorithms = [
  {
    id: 'relacao', number: '01', group: CONCEPT, menuLabel: tr('Alcançabilidade', 'Reachability'), summary: true,
    title: tr('Alcançabilidade é uma relação de equivalência', 'Reachability is an equivalence relation'),
    description: tr('u alcança v quando há um caminho entre eles. Sem direção nas arestas, a relação é reflexiva, simétrica e transitiva, e por isso divide os vértices em classes: as componentes conexas.', 'u reaches v when there is a path between them. With no direction on the edges, the relation is reflexive, symmetric and transitive, so it splits the vertices into classes: the connected components.'),
    interaction: tr('Escolha u, v e w. Experimente vértices de regiões diferentes.', 'Choose u, v and w. Try vertices from different regions.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Cada caminho sai de uma busca.', 'Each path comes from one search.') },
    pseudocode: SUMMARY_CODE.relacao,
  },
  {
    id: 'busca', number: '02', group: CONCEPT, menuLabel: tr('Uma busca não basta', 'One search is not enough'),
    title: tr('Uma busca em um grafo desconexo', 'One search on a disconnected graph'),
    description: tr('Uma única busca só alcança a região da origem. Os demais vértices continuam sem visita, por mais que o grafo seja percorrido a partir dali.', 'A single search only reaches the region of its source. The other vertices stay unvisited, however far the search goes from there.'),
    interaction: tr('Clique em um vértice para torná-lo a origem e veja que região a busca cobre.', 'Click a vertex to make it the source and see which region the search covers.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Uma busca custa no máximo o grafo inteiro.', 'One search costs at most the whole graph.') },
    pseudocode: SINGLE.code,
  },
  {
    id: 'contar', number: '03', group: ALGORITHM, menuLabel: tr('Contar componentes', 'Count components'),
    title: tr('Contar as componentes conexas', 'Count the connected components'),
    description: tr('Percorre todos os vértices e começa uma busca em cada um que ainda não foi visitado. Cada busca iniciada é uma componente, então basta contá-las.', 'Scans every vertex and starts a search at each one not yet visited. Each search started is a component, so it is enough to count them.'),
    interaction: tr('Use os exemplos ou digite o seu grafo. O grafo vazio está entre os exemplos.', 'Use the examples or type your own graph. The empty graph is among the examples.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: LINEAR },
    pseudocode: COUNT.code,
  },
  {
    id: 'rotular', number: '04', group: ALGORITHM, menuLabel: tr('Rotular componentes', 'Label components'),
    title: tr('Rotular as componentes conexas', 'Label the connected components'),
    description: tr('O vetor rotulo[] substitui visitado[]: −1 é "não descoberto" e todos os vértices alcançados pela mesma busca recebem o mesmo identificador. Ao final, id é a quantidade de componentes.', 'The array label[] replaces visited[]: −1 means "not discovered" and every vertex reached by the same search gets the same identifier. At the end, id is the number of components.'),
    interaction: tr('Acompanhe a fila e o vetor. Os vizinhos são examinados em ordem alfabética.', 'Follow the queue and the array. Neighbors are examined in alphabetical order.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: LINEAR },
    pseudocode: LABELING.code,
  },
  {
    id: 'comparar', number: '05', group: ALGORITHM, menuLabel: 'BFS × DFS', summary: true,
    title: tr('BFS ou DFS: a mesma partição', 'BFS or DFS: the same partition'),
    description: tr('Qualquer uma das buscas serve dentro do laço externo. A ordem das descobertas e a floresta podem mudar; as componentes, não.', 'Either search works inside the outer loop. The discovery order and the forest may change; the components do not.'),
    interaction: tr('Compare os dois desenhos em um grafo com ciclo.', 'Compare the two drawings on a graph with a cycle.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('As duas têm o mesmo custo com listas de adjacência.', 'Both cost the same with adjacency lists.') },
    pseudocode: SUMMARY_CODE.comparar,
  },
  {
    id: 'enlaces', number: '06', group: PRACTICE, menuLabel: tr('Integrar a rede', 'Join the network'),
    title: tr('Efeito de novos enlaces', 'Effect of new links'),
    description: tr('Um enlace entre vértices com rótulos diferentes une duas regiões e reduz k em 1. Entre vértices com o mesmo rótulo, nada muda. Para conectar tudo são necessários pelo menos k − 1 enlaces.', 'A link between vertices with different labels merges two regions and reduces k by 1. Between vertices with the same label nothing changes. Connecting everything takes at least k − 1 links.'),
    interaction: tr('Clique em dois vértices para propor um enlace, ou digite os candidatos.', 'Click two vertices to propose a link, or type the candidates.'),
    complexity: { time: 'O(V + E + q·V)', space: 'O(V)', note: tr('q é o número de candidatos; renomear os rótulos custa O(V) por união.', 'q is the number of candidates; renaming labels costs O(V) per merge.') },
    pseudocode: LINKS.code,
  },
  {
    id: 'erros', number: '07', group: PRACTICE, menuLabel: tr('Erros de contagem', 'Counting mistakes'), summary: true,
    title: tr('Erros frequentes na contagem', 'Common counting mistakes'),
    description: tr('Três enganos que mudam o resultado: buscar uma única vez, incrementar k a cada vértice e esquecer os vértices isolados.', 'Three mistakes that change the result: searching only once, incrementing k for each vertex and forgetting isolated vertices.'),
    interaction: tr('Troque de grafo para ver em quais casos cada erro passa despercebido.', 'Change the graph to see where each mistake goes unnoticed.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Os erros não mudam o custo, só o resultado.', 'The mistakes do not change the cost, only the result.') },
    pseudocode: SUMMARY_CODE.erros,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
