import { tr } from '../../core/i18n.js';

// Pseudocódigos das aulas de Programação Dinâmica (Algoritmos 2, aulas 06 e 07), linha por linha como nos slides,
// no estilo do site (palavras-chave em maiúsculas e ← na atribuição). Onde o slide não fecha um bloco (FIM SE,
// FIM), a linha foi acrescentada no fim do bloco, sem mudar a ordem das outras. As linhas em branco dos slides
// também ficam, para a numeração acompanhar o desenho da aula. Cada objeto de índices dá nome às linhas que os
// passos usam (steps.js).

/** Fibonacci sem PD (Parte 1, slide 6). */
export const FIB_CODE = [
  tr('FUNÇÃO fib(n)', 'FUNCTION fib(n)'),
  tr('  SE n == 0 OU n == 1 ENTÃO', '  IF n == 0 OR n == 1 THEN'),
  tr('    RETORNE n', '    RETURN n'),
  tr('  SENÃO', '  ELSE'),
  tr('    RETORNE fib(n-1) + fib(n-2)', '    RETURN fib(n-1) + fib(n-2)'),
  tr('  FIM SE', '  END IF'),
  tr('FIM', 'END'),
];
export const FIB = { head: 0, test: 1, base: 2, rec: 4 };

/** Top-down (Parte 1, slide 13; execução de fib_memo(3) nos slides 14 a 36). */
export const MEMO_CODE = [
  tr('FUNÇÃO fib_memo(n, tabela)', 'FUNCTION fib_memo(n, table)'),
  tr('  SE tabela[n] != 0 ENTÃO', '  IF table[n] != 0 THEN'),
  tr('    RETORNE tabela[n]', '    RETURN table[n]'),
  tr('  FIM SE', '  END IF'),
  tr('  SE n == 0 OU n == 1 ENTÃO', '  IF n == 0 OR n == 1 THEN'),
  tr('    tabela[n] ← n', '    table[n] ← n'),
  tr('  SENÃO', '  ELSE'),
  tr('    tabela[n] ← fib_memo(n-1, tabela) + fib_memo(n-2, tabela)', '    table[n] ← fib_memo(n-1, table) + fib_memo(n-2, table)'),
  tr('  FIM SE', '  END IF'),
  tr('  RETORNE tabela[n]', '  RETURN table[n]'),
  tr('FIM', 'END'),
];
export const MEMO = { head: 0, hit: 1, hitRet: 2, test: 4, base: 5, rec: 7, ret: 9 };

/** Bottom-up (Parte 1, slide 40; execução de fib_bottom(3) nos slides 41 a 48). */
export const BOTTOM_CODE = [
  tr('FUNÇÃO fib_bottom(n)', 'FUNCTION fib_bottom(n)'),
  tr('  tabela[0] ← 0', '  table[0] ← 0'),
  tr('  tabela[1] ← 1', '  table[1] ← 1'),
  tr('  PARA i DE 2 ATÉ n FAÇA', '  FOR i FROM 2 TO n DO'),
  tr('    tabela[i] ← tabela[i-1] + tabela[i-2]', '    table[i] ← table[i-1] + table[i-2]'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE tabela[n]', '  RETURN table[n]'),
  tr('FIM', 'END'),
];
export const BOTTOM = { head: 0, zero: 1, one: 2, loop: 3, sum: 4, endFor: 5, ret: 6 };

/** Caminhos em uma grade sem PD (Parte 1, slide 56; execução de caminhos(1, 1) nos slides 59 a 66). */
export const GRID_REC_CODE = [
  tr('FUNÇÃO caminhos(i, j)', 'FUNCTION paths(i, j)'),
  tr('  SE i == 0 OU j == 0 ENTÃO', '  IF i == 0 OR j == 0 THEN'),
  tr('    RETORNE 1', '    RETURN 1'),
  tr('  SENÃO', '  ELSE'),
  tr('    RETORNE caminhos(i-1, j) + caminhos(i, j-1)', '    RETURN paths(i-1, j) + paths(i, j-1)'),
  tr('  FIM SE', '  END IF'),
  tr('FIM', 'END'),
];
export const GRID_REC = { head: 0, test: 1, base: 2, rec: 4 };

/** Caminhos em uma grade com PD (Parte 1, slides 67 a 83; execução de caminhosDP(2, 2) nos slides 68 a 83). */
export const GRID_DP_CODE = [
  tr('FUNÇÃO caminhosDP(m, n)', 'FUNCTION pathsDP(m, n)'),
  tr('  criar dp[0..m][0..n]', '  create dp[0..m][0..n]'),
  tr('  PARA i DE 0 ATÉ m FAÇA', '  FOR i FROM 0 TO m DO'),
  tr('    dp[i][0] ← 1', '    dp[i][0] ← 1'),
  tr('  FIM PARA', '  END FOR'),
  tr('  PARA j DE 0 ATÉ n FAÇA', '  FOR j FROM 0 TO n DO'),
  tr('    dp[0][j] ← 1', '    dp[0][j] ← 1'),
  tr('  FIM PARA', '  END FOR'),
  tr('  PARA i DE 1 ATÉ m FAÇA', '  FOR i FROM 1 TO m DO'),
  tr('    PARA j DE 1 ATÉ n FAÇA', '    FOR j FROM 1 TO n DO'),
  tr('      dp[i][j] ← dp[i-1][j] + dp[i][j-1]', '      dp[i][j] ← dp[i-1][j] + dp[i][j-1]'),
  tr('    FIM PARA', '    END FOR'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE dp[m][n]', '  RETURN dp[m][n]'),
  tr('FIM', 'END'),
];
export const GRID_DP = { head: 0, create: 1, column: 3, row: 6, loopI: 8, loopJ: 9, sum: 10, ret: 13 };

/** Troco com moedas sem PD (Parte 1, slide 89; execução com moedas {1, 2} e V = 3 nos slides 91 a 102, interrompida). */
export const COIN_REC_CODE = [
  tr('FUNÇÃO maneiras_rec(moedas[], i, v)', 'FUNCTION ways_rec(coins[], i, v)'),
  tr('  SE v == 0 ENTÃO', '  IF v == 0 THEN'),
  tr('    // achou uma forma exata', '    // found an exact way'),
  tr('    RETORNE 1', '    RETURN 1'),
  tr('  FIM SE', '  END IF'),
  tr('  SE v < 0 OU i == tamanho(moedas) ENTÃO', '  IF v < 0 OR i == length(coins) THEN'),
  tr('    // estourou ou acabaram as moedas', '    // went over or ran out of coins'),
  tr('    RETORNE 0', '    RETURN 0'),
  tr('  FIM SE', '  END IF'),
  '',
  tr('  // não usa a moeda i', '  // does not use coin i'),
  tr('  sem ← maneiras_rec(moedas, i + 1, v)', '  without ← ways_rec(coins, i + 1, v)'),
  '',
  tr('  // usa a moeda i (permanece no i, porque pode usar de novo)', '  // uses coin i (stays at i, because it can be used again)'),
  tr('  com ← maneiras_rec(moedas, i, v - moedas[i])', '  with ← ways_rec(coins, i, v - coins[i])'),
  '',
  tr('  RETORNE sem + com', '  RETURN without + with'),
  tr('FIM', 'END'),
];
export const COIN_REC = { head: 0, zero: 1, one: 3, out: 5, none: 7, skip: 11, take: 14, ret: 16 };

/** Troco com moedas, top-down (Parte 1, slide 105). */
export const COIN_TD_CODE = [
  tr('// tabela memo: inicialize com -1 (desconhecido)', '// memo table: initialize with -1 (unknown)'),
  tr('FUNÇÃO maneiras_topdown(moedas[], i, v)', 'FUNCTION ways_topdown(coins[], i, v)'),
  tr('  SE v == 0 ENTÃO', '  IF v == 0 THEN'),
  tr('    RETORNE 1', '    RETURN 1'),
  tr('  FIM SE', '  END IF'),
  tr('  SE v < 0 OU i == tamanho(moedas) ENTÃO', '  IF v < 0 OR i == length(coins) THEN'),
  tr('    RETORNE 0', '    RETURN 0'),
  tr('  FIM SE', '  END IF'),
  tr('  SE memo[i][v] != -1 ENTÃO', '  IF memo[i][v] != -1 THEN'),
  tr('    RETORNE memo[i][v]', '    RETURN memo[i][v]'),
  tr('  FIM SE', '  END IF'),
  tr('  sem ← maneiras_topdown(moedas, i + 1, v)', '  without ← ways_topdown(coins, i + 1, v)'),
  tr('  com ← maneiras_topdown(moedas, i, v - moedas[i])', '  with ← ways_topdown(coins, i, v - coins[i])'),
  tr('  memo[i][v] ← sem + com', '  memo[i][v] ← without + with'),
  tr('  RETORNE memo[i][v]', '  RETURN memo[i][v]'),
  tr('FIM', 'END'),
];
export const COIN_TD = { head: 1, zero: 2, one: 3, out: 5, none: 6, hit: 8, hitRet: 9, skip: 11, take: 12, store: 13, ret: 14 };

/** Troco com moedas, bottom-up (Parte 1, slide 107; execução com moedas {1, 2} e V = 3 nos slides 109 a 126). */
export const COIN_BU_CODE = [
  tr('FUNÇÃO maneiras_bottomup(moedas, V)', 'FUNCTION ways_bottomup(coins, V)'),
  tr('  criar dp[0..V] e preencher com 0', '  create dp[0..V] and fill it with 0'),
  tr('  dp[0] ← 1    // 1 forma de fazer 0: não escolher moeda', '  dp[0] ← 1    // 1 way to make 0: choose no coin'),
  tr('  PARA CADA moeda m EM moedas FAÇA    // moedas por fora', '  FOR EACH coin m IN coins DO    // coins on the outside'),
  tr('    PARA v DE m ATÉ V FAÇA', '    FOR v FROM m TO V DO'),
  tr('      dp[v] ← dp[v] + dp[v - m]', '      dp[v] ← dp[v] + dp[v - m]'),
  tr('    FIM PARA', '    END FOR'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE dp[V]', '  RETURN dp[V]'),
  tr('FIM', 'END'),
];
export const COIN_BU = { head: 0, create: 1, zero: 2, coins: 3, loop: 4, sum: 5, ret: 8 };

/** Corte de hastes sem PD (deck do corte de hastes, slides 9 e 11). */
export const ROD_REC_CODE = [
  tr('FUNÇÃO cutRod(preco[], n)', 'FUNCTION cutRod(price[], n)'),
  tr('  SE n == 0 ENTÃO', '  IF n == 0 THEN'),
  tr('    RETORNE 0', '    RETURN 0'),
  tr('  FIM SE', '  END IF'),
  tr('  melhor ← -∞', '  best ← -∞'),
  tr('  PARA i DE 1 ATÉ n FAÇA', '  FOR i FROM 1 TO n DO'),
  tr('    melhor ← max(melhor, preco[i] + cutRod(preco, n - i))', '    best ← max(best, price[i] + cutRod(price, n - i))'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE melhor', '  RETURN best'),
  tr('FIM', 'END'),
];
export const ROD_REC = { head: 0, test: 1, base: 2, init: 4, loop: 5, max: 6, ret: 8 };

/** Corte de hastes, bottom-up 1D (deck do corte de hastes, slide 13; execução com n = 4 nos slides 16 a 51). */
export const ROD_BU_CODE = [
  tr('FUNÇÃO cutRodDP(preco[], n)', 'FUNCTION cutRodDP(price[], n)'),
  tr('  criar tabela dp[0..n]', '  create table dp[0..n]'),
  tr('  dp[0] ← 0', '  dp[0] ← 0'),
  '',
  tr('  PARA j DE 1 ATÉ n FAÇA', '  FOR j FROM 1 TO n DO'),
  tr('    melhor ← -∞', '    best ← -∞'),
  tr('    PARA i DE 1 ATÉ j FAÇA', '    FOR i FROM 1 TO j DO'),
  tr('      melhor ← max(melhor, preco[i] + dp[j - i])', '      best ← max(best, price[i] + dp[j - i])'),
  tr('    FIM PARA', '    END FOR'),
  tr('    dp[j] ← melhor', '    dp[j] ← best'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE dp[n]', '  RETURN dp[n]'),
  tr('FIM', 'END'),
];
export const ROD_BU = { head: 0, create: 1, zero: 2, loopJ: 4, init: 5, loopI: 6, max: 7, store: 9, ret: 11 };

/** Corte de hastes, top-down (deck do corte de hastes, slide 52). */
export const ROD_TD_CODE = [
  tr('// preco[1..n]; preco[0] ignorado', '// price[1..n]; price[0] ignored'),
  tr('FUNÇÃO cutRodTopDown(preco[0..n], n)', 'FUNCTION cutRodTopDown(price[0..n], n)'),
  tr('  criar vetor memo[0..n] e preencher com -∞', '  create array memo[0..n] and fill it with -∞'),
  tr('  memo[0] ← 0', '  memo[0] ← 0'),
  tr('  RETORNE solve(n, preco, memo)', '  RETURN solve(n, price, memo)'),
  tr('FIM', 'END'),
  '',
  tr('FUNÇÃO solve(t, preco, memo)', 'FUNCTION solve(t, price, memo)'),
  tr('  SE memo[t] != -∞ ENTÃO', '  IF memo[t] != -∞ THEN'),
  tr('    RETORNE memo[t]', '    RETURN memo[t]'),
  tr('  FIM SE', '  END IF'),
  tr('  melhor ← -∞', '  best ← -∞'),
  tr('  // i = primeiro corte testado', '  // i = first cut tested'),
  tr('  PARA i DE 1 ATÉ t FAÇA', '  FOR i FROM 1 TO t DO'),
  tr('    cand ← preco[i] + solve(t - i, preco, memo)', '    cand ← price[i] + solve(t - i, price, memo)'),
  tr('    SE cand > melhor ENTÃO', '    IF cand > best THEN'),
  tr('      melhor ← cand', '      best ← cand'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  memo[t] ← melhor', '  memo[t] ← best'),
  tr('  RETORNE melhor', '  RETURN best'),
  tr('FIM', 'END'),
];
export const ROD_TD = {
  head: 1, create: 2, zero: 3, call: 4, solve: 7, hit: 8, hitRet: 9, init: 11, loop: 13, cand: 14, test: 15, update: 16, store: 19, ret: 20,
};

/** Mochila 0/1 sem PD (deck da mochila, slides 17 e 18; árvore de chamadas de knap(3, 4) no slide 21). */
export const KNAP_REC_CODE = [
  tr('FUNÇÃO knap(i, W)', 'FUNCTION knap(i, W)'),
  tr('  SE i == 0 OU W == 0 ENTÃO', '  IF i == 0 OR W == 0 THEN'),
  tr('    RETORNE 0', '    RETURN 0'),
  tr('  FIM SE', '  END IF'),
  tr('  SE peso[i] > W ENTÃO', '  IF weight[i] > W THEN'),
  tr('    RETORNE knap(i-1, W)', '    RETURN knap(i-1, W)'),
  tr('  SENÃO', '  ELSE'),
  tr('    excluir ← knap(i-1, W)', '    exclude ← knap(i-1, W)'),
  tr('    incluir ← valor[i] + knap(i-1, W - peso[i])', '    include ← value[i] + knap(i-1, W - weight[i])'),
  tr('    RETORNE max(incluir, excluir)', '    RETURN max(include, exclude)'),
  tr('  FIM SE', '  END IF'),
  tr('FIM', 'END'),
];
export const KNAP_REC = { head: 0, test: 1, base: 2, heavy: 4, skip: 5, exclude: 7, include: 8, ret: 9 };

/** Mochila 0/1, bottom-up 2D (deck da mochila; execução com W = 4 nos slides 28 a 123). */
export const KNAP_2D_CODE = [
  tr('FUNÇÃO knapDP(peso[], valor[], n, W)', 'FUNCTION knapDP(weight[], value[], n, W)'),
  tr('  criar tabela[0..n][0..W]', '  create table[0..n][0..W]'),
  tr('  PARA i DE 0 ATÉ n FAÇA', '  FOR i FROM 0 TO n DO'),
  tr('    PARA w DE 0 ATÉ W FAÇA', '    FOR w FROM 0 TO W DO'),
  tr('      SE i == 0 OU w == 0 ENTÃO', '      IF i == 0 OR w == 0 THEN'),
  tr('        tabela[i][w] ← 0', '        table[i][w] ← 0'),
  tr('      SENÃO', '      ELSE'),
  tr('        SE peso[i-1] <= w ENTÃO', '        IF weight[i-1] <= w THEN'),
  tr('          incluir ← valor[i-1] + tabela[i-1][w - peso[i-1]]', '          include ← value[i-1] + table[i-1][w - weight[i-1]]'),
  tr('          excluir ← tabela[i-1][w]', '          exclude ← table[i-1][w]'),
  tr('          tabela[i][w] ← max(incluir, excluir)', '          table[i][w] ← max(include, exclude)'),
  tr('        SENÃO', '        ELSE'),
  tr('          tabela[i][w] ← tabela[i-1][w]', '          table[i][w] ← table[i-1][w]'),
  tr('        FIM SE', '        END IF'),
  tr('      FIM SE', '      END IF'),
  tr('    FIM PARA', '    END FOR'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE tabela[n][W]', '  RETURN table[n][W]'),
  tr('FIM', 'END'),
];
export const KNAP_2D = {
  head: 0, create: 1, loopI: 2, loopW: 3, base: 4, zero: 5, fits: 7, include: 8, exclude: 9, max: 10, copy: 12, endInner: 13, endOuter: 14, endFor: 15, ret: 17,
};

/** Mochila 0/1, bottom-up 1D (deck da mochila, slide 125). */
export const KNAP_1D_CODE = [
  tr('FUNÇÃO knapDP1D(peso[0..n-1], valor[0..n-1], n, W)', 'FUNCTION knapDP1D(weight[0..n-1], value[0..n-1], n, W)'),
  tr('  criar vetor dp[0..W], inicializar com 0', '  create array dp[0..W], initialize it with 0'),
  tr('  // percorre os itens', '  // goes through the items'),
  tr('  PARA i DE 0 ATÉ n-1 FAÇA', '  FOR i FROM 0 TO n-1 DO'),
  tr('    // percorre capacidades de trás para frente', '    // goes through the capacities from back to front'),
  tr('    PARA w DE W ATÉ peso[i] PASSO -1 FAÇA', '    FOR w FROM W DOWN TO weight[i] STEP -1 DO'),
  tr('      incluir ← valor[i] + dp[w - peso[i]]', '      include ← value[i] + dp[w - weight[i]]'),
  tr('      excluir ← dp[w]', '      exclude ← dp[w]'),
  tr('      dp[w] ← max(incluir, excluir)', '      dp[w] ← max(include, exclude)'),
  tr('    FIM PARA', '    END FOR'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE dp[W]', '  RETURN dp[W]'),
  tr('FIM', 'END'),
];
export const KNAP_1D = { head: 0, create: 1, loopI: 3, loopW: 5, include: 6, exclude: 7, max: 8, ret: 11 };
