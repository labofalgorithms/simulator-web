import { tr } from '../../core/i18n.js';
import {
  COMPARE_CODE, KNAP_CODE, RATIO_CODE, TSP_CODE,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

// Aula de Branch and Bound (Algoritmos 2, aula 13): a mochila do slide 14 com o pseudocódigo do slide 16 e a
// execução linha a linha dos slides 17 a 148; o "bound melhor" pela razão valor/peso do slide 15 (nosso, com os
// itens em ordem de v/p); a comparação com o backtracking do slide 149 (nossa); e o caixeiro viajante do exercício 2
// (slides 153 a 155). Os itens do exercício 1 (slide 152) estão entre os exemplos da mochila.

/** Limites de cada simulador: o tamanho dos dados e, onde a árvore é desenhada, o número de nós. */
export const LIMITS = {
  mochila: {
    items: 5, weight: 20, value: 99, W: [1, 30], calls: 63,
  },
  'mochila-razao': {
    items: 8, weight: 20, value: 99, W: [1, 30], calls: 63,
  },
  'mochila-comparacao': {
    items: 10, weight: 50, value: 99, W: [1, 100],
  },
  caixeiro: {
    points: [3, 6], dist: 99, nodes: 90,
  },
};

const I = (peso, valor) => ({ peso, valor });

/** Exemplos dos slides. */
export const LESSON = {
  items: [I(2, 40), I(3, 50), I(4, 65)],
  W: 5,
  exercise: [I(4, 20), I(3, 18), I(2, 14), I(1, 9)],
  exerciseW: 7,
  dist: [
    [0, 10, 15, 20, 25],
    [10, 0, 35, 25, 15],
    [15, 35, 0, 30, 20],
    [20, 25, 30, 0, 10],
    [25, 15, 20, 10, 0],
  ],
};

export const DEFAULT_DATA = {
  mochila: { itens: LESSON.items, W: LESSON.W },
  'mochila-razao': { itens: LESSON.items, W: LESSON.W },
  'mochila-comparacao': { itens: LESSON.items, W: LESSON.W },
  caixeiro: { dist: LESSON.dist },
};

const KNAP_GROUP = tr('Mochila 0/1', '0/1 knapsack');
const TSP_GROUP = tr('Caixeiro viajante', 'Traveling salesman');

export const algorithms = [
  {
    id: 'mochila', title: tr('Mochila com Branch and Bound', 'Knapsack with Branch and Bound'), menuLabel: tr('Limite simples (soma dos restantes)', 'Simple bound (sum of the rest)'), group: KNAP_GROUP, number: '01',
    description: tr('A mesma árvore do backtracking (pegar ou não pegar cada item), com uma poda a mais. Além de cortar o que é inválido (peso > W), cada chamada calcula um limite otimista: o valor atual mais o valor de todos os itens que faltam. Se nem esse limite supera a melhor solução encontrada até agora (melhorValor), o ramo é podado, mesmo sendo válido.', 'The same tree as backtracking (take each item or not), with one more pruning. Besides cutting what is invalid (weight > W), each call computes an optimistic bound: the current value plus the value of every item left. If not even that bound beats the best solution found so far (bestValue), the branch is pruned, even though it is valid.'),
    interaction: tr('Com os itens (2, 40), (3, 50), (4, 65) e W = 5, siga as 13 chamadas: três folhas estouram o peso, e Knapsack(2, 0, 0) é podada pelo limite (0 + 65 < 90). Teste o exemplo 2, com quatro itens e W = 7, e mude W para ver a árvore mudar.', 'With the items (2, 40), (3, 50), (4, 65) and W = 5, follow the 13 calls: three leaves go over the weight, and Knapsack(2, 0, 0) is pruned by the bound (0 + 65 < 90). Test example 2, with four items and W = 7, and change W to watch the tree change.'),
    complexity: { time: 'O(n · 2ⁿ)', space: 'O(n)', note: tr('No pior caso nenhum ramo é podado: são 2ⁿ⁺¹ − 1 chamadas, cada uma com um laço de até n passos para o limite. Na prática, o limite corta boa parte da árvore. A pilha tem no máximo n + 1 chamadas.', 'In the worst case no branch is pruned: there are 2ⁿ⁺¹ − 1 calls, each with a loop of up to n steps for the bound. In practice, the bound cuts a good part of the tree. The stack has at most n + 1 calls.') },
    pseudocode: KNAP_CODE,
  },
  {
    id: 'mochila-razao', title: tr('Mochila com o limite pela razão v/p', 'Knapsack with the v/p ratio bound'), menuLabel: tr('Limite pela razão valor/peso', 'Value/weight ratio bound'), group: KNAP_GROUP, number: '02',
    description: tr('Um limite melhor: com os itens em ordem de valor por peso (v/p), do maior para o menor, nenhum item que falta rende mais que v[i]/p[i] por unidade de peso. Então o ramo não passa de valor + (W − peso) × v[i]/p[i]: o espaço livre inteiro preenchido com a melhor razão que sobrou. O limite leva em conta a capacidade e costuma podar mais cedo.', 'A better bound: with the items in order of value per weight (v/p), from largest to smallest, no remaining item yields more than v[i]/p[i] per unit of weight. So the branch cannot go over value + (W − weight) × v[i]/p[i]: all the free room filled with the best ratio left. The bound takes the capacity into account and usually prunes earlier.'),
    interaction: tr('Compare com o simulador anterior: os itens do exemplo 1 levam 7 chamadas em vez de 13, porque Knapsack(2, 2, 40) (limite 88,75) e Knapsack(1, 0, 0) (limite 83,33) são podadas. Depois teste o exemplo 3: ali o limite simples faz menos chamadas.', 'Compare with the previous simulator: the items of example 1 take 7 calls instead of 13, because Knapsack(2, 2, 40) (bound 88.75) and Knapsack(1, 0, 0) (bound 83.33) are pruned. Then test example 3: there the simple bound makes fewer calls.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('O pior caso continua exponencial, mas o limite agora custa O(1) por chamada (só uma conta) e ordenar os itens custa O(n log n), uma vez só. A pilha tem no máximo n + 1 chamadas.', 'The worst case is still exponential, but the bound now costs O(1) per call (a single computation) and sorting the items costs O(n log n), only once. The stack has at most n + 1 calls.') },
    pseudocode: RATIO_CODE,
  },
  {
    id: 'mochila-comparacao', summary: true, title: tr('Backtracking × Branch and Bound', 'Backtracking × Branch and Bound'), menuLabel: tr('Comparação das podas', 'Comparing the prunings'), group: KNAP_GROUP, number: '03',
    description: tr('A mesma mochila resolvida três vezes: pelo backtracking, que só poda o que é inválido (peso > W), e pelo Branch and Bound com os dois limites, que podam também o que não é promissor. As três acham o mesmo melhor valor; o que muda é quantas chamadas cada uma faz.', 'The same knapsack solved three times: by backtracking, which only prunes what is invalid (weight > W), and by Branch and Bound with the two bounds, which also prune what is not promising. All three find the same best value; what changes is how many calls each one makes.'),
    interaction: tr('Avance versão por versão. Com os 10 itens do exemplo 4, o backtracking faz 1.023 chamadas, o limite simples 331 e o limite pela razão só 79. No exemplo 2, veja que nenhum dos dois limites ganha sempre.', 'Step version by version. With the 10 items of example 4, backtracking makes 1,023 calls, the simple bound 331 and the ratio bound only 79. In example 2, see that neither bound always wins.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('As três versões são exponenciais no pior caso (2ⁿ⁺¹ − 1 chamadas). Um bom limite não muda o pior caso, mas pode cortar a maior parte da árvore nas entradas reais.', 'All three versions are exponential in the worst case (2ⁿ⁺¹ − 1 calls). A good bound does not change the worst case, but it can cut most of the tree on real inputs.') },
    pseudocode: COMPARE_CODE,
  },
  {
    id: 'caixeiro', title: tr('Caixeiro viajante com Branch and Bound', 'Traveling salesman with Branch and Bound'), menuLabel: tr('Rota de menor custo', 'Lowest-cost route'), group: TSP_GROUP, number: '04',
    description: tr('Uma empresa de entregas sai do depósito S, visita cada cliente uma vez e volta para S. A busca monta a rota cliente por cliente. Antes de ir até um cliente c, calcula um limite inferior: o custo até c mais uma estimativa mínima do que falta (a menor saída de c para um cliente não visitado mais a menor chegada em S). Se esse limite não fica abaixo do melhor custo já encontrado, c é podado.', 'A delivery company leaves the depot S, visits each client once and comes back to S. The search builds the route client by client. Before going to a client c, it computes a lower bound: the cost up to c plus a minimum estimate of what is left (the shortest way out of c to a client not visited plus the shortest way into S). If that bound is not below the best cost found so far, c is pruned.'),
    interaction: tr('Com os 4 clientes do exemplo, a primeira rota completa custa 80, e daí em diante a maior parte dos clientes é podada: são só 19 chamadas e 3 rotas completas, das 24 possíveis. Teste os outros exemplos e sorteie distâncias.', 'With the 4 clients of the example, the first complete route costs 80, and from then on most clients are pruned: there are only 19 calls and 3 complete routes, out of the 24 possible. Test the other examples and draw random distances.'),
    complexity: { time: 'O(n!)', space: 'O(n)', note: tr('Sem poda, a busca testaria todas as (n − 1)! ordens dos clientes, cada estimativa custando O(n). O limite corta a maior parte delas, mas o pior caso continua fatorial: o caixeiro viajante é um problema NP-difícil. A pilha e a rota guardam no máximo n pontos.', 'With no pruning, the search would test all (n − 1)! orders of the clients, each estimate costing O(n). The bound cuts most of them, but the worst case is still factorial: the traveling salesman is an NP-hard problem. The stack and the route keep at most n points.') },
    pseudocode: TSP_CODE,
  },
];

export function buildSteps(algorithmId, data) {
  const id = BUILDERS[algorithmId] ? algorithmId : 'mochila';
  return BUILDERS[id](data[id] ?? DEFAULT_DATA[id]);
}
