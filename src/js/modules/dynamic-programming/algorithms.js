import { tr } from '../../core/i18n.js';
import {
  BOTTOM_CODE, COIN_BU_CODE, COIN_REC_CODE, COIN_TD_CODE, FIB_CODE, GRID_DP_CODE, GRID_REC_CODE, KNAP_1D_CODE, KNAP_2D_CODE, KNAP_REC_CODE, MEMO_CODE,
  ROD_BU_CODE, ROD_REC_CODE, ROD_TD_CODE,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

// Aulas de Programação Dinâmica (Algoritmos 2): a Parte 1 (aula 06: Fibonacci, caminhos em uma grade e troco com
// moedas) e a Parte 2 (aula 07, em dois arquivos: mochila 0/1 e corte de hastes). Cada problema aparece sem PD
// (recursão pura, com a árvore de chamadas), top-down (memoization) e bottom-up (tabulação), conforme os slides.
// Os pseudocódigos estão em pseudocode.js e os passos em steps.js.

/** Limites de cada simulador: o tamanho dos dados e, nas versões recursivas, o número de chamadas da árvore. */
export const LIMITS = {
  'fib-recursivo': { n: [0, 7] },
  'fib-top-down': { n: [0, 15] },
  'fib-bottom-up': { n: [0, 20] },
  'caminhos-recursivo': { side: [0, 4], calls: 70 },
  'caminhos-bottom-up': { side: [1, 7] },
  'troco-recursivo': { coins: 4, coin: 10, V: [1, 10], calls: 90 },
  'troco-top-down': { coins: 4, coin: 10, V: [1, 15], calls: 90 },
  'troco-bottom-up': { coins: 4, coin: 10, V: [1, 30] },
  'hastes-recursivo': { n: [1, 5], price: 99 },
  'hastes-top-down': { n: [1, 8], price: 99 },
  'hastes-bottom-up': { n: [1, 8], price: 99 },
  'mochila-recursivo': { items: 4, weight: 10, value: 50, W: [1, 10], calls: 63 },
  'mochila-2d': { items: 4, weight: 10, value: 50, W: [1, 8] },
  'mochila-1d': { items: 5, weight: 10, value: 50, W: [1, 10] },
};

/** Exemplos dos slides. */
export const LESSON = {
  coins: [1, 2],
  coinsBig: [1, 2, 5],
  prices: [2, 5, 7, 8],
  items: [{ peso: 1, valor: 1 }, { peso: 3, valor: 4 }, { peso: 4, valor: 5 }],
  itemsBig: [{ peso: 1, valor: 1 }, { peso: 3, valor: 4 }, { peso: 4, valor: 5 }, { peso: 5, valor: 7 }],
};

export const DEFAULT_DATA = {
  'fib-recursivo': { n: 5 },
  'fib-top-down': { n: 3 },
  'fib-bottom-up': { n: 3 },
  'caminhos-recursivo': { m: 1, n: 1 },
  'caminhos-bottom-up': { m: 2, n: 2 },
  'troco-recursivo': { moedas: LESSON.coins, V: 3 },
  'troco-top-down': { moedas: LESSON.coins, V: 3 },
  'troco-bottom-up': { moedas: LESSON.coins, V: 3 },
  'hastes-recursivo': { precos: LESSON.prices },
  'hastes-bottom-up': { precos: LESSON.prices },
  'hastes-top-down': { precos: LESSON.prices },
  'mochila-recursivo': { itens: LESSON.items, W: 4 },
  'mochila-2d': { itens: LESSON.items, W: 4 },
  'mochila-1d': { itens: LESSON.items, W: 4 },
};

const FIB_GROUP = tr('Fibonacci', 'Fibonacci');
const GRID_GROUP = tr('Caminhos em uma grade', 'Grid paths');
const COIN_GROUP = tr('Troco com moedas', 'Coin change');
const ROD_GROUP = tr('Corte de hastes', 'Rod cutting');
const KNAP_GROUP = tr('Mochila 0/1', '0/1 knapsack');

export const algorithms = [
  {
    id: 'fib-recursivo', title: tr('Fibonacci sem PD', 'Fibonacci without DP'), menuLabel: tr('Sem PD (recursão)', 'Without DP (recursion)'), group: FIB_GROUP, number: '01',
    description: tr('F(0) = 0, F(1) = 1 e F(n) = F(n-1) + F(n-2). A recursão direta da definição funciona, mas chama os mesmos subproblemas muitas vezes: fib(n-2) é calculado dentro de fib(n-1) e de novo para a soma. A árvore de chamadas mostra o retrabalho, e a memória conta quantas vezes cada fib(k) foi calculado.', 'F(0) = 0, F(1) = 1 and F(n) = F(n-1) + F(n-2). The direct recursion of the definition works, but it calls the same subproblems many times: fib(n-2) is computed inside fib(n-1) and again for the sum. The call tree shows the rework, and the memory counts how many times each fib(k) was computed.'),
    interaction: tr('Acompanhe fib(5): a árvore cresce da esquerda para a direita, na ordem das chamadas. Quando uma chamada repete um subproblema já resolvido, os nós iguais ficam marcados. Depois teste n = 6 e n = 7 e compare o número de chamadas.', 'Follow fib(5): the tree grows from left to right, in the order of the calls. When a call repeats a subproblem already solved, the equal nodes are marked. Then test n = 6 and n = 7 and compare the number of calls.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('Cada chamada que não é caso base faz duas outras, e a árvore tem cerca de 1,6ⁿ nós (limitada por 2ⁿ). A pilha, porém, nunca passa de n + 1 chamadas: só um caminho da raiz até uma folha fica aberto de cada vez.', 'Each call that is not a base case makes two more, and the tree has about 1.6ⁿ nodes (bounded by 2ⁿ). The stack, however, never goes beyond n + 1 calls: only one path from the root to a leaf is open at a time.') },
    pseudocode: FIB_CODE,
  },
  {
    id: 'fib-top-down', title: tr('Fibonacci top-down (memoization)', 'Fibonacci top-down (memoization)'), menuLabel: tr('Top-down (memoization)', 'Top-down (memoization)'), group: FIB_GROUP, number: '02',
    description: tr('A mesma recursão, guardando cada resultado numa tabela. Antes de calcular, a chamada olha a tabela: se o valor já está lá, devolve na hora. Assim cada fib(k) é calculado uma vez só, e a árvore de chamadas fica com um ramo só, mais algumas consultas.', 'The same recursion, keeping each result in a table. Before computing, the call looks at the table: if the value is already there, it returns it right away. That way each fib(k) is computed only once, and the call tree has a single branch, plus a few lookups.'),
    interaction: tr('Siga fib_memo(3): a tabela é preenchida de baixo para cima enquanto a pilha desce e volta, e a segunda chamada de fib_memo(1) acha a resposta pronta. Depois teste n = 7 e compare com a árvore da recursão pura.', 'Follow fib_memo(3): the table is filled from the bottom up while the stack goes down and back, and the second call of fib_memo(1) finds the answer ready. Then test n = 7 and compare with the tree of the plain recursion.'),
    complexity: { time: 'O(n)', space: 'O(n)', note: tr('Cada fib(k) é calculado uma vez e consultado no máximo mais uma vez: cerca de 2n chamadas. A tabela tem n + 1 posições e a pilha chega a n + 1 chamadas, o preço da recursão.', 'Each fib(k) is computed once and looked up at most one more time: about 2n calls. The table has n + 1 positions and the stack reaches n + 1 calls, the price of recursion.') },
    pseudocode: MEMO_CODE,
  },
  {
    id: 'fib-bottom-up', title: tr('Fibonacci bottom-up (tabulação)', 'Fibonacci bottom-up (tabulation)'), menuLabel: tr('Bottom-up (tabulação)', 'Bottom-up (tabulation)'), group: FIB_GROUP, number: '03',
    description: tr('Sem recursão: a tabela é preenchida dos menores subproblemas para os maiores. Os casos base vão em tabela[0] e tabela[1], e cada tabela[i] sai das duas posições anteriores, que já estão prontas.', 'No recursion: the table is filled from the smallest subproblems to the largest. The base cases go into table[0] and table[1], and each table[i] comes from the two positions before it, which are already ready.'),
    interaction: tr('Veja as fichas i-2, i-1 e i andarem juntas pela tabela. Teste n maiores: o número de somas é n − 1, sem nenhuma chamada recursiva.', 'Watch the markers i-2, i-1 and i move together along the table. Test larger n: the number of additions is n − 1, without any recursive call.'),
    complexity: { time: 'O(n)', space: 'O(n)', note: tr('Um laço de 2 até n com uma soma por volta. A tabela tem n + 1 posições, mas como cada posição só usa as duas anteriores, daria para guardar só duas variáveis (O(1) de espaço).', 'A loop from 2 to n with one addition per turn. The table has n + 1 positions, but since each position only uses the two before it, two variables would be enough (O(1) space).') },
    pseudocode: BOTTOM_CODE,
  },
  {
    id: 'caminhos-recursivo', title: tr('Caminhos em uma grade sem PD', 'Grid paths without DP'), menuLabel: tr('Sem PD (recursão)', 'Without DP (recursion)'), group: GRID_GROUP, number: '04',
    description: tr('Um robô sai de (0, 0) e só anda para a direita ou para baixo. Quantos caminhos levam até (i, j)? O último passo vem de cima, de (i-1, j), ou da esquerda, de (i, j-1), então caminhos(i, j) = caminhos(i-1, j) + caminhos(i, j-1); na primeira linha e na primeira coluna há um caminho só.', 'A robot leaves (0, 0) and only moves right or down. How many paths lead to (i, j)? The last move comes from above, from (i-1, j), or from the left, from (i, j-1), so paths(i, j) = paths(i-1, j) + paths(i, j-1); on the first row and the first column there is only one path.'),
    interaction: tr('Comece pela grade 1x1 e veja as duas chamadas de borda. Depois teste 2x2 e 3x3: na memória, as células vermelhas mostram as posições calculadas mais de uma vez, como caminhos(1, 1).', 'Start with the 1x1 grid and watch the two edge calls. Then test 2x2 and 3x3: in memory, the red cells show the positions computed more than once, such as paths(1, 1).'),
    complexity: { time: 'O(2^(m+n))', space: 'O(m + n)', note: tr('A recursão faz 2 · C(m + n, n) − 1 chamadas, que crescem exponencialmente com m + n, embora só existam (m + 1)(n + 1) posições diferentes. A pilha chega a m + n + 1 chamadas.', 'The recursion makes 2 · C(m + n, n) − 1 calls, which grow exponentially with m + n, even though there are only (m + 1)(n + 1) different positions. The stack reaches m + n + 1 calls.') },
    pseudocode: GRID_REC_CODE,
  },
  {
    id: 'caminhos-bottom-up', title: tr('Caminhos em uma grade com PD', 'Grid paths with DP'), menuLabel: tr('Com PD (bottom-up)', 'With DP (bottom-up)'), group: GRID_GROUP, number: '05',
    description: tr('A tabela dp[i][j] guarda o número de caminhos até (i, j). A primeira coluna e a primeira linha recebem 1, e cada outra célula é a soma da de cima com a da esquerda, linha por linha. Cada posição é resolvida uma vez só.', 'The table dp[i][j] keeps the number of paths to (i, j). The first column and the first row get 1, and every other cell is the sum of the one above and the one to the left, row by row. Each position is solved only once.'),
    interaction: tr('Na grade 2x2, acompanhe as células de cima e da esquerda acenderem a cada soma até dp[2][2] = 6. Depois teste uma grade 5x4: são 126 caminhos.', 'In the 2x2 grid, watch the cells above and to the left light up at each addition until dp[2][2] = 6. Then test a 5x4 grid: there are 126 paths.'),
    complexity: { time: 'O(m · n)', space: 'O(m · n)', note: tr('Uma soma por célula da tabela (m + 1) × (n + 1). Como cada linha só usa a de cima, um vetor de n + 1 posições bastaria.', 'One addition per cell of the (m + 1) × (n + 1) table. Since each row only uses the one above, an array of n + 1 positions would be enough.') },
    pseudocode: GRID_DP_CODE,
  },
  {
    id: 'troco-recursivo', title: tr('Troco com moedas sem PD', 'Coin change without DP'), menuLabel: tr('Sem PD (recursão)', 'Without DP (recursion)'), group: COIN_GROUP, number: '06',
    description: tr('De quantas maneiras diferentes dá para formar o valor V com as moedas dadas, usando cada uma quantas vezes quiser? A ordem não importa: 1 + 2 e 2 + 1 são a mesma maneira. Para a moeda i há duas escolhas: não usar (passar para a moeda i + 1) ou usar (ficar na moeda i, com v − moedas[i]).', 'In how many different ways can the value V be made with the given coins, using each as many times as we like? Order does not matter: 1 + 2 and 2 + 1 are the same way. For coin i there are two choices: not use it (move to coin i + 1) or use it (stay at coin i, with v − coins[i]).'),
    interaction: tr('Com as moedas {1, 2} e V = 3, acompanhe a árvore inteira: os ramos "sem" e "com" e as folhas que retornam 1 (achou) ou 0 (passou do valor ou acabaram as moedas). Depois teste {1, 2, 5} com V = 5.', 'With the coins {1, 2} and V = 3, follow the whole tree: the "without" and "with" branches and the leaves that return 1 (found) or 0 (went over the value or ran out of coins). Then test {1, 2, 5} with V = 5.'),
    complexity: { time: 'O(2^(n+V))', space: 'O(n + V)', note: tr('Cada chamada faz até duas outras, e o mesmo par (i, v) aparece por vários caminhos: o número de chamadas cresce exponencialmente com V e com o número de moedas n. A pilha chega a n + V chamadas.', 'Each call makes up to two more, and the same pair (i, v) shows up through several paths: the number of calls grows exponentially with V and with the number of coins n. The stack reaches n + V calls.') },
    pseudocode: COIN_REC_CODE,
  },
  {
    id: 'troco-top-down', title: tr('Troco com moedas top-down', 'Coin change top-down'), menuLabel: tr('Top-down (memoization)', 'Top-down (memoization)'), group: COIN_GROUP, number: '07',
    description: tr('A mesma recursão, com a tabela memo[i][v] começando em -1 (desconhecido). Depois dos casos base, a chamada consulta memo[i][v]; se o valor não estiver lá, calcula sem + com e guarda. Cada par (i, v) é resolvido no máximo uma vez.', 'The same recursion, with the table memo[i][v] starting at -1 (unknown). After the base cases, the call looks up memo[i][v]; if the value is not there, it computes without + with and stores it. Each pair (i, v) is solved at most once.'),
    interaction: tr('Compare a árvore com a da recursão pura para as mesmas moedas e o mesmo V. Em {1, 2, 5} com V = 10, veja as chamadas que acham a resposta pronta (os nós roxos) cortarem ramos inteiros.', 'Compare the tree with the one of the plain recursion for the same coins and the same V. With {1, 2, 5} and V = 10, watch the calls that find the answer ready (the purple nodes) cut off whole branches.'),
    complexity: { time: 'O(n · V)', space: 'O(n · V)', note: tr('Há n × (V + 1) estados (i, v), cada um calculado uma vez em tempo constante (duas chamadas e uma soma). A tabela memo ocupa n × (V + 1) posições, além da pilha.', 'There are n × (V + 1) states (i, v), each computed once in constant time (two calls and one addition). The memo table takes n × (V + 1) positions, plus the stack.') },
    pseudocode: COIN_TD_CODE,
  },
  {
    id: 'troco-bottom-up', title: tr('Troco com moedas bottom-up', 'Coin change bottom-up'), menuLabel: tr('Bottom-up (tabulação)', 'Bottom-up (tabulation)'), group: COIN_GROUP, number: '08',
    description: tr('Um vetor dp[0..V], com dp[0] = 1. Para cada moeda m (no laço de fora), os valores de m até V somam as maneiras que usam m: dp[v] ← dp[v] + dp[v − m]. Com as moedas por fora, cada combinação é contada uma vez, sem depender da ordem.', 'One array dp[0..V], with dp[0] = 1. For each coin m (in the outer loop), the values from m to V add up the ways that use m: dp[v] ← dp[v] + dp[v − m]. With the coins on the outside, each combination is counted once, regardless of order.'),
    interaction: tr('Com {1, 2} e V = 3, veja dp passar de [1, 1, 1, 1] (só moedas de 1) para [1, 1, 2, 2]. Depois teste {1, 2, 5} com V = 30: são 58 maneiras.', 'With {1, 2} and V = 3, watch dp go from [1, 1, 1, 1] (only 1 coins) to [1, 1, 2, 2]. Then test {1, 2, 5} with V = 30: there are 58 ways.'),
    complexity: { time: 'O(n · V)', space: 'O(V)', note: tr('Para cada uma das n moedas, o laço passa por até V valores, com uma soma cada. Só o vetor dp de V + 1 posições é guardado.', 'For each of the n coins, the loop goes through up to V values, with one addition each. Only the array dp of V + 1 positions is kept.') },
    pseudocode: COIN_BU_CODE,
  },
  {
    id: 'hastes-recursivo', title: tr('Corte de hastes sem PD', 'Rod cutting without DP'), menuLabel: tr('Sem PD (recursão)', 'Without DP (recursion)'), group: ROD_GROUP, number: '09',
    description: tr('Uma barra de tamanho n pode ser vendida inteira ou cortada em pedaços, e preco[i] é o valor de um pedaço de tamanho i. Qual o lucro máximo? A recursão testa todos os primeiros cortes i, de 1 a n: vende o pedaço i e resolve o resto, de tamanho n − i, do mesmo jeito.', 'A rod of size n can be sold whole or cut into pieces, and price[i] is the value of a piece of size i. What is the maximum profit? The recursion tests every first cut i, from 1 to n: it sells the piece i and solves the rest, of size n − i, the same way.'),
    interaction: tr('Com a barra de tamanho 4 e preços 2, 5, 7 e 8, o melhor é 2 + 2, com lucro 10. Acompanhe a árvore: cutRod(1) e cutRod(0) são resolvidos várias vezes. Teste preços em que vender inteira seja o melhor.', 'With the rod of size 4 and prices 2, 5, 7 and 8, the best is 2 + 2, with profit 10. Follow the tree: cutRod(1) and cutRod(0) are solved several times. Test prices where selling it whole is best.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('cutRod(n) chama cutRod(n − 1), cutRod(n − 2), ..., cutRod(0), e cada uma delas faz o mesmo: são exatamente 2ⁿ chamadas. A pilha chega a n + 1 chamadas.', 'cutRod(n) calls cutRod(n − 1), cutRod(n − 2), ..., cutRod(0), and each of them does the same: there are exactly 2ⁿ calls. The stack reaches n + 1 calls.') },
    pseudocode: ROD_REC_CODE,
  },
  {
    id: 'hastes-bottom-up', title: tr('Corte de hastes bottom-up 1D', 'Rod cutting bottom-up 1D'), menuLabel: tr('Bottom-up 1D', 'Bottom-up 1D'), group: ROD_GROUP, number: '10',
    description: tr('dp[j] guarda o melhor lucro para uma barra de tamanho j. Os tamanhos são resolvidos do menor para o maior: para cada j, todos os primeiros cortes i são testados com o resto já resolvido, melhor = max(melhor, preco[i] + dp[j − i]).', 'dp[j] keeps the best profit for a rod of size j. The sizes are solved from smallest to largest: for each j, every first cut i is tested with the rest already solved, best = max(best, price[i] + dp[j − i]).'),
    interaction: tr('Acompanhe as contas de max a cada passo: dp termina em [0, 2, 5, 7, 10]. Depois teste os preços 1, 5, 8, 9, 10, 17, 17 e 20 para uma barra de 8.', 'Follow the max calculations at each step: dp ends as [0, 2, 5, 7, 10]. Then test the prices 1, 5, 8, 9, 10, 17, 17 and 20 for a rod of 8.'),
    complexity: { time: 'O(n²)', space: 'O(n)', note: tr('Para cada tamanho j, j primeiros cortes: 1 + 2 + ... + n = n(n + 1)/2 comparações. A tabela dp tem n + 1 posições.', 'For each size j, j first cuts: 1 + 2 + ... + n = n(n + 1)/2 comparisons. The table dp has n + 1 positions.') },
    pseudocode: ROD_BU_CODE,
  },
  {
    id: 'hastes-top-down', title: tr('Corte de hastes top-down', 'Rod cutting top-down'), menuLabel: tr('Top-down (memoization)', 'Top-down (memoization)'), group: ROD_GROUP, number: '11',
    description: tr('cutRodTopDown cria memo[0..n] com -∞ (desconhecido), já grava memo[0] = 0 e chama solve(n). solve(t) devolve memo[t] se o tamanho t já foi resolvido; senão testa os cortes, guarda o melhor em memo[t] e devolve.', 'cutRodTopDown creates memo[0..n] with -∞ (unknown), stores memo[0] = 0 right away and calls solve(n). solve(t) returns memo[t] if size t has already been solved; otherwise it tests the cuts, keeps the best in memo[t] and returns it.'),
    interaction: tr('Compare a árvore com a da recursão pura: cada solve(t) só abre a árvore uma vez; as outras chamadas para o mesmo t acham memo[t] pronto. Veja também o teste SE cand > melhor.', 'Compare the tree with the one of the plain recursion: each solve(t) only opens the tree once; the other calls for the same t find memo[t] ready. Also watch the test IF cand > best.'),
    complexity: { time: 'O(n²)', space: 'O(n)', note: tr('Cada tamanho t é resolvido uma vez, testando t cortes: O(n²) no total, como no bottom-up. A tabela tem n + 1 posições, e a pilha chega a n + 2 chamadas (com a cutRodTopDown).', 'Each size t is solved once, testing t cuts: O(n²) in all, as in bottom-up. The table has n + 1 positions, and the stack reaches n + 2 calls (with cutRodTopDown).') },
    pseudocode: ROD_TD_CODE,
  },
  {
    id: 'mochila-recursivo', title: tr('Mochila 0/1 sem PD', '0/1 knapsack without DP'), menuLabel: tr('Sem PD (recursão)', 'Without DP (recursion)'), group: KNAP_GROUP, number: '12',
    description: tr('n itens, cada um com peso e valor, e uma mochila de capacidade W. Cada item entra no máximo uma vez (0 ou 1). knap(i, W) olha para o item i: se ele não cabe, fica de fora; se cabe, o resultado é o melhor entre excluir, knap(i-1, W), e incluir, valor[i] + knap(i-1, W − peso[i]).', 'n items, each with a weight and a value, and a knapsack of capacity W. Each item goes in at most once (0 or 1). knap(i, W) looks at item i: if it does not fit, it stays out; if it fits, the result is the best between exclude, knap(i-1, W), and include, value[i] + knap(i-1, W − weight[i]).'),
    interaction: tr('Os itens (1, 1), (3, 4) e (4, 5), em (peso, valor), com W = 4 dão a árvore de chamadas de knap(3, 4). Siga os ramos "exclui" e "inclui". Depois teste W = 7 com quatro itens.', 'The items (1, 1), (3, 4) and (4, 5), as (weight, value), with W = 4 give the call tree of knap(3, 4). Follow the "out" and "in" branches. Then test W = 7 with four items.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('Cada item pode entrar ou não: no pior caso a recursão testa as 2ⁿ combinações, recalculando knap(i, W) para os mesmos pares muitas vezes. A pilha chega a n + 1 chamadas.', 'Each item can go in or not: in the worst case the recursion tests all 2ⁿ combinations, recomputing knap(i, W) for the same pairs many times. The stack reaches n + 1 calls.') },
    pseudocode: KNAP_REC_CODE,
  },
  {
    id: 'mochila-2d', title: tr('Mochila 0/1 bottom-up 2D', '0/1 knapsack bottom-up 2D'), menuLabel: tr('Bottom-up 2D', 'Bottom-up 2D'), group: KNAP_GROUP, number: '13',
    description: tr('tabela[i][w] = melhor valor com os i primeiros itens e capacidade w. A linha 0 e a coluna 0 valem 0. Em cada outra célula, se o item i − 1 não cabe, copia-se a de cima; se cabe, fica o melhor entre incluir (valor + tabela[i-1][w − peso]) e excluir (tabela[i-1][w]).', 'table[i][w] = best value with the first i items and capacity w. Row 0 and column 0 are 0. In every other cell, if item i − 1 does not fit, the cell above is copied; if it fits, the best between include (value + table[i-1][w − weight]) and exclude (table[i-1][w]) stays.'),
    interaction: tr('Acompanhe de onde vem cada valor: a célula de cima (excluir) e a célula de cima deslocada pelo peso (incluir). Com W = 4, a resposta é tabela[3][4] = 5.', 'Follow where each value comes from: the cell above (exclude) and the cell above shifted by the weight (include). With W = 4, the answer is table[3][4] = 5.'),
    complexity: { time: 'O(n · W)', space: 'O(n · W)', note: tr('Uma célula por par (i, w), cada uma em tempo constante. É pseudo-polinomial: depende do valor de W, não só do número de itens.', 'One cell per pair (i, w), each in constant time. It is pseudo-polynomial: it depends on the value of W, not only on the number of items.') },
    pseudocode: KNAP_2D_CODE,
  },
  {
    id: 'mochila-1d', title: tr('Mochila 0/1 bottom-up 1D', '0/1 knapsack bottom-up 1D'), menuLabel: tr('Bottom-up 1D', 'Bottom-up 1D'), group: KNAP_GROUP, number: '14',
    description: tr('Como a tabela 2D só usa a linha de cima, um vetor dp[0..W] basta. Para cada item, as capacidades são percorridas de trás para frente, de W até o peso do item: assim dp[w − peso] ainda é o valor sem o item, e cada item é usado no máximo uma vez.', 'Since the 2D table only uses the row above, one array dp[0..W] is enough. For each item, the capacities are visited from back to front, from W down to the item weight: that way dp[w − weight] is still the value without the item, and each item is used at most once.'),
    interaction: tr('Repare nas posições atualizadas em cada volta (destacadas) e em como incluir lê uma posição à esquerda, que ainda não foi atualizada. O resultado é o mesmo da tabela 2D.', 'Notice the positions updated in each turn (highlighted) and how include reads a position to the left, which has not been updated yet. The result is the same as the 2D table.'),
    complexity: { time: 'O(n · W)', space: 'O(W)', note: tr('O mesmo trabalho da tabela 2D, mas só um vetor de W + 1 posições. Percorrer w de frente para trás deixaria usar o mesmo item várias vezes (a mochila ilimitada).', 'The same work as the 2D table, but only one array of W + 1 positions. Going through w from front to back would let the same item be used several times (the unbounded knapsack).') },
    pseudocode: KNAP_1D_CODE,
  },
];

export function buildSteps(algorithmId, data) {
  const id = BUILDERS[algorithmId] ? algorithmId : 'fib-recursivo';
  return BUILDERS[id](data[id] ?? DEFAULT_DATA[id]);
}
