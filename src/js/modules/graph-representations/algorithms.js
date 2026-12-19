import { tr } from '../../core/i18n.js';
import { isWeighted } from './model.js';
import {
  COSTS, INCIDENCE, INSERT, REMOVE, edgeListProgram, existsProgram, listProgram, matrixProgram, neighborsProgram,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

/** A rede logística dos slides: seis locais e oito vias, com o tempo de viagem em minutos (área de 400 × 260). */
export const LAYOUT = {
  A: [45, 130], B: [140, 45], C: [140, 215], D: [260, 45], E: [260, 215], F: [355, 130],
};

const arcs = (text) => text.split(' ').map((token) => [token[0], token[1], ...(token.length > 2 ? [Number(token.slice(3))] : [])]);

export const NETWORK = { vertices: ['A', 'B', 'C', 'D', 'E', 'F'], edges: arcs('AB AC BC BD CE DE DF EF'), pos: LAYOUT };
export const WEIGHTED_NETWORK = { ...NETWORK, edges: arcs('AB:4 AC:6 BC:2 BD:5 CE:3 DE:1 DF:7 EF:4') };

export const DEFAULT_DATA = {
  matriz: { ...NETWORK, directed: false },
  lista: { ...NETWORK, directed: false },
  arestas: { ...NETWORK, directed: true },
  incidencia: { ...NETWORK, directed: true },
  consultar: {
    ...NETWORK, directed: true, structure: 'matriz', u: 'A', v: 'F',
  },
  vizinhos: {
    ...NETWORK, directed: true, structure: 'lista', u: 'B',
  },
  inserir: {
    ...NETWORK, directed: true, u: 'A', v: 'D',
  },
  remover: {
    ...NETWORK, directed: true, u: 'B', v: 'D',
  },
  memoria: { V: 6, E: 8, directed: true },
};

/** Os dados do último passo a passo: o pseudocódigo e o custo mudam com a estrutura, o peso e a direção. */
const current = { ...DEFAULT_DATA };
const weighted = (id) => isWeighted(current[id].edges);

const EXISTS_COST = {
  matriz: ['O(1)', 'O(V²)'], lista: [tr('O(grau(u))', 'O(degree(u))'), 'O(V + E)'], arestas: ['O(E)', 'O(E)'],
};
const NEIGHBORS_COST = {
  matriz: ['O(V)', 'O(V²)'], lista: [tr('O(grau(u))', 'O(degree(u))'), 'O(V + E)'], arestas: ['O(E)', 'O(E)'],
};
const byStructure = (table, id, note) => {
  const [time, space] = table[current[id].structure];
  return { time, space, note };
};

const REPRESENTATIONS = tr('Representações', 'Representations');
const OPERATIONS = tr('Consultas e alterações', 'Queries and updates');
const COMPARISON = tr('Comparação', 'Comparison');

export const algorithms = [
  {
    id: 'matriz', number: '01', group: REPRESENTATIONS, menuLabel: tr('Matriz de adjacência', 'Adjacency matrix'),
    title: tr('Matriz de adjacência', 'Adjacency matrix'),
    description: tr('Uma matriz quadrada n × n, com n = |V|: M[u][v] guarda se há ligação de u para v. Sem direção, cada aresta preenche duas células e a matriz fica simétrica. Com peso, a célula guarda o valor e "–" marca a ausência.', 'A square n × n matrix, with n = |V|: M[u][v] records whether there is a connection from u to v. Without direction, each edge fills two cells and the matrix is symmetric. With weights, the cell holds the value and "–" marks absence.'),
    interaction: tr('Alterne entre dirigido e não dirigido, use o exemplo ponderado ou digite o seu grafo. Clique em um vértice para destacar a linha e a coluna.', 'Switch between directed and undirected, use the weighted example or type your own graph. Click a vertex to highlight its row and column.'),
    complexity: { time: 'O(V² + E)', space: 'O(V²)', note: tr('Criar a matriz custa V² e cada aresta custa O(1). A memória não depende do número de arestas.', 'Creating the matrix costs V² and each edge costs O(1). Memory does not depend on the number of edges.') },
    get pseudocode() { return matrixProgram(weighted('matriz')).code; },
  },
  {
    id: 'lista', number: '02', group: REPRESENTATIONS, menuLabel: tr('Lista de adjacência', 'Adjacency list'),
    title: tr('Lista de adjacência', 'Adjacency list'),
    description: tr('Cada vértice tem uma lista com os seus vizinhos imediatos. Em um grafo dirigido, só os destinos de saída; sem direção, cada extremo entra na lista do outro. Um vértice sem vizinhos tem uma lista vazia.', 'Each vertex has a list of its immediate neighbors. In a directed graph, only the outgoing destinations; without direction, each end goes into the list of the other. A vertex with no neighbors has an empty list.'),
    interaction: tr('Alterne a direção e veja quantos destinos são guardados. Clique em um vértice para destacar a sua lista.', 'Switch the direction and see how many entries are stored. Click a vertex to highlight its list.'),
    complexity: { time: 'O(V + E)', space: 'O(V + E)', note: tr('Uma lista vazia por vértice e uma ou duas inserções no fim por aresta.', 'One empty list per vertex and one or two appends per edge.') },
    get pseudocode() { return listProgram(weighted('lista')).code; },
  },
  {
    id: 'arestas', number: '03', group: REPRESENTATIONS, menuLabel: tr('Lista de arestas', 'Edge list'),
    title: tr('Lista de arestas', 'Edge list'),
    description: tr('Guarda diretamente os pares de vértices conectados, um registro por aresta. Um arco usa origem e destino; uma aresta não dirigida usa um par sem ordem, sem duplicar o registro.', 'Stores the connected vertex pairs directly, one record per edge. An arc uses tail and head; an undirected edge uses an unordered pair, without duplicating the record.'),
    interaction: tr('Compare a quantidade de registros com e sem direção, e experimente um vértice isolado.', 'Compare the number of records with and without direction, and try an isolated vertex.'),
    complexity: { time: 'O(E)', space: 'O(E)', note: tr('Uma inserção no fim por aresta. Vértices isolados precisam ser guardados à parte.', 'One append per edge. Isolated vertices have to be stored separately.') },
    get pseudocode() { return edgeListProgram(weighted('arestas')).code; },
  },
  {
    id: 'incidencia', number: '04', group: REPRESENTATIONS, menuLabel: tr('Matriz de incidência', 'Incidence matrix'),
    title: tr('Matriz de incidência (complementar)', 'Incidence matrix (complementary)'),
    description: tr('Uma matriz n × m em que as linhas são vértices e as colunas são arestas. Sem direção, os dois extremos recebem 1; em um arco, a origem recebe −1 e o destino, +1. Os pesos não aparecem.', 'An n × m matrix whose rows are vertices and whose columns are edges. Without direction, both ends get 1; in an arc, the tail gets −1 and the head +1. Weights are not shown.'),
    interaction: tr('Alterne a direção e confira: cada coluna soma 2 sem direção e zero com direção.', 'Switch the direction and check: each column adds up to 2 without direction and zero with it.'),
    complexity: { time: 'O(V · E)', space: 'O(V · E)', note: tr('O tempo é o de criar a matriz; cada aresta escreve só duas células.', 'The time is that of creating the matrix; each edge writes only two cells.') },
    pseudocode: INCIDENCE.code,
  },
  {
    id: 'consultar', number: '05', group: OPERATIONS, menuLabel: tr('Existe a aresta?', 'Does the edge exist?'),
    title: tr('Existe a aresta (u, v)?', 'Does edge (u, v) exist?'),
    description: tr('A mesma pergunta custa diferente em cada representação: a matriz olha uma célula, a lista de adjacência percorre os vizinhos de u e a lista de arestas pode examinar todos os registros.', 'The same question costs differently in each representation: the matrix looks at one cell, the adjacency list goes through the neighbors of u and the edge list may examine every record.'),
    interaction: tr('Escolha a estrutura, a origem u e o destino v. Repita a mesma pergunta nas três e compare as posições examinadas.', 'Choose the structure, the source u and the target v. Ask the same question in all three and compare the examined positions.'),
    get complexity() { return byStructure(EXISTS_COST, 'consultar', tr('Tempo da consulta e memória da estrutura escolhida. O grau de um grafo dirigido é o de saída.', 'Query time and memory of the chosen structure. In a directed graph, degree means out-degree.')); },
    get pseudocode() { return existsProgram(current.consultar.structure, current.consultar.directed, weighted('consultar')).code; },
  },
  {
    id: 'vizinhos', number: '06', group: OPERATIONS, menuLabel: tr('Listar vizinhos', 'List neighbors'),
    title: tr('Vizinhos de um vértice', 'Neighbors of a vertex'),
    description: tr('Listar para onde se vai a partir de u: a matriz percorre a linha inteira, a lista de adjacência já tem a resposta pronta e a lista de arestas precisa filtrar todos os registros. Vizinhos são só os imediatos, não tudo o que se alcança por caminhos.', 'Listing where one can go from u: the matrix scans the whole row, the adjacency list already has the answer and the edge list must filter every record. Neighbors are only the immediate ones, not everything reachable through paths.'),
    interaction: tr('Escolha a estrutura e o vértice (ou clique nele no desenho) e compare as posições examinadas.', 'Choose the structure and the vertex (or click it in the drawing) and compare the examined positions.'),
    get complexity() { return byStructure(NEIGHBORS_COST, 'vizinhos', tr('Tempo da consulta e memória da estrutura escolhida. O grau de um grafo dirigido é o de saída.', 'Query time and memory of the chosen structure. In a directed graph, degree means out-degree.')); },
    get pseudocode() { return neighborsProgram(current.vizinhos.structure, current.vizinhos.directed, weighted('vizinhos')).code; },
  },
  {
    id: 'inserir', number: '07', group: OPERATIONS, menuLabel: tr('Inserir aresta', 'Add an edge'),
    title: tr('Inserir aresta na lista de adjacência', 'Add an edge to the adjacency list'),
    description: tr('Antes de inserir, validar os vértices, rejeitar laços e ignorar duplicatas. Depois v entra na lista de u e, sem direção, u entra também na lista de v.', 'Before inserting, validate the vertices, reject self-loops and ignore duplicates. Then v goes into the list of u and, without direction, u also goes into the list of v.'),
    interaction: tr('Use os exemplos para ver os quatro casos, ou escolha u e v. O último vértice da lista não existe no grafo, para testar a validação.', 'Use the examples to see the four cases, or choose u and v. The last vertex in the list does not exist in the graph, to test the validation.'),
    complexity: { time: tr('O(grau(u))', 'O(degree(u))'), space: 'O(1)', note: tr('A inserção no fim é O(1) amortizado; o custo vem de verificar se a aresta já existe.', 'Appending is O(1) amortized; the cost comes from checking whether the edge already exists.') },
    pseudocode: INSERT.code,
  },
  {
    id: 'remover', number: '08', group: OPERATIONS, menuLabel: tr('Remover aresta', 'Remove an edge'),
    title: tr('Remover aresta da lista de adjacência', 'Remove an edge from the adjacency list'),
    description: tr('Localizar o destino na lista da origem e apagá-lo. Sem direção, o registro inverso também precisa sair. Remove-se o vizinho pelo valor, não o elemento na posição de mesmo número.', 'Find the destination in the list of the source and delete it. Without direction, the reverse record must go too. The neighbor is removed by value, not the element at the position with that number.'),
    interaction: tr('Escolha u e v, inclusive uma aresta que não existe. Alterne a direção e veja as duas listas mudarem.', 'Choose u and v, including an edge that does not exist. Switch the direction and watch both lists change.'),
    complexity: { time: tr('O(grau(u) + grau(v))', 'O(degree(u) + degree(v))'), space: 'O(1)', note: tr('Em um grafo dirigido só a lista de u é percorrida: O(grau(u)).', 'In a directed graph only the list of u is scanned: O(degree(u)).') },
    pseudocode: REMOVE.code,
  },
  {
    id: 'memoria', number: '09', group: COMPARISON, menuLabel: tr('Memória e densidade', 'Memory and density'),
    title: tr('Memória, densidade e escolha da estrutura', 'Memory, density and choosing the structure'),
    description: tr('A matriz ocupa O(V²), a lista de adjacência O(V + E) e a lista de arestas O(E). A densidade compara as arestas existentes com o máximo possível de um grafo simples do mesmo tipo.', 'The matrix takes O(V²), the adjacency list O(V + E) and the edge list O(E). Density compares the existing edges with the maximum possible in a simple graph of the same kind.'),
    interaction: tr('Digite V e E, ou use os exemplos: a rede logística, uma rede viária com 10.000 interseções e um grafo completo.', 'Type V and E, or use the examples: the delivery network, a road network with 10,000 intersections and a complete graph.'),
    complexity: { time: 'O(1)', space: 'O(1)', note: tr('São só contas a partir de V e E.', 'These are just calculations from V and E.') },
    pseudocode: COSTS.code,
  },
];

export function buildSteps(id, data) {
  current[id] = data[id];
  return BUILDERS[id](data[id]);
}
