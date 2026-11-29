import { tr } from '../../core/i18n.js';

// Pseudocódigos da aula de Branch and Bound (Algoritmos 2, aula 13), no estilo do site (palavras-chave em maiúsculas
// e ← na atribuição). A mochila vem do slide 16 com as mesmas 16 linhas da execução passo a passo dos slides 17 a
// 148 (que não têm FIM SE nem linhas de comentário; os comentários do slide 16 ficam no fim das linhas). A mochila
// com o limite pela razão v/p usa o "bound melhor" do slide 15 e é nossa, assim como a comparação. O caixeiro
// viajante é o exercício 2 (slide 155), com a estimativa mínima descrita no mesmo slide.
// Cada objeto de índices dá nome às linhas que os passos usam (steps.js).

/** Mochila 0/1 com Branch and Bound (slide 16; execução dos slides 17 a 148). */
export const KNAP_CODE = [
  tr('melhorValor ← 0', 'bestValue ← 0'),
  tr('PROCEDIMENTO Knapsack(i, peso, valor)', 'PROCEDURE Knapsack(i, weight, value)'),
  tr('  SE peso > W ENTÃO', '  IF weight > W THEN'),
  tr('    RETORNE   // inválido', '    RETURN   // invalid'),
  tr('  SE valor > melhorValor ENTÃO', '  IF value > bestValue THEN'),
  tr('    melhorValor ← valor', '    bestValue ← value'),
  tr('  SE i == n ENTÃO', '  IF i == n THEN'),
  tr('    RETORNE', '    RETURN'),
  tr('  limite ← valor', '  bound ← value'),
  tr('  PARA j DE i ATÉ n-1 FAÇA', '  FOR j FROM i TO n-1 DO'),
  tr('    limite ← limite + v[j]   // soma dos valores restantes', '    bound ← bound + v[j]   // sum of the remaining values'),
  tr('  SE limite < melhorValor ENTÃO', '  IF bound < bestValue THEN'),
  tr('    RETORNE   // poda por limite', '    RETURN   // bound pruning'),
  tr('  Knapsack(i + 1, peso + p[i], valor + v[i])   // inclui o item i', '  Knapsack(i + 1, weight + p[i], value + v[i])   // include item i'),
  tr('  Knapsack(i + 1, peso, valor)   // não inclui o item i', '  Knapsack(i + 1, weight, value)   // do not include item i'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
];
export const KNAP = {
  init: 0, head: 1, over: 2, overRet: 3, better: 4, update: 5, end: 6, endRet: 7, start: 8, loop: 9, add: 10, prune: 11, pruneRet: 12, take: 13, skip: 14, done: 15,
};

/** Mochila com o limite pela razão valor/peso (o "bound melhor" do slide 15, nosso): itens em ordem de v/p. */
export const RATIO_CODE = [
  tr('ordenar os itens por v/p, do maior para o menor', 'sort the items by v/p, from largest to smallest'),
  tr('melhorValor ← 0', 'bestValue ← 0'),
  tr('PROCEDIMENTO Knapsack(i, peso, valor)', 'PROCEDURE Knapsack(i, weight, value)'),
  tr('  SE peso > W ENTÃO', '  IF weight > W THEN'),
  tr('    RETORNE   // inválido', '    RETURN   // invalid'),
  tr('  SE valor > melhorValor ENTÃO', '  IF value > bestValue THEN'),
  tr('    melhorValor ← valor', '    bestValue ← value'),
  tr('  SE i == n ENTÃO', '  IF i == n THEN'),
  tr('    RETORNE', '    RETURN'),
  tr('  limite ← valor + (W - peso) * v[i] / p[i]   // espaço livre × melhor razão', '  bound ← value + (W - weight) * v[i] / p[i]   // free room × best ratio'),
  tr('  SE limite < melhorValor ENTÃO', '  IF bound < bestValue THEN'),
  tr('    RETORNE   // poda por limite', '    RETURN   // bound pruning'),
  tr('  Knapsack(i + 1, peso + p[i], valor + v[i])   // inclui o item i', '  Knapsack(i + 1, weight + p[i], value + v[i])   // include item i'),
  tr('  Knapsack(i + 1, peso, valor)   // não inclui o item i', '  Knapsack(i + 1, weight, value)   // do not include item i'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
];
export const RATIO = {
  sort: 0, init: 1, head: 2, over: 3, overRet: 4, better: 5, update: 6, end: 7, endRet: 8, bound: 9, prune: 10, pruneRet: 11, take: 12, skip: 13, done: 14,
};

/** Comparação (nossa): a mesma busca sem limite (backtracking), com o limite simples e com o limite pela razão. */
export const COMPARE_CODE = [
  tr('PARA CADA versão EM {backtracking, limite simples, limite pela razão} FAÇA', 'FOR EACH version IN {backtracking, simple bound, ratio bound} DO'),
  tr('  melhorValor ← 0', '  bestValue ← 0'),
  tr('  Knapsack(0, 0, 0)   // com a poda da versão', '  Knapsack(0, 0, 0)   // with the version\'s pruning'),
  tr('  imprimir versão, chamadas, melhorValor', '  print version, calls, bestValue'),
  tr('FIM PARA', 'END FOR'),
  '',
  tr('// backtracking: só a poda por peso (peso > W)', '// backtracking: only the weight pruning (weight > W)'),
  tr('// limite simples: limite ← valor + soma dos v[j] restantes', '// simple bound: bound ← value + sum of the remaining v[j]'),
  tr('// limite pela razão: limite ← valor + (W - peso) * v[i] / p[i]', '// ratio bound: bound ← value + (W - weight) * v[i] / p[i]'),
  tr('//   (com os itens em ordem de v/p, do maior para o menor)', '//   (with the items in order of v/p, from largest to smallest)'),
];
export const COMPARE = { loop: 0, print: 3 };

/** Caixeiro viajante com Branch and Bound (exercício 2, slide 155). */
export const TSP_CODE = [
  tr('melhorCusto ← ∞', 'bestCost ← ∞'),
  tr('melhorRota ← vazio', 'bestRoute ← empty'),
  tr('PROCEDIMENTO busca(r, visitados, custo)', 'PROCEDURE search(r, visited, cost)'),
  tr('  SE todos os clientes foram visitados ENTÃO', '  IF every client has been visited THEN'),
  tr('    custoTotal ← custo + dist[r][S]', '    totalCost ← cost + dist[r][S]'),
  tr('    SE custoTotal < melhorCusto ENTÃO', '    IF totalCost < bestCost THEN'),
  tr('      melhorCusto ← custoTotal', '      bestCost ← totalCost'),
  tr('      melhorRota ← rota atual', '      bestRoute ← current route'),
  tr('    FIM SE', '    END IF'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  PARA CADA cliente c não visitado FAÇA', '  FOR EACH client c not visited DO'),
  tr('    novoCusto ← custo + dist[r][c]', '    newCost ← cost + dist[r][c]'),
  tr('    limite ← novoCusto + estimativaMinima(c, visitados)', '    bound ← newCost + minimumEstimate(c, visited)'),
  tr('    SE limite < melhorCusto ENTÃO', '    IF bound < bestCost THEN'),
  tr('      marcar c como visitado', '      mark c as visited'),
  tr('      busca(c, visitados, novoCusto)', '      search(c, visited, newCost)'),
  tr('      desmarcar c', '      unmark c'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
  '',
  tr('FUNÇÃO estimativaMinima(c, visitados)', 'FUNCTION minimumEstimate(c, visited)'),
  tr('  // menor distância de c até um cliente não visitado', '  // shortest distance from c to a client not visited'),
  tr('  // + menor distância de um cliente não visitado até S', '  // + shortest distance from a client not visited to S'),
  tr('  // (se c é o último cliente: só dist[c][S])', '  // (if c is the last client: just dist[c][S])'),
  tr('FIM FUNÇÃO', 'END FUNCTION'),
];
export const TSP = {
  init: 0, head: 2, all: 3, total: 4, better: 5, update: 6, route: 7, ret: 9, loop: 11, cost: 12, bound: 13, test: 14, mark: 15, call: 16, unmark: 17, done: 20,
};
