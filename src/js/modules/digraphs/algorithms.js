import { tr } from '../../core/i18n.js';
import { readGraph } from '../bfs/model.js';
import { BUILDERS, LINE_CODE, SUMMARY_CODE } from './steps.js';

/** Monta um dígrafo com o desenho dado (área de 400 × 260). `extra` traz `bend`, `names` etc. */
const drawn = (text, pos, extra = {}) => ({ ...readGraph(text, true).graph, ...(pos ? { pos } : {}), ...extra });

/** Dois arcos chegam em V e dois saem. */
export const STAR = drawn('(A, V) (B, V) (V, C) (V, D)', {
  A: [60, 55], B: [60, 205], V: [200, 130], C: [340, 55], D: [340, 205],
});
export const TRIPLE = drawn('(A, B) (A, C) (B, C)', { A: [80, 130], B: [300, 50], C: [300, 210] });
export const CHAIN = drawn('(A, B) (B, C) (C, D) (D, E)', {
  A: [35, 130], B: [118, 130], C: [200, 130], D: [282, 130], E: [365, 130],
});
const DIAMOND_POS = {
  A: [40, 130], B: [140, 55], C: [140, 205], D: [260, 130], E: [360, 130],
};
export const DIAMOND = drawn('(A, B) (A, C) (B, D) (C, D) (D, E)', DIAMOND_POS);
export const RING = drawn('(A, B) (B, C) (C, D) (D, A)', {
  A: [100, 45], B: [300, 45], C: [300, 215], D: [100, 215],
});
export const TWO_WAY = drawn('(A, B) (B, A) (B, C)', { A: [70, 130], B: [200, 130], C: [330, 130] });
/** O ciclo fica fora da região que a primeira raiz alcança. */
export const APART = drawn('(A, B) (C, D) (D, E) (E, C)', {
  A: [60, 70], B: [60, 200], C: [190, 70], D: [340, 70], E: [265, 200],
});

// O pipeline de sete atividades. O arco (G, B) passa por cima dos demais (`bend`).
const PIPE_POS = {
  A: [30, 145], B: [115, 80], C: [115, 215], D: [200, 145], E: [285, 80], F: [285, 215], G: [370, 145],
};
const PIPE = '(A, B) (A, C) (B, D) (C, D) (D, E) (D, F) (E, G) (F, G)';
export const PIPELINE = drawn(PIPE, PIPE_POS);
export const BROKEN = drawn(`${PIPE} (G, B)`, PIPE_POS, { bend: { BG: -74 } });
export const ACTIVITIES = {
  A: tr('Obter código-fonte', 'Fetch the source code'),
  B: tr('Compilar aplicação', 'Build the application'),
  C: tr('Analisar dependências', 'Analyze dependencies'),
  D: tr('Gerar artefato', 'Package the artifact'),
  E: tr('Executar testes', 'Run the tests'),
  F: tr('Verificar segurança', 'Check security'),
  G: tr('Implantar aplicação', 'Deploy the application'),
};

export const DEFAULT_DATA = {
  graus: STAR,
  representacao: TRIPLE,
  alcance: { ...DIAMOND, s: 'A', t: 'E' },
  dfs: PIPELINE,
  ordem: { ...DIAMOND, order: ['A', 'B', 'C', 'D', 'E'] },
  viabilidade: { ...PIPELINE, names: ACTIVITIES, off: [] },
  erros: PIPELINE,
};

const DIGRAPHS = tr('Dígrafos', 'Digraphs');
const CYCLES = tr('Ciclos e DAGs', 'Cycles and DAGs');
const PRACTICE = tr('PO e erros', 'OR and mistakes');

export const algorithms = [
  {
    id: 'graus', number: '01', group: DIGRAPHS, menuLabel: tr('Graus de entrada e saída', 'In-degree and out-degree'),
    title: tr('Arcos, grau de entrada e grau de saída', 'Arcs, in-degree and out-degree'),
    description: tr('No arco (u, v), u é a origem e v o destino. d⁺(v) conta os arcos que saem de v e d⁻(v) os que chegam; a soma de cada um é |A|.', 'In the arc (u, v), u is the tail and v is the head. d⁺(v) counts the arcs leaving v and d⁻(v) those arriving; each sum equals |A|.'),
    interaction: tr('Digite outros arcos e confira que as duas somas continuam iguais.', 'Type other arcs and check that the two sums stay equal.'),
    complexity: { time: 'O(V + A)', space: 'O(V)', note: tr('Uma passada pelos vértices e outra pelos arcos.', 'One pass over the vertices and another over the arcs.') },
    pseudocode: LINE_CODE.graus,
  },
  {
    id: 'representacao', number: '02', group: DIGRAPHS, menuLabel: tr('Lista e matriz', 'List and matrix'),
    title: tr('Representação de um dígrafo', 'Representing a digraph'),
    description: tr('A lista de adjacência guarda só os sucessores de cada vértice. Inserir (A, B) não insere (B, A), e a matriz não é necessariamente simétrica.', 'The adjacency list stores only the successors of each vertex. Inserting (A, B) does not insert (B, A), and the matrix is not necessarily symmetric.'),
    interaction: tr('Compare a linha e a coluna de cada vértice na matriz.', 'Compare the row and the column of each vertex in the matrix.'),
    complexity: { time: 'O(V² + A)', space: 'O(V² + A)', note: tr('Só a lista custaria O(V + A); o V² vem da matriz.', 'The list alone would cost O(V + A); the V² comes from the matrix.') },
    pseudocode: LINE_CODE.representacao,
  },
  {
    id: 'alcance', number: '03', group: DIGRAPHS, menuLabel: tr('Caminhos e alcance', 'Paths and reachability'),
    title: tr('Caminhos dirigidos e alcançabilidade', 'Directed paths and reachability'),
    description: tr('Um caminho dirigido respeita a orientação de todos os arcos. s pode alcançar t sem que t alcance s.', 'A directed path follows the direction of every arc. s may reach t while t does not reach s.'),
    interaction: tr('Use "Inverter s e t" e compare a resposta nos dois sentidos. Clicar em um vértice o torna destino.', 'Use "Swap s and t" and compare the answer in both directions. Clicking a vertex makes it the target.'),
    complexity: { time: 'O(V + A)', space: 'O(V)', note: tr('Com listas de adjacência, cada vértice entra uma vez na pilha e cada arco é examinado no máximo uma vez.', 'With adjacency lists each vertex is pushed once and each arc is examined at most once.') },
    pseudocode: LINE_CODE.alcance,
  },
  {
    id: 'dfs', number: '04', group: CYCLES, menuLabel: tr('DFS com três estados', 'Three-state DFS'),
    title: tr('Detecção de ciclos: branco, cinza e preto', 'Cycle detection: white, gray and black'),
    description: tr('Branco: não descoberto (0). Cinza: em processamento, ainda na pilha de recursão (1). Preto: finalizado (2). Só um arco para um vértice cinza prova um ciclo.', 'White: undiscovered (0). Gray: in progress, still on the recursion stack (1). Black: finished (2). Only an arc into a gray vertex proves a cycle.'),
    interaction: tr('Acompanhe a tabela de ações, cores e pilha. Teste o mesmo grafo com o arco (G, B).', 'Follow the table of actions, colors and stack. Try the same graph with the arc (G, B).'),
    complexity: { time: 'O(V + A)', space: 'O(V)', note: tr('Com matriz de adjacência o tempo sobe para O(V²). Em grafos muito fundos a recursão pode estourar a pilha.', 'With an adjacency matrix the time rises to O(V²). On very deep graphs the recursion can overflow the stack.') },
    pseudocode: LINE_CODE.dfs,
  },
  {
    id: 'ordem', number: '05', group: CYCLES, menuLabel: tr('DAG e ordem válida', 'DAG and valid order'),
    title: tr('DAG: existe uma ordem válida', 'DAG: a valid order exists'),
    description: tr('Um DAG é um grafo dirigido sem ciclo dirigido. Nele há uma ordem dos vértices em que cada origem aparece antes do destino.', 'A DAG is a directed graph with no directed cycle. It has an order of the vertices in which every tail comes before its head.'),
    interaction: tr('Clique em um vértice para mandá-lo para o fim da ordem, ou digite a ordem inteira.', 'Click a vertex to send it to the end of the order, or type the whole order.'),
    complexity: { time: 'O(V + A)', space: 'O(V)', note: tr('Custo de conferir uma ordem dada: uma passada pelos vértices e outra pelos arcos.', 'Cost of checking a given order: one pass over the vertices and another over the arcs.') },
    pseudocode: LINE_CODE.ordem,
  },
  {
    id: 'viabilidade', number: '06', group: PRACTICE, menuLabel: tr('Precedências (PO)', 'Precedences (OR)'),
    title: tr('PO: viabilidade de um pipeline', 'OR: feasibility of a pipeline'),
    description: tr('Cada arco (u, v) exige p(u) < p(v). Há uma ordem de execução quando o dígrafo das precedências é um DAG; um ciclo é uma restrição circular.', 'Each arc (u, v) requires p(u) < p(v). An execution order exists when the precedence digraph is a DAG; a cycle is a circular constraint.'),
    interaction: tr('Use o × no meio de um arco para retirar a restrição e o + para devolvê-la.', 'Use the × in the middle of an arc to remove the constraint and + to restore it.'),
    complexity: { time: 'O(V + A)', space: 'O(V + A)', note: tr('É um problema de viabilidade: não há função objetivo nem ótimo a calcular.', 'This is a feasibility problem: there is no objective function and no optimum to compute.') },
    pseudocode: LINE_CODE.viabilidade,
  },
  {
    id: 'erros', number: '07', group: PRACTICE, menuLabel: tr('Erros frequentes', 'Common mistakes'), summary: true,
    title: tr('Erros frequentes', 'Common mistakes'),
    description: tr('Inserir o arco inverso, tratar todo visitado como ciclo, pular o laço externo, usar o teste do pai e marcar preto cedo.', 'Inserting the reverse arc, treating every visited vertex as a cycle, skipping the outer loop, using the parent test and painting black too early.'),
    interaction: tr('Troque de grafo para ver em quais casos cada erro passa despercebido.', 'Change the graph to see where each mistake goes unnoticed.'),
    complexity: { time: 'O(V + A)', space: 'O(V)', note: tr('Os erros não mudam a ordem do custo, só a resposta.', 'The mistakes do not change the order of the cost, only the answer.') },
    pseudocode: SUMMARY_CODE.erros,
  },
];

export function buildSteps(id, data) {
  return BUILDERS[id](data[id]);
}
