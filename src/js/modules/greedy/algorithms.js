import { NONE, fmt } from '../shared/sort-steps.js';
import { extendVariableNames, tr } from '../../core/i18n.js';

// Aula de Algoritmos Gulosos (ALG2 aula 05). O troco guloso vem dos slides 14 a 55 (a ideia com as pilhas de
// moedas nos slides 15 a 23, o pseudocódigo no 24, a execução passo a passo para 91 centavos nos slides 25 a 53,
// o contraexemplo {1, 3, 4} no 54 e a complexidade no 55); a seleção de atividades, dos slides 57 a 89 (a linha
// do tempo nos slides 58 a 65, o pseudocódigo no 66 e a execução passo a passo nos slides 67 a 88); o pseudocódigo
// genérico, do slide 10; e a mochila, do exercício 3 (slide 95), que não traz código: o pseudocódigo é nosso.
//
// Cada passo é uma linha do pseudocódigo, como num depurador, seguindo o estilo de cada execução dos slides:
// a do troco não para no FIM ENQUANTO (o laço volta direto ao teste) e mostra a saída do PARA; a das atividades
// para no FIM SE de cada volta e no FIM PARA. Onde os slides pulam uma linha que o código executa (o `ordenar`
// do slide 69, o `retorne` que o slide 53 troca por `fim`), o simulador mostra a linha (ver docs/SIMULADORES.md).

extendVariableNames({ inicio: 'start', fim: 'end', valor: 'value' });

export const LIMITS = {
  coins: { min: 1, max: 8, value: 100 },
  change: { min: 1, max: 500, coins: 40 },
  activities: { min: 2, max: 8, time: 24 },
  items: { min: 2, max: 7, weight: 100, value: 1000, capacity: 100 },
};

const A = (nome, inicio, fim) => ({ nome, inicio, fim });
const I = (nome, peso, valor) => ({ nome, peso, valor });

/** Moedas dos slides 15 a 53 e do contraexemplo do slide 54. */
export const LESSON_COINS = [50, 25, 10, 5, 1];
export const COUNTER_COINS = [4, 3, 1];

/** Atividades da execução dos slides 67 a 88, da linha do tempo dos slides 58 a 65 e do código de exemplo. */
export const ACTIVITIES = {
  debug: [A('A1', 3, 4), A('A2', 0, 5), A('A3', 1, 2), A('A4', 5, 7)],
  timeline: [A('A1', 0, 6), A('A2', 1, 4), A('A3', 8, 9), A('A4', 3, 5), A('A5', 5, 7)],
  java: [A('A1', 1, 4), A('A2', 3, 5), A('A3', 0, 6), A('A4', 5, 7), A('A5', 8, 9)],
  // Uma atividade longa que começa cedo e uma curta que atrapalha duas: os critérios "começa mais cedo" e
  // "mais curta" erram, o "termina mais cedo" da aula acerta.
  criteria: [A('A1', 0, 12), A('A2', 1, 5), A('A3', 4, 7), A('A4', 6, 10), A('A5', 10, 12)],
};

/** Mochila da viagem: a razão valor/peso decide a ordem (60, 50 e 40 por kg). */
export const TRIP_ITEMS = [I(tr('Água', 'Water'), 1, 60), I(tr('Comida', 'Food'), 2, 100), I(tr('Roupas', 'Clothes'), 3, 120)];

export const DEFAULT_DATA = {
  'troco-ideia': { moedas: LESSON_COINS, valor: 37 },
  troco: { moedas: LESSON_COINS, valor: 91 },
  'troco-falha': { moedas: COUNTER_COINS, valor: 6 },
  'troco-sistemas': { moedas: COUNTER_COINS },
  atividades: { lista: ACTIVITIES.debug },
  'atividades-criterios': { lista: ACTIVITIES.criteria },
  mochila: { itens: TRIP_ITEMS, capacidade: 5 },
  'mochila-01': { itens: TRIP_ITEMS, capacidade: 5 },
};

// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const coinsText = (count) => tr(plural(count, 'moeda', 'moedas'), plural(count, 'coin', 'coins'));
const cents = (value) => tr(`${value} centavo${value === 1 ? '' : 's'}`, `${value} cent${value === 1 ? '' : 's'}`);
export const listText = (values) => `[${values.join(', ')}]`;
const sumText = (values) => (values.length ? values.join(' + ') : '0');
export const activityLabel = (a) => `${a.nome} (${a.inicio}, ${a.fim})`;
const setText = (list) => `{${list.map((a) => a.nome).join(', ')}}`;
const ratio = (item) => item.valor / item.peso;
const fracText = (part, whole) => `${fmt(part)}/${fmt(whole)}`;

/** Um passo: a linha do pseudocódigo (ou uma lista de linhas, ou -1 para nenhuma), o título e a explicação. */
const S = (line, title, description, tone, extra = {}) => ({
  line, title, description, tone, variables: {}, output: [], ...extra,
});

/** Cartão de comparação de shared/sort-view.js. */
const cmp = (left, op, right, result) => ({ left, op, right, result });
const side = (label, value) => ({ label, value: fmt(value) });

// ---------------------------------------------------------------------------
// Troco: o guloso e o ótimo
// ---------------------------------------------------------------------------

export const descending = (values) => [...new Set(values)].sort((x, y) => y - x);

/** O troco guloso: as moedas em ordem decrescente, cada uma enquanto couber. `rest` > 0 quando não fecha. */
export function greedyChange(valor, moedas) {
  const coins = [];
  let rest = valor;
  for (const moeda of descending(moedas)) {
    while (rest >= moeda) {
      coins.push(moeda);
      rest -= moeda;
    }
  }
  return { coins, rest };
}

/**
 * O menor número de moedas (programação dinâmica: best[v] = 1 + min best[v − moeda]), com as moedas da solução
 * em ordem decrescente, ou `null` quando nenhuma combinação dá o valor exato.
 */
export function optimalChange(valor, moedas) {
  const coins = descending(moedas);
  const best = new Array(valor + 1).fill(Infinity);
  const from = new Array(valor + 1).fill(0);
  best[0] = 0;
  for (let v = 1; v <= valor; v += 1) {
    for (const moeda of coins) {
      if (moeda <= v && best[v - moeda] + 1 < best[v]) {
        best[v] = best[v - moeda] + 1;
        from[v] = moeda;
      }
    }
  }
  if (!Number.isFinite(best[valor])) return null;
  const used = [];
  for (let v = valor; v > 0; v -= from[v]) used.push(from[v]);
  return used.sort((x, y) => y - x);
}

/**
 * Até onde procurar um contraexemplo: se o guloso erra em algum valor, o menor deles fica abaixo da soma das duas
 * maiores moedas (Kozen e Zaks, 1994, para sistemas com a moeda de 1).
 */
export const sweepLimit = (moedas) => {
  const coins = descending(moedas);
  return coins.length >= 2 ? coins[0] + coins[1] : coins[0];
};

// ---------------------------------------------------------------------------
// Seleção de atividades
// ---------------------------------------------------------------------------

const byEnd = (list) => [...list].sort((x, y) => x.fim - y.fim);
const overlaps = (a, b) => a.inicio < b.fim && b.inicio < a.fim;

/** A seleção da aula: ordena pelo término e pega cada atividade que começa depois do fim da última escolhida. */
export function selectByEnd(list) {
  const sorted = byEnd(list);
  const chosen = [sorted[0]];
  let end = sorted[0].fim;
  for (const a of sorted) {
    if (a.inicio >= end) {
      chosen.push(a);
      end = a.fim;
    }
  }
  return chosen;
}

/** O maior número de atividades compatíveis, testando todos os subconjuntos (n ≤ 8). */
export function bestSelection(list) {
  let best = [];
  for (let mask = 1; mask < 1 << list.length; mask += 1) {
    const subset = list.filter((_, index) => mask & (1 << index));
    if (subset.length <= best.length) continue;
    if (subset.every((a, i) => subset.every((b, j) => i === j || !overlaps(a, b)))) best = subset;
  }
  return byEnd(best);
}

export const CRITERIA = [
  {
    id: 'fim', label: tr('Termina mais cedo', 'Finishes earliest'), key: tr('término', 'finish'), order: byEnd,
  },
  {
    id: 'inicio', label: tr('Começa mais cedo', 'Starts earliest'), key: tr('início', 'start'), order: (list) => [...list].sort((x, y) => x.inicio - y.inicio),
  },
  {
    id: 'duracao', label: tr('Mais curta', 'Shortest'), key: tr('duração', 'duration'), order: (list) => [...list].sort((x, y) => (x.fim - x.inicio) - (y.fim - y.inicio)),
  },
];

// ---------------------------------------------------------------------------
// Mochila
// ---------------------------------------------------------------------------

export const byRatio = (items) => [...items].sort((x, y) => ratio(y) - ratio(x));

/** A mochila gulosa pela razão valor/peso. `fractional` deixa levar parte do item que não cabe inteiro. */
export function greedyKnapsack(items, capacidade, fractional) {
  const taken = [];
  let space = capacidade;
  for (const item of byRatio(items)) {
    if (item.peso <= space) {
      taken.push({ item, part: 1 });
      space -= item.peso;
    } else if (fractional && space > 0) {
      taken.push({ item, part: space / item.peso });
      space = 0;
    }
  }
  return { taken, space, total: taken.reduce((sum, t) => sum + t.part * t.item.valor, 0) };
}

/** A melhor mochila sem fracionar, testando todos os subconjuntos (n ≤ 7). Em caso de empate, a mais leve. */
export function bestKnapsack(items, capacidade) {
  let best = { taken: [], total: 0, weight: 0 };
  for (let mask = 0; mask < 1 << items.length; mask += 1) {
    const subset = items.filter((_, index) => mask & (1 << index));
    const weight = subset.reduce((sum, item) => sum + item.peso, 0);
    const total = subset.reduce((sum, item) => sum + item.valor, 0);
    if (weight <= capacidade + 1e-9 && (total > best.total + 1e-9 || (Math.abs(total - best.total) < 1e-9 && weight < best.weight))) {
      best = { taken: byRatio(subset).map((item) => ({ item, part: 1 })), total, weight };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Pseudocódigos
// ---------------------------------------------------------------------------

/** Slide 10. */
const GENERIC_CODE = [
  tr('ALGORITMO Guloso(entrada)', 'ALGORITHM Greedy(input)'),
  tr('  solucao ← vazia', '  solution ← empty'),
  tr('  ENQUANTO solucao não estiver completa FAÇA', '  WHILE solution is not complete DO'),
  tr('    escolha ← melhor_opcao(entrada)', '    choice ← best_option(input)'),
  tr('    SE escolha for viável ENTÃO', '    IF choice is feasible THEN'),
  tr('      adicionar escolha à solucao', '      add choice to solution'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM ENQUANTO', '  END WHILE'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const GEN = {
  head: 0, empty: 1, loop: 2, choose: 3, test: 4, add: 5, ret: 8,
};

/** Slide 24. */
const CHANGE_CODE = [
  tr('TrocoGuloso(valor, moedas)', 'GreedyChange(value, coins)'),
  tr('  solucao ← lista_vazia', '  solution ← empty_list'),
  tr('  PARA CADA moeda EM moedas DECRESCENTE FAÇA', '  FOR EACH coin IN coins DESCENDING DO'),
  tr('    ENQUANTO valor ≥ moeda FAÇA', '    WHILE value ≥ coin DO'),
  tr('      adicionar moeda à solucao', '      add coin to solution'),
  tr('      valor ← valor - moeda', '      value ← value - coin'),
  tr('    FIM ENQUANTO', '    END WHILE'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const CH = {
  head: 0, empty: 1, loop: 2, test: 3, add: 4, sub: 5, ret: 8,
};

/** Slide 66. */
const ACTIVITY_CODE = [
  tr('SelecaoAtividades(atividades)', 'ActivitySelection(activities)'),
  tr('  ordenar atividades por tempo de término', '  sort activities by finish time'),
  tr('  solucao ← {primeira atividade}', '  solution ← {first activity}'),
  tr('  fim_atual ← término da primeira', '  current_end ← finish of the first'),
  tr('  PARA CADA atividade EM atividades FAÇA', '  FOR EACH activity IN activities DO'),
  tr('    SE inicio ≥ fim_atual ENTÃO', '    IF start ≥ current_end THEN'),
  tr('      adicionar atividade à solucao', '      add activity to solution'),
  tr('      fim_atual ← término da atividade', '      current_end ← finish of the activity'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const ACT = {
  head: 0, sort: 1, first: 2, end: 3, loop: 4, test: 5, add: 6, update: 7, endIf: 8, endFor: 9, ret: 10,
};

/** A mesma seleção com qualquer critério de ordem: sem ordenar pelo término, é preciso olhar a solução inteira. */
const CRITERIA_CODE = [
  tr('SelecaoGulosa(atividades, criterio)', 'GreedySelection(activities, criterion)'),
  tr('  ordenar atividades pelo criterio', '  sort activities by the criterion'),
  tr('  solucao ← vazia', '  solution ← empty'),
  tr('  PARA CADA atividade EM atividades FAÇA', '  FOR EACH activity IN activities DO'),
  tr('    SE atividade não conflita com nenhuma da solucao ENTÃO', '    IF activity conflicts with none in solution THEN'),
  tr('      adicionar atividade à solucao', '      add activity to solution'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const CRI = {
  head: 0, sort: 1, test: 4, ret: 8,
};

/** Exercício 3 (slide 95): a mochila pela razão valor/peso, podendo levar parte do último item. */
const FRACTIONAL_CODE = [
  tr('MochilaFracionaria(itens, capacidade)', 'FractionalKnapsack(items, capacity)'),
  tr('  ordenar itens por valor/peso decrescente', '  sort items by value/weight descending'),
  tr('  solucao ← lista_vazia', '  solution ← empty_list'),
  tr('  espaco ← capacidade', '  space ← capacity'),
  tr('  PARA CADA item EM itens FAÇA', '  FOR EACH item IN items DO'),
  tr('    SE item.peso ≤ espaco ENTÃO', '    IF item.weight ≤ space THEN'),
  tr('      adicionar item inteiro à solucao', '      add the whole item to solution'),
  tr('      espaco ← espaco - item.peso', '      space ← space - item.weight'),
  tr('    SENÃO SE espaco > 0 ENTÃO', '    ELSE IF space > 0 THEN'),
  tr('      fracao ← espaco / item.peso', '      fraction ← space / item.weight'),
  tr('      adicionar fracao do item à solucao', '      add fraction of the item to solution'),
  tr('      espaco ← 0', '      space ← 0'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const FRA = {
  head: 0, sort: 1, empty: 2, space: 3, loop: 4, test: 5, add: 6, sub: 7, elseIf: 8, frac: 9, addFrac: 10, zero: 11, endIf: 12, endFor: 13, ret: 14,
};

/** A mesma mochila sem fracionar: o item entra inteiro ou fica de fora. */
const WHOLE_CODE = [
  tr('MochilaGulosa01(itens, capacidade)', 'GreedyKnapsack01(items, capacity)'),
  tr('  ordenar itens por valor/peso decrescente', '  sort items by value/weight descending'),
  tr('  solucao ← lista_vazia', '  solution ← empty_list'),
  tr('  espaco ← capacidade', '  space ← capacity'),
  tr('  PARA CADA item EM itens FAÇA', '  FOR EACH item IN items DO'),
  tr('    SE item.peso ≤ espaco ENTÃO', '    IF item.weight ≤ space THEN'),
  tr('      adicionar item à solucao', '      add item to solution'),
  tr('      espaco ← espaco - item.peso', '      space ← space - item.weight'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE solucao', '  RETURN solution'),
  tr('FIM', 'END'),
];
const WHO = {
  head: 0, sort: 1, empty: 2, space: 3, loop: 4, test: 5, add: 6, sub: 7, endIf: 8, endFor: 9, ret: 10,
};

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------

const COINS_GROUP = tr('Problema do troco', 'Coin change problem');
const ACTIVITIES_GROUP = tr('Seleção de atividades', 'Activity selection');
const KNAPSACK_GROUP = tr('Mochila', 'Knapsack');

export const algorithms = [
  {
    id: 'troco-ideia', title: tr('A escolha gulosa', 'The greedy choice'), menuLabel: tr('A escolha gulosa', 'The greedy choice'), group: COINS_GROUP, number: '01',
    description: tr('Para dar o troco com o mínimo de moedas, o critério guloso é tentar sempre a maior moeda possível. "Conseguimos usar esta moeda?" Se sim, pegamos e tentamos ela de novo; se não, vamos para a próxima. O pseudocódigo é o genérico de todo algoritmo guloso: escolher a melhor opção do momento e ficar com ela se for viável.', 'To give change with the fewest coins, the greedy criterion is to always try the largest possible coin. "Can we use this coin?" If so, we take it and try it again; if not, we move on to the next one. The pseudocode is the generic one of every greedy algorithm: pick the best option of the moment and keep it if it is feasible.'),
    interaction: tr('Acompanhe os 37 centavos: o 50 não cabe, o 25 cabe uma vez, o 10 uma vez e o 1 duas vezes. Depois troque o valor ou as moedas (tire a de 1 e peça 9 centavos com moedas de 5 e 3) e veja o guloso ficar sem opção, embora 3 + 3 + 3 resolva.', 'Follow the 37 cents: 50 does not fit, 25 fits once, 10 once and 1 twice. Then change the value or the coins (drop the 1 and ask for 9 cents with coins of 5 and 3) and watch the greedy algorithm run out of options, even though 3 + 3 + 3 works.'),
    complexity: { time: 'O(m + k)', space: 'O(k)', note: tr('Cada volta do laço pega uma moeda (k voltas, uma por moeda do troco) ou descarta um tipo de moeda (no máximo m voltas, uma por tipo): m + k voltas ao todo. Uma moeda que não coube nunca mais é oferecida, porque o que falta só diminui.', 'Each turn of the loop takes a coin (k turns, one per coin of the change) or discards a kind of coin (at most m turns, one per kind): m + k turns in all. A coin that did not fit is never offered again, because what is left only goes down.') },
    pseudocode: GENERIC_CODE,
  },
  {
    id: 'troco', title: tr('Troco guloso', 'Greedy change'), menuLabel: tr('Troco guloso (pseudocódigo)', 'Greedy change (pseudocode)'), group: COINS_GROUP, number: '02',
    description: tr('O pseudocódigo do troco guloso, linha a linha: para cada moeda, da maior para a menor, enquanto o valor que falta for maior ou igual a ela, a moeda entra na solução e o valor diminui. O exemplo pede 91 centavos com moedas de 50, 25, 10, 5 e 1.', 'The pseudocode of the greedy change, line by line: for each coin, from the largest to the smallest, while the value left is greater than or equal to it, the coin goes into the solution and the value goes down. The example asks for 91 cents with coins of 50, 25, 10, 5 and 1.'),
    interaction: tr('Avance e veja a seta moeda andar pelo vetor e o valor cair de 91 para 41, 16, 6, 1 e 0. Depois teste outros valores, como 99, e conte quantas vezes o ENQUANTO é testado.', 'Step forward and watch the coin arrow walk through the array and the value drop from 91 to 41, 16, 6, 1 and 0. Then test other values, such as 99, and count how many times the WHILE is tested.'),
    complexity: { time: 'O(n · m)', space: 'O(k)', note: tr('O(n · m), com n = valor e m = número de moedas, é um limite seguro. Contando de perto: o PARA roda m vezes e o ENQUANTO é testado k + m vezes ao todo (uma vez por moeda pega e uma vez para sair de cada tipo), em que k é o número de moedas do troco. A solução guarda as k moedas.', 'O(n · m), with n = value and m = number of coins, is a safe bound. Counting closely: the FOR runs m times and the WHILE is tested k + m times in all (once per coin taken and once to leave each kind), where k is the number of coins of the change. The solution keeps the k coins.') },
    pseudocode: CHANGE_CODE,
  },
  {
    id: 'troco-falha', title: tr('Quando o guloso falha', 'When greedy fails'), menuLabel: tr('Quando o guloso falha', 'When greedy fails'), group: COINS_GROUP, number: '03',
    description: tr('Com as moedas {1, 3, 4} e troco de 6, o guloso pega a maior moeda, o 4, e depois precisa de 1 + 1: três moedas. Mas 3 + 3 resolve com duas. A escolha local não faz parte da solução ótima: o guloso não garante o ótimo. O melhor troco é achado pela programação dinâmica.', 'With the coins {1, 3, 4} and change of 6, the greedy algorithm takes the largest coin, 4, and then needs 1 + 1: three coins. But 3 + 3 does it with two. The local choice is not part of the optimal solution: greedy does not guarantee the optimum. The best change is found by dynamic programming.'),
    interaction: tr('Veja o guloso errar no 6. Depois teste o 10 com as mesmas moedas, ou as moedas {25, 10, 1} com 30 centavos. Com as moedas de 50, 25, 10, 5 e 1, o guloso sempre acerta.', 'Watch the greedy algorithm get 6 wrong. Then test 10 with the same coins, or the coins {25, 10, 1} with 30 cents. With the coins 50, 25, 10, 5 and 1, the greedy algorithm always gets it right.'),
    complexity: { time: 'O(n · m)', space: 'O(n)', note: tr('O guloso faz só m + k testes. Garantir o ótimo custa mais: a programação dinâmica calcula o menor número de moedas para cada valor de 0 a n, olhando as m moedas em cada um (O(n · m) de tempo e uma tabela de n + 1 posições).', 'The greedy algorithm makes only m + k tests. Guaranteeing the optimum costs more: dynamic programming works out the fewest coins for every value from 0 to n, looking at the m coins for each one (O(n · m) time and a table of n + 1 positions).') },
    pseudocode: CHANGE_CODE,
  },
  {
    id: 'troco-sistemas', title: tr('Sistemas de moedas', 'Coin systems'), menuLabel: tr('Sistemas de moedas', 'Coin systems'), group: COINS_GROUP, number: '04',
    description: tr('O guloso acerta todos os trocos de um sistema de moedas? O simulador compara o troco guloso com o ótimo para cada valor, de 1 até a soma das duas maiores moedas: se o guloso errar algum valor, o menor deles aparece nesse intervalo (Kozen e Zaks, 1994).', 'Does the greedy algorithm get every change right for a coin system? The simulator compares the greedy change with the optimal one for each value, from 1 up to the sum of the two largest coins: if the greedy algorithm gets some value wrong, the smallest one shows up in that range (Kozen and Zaks, 1994).'),
    interaction: tr('Compare as moedas {4, 3, 1}, que erram no 6, com as moedas de 50, 25, 10, 5 e 1, que acertam tudo. Teste também {25, 10, 1} (o troco de 30) e um sistema sem a moeda de 1.', 'Compare the coins {4, 3, 1}, which go wrong at 6, with the coins 50, 25, 10, 5 and 1, which get everything right. Also test {25, 10, 1} (the change of 30) and a system without the 1 coin.'),
    complexity: { time: 'O(N · n · m)', space: 'O(N)', note: tr('São N valores (N = soma das duas maiores moedas), e para cada um o guloso e a programação dinâmica. A tabela da programação dinâmica serve para todos os valores ao mesmo tempo, então na prática basta preenchê-la uma vez, até N.', 'There are N values (N = sum of the two largest coins), and for each one the greedy algorithm and dynamic programming. The dynamic programming table serves every value at the same time, so in practice it only has to be filled once, up to N.') },
    pseudocode: CHANGE_CODE,
  },
  {
    id: 'atividades', title: tr('Seleção de atividades', 'Activity selection'), menuLabel: tr('Seleção de atividades', 'Activity selection'), group: ACTIVITIES_GROUP, number: '05',
    description: tr('Dado um conjunto de atividades (início, fim), escolher o máximo de atividades compatíveis. O critério guloso é escolher sempre a que termina mais cedo, pois ela deixa mais espaço livre para as próximas: ordenar pelo término e pegar cada atividade que começa depois do fim da última escolhida.', 'Given a set of activities (start, finish), choose as many compatible activities as possible. The greedy criterion is to always choose the one that finishes earliest, since it leaves the most free room for the next ones: sort by finish time and take each activity that starts after the end of the last one chosen.'),
    interaction: tr('Acompanhe a lista ser ordenada e a linha fim_atual andar pela linha do tempo. Repare que a primeira atividade é comparada com ela mesma no PARA CADA. Troque as atividades pelo exemplo da linha do tempo ou digite as suas.', 'Follow the list being sorted and the current_end line moving along the timeline. Notice that the first activity is compared with itself in the FOR EACH. Switch to the timeline example or type your own activities.'),
    complexity: { time: 'O(n log n)', space: 'O(n)', note: tr('A ordenação pelo término custa O(n log n) e domina; depois, uma única passada pela lista, O(n), com um teste por atividade. A solução guarda até n atividades.', 'Sorting by finish time costs O(n log n) and dominates; after that, a single pass through the list, O(n), with one test per activity. The solution keeps up to n activities.') },
    pseudocode: ACTIVITY_CODE,
  },
  {
    id: 'atividades-criterios', summary: true, title: tr('Por que terminar mais cedo?', 'Why finish earliest?'), menuLabel: tr('Por que terminar mais cedo?', 'Why finish earliest?'), group: ACTIVITIES_GROUP, number: '06',
    description: tr('Outros critérios gulosos parecem razoáveis: começar pela atividade que começa mais cedo, ou pela mais curta. As três versões rodam em paralelo sobre as mesmas atividades, e o resultado é comparado com o máximo possível. Só "termina mais cedo" garante o ótimo.', 'Other greedy criteria look reasonable: start with the activity that starts earliest, or with the shortest one. The three versions run in parallel on the same activities, and the result is compared with the largest possible. Only "finishes earliest" guarantees the optimum.'),
    interaction: tr('No exemplo, a atividade longa que começa às 0 h bloqueia o dia inteiro para "começa mais cedo", e a curta A3 atrapalha duas outras em "mais curta". Monte um caso em que os três critérios empatem.', 'In the example, the long activity that starts at 0 blocks the whole day for "starts earliest", and the short A3 gets in the way of two others in "shortest". Build a case where the three criteria tie.'),
    complexity: { time: 'O(n²)', space: 'O(n)', note: tr('Ordenar custa O(n log n) em qualquer critério. Fora da ordem por término, não basta comparar com o fim da última escolhida: cada atividade é testada contra toda a solução, O(n²) no pior caso. Achar o máximo testando todos os subconjuntos custaria O(2ⁿ).', 'Sorting costs O(n log n) for any criterion. Outside finish-time order, comparing with the end of the last one chosen is not enough: each activity is tested against the whole solution, O(n²) in the worst case. Finding the maximum by testing every subset would cost O(2ⁿ).') },
    pseudocode: CRITERIA_CODE,
  },
  {
    id: 'mochila', title: tr('Mochila fracionária', 'Fractional knapsack'), menuLabel: tr('Mochila fracionária', 'Fractional knapsack'), group: KNAPSACK_GROUP, number: '07',
    description: tr('Uma mochila de capacidade limitada e itens com peso e utilidade. O critério guloso é pegar primeiro os itens com a melhor relação valor/peso, os que trazem mais utilidade por kg. Quando o próximo item não cabe inteiro, leva-se a parte que cabe: assim o guloso é ótimo.', 'A knapsack with limited capacity and items with a weight and a usefulness. The greedy criterion is to take first the items with the best value/weight ratio, the ones that bring the most usefulness per kg. When the next item does not fit whole, the part that fits is taken: that way greedy is optimal.'),
    interaction: tr('Com 5 kg, a água (60 por kg) e a comida (50 por kg) entram inteiras e sobram 2 kg para 2/3 das roupas. Mude a capacidade e os itens e veja a ordem pela razão valor/peso decidir tudo.', 'With 5 kg, the water (60 per kg) and the food (50 per kg) go in whole and 2 kg are left for 2/3 of the clothes. Change the capacity and the items and watch the value/weight order decide everything.'),
    complexity: { time: 'O(n log n)', space: 'O(n)', note: tr('Ordenar pela razão valor/peso custa O(n log n); depois cada item é visto uma vez. Como dá para levar parte de um item, a mochila sempre termina cheia (se os itens couberem) com a maior utilidade possível.', 'Sorting by the value/weight ratio costs O(n log n); after that each item is seen once. Since part of an item can be taken, the knapsack always ends up full (if the items are enough) with the largest possible usefulness.') },
    pseudocode: FRACTIONAL_CODE,
  },
  {
    id: 'mochila-01', title: tr('Mochila 0/1: o guloso falha', '0/1 knapsack: greedy fails'), menuLabel: tr('Mochila 0/1', '0/1 knapsack'), group: KNAPSACK_GROUP, number: '08',
    description: tr('O mesmo critério, mas cada item entra inteiro ou fica de fora (0 ou 1). Agora a melhor razão valor/peso pode deixar espaço vazio na mochila, e o guloso perde para outra combinação. No fim, o resultado guloso é comparado com a melhor mochila possível.', 'The same criterion, but each item goes in whole or stays out (0 or 1). Now the best value/weight ratio can leave empty room in the knapsack, and greedy loses to another combination. At the end, the greedy result is compared with the best possible knapsack.'),
    interaction: tr('Com 5 kg, o guloso leva água e comida (160) e as roupas não cabem; comida e roupas juntas dariam 220. Teste outras capacidades: com 6 kg, o guloso acerta.', 'With 5 kg, greedy takes water and food (160) and the clothes do not fit; food and clothes together would give 220. Test other capacities: with 6 kg, greedy gets it right.'),
    complexity: { time: 'O(n log n)', space: 'O(n)', note: tr('O guloso continua O(n log n), mas deixa de ser ótimo. A melhor mochila 0/1 é achada pela programação dinâmica, O(n · W) com W = capacidade, ou testando os 2ⁿ subconjuntos, como faz este simulador.', 'Greedy is still O(n log n), but it is no longer optimal. The best 0/1 knapsack is found by dynamic programming, O(n · W) with W = capacity, or by testing the 2ⁿ subsets, as this simulator does.') },
    pseudocode: WHOLE_CODE,
  },
];

// ---------------------------------------------------------------------------
// 01 · A escolha gulosa (pseudocódigo genérico, slides 10 e 15 a 23)
// ---------------------------------------------------------------------------

function ideaSteps({ moedas, valor }) {
  const coins = descending(moedas);
  const solution = [];
  const discarded = new Set();
  let current = 0;
  let falta = valor;
  let escolha = NONE;
  let tests = 0;

  const scene = (extra = {}) => ({
    kind: 'stacks',
    coins,
    valor,
    falta,
    current: current < coins.length ? current : null,
    discarded: [...discarded],
    tray: [...solution],
    ...extra,
  });
  const vars = () => ({
    falta, escolha, solucao: solution.length ? listText(solution) : tr('vazia', 'empty'),
  });
  const stats = () => ({ [tr('moedas no troco', 'coins in the change')]: solution.length, [tr('perguntas', 'questions')]: tests });

  const steps = [
    S(GEN.head, tr(`Troco de ${cents(valor)}`, `Change of ${cents(valor)}`), tr(`A entrada são as moedas ${coins.join(', ')} e o troco de ${cents(valor)}. No algoritmo genérico, a melhor opção é a maior moeda que ainda pode servir; ela é viável se não passa do que falta; e a solução está completa quando não falta nada.`, `The input is the coins ${coins.join(', ')} and the change of ${cents(valor)}. In the generic algorithm, the best option is the largest coin that can still be used; it is feasible if it does not go over what is left; and the solution is complete when nothing is left.`), 'neutral', {
      scene: scene({ current: null }), variables: { falta, escolha: NONE, solucao: NONE }, stats: stats(),
    }),
    S(GEN.empty, tr('solucao ← vazia', 'solution ← empty'), tr('O troco começa sem moedas.', 'The change starts with no coins.'), 'update', {
      scene: scene({ current: null }), variables: vars(), stats: stats(),
    }),
  ];

  for (;;) {
    if (falta === 0) {
      steps.push(S(GEN.loop, tr('Solução completa', 'Solution complete'), tr(`Falta 0: as moedas ${sumText(solution)} somam os ${cents(valor)}. A solução está completa e o laço termina.`, `Nothing is left: the coins ${sumText(solution)} add up to the ${cents(valor)}. The solution is complete and the loop ends.`), 'success', {
        scene: scene({ current: null }), variables: vars(), stats: stats(),
      }));
      break;
    }
    if (current >= coins.length) {
      steps.push(S(GEN.loop, tr('Acabaram as opções', 'Out of options'), tr(`Ainda faltam ${cents(falta)}, mas todas as moedas já foram descartadas: nenhuma cabe no que falta. O guloso não consegue dar o troco exato com estas moedas.`, `There are still ${cents(falta)} left, but every coin has already been discarded: none fits in what is left. The greedy algorithm cannot give the exact change with these coins.`), 'error', {
        scene: scene({ current: null }), variables: vars(), stats: stats(),
      }));
      break;
    }
    steps.push(S(GEN.loop, tr(`Falta ${cents(falta)}`, `${cents(falta)} left`), tr(`A solução ainda não está completa: faltam ${cents(falta)}. O laço continua.`, `The solution is not complete yet: ${cents(falta)} are left. The loop goes on.`), 'reading', {
      scene: scene({ current: null }), variables: vars(), stats: stats(),
    }));

    const coin = coins[current];
    escolha = coin;
    const again = solution.includes(coin);
    steps.push(S(GEN.choose, tr(`escolha ← ${coin}`, `choice ← ${coin}`), again
      ? tr(`A melhor opção ainda é a moeda de ${coin}: ela acabou de servir, então tentamos ela novamente.`, `The best option is still the ${coin} coin: it has just been used, so we try it again.`)
      : tr(`A melhor opção é a maior moeda que ainda não foi descartada: a de ${coin}.`, `The best option is the largest coin that has not been discarded yet: the ${coin} coin.`), 'reading', {
      scene: scene(), variables: vars(), stats: stats(),
    }));

    tests += 1;
    const fits = coin <= falta;
    const question = tr(`Conseguimos usar a moeda de ${coin} centavos nesse caso?`, `Can we use the ${coin}-cent coin in this case?`);
    if (fits) {
      steps.push(S(GEN.test, tr(`${coin} cabe em ${falta}?`, `Does ${coin} fit in ${falta}?`), tr(`${coin} ≤ ${falta}: sim, a moeda é viável. Então pegamos essa moeda e tentamos ela novamente.`, `${coin} ≤ ${falta}: yes, the coin is feasible. So we take this coin and try it again.`), 'comparison', {
        scene: scene({ bubble: { question, answer: tr('Sim, então pegamos essa moeda e tentamos ela novamente.', 'Yes, so we take this coin and try it again.'), yes: true } }),
        compare: cmp(side(tr('escolha', 'choice'), coin), '≤', side(tr('falta', 'left'), falta), true),
        variables: vars(), stats: stats(),
      }));
      solution.push(coin);
      falta -= coin;
      steps.push(S(GEN.add, tr(`Pega ${coin}: falta ${falta}`, `Takes ${coin}: ${falta} left`), tr(`A moeda de ${coin} vai para o troco (${sumText(solution)}) e agora faltam ${cents(falta)}.`, `The ${coin} coin goes into the change (${sumText(solution)}) and now ${cents(falta)} are left.`), 'success', {
        scene: scene({ fresh: solution.length - 1 }), variables: vars(), stats: stats(),
      }));
    } else {
      steps.push(S(GEN.test, tr(`${coin} cabe em ${falta}?`, `Does ${coin} fit in ${falta}?`), tr(`${coin} > ${falta}: não, a moeda passaria do troco. Então vamos para a próxima moeda. A de ${coin} é descartada de vez: o que falta só diminui, então ela nunca mais vai caber.`, `${coin} > ${falta}: no, the coin would go over the change. So we move on to the next coin. The ${coin} coin is discarded for good: what is left only goes down, so it will never fit again.`), 'comparison', {
        scene: scene({ bubble: { question, answer: tr('Não, então vamos para a próxima moeda.', 'No, so we move on to the next coin.'), yes: false } }),
        compare: cmp(side(tr('escolha', 'choice'), coin), '≤', side(tr('falta', 'left'), falta), false),
        variables: vars(), stats: stats(),
      }));
      discarded.add(current);
      current += 1;
    }
  }

  const done = falta === 0;
  steps.push(S(GEN.ret, done ? tr(`Troco: ${coinsText(solution.length)}`, `Change: ${coinsText(solution.length)}`) : tr('Troco incompleto', 'Incomplete change'), done
    ? tr(`O algoritmo devolve ${sumText(solution)} = ${valor}: ${coinsText(solution.length)}, depois de ${plural(tests, 'pergunta', 'perguntas')}. Cada decisão foi tomada olhando só para o momento, sem voltar atrás.`, `The algorithm returns ${sumText(solution)} = ${valor}: ${coinsText(solution.length)}, after ${plural(tests, 'question', 'questions')}. Each decision was made looking only at the moment, without going back.`)
    : tr(`O algoritmo devolve ${solution.length ? sumText(solution) : tr('nenhuma moeda', 'no coin')}, e ainda faltam ${cents(falta)}. Pegar a maior moeda cedo demais pode impedir o troco exato.`, `The algorithm returns ${solution.length ? sumText(solution) : 'no coin'}, and ${cents(falta)} are still left. Taking the largest coin too early can rule out the exact change.`), done ? 'done' : 'warning', {
    scene: scene({ current: null }), variables: vars(), stats: stats(),
    output: [done ? tr(`Troco de ${valor}: ${sumText(solution)} (${coinsText(solution.length)})`, `Change of ${valor}: ${sumText(solution)} (${coinsText(solution.length)})`) : tr(`Troco de ${valor}: ${solution.length ? sumText(solution) : '—'}, faltando ${falta}`, `Change of ${valor}: ${solution.length ? sumText(solution) : '—'}, ${falta} short`)],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 02 · Troco guloso (slides 24 a 53)
// ---------------------------------------------------------------------------

function changeSteps({ moedas, valor: inicial }) {
  const coins = descending(moedas);
  const solution = [];
  let valor = inicial;
  let moeda = NONE;
  let index = null;
  let tests = 0;
  const call = tr(`TrocoGuloso(${inicial}, moedas)`, `GreedyChange(${inicial}, coins)`);

  const scene = (extra = {}) => ({
    kind: 'memory', coins, index, valor, inicial, solution: [...solution], ...extra,
  });
  const vars = () => ({
    valor, moedas: listText(coins), moeda, solucao: listText(solution),
  });
  const stats = () => ({ [tr('moedas no troco', 'coins in the change')]: solution.length, [tr('testes do ENQUANTO', 'WHILE tests')]: tests });

  const steps = [
    S(CH.head, tr(`Chamada ${call}`, `Call ${call}`), tr(`Queremos ${cents(inicial)} de troco! As moedas, em ordem decrescente, são ${coins.join(', ')}. moeda e solucao ainda não existem.`, `We want ${cents(inicial)} of change! The coins, in descending order, are ${coins.join(', ')}. coin and solution do not exist yet.`), 'neutral', {
      scene: scene({ noSolution: true }), variables: { valor, moedas: listText(coins), moeda, solucao: NONE }, stats: stats(),
    }),
    S(CH.empty, tr('solucao ← lista_vazia', 'solution ← empty_list'), tr('A solução começa como uma lista vazia de moedas.', 'The solution starts as an empty list of coins.'), 'update', {
      scene: scene(), variables: vars(), stats: stats(),
    }),
  ];

  coins.forEach((coin, position) => {
    index = position;
    moeda = coin;
    steps.push(S(CH.loop, tr(`PARA CADA moeda (moeda = ${coin})`, `FOR EACH coin (coin = ${coin})`), position === 0
      ? tr(`A seta moeda começa na maior moeda, a de ${coin} (posição 0).`, `The coin arrow starts at the largest coin, ${coin} (position 0).`)
      : tr(`A seta moeda passa para a próxima moeda, a de ${coin} (posição ${position}).`, `The coin arrow moves to the next coin, ${coin} (position ${position}).`), 'reading', {
      scene: scene(), variables: vars(), stats: stats(),
    }));

    for (;;) {
      tests += 1;
      const fits = valor >= coin;
      steps.push(S(CH.test, tr(`ENQUANTO valor ≥ moeda: ${fits ? 'verdadeiro' : 'falso'}`, `WHILE value ≥ coin: ${fits ? 'true' : 'false'}`), fits
        ? tr(`${valor} ≥ ${coin} é verdadeiro: a moeda de ${coin} cabe no que falta, então o laço entra.`, `${valor} ≥ ${coin} is true: the ${coin} coin fits in what is left, so the loop is entered.`)
        : tr(`${valor} ≥ ${coin} é falso: a moeda de ${coin} não cabe mais${valor === 0 ? ' (o troco já está completo, mas o PARA continua testando as moedas que faltam)' : ''}, então o laço termina e o PARA segue para a próxima moeda.`, `${valor} ≥ ${coin} is false: the ${coin} coin no longer fits${valor === 0 ? ' (the change is already complete, but the FOR keeps testing the remaining coins)' : ''}, so the loop ends and the FOR moves on to the next coin.`), 'comparison', {
        scene: scene(), compare: cmp(side(tr('valor', 'value'), valor), '≥', side(tr('moeda', 'coin'), coin), fits), variables: vars(), stats: stats(),
      }));
      if (!fits) break;

      solution.push(coin);
      steps.push(S(CH.add, tr(`adicionar ${coin} à solucao`, `add ${coin} to solution`), tr(`A moeda de ${coin} entra na solução: ${listText(solution)}.`, `The ${coin} coin goes into the solution: ${listText(solution)}.`), 'success', {
        scene: scene({ fresh: solution.length - 1 }), variables: vars(), stats: stats(),
      }));

      const before = valor;
      valor -= coin;
      steps.push(S(CH.sub, `${tr('valor', 'value')} ← ${before} - ${coin} = ${valor}`, valor === 0
        ? tr(`O valor que falta cai de ${before} para 0: o troco está completo.`, `The value left drops from ${before} to 0: the change is complete.`)
        : tr(`O valor que falta cai de ${before} para ${valor}.`, `The value left drops from ${before} to ${valor}.`), 'update', {
        scene: scene({ before }), variables: vars(), stats: stats(),
      }));
    }
  });

  index = coins.length;
  steps.push(S(CH.loop, tr('PARA CADA: acabaram as moedas', 'FOR EACH: out of coins'), tr('A seta passou da última posição: todas as moedas foram tentadas e o PARA termina.', 'The arrow went past the last position: every coin has been tried and the FOR ends.'), 'reading', {
    scene: scene(), variables: vars(), stats: stats(),
  }));

  const done = valor === 0;
  steps.push(S(CH.ret, tr(`Retorna ${listText(solution)}`, `Returns ${listText(solution)}`), done
    ? tr(`TrocoGuloso devolve ${listText(solution)}: ${coinsText(solution.length)} somando ${inicial}. O ENQUANTO foi testado ${tests} vezes: ${solution.length} para pegar moedas e ${coins.length} para sair, uma por tipo de moeda.`, `GreedyChange returns ${listText(solution)}: ${coinsText(solution.length)} adding up to ${inicial}. The WHILE was tested ${tests} times: ${solution.length} to take coins and ${coins.length} to leave, one per kind of coin.`)
    : tr(`TrocoGuloso devolve ${listText(solution)}, mas o valor não chegou a 0: faltam ${cents(valor)} que nenhuma moeda cobre. Sem a moeda de 1, o troco exato pode não existir (ou existir e o guloso não achar).`, `GreedyChange returns ${listText(solution)}, but the value did not reach 0: ${cents(valor)} are left that no coin covers. Without the 1 coin, the exact change may not exist (or exist and greedy not find it).`), done ? 'done' : 'warning', {
    scene: scene({ index: null }), variables: vars(), stats: stats(),
    output: [`${call} = ${listText(solution)}${done ? '' : tr(` (faltam ${valor})`, ` (${valor} short)`)}`],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 03 · Quando o guloso falha (slide 54)
// ---------------------------------------------------------------------------

function failSteps({ moedas, valor }) {
  const coins = descending(moedas);
  const greedy = [];
  let falta = valor;
  let tests = 0;
  const lane = (extra = {}) => ({
    kind: 'versus', coins, valor, falta, greedy: [...greedy], optimal: null, ...extra,
  });
  const vars = (escolha = NONE) => ({ valor: falta, moeda: escolha, solucao: listText(greedy) });

  const steps = [
    S(CH.head, tr(`Moedas {${[...coins].reverse().join(', ')}}, troco de ${valor}`, `Coins {${[...coins].reverse().join(', ')}}, change of ${valor}`), tr(`O critério guloso é pegar sempre a maior moeda possível. Será que ele chega ao menor número de moedas para ${cents(valor)}?`, `The greedy criterion is to always take the largest possible coin. Will it reach the fewest coins for ${cents(valor)}?`), 'neutral', {
      scene: lane(), variables: { valor, moeda: NONE, solucao: NONE },
    }),
  ];

  coins.forEach((coin, position) => {
    steps.push(S(CH.loop, tr(`PARA CADA moeda (moeda = ${coin})`, `FOR EACH coin (coin = ${coin})`), position === 0
      ? tr(`O guloso começa pela maior moeda, a de ${coin}.`, `Greedy starts with the largest coin, ${coin}.`)
      : tr(`O guloso passa para a próxima moeda, a de ${coin}.`, `Greedy moves on to the next coin, ${coin}.`), 'reading', {
      scene: lane({ current: position }), variables: vars(coin),
    }));

    for (;;) {
      tests += 1;
      if (falta < coin) {
        steps.push(S(CH.test, tr(`${coin} cabe em ${falta}? Não`, `Does ${coin} fit in ${falta}? No`), tr(`${falta} ≥ ${coin} é falso: a moeda de ${coin} não cabe${position < coins.length - 1 ? ', vamos para a próxima' : ' e não há próxima moeda'}.`, `${falta} ≥ ${coin} is false: the ${coin} coin does not fit${position < coins.length - 1 ? ', we move on to the next one' : ' and there is no next coin'}.`), 'comparison', {
          scene: lane({ current: position }), compare: cmp(side(tr('valor', 'value'), falta), '≥', side(tr('moeda', 'coin'), coin), false), variables: vars(coin),
        }));
        break;
      }
      greedy.push(coin);
      falta -= coin;
      steps.push(S([CH.test, CH.add, CH.sub], tr(`Pega ${coin}: falta ${falta}`, `Takes ${coin}: ${falta} left`), greedy.length === 1
        ? tr(`A maior moeda que cabe é a de ${coin}: o guloso fica com ela sem pensar no que vem depois. Agora faltam ${falta}.`, `The largest coin that fits is ${coin}: greedy keeps it without thinking about what comes next. Now ${falta} are left.`)
        : tr(`${coin} cabe em ${falta + coin}: entra no troco (${sumText(greedy)}) e faltam ${falta}.`, `${coin} fits in ${falta + coin}: it goes into the change (${sumText(greedy)}) and ${falta} are left.`), 'success', {
        scene: lane({ current: position, fresh: greedy.length - 1 }), compare: cmp(side(tr('valor', 'value'), falta + coin), '≥', side(tr('moeda', 'coin'), coin), true), variables: vars(coin),
      }));
    }
  });

  const greedyOk = falta === 0;
  steps.push(S(CH.ret, greedyOk ? tr(`Guloso: ${coinsText(greedy.length)}`, `Greedy: ${coinsText(greedy.length)}`) : tr('O guloso não fechou o troco', 'Greedy did not close the change'), greedyOk
    ? tr(`O guloso devolve ${sumText(greedy)} = ${valor}: ${coinsText(greedy.length)}, com ${tests} testes. Agora, o melhor troco possível.`, `Greedy returns ${sumText(greedy)} = ${valor}: ${coinsText(greedy.length)}, with ${tests} tests. Now, the best possible change.`)
    : tr(`O guloso parou com ${greedy.length ? sumText(greedy) : tr('nenhuma moeda', 'no coin')} e ainda faltam ${falta}: com estas moedas ele não consegue dar o troco exato. Será que outra combinação consegue?`, `Greedy stopped with ${greedy.length ? sumText(greedy) : 'no coin'} and ${falta} are still left: with these coins it cannot give the exact change. Can another combination do it?`), greedyOk ? 'reading' : 'warning', {
    scene: lane(), variables: vars(),
  }));

  const optimal = optimalChange(valor, coins);
  const verdict = (() => {
    if (!optimal) return { tone: 'warning', title: tr('Não existe troco exato', 'There is no exact change'), text: tr(`Nenhuma combinação das moedas ${coins.join(', ')} soma ${valor}: o problema não tem solução, e o guloso não tem culpa.`, `No combination of the coins ${coins.join(', ')} adds up to ${valor}: the problem has no solution, and greedy is not to blame.`) };
    if (!greedyOk) return { tone: 'error', title: tr('O guloso falhou', 'Greedy failed'), text: tr(`O troco existe (${sumText(optimal)}, ${coinsText(optimal.length)}), mas o guloso não achou: a moeda grande escolhida no começo fechou o caminho. Escolhas locais não garantem a solução global.`, `The change exists (${sumText(optimal)}, ${coinsText(optimal.length)}), but greedy did not find it: the large coin chosen at the start closed the way. Local choices do not guarantee the global solution.`) };
    if (optimal.length < greedy.length) return { tone: 'error', title: tr(`O guloso falhou: ${greedy.length} × ${optimal.length}`, `Greedy failed: ${greedy.length} × ${optimal.length}`), text: tr(`O guloso usou ${coinsText(greedy.length)} (${sumText(greedy)}), mas bastavam ${optimal.length} (${sumText(optimal)}). Pegar a maior moeda primeiro não fazia parte da solução ótima: este sistema de moedas não tem a propriedade da escolha gulosa. A solução é a programação dinâmica.`, `Greedy used ${coinsText(greedy.length)} (${sumText(greedy)}), but ${optimal.length} were enough (${sumText(optimal)}). Taking the largest coin first was not part of the optimal solution: this coin system does not have the greedy-choice property. The solution is dynamic programming.`) };
    return { tone: 'done', title: tr('O guloso acertou', 'Greedy got it right'), text: tr(`O guloso usou ${coinsText(greedy.length)}, o mesmo que o ótimo (${sumText(optimal)}). Para este valor a escolha gulosa deu certo; teste outros valores com as mesmas moedas.`, `Greedy used ${coinsText(greedy.length)}, the same as the optimum (${sumText(optimal)}). For this value the greedy choice worked; test other values with the same coins.`) };
  })();
  steps.push(S(-1, verdict.title, verdict.text, verdict.tone, {
    scene: lane({ optimal: optimal ?? [], noOptimal: !optimal, falta }),
    variables: { [tr('guloso', 'greedy')]: greedyOk ? coinsText(greedy.length) : tr('incompleto', 'incomplete'), [tr('ótimo', 'optimal')]: optimal ? coinsText(optimal.length) : tr('não existe', 'none') },
    output: [
      tr(`Guloso: ${greedy.length ? sumText(greedy) : '—'}${greedyOk ? ` (${coinsText(greedy.length)})` : ` (faltam ${falta})`}`, `Greedy: ${greedy.length ? sumText(greedy) : '—'}${greedyOk ? ` (${coinsText(greedy.length)})` : ` (${falta} short)`}`),
      tr(`Ótimo: ${optimal ? `${sumText(optimal)} (${coinsText(optimal.length)})` : 'não existe'}`, `Optimal: ${optimal ? `${sumText(optimal)} (${coinsText(optimal.length)})` : 'none'}`),
    ],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 04 · Sistemas de moedas
// ---------------------------------------------------------------------------

/** Guloso × ótimo para cada valor de 1 a `limit`. `status`: ok, worse (mais moedas), stuck (não fechou) ou none (não existe troco). */
export function sweepRows(moedas, limit = sweepLimit(moedas)) {
  const coins = descending(moedas);
  return Array.from({ length: limit }, (_, index) => {
    const v = index + 1;
    const greedy = greedyChange(v, coins);
    const optimal = optimalChange(v, coins);
    let status = 'ok';
    if (!optimal) status = 'none';
    else if (greedy.rest > 0) status = 'stuck';
    else if (greedy.coins.length > optimal.length) status = 'worse';
    return {
      v, greedy: greedy.coins, rest: greedy.rest, optimal, status,
    };
  });
}

function systemSteps({ moedas }) {
  const coins = descending(moedas);
  const limit = sweepLimit(coins);
  const rows = sweepRows(coins, limit);
  const hasOne = coins.includes(1);
  const system = `{${[...coins].reverse().join(', ')}}`;
  const scene = (count, extra = {}) => ({
    kind: 'sweep', coins, limit, rows: rows.slice(0, count), current: count - 1, ...extra,
  });
  const failures = (count) => rows.slice(0, count).filter((row) => row.status === 'worse' || row.status === 'stuck');
  const stats = (count) => ({ [tr('valores testados', 'values tested')]: count, [tr('erros do guloso', 'greedy mistakes')]: failures(count).length });

  const steps = [
    S(-1, tr(`Sistema ${system}`, `System ${system}`), coins.length >= 2
      ? tr(`O guloso será comparado com o ótimo para cada valor de 1 a ${limit} (${coins[0]} + ${coins[1]}, a soma das duas maiores moedas). Se o guloso errar em algum valor, o menor deles aparece aqui${hasOne ? '' : '; sem a moeda de 1, alguns valores podem nem ter troco exato'}.`, `Greedy will be compared with the optimum for each value from 1 to ${limit} (${coins[0]} + ${coins[1]}, the sum of the two largest coins). If greedy gets some value wrong, the smallest one shows up here${hasOne ? '' : '; without the 1 coin, some values may not even have exact change'}.`)
      : tr(`Com um só tipo de moeda (${coins[0]}), o troco é sempre o mesmo para o guloso e para o ótimo: só os múltiplos de ${coins[0]} têm troco exato.`, `With a single kind of coin (${coins[0]}), the change is always the same for greedy and for the optimum: only the multiples of ${coins[0]} have exact change.`), 'neutral', {
      scene: scene(0), stats: stats(0), variables: { moedas: listText(coins), [tr('até', 'up to')]: limit },
    }),
  ];

  rows.forEach((row, index) => {
    const g = row.greedy.length ? `${sumText(row.greedy)}` : '—';
    let title;
    let text;
    let tone;
    if (row.status === 'none') {
      title = tr(`${row.v}: sem troco exato`, `${row.v}: no exact change`);
      text = tr(`Nenhuma combinação das moedas soma ${row.v}.`, `No combination of the coins adds up to ${row.v}.`);
      tone = 'neutral';
    } else if (row.status === 'stuck') {
      title = tr(`${row.v}: o guloso travou`, `${row.v}: greedy got stuck`);
      text = tr(`O guloso pega ${g} e sobram ${row.rest} sem moeda que caiba, mas ${sumText(row.optimal)} resolveria com ${coinsText(row.optimal.length)}.`, `Greedy takes ${g} and ${row.rest} is left with no coin that fits, but ${sumText(row.optimal)} would do it with ${coinsText(row.optimal.length)}.`);
      tone = 'error';
    } else if (row.status === 'worse') {
      title = tr(`${row.v}: guloso ${row.greedy.length} × ótimo ${row.optimal.length}`, `${row.v}: greedy ${row.greedy.length} × optimal ${row.optimal.length}`);
      text = tr(`O guloso dá ${g} (${coinsText(row.greedy.length)}), mas ${sumText(row.optimal)} usa só ${row.optimal.length}.`, `Greedy gives ${g} (${coinsText(row.greedy.length)}), but ${sumText(row.optimal)} uses only ${row.optimal.length}.`);
      tone = 'error';
    } else {
      title = tr(`${row.v}: ${coinsText(row.greedy.length)}, ótimo`, `${row.v}: ${coinsText(row.greedy.length)}, optimal`);
      text = tr(`O guloso dá ${g}, o menor número possível de moedas para ${row.v}.`, `Greedy gives ${g}, the fewest coins possible for ${row.v}.`);
      tone = 'success';
    }
    steps.push(S(-1, title, text, tone, {
      scene: scene(index + 1), stats: stats(index + 1),
      variables: { valor: row.v, [tr('guloso', 'greedy')]: row.rest > 0 ? tr('incompleto', 'incomplete') : row.greedy.length, [tr('ótimo', 'optimal')]: row.optimal ? row.optimal.length : NONE },
    }));
  });

  const wrong = failures(limit);
  const canonical = wrong.length === 0;
  const first = wrong[0];
  steps.push(S(-1, canonical ? tr('O guloso acerta todos', 'Greedy gets them all right') : tr(`O guloso erra a partir de ${first.v}`, `Greedy goes wrong from ${first.v}`), canonical
    ? (hasOne
      ? tr(`Nenhum erro de 1 a ${limit}: pelo resultado de Kozen e Zaks, o guloso dá o troco ótimo para qualquer valor com o sistema ${system}. É um sistema canônico, como o das moedas reais.`, `No mistakes from 1 to ${limit}: by the result of Kozen and Zaks, greedy gives the optimal change for any value with the system ${system}. It is a canonical system, like that of real coins.`)
      : tr(`Nenhum erro de 1 a ${limit} entre os valores que têm troco exato. Sem a moeda de 1, porém, há valores sem troco nenhum.`, `No mistakes from 1 to ${limit} among the values that have exact change. Without the 1 coin, though, there are values with no change at all.`))
    : tr(`O guloso errou ${plural(wrong.length, 'vez', 'vezes')} de 1 a ${limit}; o menor contraexemplo é ${first.v} (guloso ${first.rest > 0 ? 'incompleto' : first.greedy.length}, ótimo ${first.optimal.length}). Com este sistema, pegar a maior moeda nem sempre faz parte da solução ótima.`, `Greedy went wrong ${plural(wrong.length, 'time', 'times')} from 1 to ${limit}; the smallest counterexample is ${first.v} (greedy ${first.rest > 0 ? 'incomplete' : first.greedy.length}, optimal ${first.optimal.length}). With this system, taking the largest coin is not always part of the optimal solution.`), canonical ? 'done' : 'error', {
    scene: scene(limit, { current: -1, summary: true }), stats: stats(limit),
    variables: { moedas: listText(coins), [tr('erros do guloso', 'greedy mistakes')]: wrong.length, [tr('menor contraexemplo', 'smallest counterexample')]: first ? first.v : NONE },
    output: [canonical ? tr(`${system}: o guloso é ótimo de 1 a ${limit}`, `${system}: greedy is optimal from 1 to ${limit}`) : tr(`${system}: o guloso erra em ${wrong.map((row) => row.v).join(', ')}`, `${system}: greedy goes wrong at ${wrong.map((row) => row.v).join(', ')}`)],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 05 · Seleção de atividades (slides 66 a 88)
// ---------------------------------------------------------------------------

function activitySteps({ lista }) {
  let list = [...lista];
  const solution = [];
  const rejected = new Set();
  let atividade = null;
  let fimAtual = NONE;
  let sorted = false;

  const names = lista.map((a) => a.nome);
  const max = Math.max(...lista.map((a) => a.fim));
  const scene = (extra = {}) => ({
    kind: 'activities', names, max, list: [...list], solution: [...solution], rejected: [...rejected], current: atividade ? atividade.nome : null, fimAtual, sorted, ...extra,
  });
  const vars = () => ({
    atividade: atividade ? activityLabel(atividade) : NONE,
    inicio: atividade ? atividade.inicio : NONE,
    fim_atual: fimAtual,
    solucao: sorted && solution.length ? setText(solution) : NONE,
  });
  const stats = () => ({ [tr('na solução', 'in the solution')]: solution.length, [tr('testes', 'tests')]: tests });
  let tests = 0;

  const steps = [
    S(ACT.head, tr('Chamada SelecaoAtividades(atividades)', 'Call ActivitySelection(activities)'), tr(`A lista tem ${plural(list.length, 'atividade', 'atividades')}: ${list.map(activityLabel).join(', ')}. O objetivo é escolher o máximo delas sem sobreposição.`, `The list has ${plural(list.length, 'activity', 'activities')}: ${list.map(activityLabel).join(', ')}. The goal is to choose as many of them as possible without overlap.`), 'neutral', {
      scene: scene(), variables: vars(), stats: stats(),
    }),
  ];

  list = byEnd(list);
  sorted = true;
  steps.push(S(ACT.sort, tr('Ordenar pelo término', 'Sort by finish time'), tr(`Ordenamos pelo fim: ${list.map((a) => `${a.nome} (${a.fim})`).join(', ')}. A primeira da lista é a que termina mais cedo e deixa mais espaço livre para as outras.`, `We sort by finish time: ${list.map((a) => `${a.nome} (${a.fim})`).join(', ')}. The first of the list is the one that finishes earliest and leaves the most free room for the others.`), 'update', {
    scene: scene({ moved: true }), variables: vars(), stats: stats(),
  }));

  const first = list[0];
  solution.push(first);
  steps.push(S(ACT.first, tr(`solucao ← {${first.nome}}`, `solution ← {${first.nome}}`), tr(`A primeira atividade, ${activityLabel(first)}, entra direto na solução: terminar mais cedo é a escolha gulosa.`, `The first activity, ${activityLabel(first)}, goes straight into the solution: finishing earliest is the greedy choice.`), 'success', {
    scene: scene({ fresh: first.nome }), variables: vars(), stats: stats(),
  }));

  fimAtual = first.fim;
  steps.push(S(ACT.end, tr(`fim_atual ← ${fimAtual}`, `current_end ← ${fimAtual}`), tr(`fim_atual guarda o término de ${first.nome}: ${fimAtual}. Daqui em diante, só cabe uma atividade que comece em ${fimAtual} ou depois.`, `current_end keeps the finish of ${first.nome}: ${fimAtual}. From now on, only an activity that starts at ${fimAtual} or later fits.`), 'update', {
    scene: scene({ fresh: first.nome }), variables: vars(), stats: stats(),
  }));

  list.forEach((a, position) => {
    atividade = a;
    steps.push(S(ACT.loop, tr(`PARA CADA atividade (${a.nome})`, `FOR EACH activity (${a.nome})`), position === 0
      ? tr(`O PARA CADA começa pela primeira atividade da lista, ${activityLabel(a)}, a mesma que já está na solução.`, `The FOR EACH starts at the first activity of the list, ${activityLabel(a)}, the same one that is already in the solution.`)
      : tr(`A seta passa para ${activityLabel(a)}.`, `The arrow moves to ${activityLabel(a)}.`), 'reading', {
      scene: scene(), variables: vars(), stats: stats(),
    }));

    tests += 1;
    const ok = a.inicio >= fimAtual;
    let text;
    if (position === 0) {
      text = tr(`${a.inicio} ≥ ${fimAtual} é falso: a primeira atividade é comparada com o próprio término, e como ela começa antes de terminar, não entra de novo.`, `${a.inicio} ≥ ${fimAtual} is false: the first activity is compared with its own finish, and since it starts before it finishes, it does not go in again.`);
    } else if (ok) {
      text = tr(`${a.inicio} ≥ ${fimAtual} é verdadeiro: ${a.nome} começa depois que a última escolhida termina. Então, seleciona.`, `${a.inicio} ≥ ${fimAtual} is true: ${a.nome} starts after the last one chosen finishes. So, select it.`);
    } else {
      text = tr(`${a.inicio} ≥ ${fimAtual} é falso: ${a.nome} começaria antes de a última escolhida terminar (às ${fimAtual}). Não seleciona.`, `${a.inicio} ≥ ${fimAtual} is false: ${a.nome} would start before the last one chosen finishes (at ${fimAtual}). Do not select it.`);
    }
    steps.push(S(ACT.test, tr(`SE inicio ≥ fim_atual: ${ok ? 'verdadeiro' : 'falso'}`, `IF start ≥ current_end: ${ok ? 'true' : 'false'}`), text, 'comparison', {
      scene: scene({ test: ok }), compare: cmp(side(tr('inicio', 'start'), a.inicio), '≥', side(tr('fim_atual', 'current_end'), fimAtual), ok), variables: vars(), stats: stats(),
    }));

    if (ok) {
      solution.push(a);
      steps.push(S(ACT.add, tr(`adicionar ${a.nome} à solucao`, `add ${a.nome} to solution`), tr(`${a.nome} entra na solução: ${setText(solution)}.`, `${a.nome} goes into the solution: ${setText(solution)}.`), 'success', {
        scene: scene({ fresh: a.nome }), variables: vars(), stats: stats(),
      }));
      const before = fimAtual;
      fimAtual = a.fim;
      steps.push(S(ACT.update, tr(`fim_atual ← ${fimAtual}`, `current_end ← ${fimAtual}`), tr(`fim_atual passa de ${before} para ${fimAtual}, o término de ${a.nome}.`, `current_end goes from ${before} to ${fimAtual}, the finish of ${a.nome}.`), 'update', {
        scene: scene({ before }), variables: vars(), stats: stats(),
      }));
    } else if (position > 0) {
      rejected.add(a.nome);
    }

    steps.push(S(ACT.endIf, tr('FIM SE', 'END IF'), position === list.length - 1
      ? tr(`Fim do teste de ${a.nome}. Era a última atividade da lista.`, `End of the test of ${a.nome}. It was the last activity of the list.`)
      : tr(`Fim do teste de ${a.nome}: o PARA CADA segue para a próxima atividade.`, `End of the test of ${a.nome}: the FOR EACH moves on to the next activity.`), 'neutral', {
      scene: scene(), variables: vars(), stats: stats(),
    }));
  });

  atividade = null;
  steps.push(S(ACT.endFor, tr('FIM PARA', 'END FOR'), tr(`Todas as ${list.length} atividades foram vistas, cada uma uma única vez.`, `All ${list.length} activities have been seen, each one a single time.`), 'neutral', {
    scene: scene(), variables: { ...vars(), atividade: activityLabel(list[list.length - 1]), inicio: list[list.length - 1].inicio }, stats: stats(),
  }));

  steps.push(S(ACT.ret, tr(`Retorna ${setText(solution)}`, `Returns ${setText(solution)}`), tr(`A solução tem ${plural(solution.length, 'atividade', 'atividades')} compatíveis: ${solution.map(activityLabel).join(', ')}. Nenhuma outra escolha conseguiria mais: terminar mais cedo é uma escolha gulosa que sempre faz parte de uma solução ótima.`, `The solution has ${plural(solution.length, 'compatible activity', 'compatible activities')}: ${solution.map(activityLabel).join(', ')}. No other choice could get more: finishing earliest is a greedy choice that is always part of an optimal solution.`), 'done', {
    scene: scene(), variables: { ...vars(), atividade: activityLabel(list[list.length - 1]), inicio: list[list.length - 1].inicio }, stats: stats(),
    output: [tr(`SelecaoAtividades = ${setText(solution)}`, `ActivitySelection = ${setText(solution)}`)],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 06 · Por que terminar mais cedo? (três critérios em paralelo)
// ---------------------------------------------------------------------------

function criteriaSteps({ lista }) {
  const best = bestSelection(lista);
  const lanes = CRITERIA.map((criterion) => ({
    ...criterion, order: criterion.order(lista), chosen: [], rejected: [], current: null, conflict: null,
  }));
  const snapshot = (extra = {}) => ({
    kind: 'criteria',
    list: lista,
    max: Math.max(...lista.map((a) => a.fim)),
    best: extra.showBest ? best : null,
    sorted: extra.sorted ?? true,
    lanes: lanes.map((lane) => ({
      id: lane.id, label: lane.label, key: lane.key, order: lane.order, chosen: [...lane.chosen], rejected: [...lane.rejected], current: lane.current, conflict: lane.conflict, ok: lane.ok,
    })),
  });
  const stats = () => Object.fromEntries(lanes.map((lane) => [lane.label, lane.chosen.length]));

  const steps = [
    S(CRI.head, tr('As mesmas atividades, três critérios', 'The same activities, three criteria'), tr(`As ${lista.length} atividades: ${lista.map(activityLabel).join(', ')}. Cada critério vai ordenar a lista do seu jeito e pegar, na ordem, toda atividade que não conflita com as já escolhidas.`, `The ${lista.length} activities: ${lista.map(activityLabel).join(', ')}. Each criterion will sort the list its own way and take, in order, every activity that does not conflict with the ones already chosen.`), 'neutral', {
      scene: snapshot({ sorted: false }), stats: stats(),
    }),
    S(CRI.sort, tr('Cada critério ordena a lista', 'Each criterion sorts the list'), lanes.map((lane) => `${lane.label}: ${lane.order.map((a) => a.nome).join(', ')}`).join(' · '), 'update', {
      scene: snapshot(), stats: stats(),
    }),
  ];

  for (let round = 0; round < lista.length; round += 1) {
    const notes = [];
    lanes.forEach((lane) => {
      const a = lane.order[round];
      const blocker = lane.chosen.find((b) => overlaps(a, b));
      lane.current = a.nome;
      lane.conflict = blocker ? blocker.nome : null;
      lane.ok = !blocker;
      if (blocker) lane.rejected.push(a.nome);
      else lane.chosen.push(a);
      notes.push(blocker
        ? tr(`${lane.label}: ${a.nome} conflita com ${blocker.nome}`, `${lane.label}: ${a.nome} conflicts with ${blocker.nome}`)
        : tr(`${lane.label}: pega ${a.nome}`, `${lane.label}: takes ${a.nome}`));
    });
    steps.push(S(CRI.test, tr(`Rodada ${round + 1}: a ${round + 1}ª de cada ordem`, `Round ${round + 1}: number ${round + 1} of each order`), `${notes.join('. ')}.`, 'comparison', {
      scene: snapshot(), stats: stats(),
    }));
  }

  lanes.forEach((lane) => {
    lane.current = null;
    lane.conflict = null;
    lane.ok = undefined;
  });
  const winners = lanes.filter((lane) => lane.chosen.length === best.length);
  const losers = lanes.filter((lane) => lane.chosen.length < best.length);
  steps.push(S(CRI.ret, tr(`Máximo possível: ${best.length}`, `Largest possible: ${best.length}`), losers.length
    ? tr(`O máximo de atividades compatíveis é ${best.length} (${setText(best)}). ${winners.map((lane) => lane.label).join(' e ')} chegou lá; ${losers.map((lane) => `${lane.label} ficou com ${lane.chosen.length}`).join(' e ')}. Um critério guloso só funciona se a escolha local sempre fizer parte de uma solução ótima.`, `The largest number of compatible activities is ${best.length} (${setText(best)}). ${winners.map((lane) => lane.label).join(' and ')} got there; ${losers.map((lane) => `${lane.label} ended with ${lane.chosen.length}`).join(' and ')}. A greedy criterion only works if the local choice is always part of an optimal solution.`)
    : tr(`O máximo de atividades compatíveis é ${best.length}, e os três critérios chegaram lá com estas atividades. Só "termina mais cedo", porém, acerta com qualquer entrada: tente o exemplo 1.`, `The largest number of compatible activities is ${best.length}, and the three criteria got there with these activities. Only "finishes earliest", though, is right for any input: try example 1.`), losers.length ? 'warning' : 'done', {
    scene: snapshot({ showBest: true }), stats: stats(),
    output: lanes.map((lane) => `${lane.label}: ${setText(lane.chosen)} (${lane.chosen.length})`).concat(tr(`Máximo: ${setText(best)} (${best.length})`, `Largest: ${setText(best)} (${best.length})`)),
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 07 e 08 · Mochila (exercício 3)
// ---------------------------------------------------------------------------

function knapsackSteps({ itens, capacidade }, fractional) {
  const L = fractional ? FRA : WHO;
  const name = fractional ? tr('MochilaFracionaria', 'FractionalKnapsack') : tr('MochilaGulosa01', 'GreedyKnapsack01');
  let list = [...itens];
  let sorted = false;
  const taken = [];
  const skipped = new Set();
  let espaco = NONE;
  let item = null;
  let fracao = NONE;
  const total = () => taken.reduce((sum, t) => sum + t.part * t.item.valor, 0);

  const scene = (extra = {}) => ({
    kind: 'knapsack', list: [...list], sorted, taken: taken.map((t) => ({ ...t })), skipped: [...skipped], current: item ? item.nome : null, capacidade, espaco, fractional, ...extra,
  });
  const vars = () => {
    const base = {
      item: item ? `${item.nome} (${fmt(item.peso)} kg, ${fmt(item.valor)})` : NONE,
      espaco: espaco === NONE ? NONE : fmt(espaco),
      solucao: taken.length ? taken.map((t) => (t.part < 1 ? `${fracText(t.part * t.item.peso, t.item.peso)} ${t.item.nome}` : t.item.nome)).join(', ') : (espaco === NONE ? NONE : tr('vazia', 'empty')),
      utilidade: fmt(total()),
    };
    if (fractional) base.fracao = fracao;
    return base;
  };

  const steps = [
    S(L.head, tr(`Chamada ${name}(itens, ${fmt(capacidade)})`, `Call ${name}(items, ${fmt(capacidade)})`), tr(`A mochila aguenta ${fmt(capacidade)} kg. Os itens: ${list.map((x) => `${x.nome} (${fmt(x.peso)} kg, utilidade ${fmt(x.valor)})`).join(', ')}.${fractional ? ' Um item que não cabe inteiro pode ser levado em parte.' : ' Cada item entra inteiro ou fica de fora.'}`, `The knapsack holds ${fmt(capacidade)} kg. The items: ${list.map((x) => `${x.nome} (${fmt(x.peso)} kg, usefulness ${fmt(x.valor)})`).join(', ')}.${fractional ? ' An item that does not fit whole can be taken in part.' : ' Each item goes in whole or stays out.'}`), 'neutral', {
      scene: scene(), variables: vars(),
    }),
  ];

  list = byRatio(list);
  sorted = true;
  steps.push(S(L.sort, tr('Ordenar por valor/peso', 'Sort by value/weight'), tr(`Utilidade por kg: ${list.map((x) => `${x.nome} ${fmt(ratio(x))}`).join(', ')}. O critério guloso pega primeiro quem traz mais utilidade por kg.`, `Usefulness per kg: ${list.map((x) => `${x.nome} ${fmt(ratio(x))}`).join(', ')}. The greedy criterion takes first whatever brings the most usefulness per kg.`), 'update', {
    scene: scene({ moved: true }), variables: vars(),
  }));

  steps.push(S(L.empty, tr('solucao ← lista_vazia', 'solution ← empty_list'), tr('A mochila começa vazia.', 'The knapsack starts empty.'), 'update', {
    scene: scene(), variables: { ...vars(), solucao: tr('vazia', 'empty') },
  }));
  espaco = capacidade;
  steps.push(S(L.space, tr(`espaco ← ${fmt(capacidade)}`, `space ← ${fmt(capacidade)}`), tr(`Há ${fmt(capacidade)} kg livres.`, `There are ${fmt(capacidade)} kg free.`), 'update', {
    scene: scene(), variables: vars(),
  }));

  list.forEach((x, position) => {
    item = x;
    steps.push(S(L.loop, tr(`PARA CADA item (${x.nome})`, `FOR EACH item (${x.nome})`), tr(`${position === 0 ? 'O primeiro' : 'O próximo'} pela razão valor/peso: ${x.nome}, ${fmt(x.peso)} kg e utilidade ${fmt(x.valor)} (${fmt(ratio(x))} por kg).`, `${position === 0 ? 'The first' : 'The next'} by value/weight ratio: ${x.nome}, ${fmt(x.peso)} kg and usefulness ${fmt(x.valor)} (${fmt(ratio(x))} per kg).`), 'reading', {
      scene: scene(), variables: vars(),
    }));

    const fits = x.peso <= espaco;
    steps.push(S(L.test, tr(`SE item.peso ≤ espaco: ${fits ? 'verdadeiro' : 'falso'}`, `IF item.weight ≤ space: ${fits ? 'true' : 'false'}`), fits
      ? tr(`${fmt(x.peso)} ≤ ${fmt(espaco)}: ${x.nome} cabe inteiro.`, `${fmt(x.peso)} ≤ ${fmt(espaco)}: ${x.nome} fits whole.`)
      : tr(`${fmt(x.peso)} ≤ ${fmt(espaco)} é falso: ${x.nome} não cabe inteiro${espaco === 0 ? ', a mochila já está cheia' : ''}.`, `${fmt(x.peso)} ≤ ${fmt(espaco)} is false: ${x.nome} does not fit whole${espaco === 0 ? ', the knapsack is already full' : ''}.`), 'comparison', {
      scene: scene(), compare: cmp(side(tr('item.peso', 'item.weight'), x.peso), '≤', side(tr('espaco', 'space'), espaco), fits), variables: vars(),
    }));

    if (fits) {
      taken.push({ item: x, part: 1 });
      steps.push(S(L.add, tr(`${x.nome} entra inteiro`, `${x.nome} goes in whole`), tr(`${x.nome} vai para a mochila: utilidade ${fmt(total())} até aqui.`, `${x.nome} goes into the knapsack: usefulness ${fmt(total())} so far.`), 'success', {
        scene: scene({ fresh: x.nome }), variables: vars(),
      }));
      const before = espaco;
      espaco = Math.round((espaco - x.peso) * 1e9) / 1e9;
      steps.push(S(L.sub, `${tr('espaco', 'space')} ← ${fmt(before)} - ${fmt(x.peso)} = ${fmt(espaco)}`, espaco === 0 ? tr('A mochila ficou cheia.', 'The knapsack is full.') : tr(`Sobram ${fmt(espaco)} kg.`, `${fmt(espaco)} kg are left.`), 'update', {
        scene: scene(), variables: vars(),
      }));
    } else if (fractional) {
      const room = espaco > 0;
      steps.push(S(L.elseIf, tr(`SENÃO SE espaco > 0: ${room ? 'verdadeiro' : 'falso'}`, `ELSE IF space > 0: ${room ? 'true' : 'false'}`), room
        ? tr(`Ainda há ${fmt(espaco)} kg livres: dá para levar uma parte de ${x.nome}.`, `There are still ${fmt(espaco)} kg free: part of ${x.nome} can be taken.`)
        : tr(`Não há espaço livre: ${x.nome} fica de fora.`, `There is no free room: ${x.nome} stays out.`), 'comparison', {
        scene: scene(), compare: cmp(side(tr('espaco', 'space'), espaco), '>', side('', 0), room), variables: vars(),
      }));
      if (room) {
        const part = espaco / x.peso;
        fracao = `${fracText(espaco, x.peso)} ≈ ${fmt(Math.round(part * 100) / 100)}`;
        steps.push(S(L.frac, tr(`fracao ← ${fracText(espaco, x.peso)}`, `fraction ← ${fracText(espaco, x.peso)}`), tr(`Cabem ${fmt(espaco)} dos ${fmt(x.peso)} kg de ${x.nome}: a fração ${fracText(espaco, x.peso)}, cerca de ${Math.round(part * 100)}% do item.`, `${fmt(espaco)} of the ${fmt(x.peso)} kg of ${x.nome} fit: the fraction ${fracText(espaco, x.peso)}, about ${Math.round(part * 100)}% of the item.`), 'update', {
          scene: scene(), variables: vars(),
        }));
        taken.push({ item: x, part });
        steps.push(S(L.addFrac, tr(`${fracText(espaco, x.peso)} de ${x.nome} entra`, `${fracText(espaco, x.peso)} of ${x.nome} goes in`), tr(`A fração leva ${fmt(espaco)} kg e ${fmt(Math.round(part * x.valor * 100) / 100)} de utilidade (${fracText(espaco, x.peso)} × ${fmt(x.valor)}): ${fmt(Math.round(total() * 100) / 100)} ao todo.`, `The fraction takes ${fmt(espaco)} kg and ${fmt(Math.round(part * x.valor * 100) / 100)} of usefulness (${fracText(espaco, x.peso)} × ${fmt(x.valor)}): ${fmt(Math.round(total() * 100) / 100)} in all.`), 'success', {
          scene: scene({ fresh: x.nome }), variables: vars(),
        }));
        espaco = 0;
        steps.push(S(L.zero, tr('espaco ← 0', 'space ← 0'), tr('A mochila ficou cheia: os próximos itens não cabem mais.', 'The knapsack is full: the next items no longer fit.'), 'update', {
          scene: scene(), variables: vars(),
        }));
      } else {
        skipped.add(x.nome);
      }
    } else {
      skipped.add(x.nome);
    }

    steps.push(S(L.endIf, tr('FIM SE', 'END IF'), position === list.length - 1 ? tr('Era o último item.', 'It was the last item.') : tr('O PARA CADA segue para o próximo item.', 'The FOR EACH moves on to the next item.'), 'neutral', {
      scene: scene(), variables: vars(),
    }));
  });

  steps.push(S(L.endFor, tr('FIM PARA', 'END FOR'), tr('Todos os itens foram vistos, na ordem da razão valor/peso.', 'Every item has been seen, in value/weight order.'), 'neutral', {
    scene: scene(), variables: vars(),
  }));
  item = null;

  const used = Math.round((capacidade - espaco) * 100) / 100;
  const value = Math.round(total() * 100) / 100;
  const greedySummary = taken.map((t) => (t.part < 1 ? `${Math.round(t.part * 100)}% ${t.item.nome}` : t.item.nome)).join(' + ') || tr('nada', 'nothing');
  if (fractional) {
    steps.push(S(L.ret, tr(`Utilidade ${fmt(value)}`, `Usefulness ${fmt(value)}`), tr(`A mochila leva ${greedySummary}: ${fmt(used)} de ${fmt(capacidade)} kg e utilidade ${fmt(value)}. Podendo fracionar, nenhuma outra escolha dá mais: cada kg foi para o item que mais rende por kg.`, `The knapsack takes ${greedySummary}: ${fmt(used)} of ${fmt(capacidade)} kg and usefulness ${fmt(value)}. With fractions allowed, no other choice gives more: each kg went to the item that yields the most per kg.`), 'done', {
      scene: scene(), variables: vars(), output: [`${name} = ${greedySummary} (${tr('utilidade', 'usefulness')} ${fmt(value)})`],
    }));
    return steps;
  }

  steps.push(S(L.ret, tr(`Guloso: utilidade ${fmt(value)}`, `Greedy: usefulness ${fmt(value)}`), tr(`O guloso leva ${greedySummary}: ${fmt(used)} de ${fmt(capacidade)} kg e utilidade ${fmt(value)}${espaco > 0 ? `, com ${fmt(espaco)} kg sobrando` : ''}. Será que é a melhor mochila?`, `Greedy takes ${greedySummary}: ${fmt(used)} of ${fmt(capacidade)} kg and usefulness ${fmt(value)}${espaco > 0 ? `, with ${fmt(espaco)} kg to spare` : ''}. Is it the best knapsack?`), 'reading', {
    scene: scene(), variables: vars(),
  }));

  const best = bestKnapsack(itens, capacidade);
  const bestValue = Math.round(best.total * 100) / 100;
  const bestSummary = best.taken.map((t) => t.item.nome).join(' + ') || tr('nada', 'nothing');
  const lost = bestValue > value + 1e-9;
  steps.push(S(-1, lost ? tr(`O guloso falhou: ${fmt(value)} × ${fmt(bestValue)}`, `Greedy failed: ${fmt(value)} × ${fmt(bestValue)}`) : tr('O guloso acertou', 'Greedy got it right'), lost
    ? tr(`A melhor mochila é ${bestSummary}: ${fmt(best.weight)} kg e utilidade ${fmt(bestValue)}, contra ${fmt(value)} do guloso. Sem poder fracionar, pegar a melhor razão primeiro pode desperdiçar espaço: a escolha local não faz parte da solução ótima.`, `The best knapsack is ${bestSummary}: ${fmt(best.weight)} kg and usefulness ${fmt(bestValue)}, against ${fmt(value)} for greedy. Without fractions, taking the best ratio first can waste room: the local choice is not part of the optimal solution.`)
    : tr(`Nenhuma combinação dá mais que ${fmt(value)}: aqui o guloso chegou à melhor mochila. Mas na mochila 0/1 isso não é garantido; teste outras capacidades.`, `No combination gives more than ${fmt(value)}: here greedy reached the best knapsack. But in the 0/1 knapsack that is not guaranteed; test other capacities.`), lost ? 'error' : 'done', {
    scene: scene({ best: best.taken.map((t) => ({ ...t })) }),
    variables: { [tr('guloso', 'greedy')]: fmt(value), [tr('ótimo', 'optimal')]: fmt(bestValue) },
    output: [`${tr('Guloso', 'Greedy')}: ${greedySummary} (${fmt(value)})`, `${tr('Ótimo', 'Optimal')}: ${bestSummary} (${fmt(bestValue)})`],
  }));
  return steps;
}

// ---------------------------------------------------------------------------

const BUILDERS = {
  'troco-ideia': ideaSteps,
  troco: changeSteps,
  'troco-falha': failSteps,
  'troco-sistemas': systemSteps,
  atividades: activitySteps,
  'atividades-criterios': criteriaSteps,
  mochila: (data) => knapsackSteps(data, true),
  'mochila-01': (data) => knapsackSteps(data, false),
};

export function buildSteps(algorithmId, data) {
  const id = BUILDERS[algorithmId] ? algorithmId : 'troco-ideia';
  return BUILDERS[id](data[id] ?? DEFAULT_DATA[id]);
}
