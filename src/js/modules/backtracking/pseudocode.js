import { tr } from '../../core/i18n.js';

// Pseudocódigos da aula de Backtracking (Algoritmos 2, aula 12), no estilo do site (palavras-chave em maiúsculas
// e ← na atribuição). O genérico vem do slide 7, o das N-Rainhas do slide 28 e o do Subset-Sum do slide 37, quase
// literais; o `resolver`/`seguro` da primeira solução vem do código de exemplo da aula (NRainhas.java), traduzido
// para pseudocódigo; a contagem segue o exercício (contar as soluções) e o Subset-Sum com mais podas é nosso.
// Cada objeto de índices dá nome às linhas que os passos usam (steps.js).

/** Pseudocódigo genérico (slide 7), usado no labirinto (slide 2). */
export const GENERIC_CODE = [
  tr('PROCEDIMENTO BACKTRACK(estado)', 'PROCEDURE BACKTRACK(state)'),
  tr('  SE estado é solução ENTÃO', '  IF state is a solution THEN'),
  tr('    registrar solução', '    record solution'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  '',
  tr('  PARA CADA escolha válida FAÇA', '  FOR EACH valid choice DO'),
  tr('    aplicar escolha', '    apply choice'),
  tr('    BACKTRACK(novo estado)', '    BACKTRACK(new state)'),
  tr('    desfazer escolha', '    undo choice'),
  tr('  FIM PARA', '  END FOR'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
];
export const GENERIC = {
  head: 0, test: 1, record: 2, ret: 3, loop: 6, apply: 7, call: 8, undo: 9, end: 11,
};

/** N-Rainhas, todas as soluções (slide 28). */
export const QUEENS_CODE = [
  tr('PROCEDIMENTO RAINHAS(linha)', 'PROCEDURE QUEENS(row)'),
  tr('  SE linha == N ENTÃO', '  IF row == N THEN'),
  tr('    imprimir tabuleiro', '    print board'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  PARA c DE 0 ATÉ N-1 FAÇA', '  FOR c FROM 0 TO N-1 DO'),
  tr('    SE posição (linha, c) é segura ENTÃO', '    IF position (row, c) is safe THEN'),
  tr('      colocar rainha (linha, c)', '      place queen (row, c)'),
  tr('      RAINHAS(linha + 1)', '      QUEENS(row + 1)'),
  tr('      remover rainha (linha, c)   // ← BACKTRACK', '      remove queen (row, c)   // ← BACKTRACK'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
  '',
  tr('FUNÇÃO SEGURO(linha, coluna)', 'FUNCTION SAFE(row, column)'),
  tr('  verificar se existe outra rainha na mesma coluna ou nas diagonais', '  check whether another queen is in the same column or on the diagonals'),
  tr('FIM FUNÇÃO', 'END FUNCTION'),
];
export const QUEENS = {
  head: 0, test: 1, print: 2, ret: 3, safe: 6, place: 7, call: 8, remove: 9, end: 12,
};

/** N-Rainhas, primeira solução: o código de exemplo da aula (o programa principal, `resolver` e `seguro`). */
export const FIRST_CODE = [
  tr('SE resolver(0) ENTÃO', 'IF solve(0) THEN'),
  tr('  mostrar tabuleiro', '  show board'),
  tr('SENÃO', 'ELSE'),
  tr('  imprimir "Sem solução!"', '  print "No solution!"'),
  tr('FIM SE', 'END IF'),
  '',
  tr('FUNÇÃO resolver(linha)', 'FUNCTION solve(row)'),
  tr('  SE linha == N ENTÃO', '  IF row == N THEN'),
  tr('    RETORNE VERDADEIRO   // todas colocadas', '    RETURN TRUE   // all placed'),
  tr('  FIM SE', '  END IF'),
  tr('  PARA col DE 0 ATÉ N-1 FAÇA', '  FOR col FROM 0 TO N-1 DO'),
  tr('    SE seguro(linha, col) ENTÃO', '    IF safe(row, col) THEN'),
  tr('      tabuleiro[linha][col] ← 1', '      board[row][col] ← 1'),
  tr('      SE resolver(linha + 1) ENTÃO', '      IF solve(row + 1) THEN'),
  tr('        RETORNE VERDADEIRO', '        RETURN TRUE'),
  tr('      FIM SE', '      END IF'),
  tr('      tabuleiro[linha][col] ← 0   // backtrack', '      board[row][col] ← 0   // backtrack'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('  RETORNE FALSO', '  RETURN FALSE'),
  tr('FIM', 'END'),
  '',
  tr('FUNÇÃO seguro(l, c)', 'FUNCTION safe(l, c)'),
  tr('  PARA i DE 0 ATÉ l-1 FAÇA', '  FOR i FROM 0 TO l-1 DO'),
  tr('    SE tabuleiro[i][c] == 1 ENTÃO RETORNE FALSO', '    IF board[i][c] == 1 THEN RETURN FALSE'),
  tr('  FIM PARA', '  END FOR'),
  tr('  i ← l-1;  j ← c-1', '  i ← l-1;  j ← c-1'),
  tr('  ENQUANTO i ≥ 0 E j ≥ 0 FAÇA', '  WHILE i ≥ 0 AND j ≥ 0 DO'),
  tr('    SE tabuleiro[i][j] == 1 ENTÃO RETORNE FALSO', '    IF board[i][j] == 1 THEN RETURN FALSE'),
  tr('    i ← i-1;  j ← j-1', '    i ← i-1;  j ← j-1'),
  tr('  FIM ENQUANTO', '  END WHILE'),
  tr('  i ← l-1;  j ← c+1', '  i ← l-1;  j ← c+1'),
  tr('  ENQUANTO i ≥ 0 E j < N FAÇA', '  WHILE i ≥ 0 AND j < N DO'),
  tr('    SE tabuleiro[i][j] == 1 ENTÃO RETORNE FALSO', '    IF board[i][j] == 1 THEN RETURN FALSE'),
  tr('    i ← i-1;  j ← j+1', '    i ← i-1;  j ← j+1'),
  tr('  FIM ENQUANTO', '  END WHILE'),
  tr('  RETORNE VERDADEIRO', '  RETURN TRUE'),
  tr('FIM', 'END'),
];
export const FIRST = {
  main: 0, show: 1, none: 3, head: 6, test: 7, retTrue: 8, safe: 11, place: 12, call: 13, found: 14, remove: 16, retFalse: 19,
  scanCol: 23, hitCol: 24, scanMain: 27, hitMain: 28, scanAnti: 32, hitAnti: 33, safeTrue: 36,
};

/** N-Rainhas, contagem das soluções (exercício): RAINHAS com um contador, para N de 1 até Nmáx. */
export const COUNT_CODE = [
  tr('PROCEDIMENTO RAINHAS(linha)', 'PROCEDURE QUEENS(row)'),
  tr('  SE linha == N ENTÃO', '  IF row == N THEN'),
  tr('    contador ← contador + 1', '    counter ← counter + 1'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  PARA c DE 0 ATÉ N-1 FAÇA', '  FOR c FROM 0 TO N-1 DO'),
  tr('    SE posição (linha, c) é segura ENTÃO', '    IF position (row, c) is safe THEN'),
  tr('      colocar rainha (linha, c)', '      place queen (row, c)'),
  tr('      RAINHAS(linha + 1)', '      QUEENS(row + 1)'),
  tr('      remover rainha (linha, c)', '      remove queen (row, c)'),
  tr('    FIM SE', '    END IF'),
  tr('  FIM PARA', '  END FOR'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
  '',
  tr('PARA N DE 1 ATÉ Nmáx FAÇA', 'FOR N FROM 1 TO Nmax DO'),
  tr('  contador ← 0', '  counter ← 0'),
  tr('  RAINHAS(0)', '  QUEENS(0)'),
  tr('  imprimir N, contador', '  print N, counter'),
  tr('FIM PARA', 'END FOR'),
];
export const COUNT = { loop: 14, print: 17 };

/** Subset-Sum (slide 37). */
export const SUBSET_CODE = [
  tr('PROCEDIMENTO subsetSum(i, soma)', 'PROCEDURE subsetSum(i, sum)'),
  tr('  SE soma == T ENTÃO', '  IF sum == T THEN'),
  tr('    imprimir subconjunto atual', '    print current subset'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  SE i == n ENTÃO', '  IF i == n THEN'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  SE soma > T ENTÃO', '  IF sum > T THEN'),
  tr('    RETORNE   // poda (só se todos positivos)', '    RETURN   // pruning (only if all positive)'),
  tr('  FIM SE', '  END IF'),
  tr('  // Escolher item i', '  // Choose item i'),
  tr('  adicionar A[i] em atual', '  add A[i] to current'),
  tr('  subsetSum(i + 1, soma + A[i])', '  subsetSum(i + 1, sum + A[i])'),
  tr('  // Não escolher item i', '  // Do not choose item i'),
  tr('  remover último de atual', '  remove last from current'),
  tr('  subsetSum(i + 1, soma)', '  subsetSum(i + 1, sum)'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
];
export const SUBSET = {
  head: 0, test: 1, print: 2, found: 3, end: 5, endRet: 6, over: 8, overRet: 9, add: 12, take: 13, remove: 15, skip: 16, done: 17,
};

/** Subset-Sum com mais podas (nosso): ordem decrescente e a soma do que resta. */
export const PRUNE_CODE = [
  tr('PROCEDIMENTO resolver(A, T)', 'PROCEDURE solve(A, T)'),
  tr('  ordenar A em ordem decrescente', '  sort A in decreasing order'),
  tr('  resto[i] ← A[i] + A[i+1] + ... + A[n-1], para cada i', '  rest[i] ← A[i] + A[i+1] + ... + A[n-1], for each i'),
  tr('  subsetSum(0, 0)', '  subsetSum(0, 0)'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
  '',
  tr('PROCEDIMENTO subsetSum(i, soma)', 'PROCEDURE subsetSum(i, sum)'),
  tr('  SE soma == T ENTÃO', '  IF sum == T THEN'),
  tr('    imprimir subconjunto atual', '    print current subset'),
  tr('    RETORNE', '    RETURN'),
  tr('  FIM SE', '  END IF'),
  tr('  SE i == n OU soma > T OU soma + resto[i] < T ENTÃO', '  IF i == n OR sum > T OR sum + rest[i] < T THEN'),
  tr('    RETORNE   // poda: não há como chegar a T', '    RETURN   // pruning: there is no way to reach T'),
  tr('  FIM SE', '  END IF'),
  tr('  adicionar A[i] em atual', '  add A[i] to current'),
  tr('  subsetSum(i + 1, soma + A[i])', '  subsetSum(i + 1, sum + A[i])'),
  tr('  remover último de atual', '  remove last from current'),
  tr('  subsetSum(i + 1, soma)', '  subsetSum(i + 1, sum)'),
  tr('FIM PROCEDIMENTO', 'END PROCEDURE'),
];
export const PRUNE = {
  head: 0, sort: 1, rest: 2, start: 3, sub: 6, test: 7, print: 8, found: 9, cut: 11, cutRet: 12, add: 14, take: 15, remove: 16, skip: 17, done: 18,
};
