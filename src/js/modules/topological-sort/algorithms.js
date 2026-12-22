import { tr } from '../../core/i18n.js';
import { readGraph } from '../bfs/model.js';
import { BUILDERS, LINE_CODE, SUMMARY_CODE } from './steps.js';

/** Monta um dígrafo com o desenho dado (área de 400 × 260). `extra` traz `bend` etc. */
const drawn = (text, pos, extra = {}) => ({ ...readGraph(text, true).graph, ...(pos ? { pos } : {}), ...extra });

// O exemplo principal: a implantação de software, com as fontes A e H. A aresta (G, B) passa por cima.
const MAIN_POS = {
  A: [32, 80], H: [32, 210], B: [112, 60], C: [112, 190], D: [200, 80], E: [200, 210], F: [288, 140], G: [368, 140],
};
const MAIN_TEXT = '(A, B) (A, C) (H, C) (B, D) (C, D) (C, E) (D, F) (E, F) (F, G)';
export const MAIN = drawn(MAIN_TEXT, MAIN_POS);
export const CYCLIC = drawn(`${MAIN_TEXT} (G, B)`, MAIN_POS, { bend: { BG: -62 } });
export const DIAMOND = drawn('(A, B) (A, C) (B, D) (C, D)', {
  A: [55, 130], B: [200, 55], C: [200, 205], D: [345, 130],
});
export const MERGE = drawn('(A, C) (B, C) (C, D)', {
  A: [60, 50], B: [60, 210], C: [220, 130], D: [350, 130],
});
/** O ciclo fica fora da região que a primeira raiz alcança. */
export const APART = drawn('(A, B) (C, D) (D, E) (E, C)', {
  A: [60, 70], B: [60, 200], C: [190, 70], D: [340, 70], E: [265, 200],
});
/** Um atalho (A, D) que faz enfileirar cedo demais violar (C, D). */
export const SHORTCUT = drawn('(A, B) (B, C) (A, D) (C, D) (D, E)', {
  A: [45, 130], B: [140, 50], C: [260, 50], D: [260, 205], E: [365, 205],
});

export const ACTIVITIES = {
  A: tr('Requisitos', 'Requirements'),
  B: tr('Projeto', 'Design'),
  C: tr('Preparar ambiente', 'Set up environment'),
  D: tr('Implementar', 'Implement'),
  E: tr('Validar ambiente', 'Validate environment'),
  F: tr('Integrar e testar', 'Integrate and test'),
  G: tr('Implantar', 'Deploy'),
  H: tr('Provisionar cloud', 'Provision cloud'),
};

export const DEFAULT_DATA = {
  validar: { ...MAIN, order: ['A', 'H', 'B', 'C', 'D', 'E', 'F', 'G'] },
  kahn: { ...MAIN, reverse: false },
  dfs: MAIN,
  ordens: MAIN,
  modelo: { ...MAIN, names: ACTIVITIES, off: [] },
  erros: SHORTCUT,
};

const BASICS = tr('Definição e Kahn', 'Definition and Kahn');
const OTHER = tr('DFS e comparação', 'DFS and comparison');
const PRACTICE = tr('PO e erros', 'OR and mistakes');

export const algorithms = [
  {
    id: 'validar', number: '01', group: BASICS, menuLabel: tr('Validar uma ordem', 'Validate an order'),
    title: tr('Ordenação topológica', 'Topological order'),
    description: tr('Uma ordenação topológica é uma permutação de V em que, para toda aresta (u, v), u aparece antes de v. Ela só existe quando o grafo é um DAG.', 'A topological order is a permutation of V in which, for every edge (u, v), u appears before v. It exists only when the graph is a DAG.'),
    interaction: tr('Digite outra ordem, ou clique em um vértice para mandá-lo para o fim. Teste ordens incompletas e repetidas.', 'Type another order, or click a vertex to send it to the end. Try incomplete and repeated orders.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Uma passada pela ordem e outra pelas arestas.', 'One pass over the order and another over the edges.') },
    pseudocode: LINE_CODE.validar,
  },
  {
    id: 'kahn', number: '02', group: BASICS, menuLabel: tr('Algoritmo de Kahn', 'Kahn\'s algorithm'),
    title: tr('Kahn: fontes, fila e graus de entrada', 'Kahn: sources, queue and in-degrees'),
    description: tr('Enfileire os vértices de grau de entrada zero. Retire um, coloque-o na ordem e desconte uma unidade de cada sucessor. Se a ordem ficar menor que |V|, há ciclo.', 'Queue the vertices with in-degree zero. Remove one, put it in the order and subtract one from each successor. If the order ends shorter than |V|, there is a cycle.'),
    interaction: tr('Antes de avançar, preveja a próxima retirada. Depois mude a ordem das fontes ou teste o exemplo com a aresta (G, B).', 'Before stepping, predict the next removal. Then change the order of the sources or try the example with the edge (G, B).'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Com listas de adjacência: cada vértice entra e sai da fila uma vez e cada aresta é descontada uma vez.', 'With adjacency lists: each vertex enters and leaves the queue once and each edge is subtracted once.') },
    pseudocode: LINE_CODE.kahn,
  },
  {
    id: 'dfs', number: '03', group: OTHER, menuLabel: tr('DFS em pós-ordem', 'DFS postorder'),
    title: tr('Ordenação pela pós-ordem invertida', 'Ordering by reversed postorder'),
    description: tr('Um vértice entra na pós-ordem quando sua visita termina. Invertendo a lista, cada vértice fica antes dos sucessores. Uma aresta para um vértice CINZA revela um ciclo.', 'A vertex joins the postorder when its visit ends. Reversing the list puts each vertex before its successors. An edge into a GRAY vertex reveals a cycle.'),
    interaction: tr('Acompanhe a pilha e a pós-ordem. Teste o mesmo grafo com a aresta (G, B).', 'Follow the stack and the postorder. Try the same graph with the edge (G, B).'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Estados e pilha de recursão guardam no máximo um registro por vértice.', 'The states and the recursion stack hold at most one record per vertex.') },
    pseudocode: LINE_CODE.dfs,
  },
  {
    id: 'ordens', number: '04', group: OTHER, menuLabel: tr('Várias ordens válidas', 'Several valid orders'), summary: true,
    title: tr('Várias ordens: Kahn e DFS', 'Several orders: Kahn and DFS'),
    description: tr('O mesmo DAG pode admitir várias ordenações topológicas. A escolha entre atividades independentes muda o resultado, não a validade.', 'The same DAG may admit several topological orders. The choice between independent activities changes the result, not its validity.'),
    interaction: tr('Troque de grafo e veja quando os três métodos concordam.', 'Change the graph and see when the three methods agree.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Kahn e DFS têm o mesmo custo com listas de adjacência.', 'Kahn and DFS cost the same with adjacency lists.') },
    pseudocode: SUMMARY_CODE.ordens,
  },
  {
    id: 'modelo', number: '05', group: PRACTICE, menuLabel: tr('Precedências (PO)', 'Precedences (OR)'),
    title: tr('PO: modelo de implantação', 'OR: deployment model'),
    description: tr('Decisão: uma posição distinta p[v] para cada atividade. Restrições: p[u] < p[v] em cada aresta (u, v). É um problema de viabilidade, sem função objetivo.', 'Decision: a distinct position p[v] for each activity. Constraints: p[u] < p[v] on each edge (u, v). It is a feasibility problem, with no objective function.'),
    interaction: tr('Use o × no meio de uma aresta para retirar a restrição e o + para devolvê-la.', 'Use the × in the middle of an edge to remove the constraint and + to restore it.'),
    complexity: { time: 'O(V + E)', space: 'O(V + E)', note: tr('Para minimizar a duração seriam necessárias durações e recursos (CPM/PERT).', 'Minimizing the duration would require durations and resources (CPM/PERT).') },
    pseudocode: LINE_CODE.modelo,
  },
  {
    id: 'erros', number: '06', group: PRACTICE, menuLabel: tr('Erros frequentes', 'Common mistakes'), summary: true,
    title: tr('Erros frequentes', 'Common mistakes'),
    description: tr('Inverter a aresta, aceitar ordem incompleta ou duplicada, enfileirar antes de o grau chegar a zero e ignorar a contagem no final.', 'Reversing the edge, accepting an incomplete or duplicated order, queueing before the degree reaches zero and ignoring the count at the end.'),
    interaction: tr('Troque de grafo para ver em quais casos cada erro passa despercebido.', 'Change the graph to see where each mistake goes unnoticed.'),
    complexity: { time: 'O(V + E)', space: 'O(V)', note: tr('Os erros não mudam a ordem do custo, só a resposta.', 'The mistakes do not change the order of the cost, only the answer.') },
    pseudocode: SUMMARY_CODE.erros,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
