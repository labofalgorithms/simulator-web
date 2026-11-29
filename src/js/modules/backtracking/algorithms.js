import { tr } from '../../core/i18n.js';
import {
  COUNT_CODE, FIRST_CODE, GENERIC_CODE, PRUNE_CODE, QUEENS_CODE, SUBSET_CODE,
} from './pseudocode.js';
import { BUILDERS } from './steps.js';

// Aula de Backtracking (Algoritmos 2, aula 12): o labirinto do slide 2 com o pseudocódigo genérico do slide 7,
// as N-Rainhas (slides 9 a 29: a árvore da busca da primeira solução para N = 4 nos slides 12 a 27 e o
// pseudocódigo de todas as soluções no slide 28), a contagem das soluções do exercício, e o Subset-Sum dos
// aventureiros (slides 31 a 38, pseudocódigo no slide 37). O código de exemplo da aula (NRainhas.java) dá o
// `resolver`/`seguro` da primeira solução; o Subset-Sum com mais podas é nosso (as perguntas 5 e 6 do slide 6).

/** Limites de cada simulador: o tamanho dos dados e, onde a árvore é desenhada, o número de chamadas. */
export const LIMITS = {
  labirinto: { side: [2, 7], calls: 80 },
  rainhas: { N: [1, 5] },
  'rainhas-primeira': { N: [1, 7], tests: 200 },
  'rainhas-contagem': { N: [1, 10] },
  'subset-sum': { items: 6, weight: 30, T: [1, 99], calls: 90 },
  'subset-sum-podas': { items: 10, weight: 50, T: [1, 200], calls: 90 },
};

/** Exemplos dos slides. */
export const LESSON = {
  maze: ['I...#', '##.##', '...#.', '.##..', '....F'],
  weights: [3, 4, 5, 7, 12],
  names: [tr('Poção de Cura', 'Healing Potion'), tr('Espada Curta', 'Short Sword'), tr('Escudo Leve', 'Light Shield'), tr('Elmo de Ferro', 'Iron Helmet'), tr('Armadura Leve', 'Light Armor')],
  target: 12,
};

export const DEFAULT_DATA = {
  labirinto: { linhas: LESSON.maze },
  rainhas: { N: 4 },
  'rainhas-primeira': { N: 4 },
  'rainhas-contagem': { N: 8 },
  'subset-sum': { pesos: LESSON.weights, T: LESSON.target, nomes: LESSON.names },
  'subset-sum-podas': { pesos: LESSON.weights, T: LESSON.target, nomes: LESSON.names },
};

const IDEA_GROUP = tr('A ideia do backtracking', 'The idea of backtracking');
const QUEENS_GROUP = tr('N-Rainhas', 'N-Queens');
const SUBSET_GROUP = tr('Subset-Sum', 'Subset-Sum');

export const algorithms = [
  {
    id: 'labirinto', title: tr('Labirinto: buscar e voltar', 'Maze: search and go back'), menuLabel: tr('Labirinto (pseudocódigo genérico)', 'Maze (generic pseudocode)'), group: IDEA_GROUP, number: '01',
    description: tr('Um robô tenta sair do labirinto: anda para frente, encontra uma parede e volta para tentar outro caminho. É o pseudocódigo genérico do backtracking: o estado é a casa onde o robô está (com o caminho percorrido), as escolhas são as quatro direções e uma escolha é válida se a casa for livre e ainda não estiver no caminho. Aplicar é andar; desfazer é voltar.', 'A robot tries to get out of the maze: it moves forward, hits a wall and goes back to try another way. It is the generic backtracking pseudocode: the state is the square the robot is on (with the path walked so far), the choices are the four directions, and a choice is valid if the square is free and not on the path yet. Applying is moving; undoing is going back.'),
    interaction: tr('Acompanhe o robô no labirinto: o beco em (0, 3) é o primeiro "voltar". Depois de achar a saída, a busca continua e acha um segundo caminho. Teste o labirinto sem saída e desenhe o seu, com I, F, # e pontos.', 'Follow the robot in the maze: the dead end at (0, 3) is the first "go back". After finding the exit, the search keeps going and finds a second path. Test the maze with no exit and draw your own, with I, F, # and dots.'),
    complexity: { time: 'O(4ᵏ)', space: 'O(k)', note: tr('Cada chamada tenta até 4 direções, e o caminho pode ter até k casas livres: no pior caso, a busca percorre todos os caminhos simples do labirinto, um número exponencial. A pilha guarda uma chamada por casa do caminho atual (no máximo k).', 'Each call tries up to 4 directions, and the path can have up to k free squares: in the worst case, the search walks every simple path in the maze, an exponential number. The stack keeps one call per square of the current path (at most k).') },
    pseudocode: GENERIC_CODE,
  },
  {
    id: 'rainhas', title: tr('N-Rainhas: todas as soluções', 'N-Queens: all solutions'), menuLabel: tr('Todas as soluções', 'All solutions'), group: QUEENS_GROUP, number: '02',
    description: tr('Posicionar N rainhas num tabuleiro N×N sem que nenhuma ataque outra (mesma linha, coluna ou diagonal). Uma rainha por linha: para cada linha, testar todas as colunas; se a posição for segura, colocar a rainha e chamar o algoritmo para a linha seguinte; ao voltar, remover a rainha (o backtrack) e tentar a próxima coluna.', 'Place N queens on an N×N board so that none attacks another (same row, column or diagonal). One queen per row: for each row, test every column; if the position is safe, place the queen and call the algorithm for the next row; when it comes back, remove the queen (the backtrack) and try the next column.'),
    interaction: tr('Com N = 4, veja a árvore de busca crescer: cada ✕ é uma coluna podada, e as duas soluções aparecem no console. Depois teste N = 5 (10 soluções) e N = 2 e 3, que não têm solução.', 'With N = 4, watch the search tree grow: each ✕ is a pruned column, and the two solutions show up in the console. Then test N = 5 (10 solutions) and N = 2 and 3, which have no solution.'),
    complexity: { time: 'O(N!)', space: 'O(N)', note: tr('Na linha 0 há N colunas, na linha 1 no máximo N − 1 livres, e assim por diante: a busca é da ordem de N!, bem menos que os Nᴺ tabuleiros da força bruta, mas ainda exponencial. A pilha tem no máximo N + 1 chamadas e o tabuleiro guarda uma coluna por linha.', 'Row 0 has N columns, row 1 at most N − 1 free ones, and so on: the search is on the order of N!, far less than the Nᴺ boards of brute force, but still exponential. The stack has at most N + 1 calls and the board keeps one column per row.') },
    pseudocode: QUEENS_CODE,
  },
  {
    id: 'rainhas-primeira', title: tr('N-Rainhas: primeira solução', 'N-Queens: first solution'), menuLabel: tr('Primeira solução (resolver e seguro)', 'First solution (solve and safe)'), group: QUEENS_GROUP, number: '03',
    description: tr('A versão que para na primeira solução: resolver(linha) devolve verdadeiro assim que todas as rainhas estão colocadas, e cada chamada que recebe verdadeiro devolve verdadeiro também, sem testar mais nada. seguro(l, c) olha só as linhas de cima: a coluna c e as duas diagonais que sobem a partir de (l, c).', 'The version that stops at the first solution: solve(row) returns true as soon as every queen is placed, and each call that gets true also returns true, without testing anything else. safe(l, c) only looks at the rows above: column c and the two diagonals going up from (l, c).'),
    interaction: tr('Com N = 4, as rainhas entram e saem como na árvore da busca: (0, 0), (1, 2), remove, (1, 3), (2, 1), remove, remove, remove (0, 0), até a solução (0, 1), (1, 3), (2, 0), (3, 2). Veja as casas que seguro varre em cada laço. Teste N = 6, que volta atrás muitas vezes.', 'With N = 4, the queens come and go as in the search tree: (0, 0), (1, 2), remove, (1, 3), (2, 1), remove, remove, remove (0, 0), up to the solution (0, 1), (1, 3), (2, 0), (3, 2). Watch the squares safe scans in each loop. Test N = 6, which goes back many times.'),
    complexity: { time: 'O(N! · N)', space: 'O(N²)', note: tr('A busca é a mesma (da ordem de N!), só que para na primeira solução, o que costuma ser bem mais rápido. Cada seguro custa O(N), porque varre a coluna e as diagonais. O tabuleiro é uma matriz N×N de 0 e 1, e a pilha tem até N + 2 chamadas (com a de seguro).', 'The search is the same (on the order of N!), but it stops at the first solution, which is usually much faster. Each safe costs O(N), since it scans the column and the diagonals. The board is an N×N matrix of 0s and 1s, and the stack has up to N + 2 calls (with the one for safe).') },
    pseudocode: FIRST_CODE,
  },
  {
    id: 'rainhas-contagem', title: tr('N-Rainhas: quantas soluções?', 'N-Queens: how many solutions?'), menuLabel: tr('Contagem das soluções', 'Counting the solutions'), group: QUEENS_GROUP, number: '04',
    description: tr('Contar todas as soluções em vez de imprimir: cada vez que linha chega a N, o contador soma 1. O simulador roda a busca inteira para cada N, de 1 até o N escolhido, e compara o trabalho da busca com a força bruta (Nᴺ tabuleiros com uma rainha por linha) e com N!.', 'Count every solution instead of printing it: each time row reaches N, the counter adds 1. The simulator runs the whole search for each N, from 1 to the chosen N, and compares the work of the search with brute force (Nᴺ boards with one queen per row) and with N!.'),
    interaction: tr('Avance N por N até 8, o tabuleiro de xadrez: são 92 soluções. Repare que N = 2 e N = 3 não têm solução, que N = 6 tem menos soluções que N = 5 e como as chamadas crescem. Teste até N = 10.', 'Step N by N up to 8, the chessboard: there are 92 solutions. Notice that N = 2 and N = 3 have no solution, that N = 6 has fewer solutions than N = 5 and how the calls grow. Test up to N = 10.'),
    complexity: { time: 'O(N!)', space: 'O(N)', note: tr('Contar todas as soluções obriga a percorrer a árvore de busca inteira para cada N. O número de chamadas cresce mais ou menos como N!, mas fica muito abaixo de Nᴺ graças à poda. Só o contador e uma coluna por linha são guardados.', 'Counting every solution means walking the whole search tree for each N. The number of calls grows roughly like N!, but stays far below Nᴺ thanks to pruning. Only the counter and one column per row are kept.') },
    pseudocode: COUNT_CODE,
  },
  {
    id: 'subset-sum', title: tr('Subset-Sum', 'Subset-Sum'), menuLabel: tr('Subset-Sum (pegar ou não pegar)', 'Subset-Sum (take it or not)'), group: SUBSET_GROUP, number: '05',
    description: tr('Aventureiros vão atravessar uma ponte mágica e precisam de itens que pesem, juntos, exatamente T. Para cada item há duas escolhas: pegar (adicionar em atual e somar o peso) ou não pegar. Se a soma chega a T, o subconjunto é impresso; se os itens acabam, ou se a soma passa de T (a poda, válida porque os pesos são positivos), a chamada volta.', 'Adventurers are about to cross a magic bridge and need items that weigh, together, exactly T. For each item there are two choices: take it (add it to current and add its weight) or not. If the sum reaches T, the subset is printed; if the items run out, or if the sum goes over T (the pruning, valid because the weights are positive), the call goes back.'),
    interaction: tr('Com os pesos {3, 4, 5, 7, 12} e T = 12, a busca acha {3, 4, 5}, {5, 7} e {12}. Siga a árvore: à esquerda pega, à direita não pega; os nós vermelhos são podas. Mude T e veja a árvore mudar.', 'With the weights {3, 4, 5, 7, 12} and T = 12, the search finds {3, 4, 5}, {5, 7} and {12}. Follow the tree: left takes, right skips; the red nodes are prunings. Change T and watch the tree change.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('Cada item pode entrar ou não: no pior caso são 2ⁿ subconjuntos, e a árvore tem até 2ⁿ⁺¹ − 1 chamadas. Com as podas, na prática, bem menos. A pilha e a lista atual têm no máximo n + 1 e n posições (a profundidade da recursão).', 'Each item can go in or not: in the worst case there are 2ⁿ subsets, and the tree has up to 2ⁿ⁺¹ − 1 calls. With pruning, far fewer in practice. The stack and the current list have at most n + 1 and n positions (the depth of the recursion).') },
    pseudocode: SUBSET_CODE,
  },
  {
    id: 'subset-sum-podas', title: tr('Subset-Sum com mais podas', 'Subset-Sum with more pruning'), menuLabel: tr('Mais podas e ordem de exploração', 'More pruning and exploration order'), group: SUBSET_GROUP, number: '06',
    description: tr('Duas perguntas do backtracking melhoram a mesma busca. Ordem de exploração: com os itens maiores primeiro, a soma passa de T logo e a poda corta mais cedo. Poda antecipada: resto[i] é a soma de todos os itens de i em diante; se soma + resto[i] < T, nem pegando tudo o que falta dá para chegar a T, e o ramo é cortado.', 'Two backtracking questions improve the same search. Exploration order: with the larger items first, the sum goes over T early and pruning cuts sooner. Early pruning: rest[i] is the sum of every item from i on; if sum + rest[i] < T, not even taking everything left can reach T, and the branch is cut.'),
    interaction: tr('Compare com o simulador anterior: os mesmos pesos e T = 12 levam 17 chamadas em vez de 49, e as soluções saem em outra ordem. Teste os 10 itens: a busca continua pequena, com um T possível e com um impossível.', 'Compare with the previous simulator: the same weights and T = 12 take 17 calls instead of 49, and the solutions come out in another order. Test the 10 items: the search stays small, with a reachable T and with an unreachable one.'),
    complexity: { time: 'O(2ⁿ)', space: 'O(n)', note: tr('O pior caso continua 2ⁿ (as podas não garantem nada em todas as entradas), mas costumam cortar a maior parte da árvore. Ordenar custa O(n log n) e o vetor resto, O(n), uma vez só.', 'The worst case is still 2ⁿ (pruning guarantees nothing on every input), but it usually cuts most of the tree. Sorting costs O(n log n) and the rest array O(n), only once.') },
    pseudocode: PRUNE_CODE,
  },
];

export function buildSteps(algorithmId, data) {
  const id = BUILDERS[algorithmId] ? algorithmId : 'labirinto';
  return BUILDERS[id](data[id] ?? DEFAULT_DATA[id]);
}
