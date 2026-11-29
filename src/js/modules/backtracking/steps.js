import { tr } from '../../core/i18n.js';
import { actionPush, actionReturn, createTracer } from '../shared/call-stack-trace.js';
import { vec } from '../dynamic-programming/steps.js';
import {
  COUNT, FIRST, GENERIC, PRUNE, QUEENS, SUBSET,
} from './pseudocode.js';

// Os passos de cada simulador de Backtracking, como num depurador: cada passo é uma linha do pseudocódigo. A aula
// não tem execução linha a linha; o estilo é o dos módulos de Recursão e de Programação Dinâmica:
// - a chamada aparece na linha que a faz, e o próximo passo já é o primeiro teste da chamada nova;
// - quando uma chamada volta, o próximo passo é a linha seguinte de quem chamou (desfazer, remover, a outra
//   chamada), e a explicação diz o que voltou;
// - não há passo de saída dos laços: o fim do laço aparece junto com o fim do procedimento (ou o RETORNE FALSO);
// - os testes de `seguro` (primeira solução) são um passo por laço inteiro, com as casas varridas no tabuleiro.
// A busca da primeira solução com N = 4 coloca e remove as rainhas na mesma ordem dos slides 12 a 27.

// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

const yesNo = (ok) => (ok ? tr('verdadeiro', 'true') : tr('falso', 'false'));
const TRUE = () => tr('VERDADEIRO', 'TRUE');
const FALSE = () => tr('FALSO', 'FALSE');
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const callsText = (count) => tr(plural(count, 'chamada', 'chamadas'), plural(count, 'call', 'calls'));
const solutionsText = (count) => tr(plural(count, 'solução', 'soluções'), plural(count, 'solution', 'solutions'));
const pathsText = (count) => tr(plural(count, 'caminho', 'caminhos'), plural(count, 'path', 'paths'));
const cell = (r, c) => `(${r}, ${c})`;
const setText = (list) => `{${list.join(', ')}}`;

/** Um passo fora do rastreador de chamadas (a contagem). */
const S = (line, title, description, tone, extra = {}) => ({
  line, title, description, tone, variables: {}, output: [], ...extra,
});

/** O quadro de contas do passo: as linhas da conta e, num teste, o resultado (verdadeiro ou falso). */
const calc = (lines, verdict = null) => ({ lines: lines.filter(Boolean), verdict });

// ---------------------------------------------------------------------------
// Execução recursiva: pilha de chamadas (shared/call-stack-trace.js) e árvore de busca
// ---------------------------------------------------------------------------

/**
 * Rastreador das versões recursivas. Cada chamada vira um quadro da pilha e, com `tree`, um nó da árvore de busca
 * (`enter`); `mark` dá o estado final do nó (`done`, `sol`, `dead`, `cut`) e `leave` tira o quadro da pilha.
 * Nas N-Rainhas cada nó guarda também o estado de cada coluna (`row`). `scene(frame)` devolve o resto da cena do
 * passo (tabuleiro, labirinto ou memória).
 */
function createRun({
  caption, kind = 'label', cols = 0, scene, stats,
}) {
  const t = createTracer();
  const nodes = [];
  const states = [];
  const rows = [];
  const stack = [];
  const shape = {
    nodes, caption, kind, cols, width: 1, depth: 1,
  };
  const counters = {
    calls: 0, tests: 0, solutions: 0, cuts: 0, dead: 0,
  };

  const top = () => stack.at(-1) ?? null;
  const nodeOf = () => {
    for (let k = stack.length - 1; k >= 0; k -= 1) if (stack[k].node !== null) return stack[k].node;
    return null;
  };

  function add(line, title, description, tone, extra = {}) {
    const { calc: box = null, ...rest } = extra;
    t.add(line, title, description, tone, {
      ...rest,
      calc: box,
      scene: {
        tree: {
          shape, states: [...states], rows: rows.map((row) => (row ? [...row] : null)), current: nodeOf(),
        },
        ...scene(top()),
      },
      stats: stats(counters, stack.length),
    });
  }

  function enter({
    name, vars, label = '', edge = '', col = null, row = null, tree = true, count = true,
  }) {
    let node = null;
    if (tree) {
      const parent = nodeOf();
      node = nodes.length;
      nodes.push({
        id: node, parent, label, edge, col, depth: parent === null ? 0 : nodes[parent].depth + 1, children: [],
      });
      if (parent !== null) {
        nodes[parent].children.push(node);
        states[parent] = 'wait';
      }
      states.push('run');
      rows.push(row);
    }
    if (count) counters.calls += 1;
    const frame = {
      name, term: '', vars, note: '', result: undefined, node,
    };
    t.push(frame);
    stack.push(frame);
    return frame;
  }

  const mark = (frame, state) => { if (frame.node !== null) states[frame.node] = state; };
  const row = (frame) => rows[frame.node];

  function leave() {
    const frame = stack.pop();
    t.pop();
    const node = nodeOf();
    if (node !== null && frame.node !== null) states[node] = 'run';
  }

  function done() {
    let leaf = 0;
    const place = (id) => {
      const node = nodes[id];
      if (!node.children.length) {
        node.x = leaf;
        leaf += 1;
      } else {
        node.children.forEach(place);
        node.x = (nodes[node.children[0]].x + nodes[node.children.at(-1)].x) / 2;
      }
    };
    if (nodes.length) place(0);
    shape.width = Math.max(1, leaf);
    shape.depth = nodes.reduce((max, node) => Math.max(max, node.depth + 1), 1);
    return t.finish();
  }

  return {
    add, enter, mark, row, leave, done, top, counters, log: t.log,
  };
}

// ---------------------------------------------------------------------------
// 01 · Labirinto (pseudocódigo genérico)
// ---------------------------------------------------------------------------

/** As direções na ordem em que o robô tenta: direita, baixo, esquerda, cima. */
export const DIRECTIONS = [
  { dr: 0, dc: 1, arrow: '→', name: () => tr('direita', 'right') },
  { dr: 1, dc: 0, arrow: '↓', name: () => tr('baixo', 'down') },
  { dr: 0, dc: -1, arrow: '←', name: () => tr('esquerda', 'left') },
  { dr: -1, dc: 0, arrow: '↑', name: () => tr('cima', 'up') },
];

/** Lê o labirinto: linhas de texto com I (entrada), F (saída), # (parede) e . (livre). */
export function parseMaze(linhas) {
  const R = linhas.length;
  const C = linhas[0]?.length ?? 0;
  let start = null;
  let exit = null;
  const walls = linhas.map((line, r) => [...line].map((ch, c) => {
    if (ch === 'I') start = [r, c];
    if (ch === 'F') exit = [r, c];
    return ch === '#';
  }));
  return {
    R, C, walls, start, exit,
  };
}

/** Todos os caminhos simples da entrada até a saída, na ordem do backtracking, e o número de chamadas. */
export function mazeSearch(linhas) {
  const { R, C, walls, start, exit } = parseMaze(linhas);
  const inPath = walls.map((line) => line.map(() => false));
  const path = [start];
  const paths = [];
  let calls = 0;
  let dead = 0;
  const solve = (r, c) => {
    calls += 1;
    if (r === exit[0] && c === exit[1]) {
      paths.push(path.map(([a, b]) => cell(a, b)).join(' → '));
      return;
    }
    let any = false;
    DIRECTIONS.forEach(({ dr, dc }) => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C || walls[nr][nc] || inPath[nr][nc]) return;
      any = true;
      inPath[nr][nc] = true;
      path.push([nr, nc]);
      solve(nr, nc);
      path.pop();
      inPath[nr][nc] = false;
    });
    if (!any) dead += 1;
  };
  inPath[start[0]][start[1]] = true;
  solve(start[0], start[1]);
  return { paths, calls, dead };
}

function mazeSteps({ linhas }) {
  const maze = parseMaze(linhas);
  const {
    R, C, walls, start, exit,
  } = maze;
  const inPath = walls.map((line) => line.map(() => false));
  const seen = walls.map((line) => line.map(() => false));
  const path = [start];
  let mark = {};
  let found = 0;
  const run = createRun({
    caption: '',
    scene: () => ({
      maze: {
        R, C, walls, start, exit, path: path.map((p) => [...p]), seen: seen.map((line) => [...line]), ...mark,
      },
    }),
    stats: (k, depth) => ({
      [tr('chamadas', 'calls')]: k.calls,
      [tr('becos sem saída', 'dead ends')]: k.dead,
      [tr('caminhos achados', 'paths found')]: k.solutions,
      [tr('profundidade', 'depth')]: depth,
    }),
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  const name = (r, c) => `BACKTRACK${cell(r, c)}`;
  const why = (nr, nc) => {
    if (nr < 0 || nc < 0 || nr >= R || nc >= C) return 'out';
    if (walls[nr][nc]) return 'wall';
    if (inPath[nr][nc]) return 'path';
    return null;
  };
  const whyText = (item) => ({
    out: tr(`${item.d.arrow} ${cell(item.nr, item.nc)} fica fora do labirinto`, `${item.d.arrow} ${cell(item.nr, item.nc)} is outside the maze`),
    wall: tr(`${item.d.arrow} ${cell(item.nr, item.nc)} é parede`, `${item.d.arrow} ${cell(item.nr, item.nc)} is a wall`),
    path: tr(`${item.d.arrow} ${cell(item.nr, item.nc)} já está no caminho`, `${item.d.arrow} ${cell(item.nr, item.nc)} is already on the path`),
  })[item.why];
  const skippedNote = (skipped) => (skipped.length ? tr(` Antes, ${skipped.map(whyText).join('; ')}: não são escolhas válidas.`, ` Before that, ${skipped.map(whyText).join('; ')}: they are not valid choices.`) : '');
  const inside = (item) => item.why !== 'out';

  const solve = (r, c) => {
    const frame = run.enter({ name: name(r, c), vars: { estado: cell(r, c) }, tree: false });
    if (run.counters.calls === 1) {
      step(GENERIC.head, tr(`Chamada ${name(r, c)}`, `Call ${name(r, c)}`), tr(`O robô começa na entrada I, na casa ${cell(r, c)}. O estado da busca é a casa onde ele está, junto com o caminho já percorrido (as casas em azul). Ele tenta as direções sempre na mesma ordem: →, ↓, ← e ↑.`, `The robot starts at the entrance I, on square ${cell(r, c)}. The state of the search is the square it is on, together with the path walked so far (the blue squares). It always tries the directions in the same order: →, ↓, ← and ↑.`), 'neutral', { action: actionPush(name(r, c)) });
    }
    const isExit = r === exit[0] && c === exit[1];
    step(GENERIC.test, tr(`SE ${cell(r, c)} é a saída: ${yesNo(isExit)}`, `IF ${cell(r, c)} is the exit: ${yesNo(isExit)}`), isExit
      ? tr(`O robô chegou na saída F: o caminho atual é uma solução.`, `The robot reached the exit F: the current path is a solution.`)
      : tr(`${cell(r, c)} não é a saída ${cell(exit[0], exit[1])}: é preciso continuar andando.`, `${cell(r, c)} is not the exit ${cell(exit[0], exit[1])}: it has to keep walking.`), 'comparison', {
      calc: calc([tr('estado é solução?', 'is the state a solution?'), `${cell(r, c)} == ${cell(exit[0], exit[1])}`], isExit),
    });
    if (isExit) {
      found += 1;
      run.counters.solutions += 1;
      const text = path.map(([a, b]) => cell(a, b)).join(' → ');
      run.log.push(tr(`Caminho ${found}: ${text}`, `Path ${found}: ${text}`));
      step(GENERIC.record, tr(`Registra o caminho ${found}`, `Records path ${found}`), tr(`O caminho de ${path.length - 1} passos vai para o console. Registrar pode ser imprimir, guardar ou contar a solução.`, `The path of ${path.length - 1} moves goes to the console. Recording can mean printing, keeping or counting the solution.`), 'found', {}, { sol: true });
      step(GENERIC.ret, tr('RETORNE', 'RETURN'), tr(`A busca não para na primeira saída: ${name(r, c)} volta para quem chamou, e o robô ainda vai testar as outras escolhas que ficaram pendentes na pilha.`, `The search does not stop at the first exit: ${name(r, c)} goes back to its caller, and the robot will still test the other choices left pending on the stack.`), 'success', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) }, { sol: true });
      run.leave();
      return;
    }
    let skipped = [];
    let any = false;
    DIRECTIONS.forEach((d) => {
      const nr = r + d.dr;
      const nc = c + d.dc;
      const reason = why(nr, nc);
      if (reason) {
        skipped.push({
          d, nr, nc, why: reason,
        });
        return;
      }
      any = true;
      frame.vars.escolha = d.arrow;
      step(GENERIC.loop, tr(`Escolha ${d.arrow}: ${cell(nr, nc)}`, `Choice ${d.arrow}: ${cell(nr, nc)}`), tr(`Andar para a ${d.name()}, até ${cell(nr, nc)}, é uma escolha válida: a casa é livre e ainda não está no caminho.${skippedNote(skipped)}`, `Moving ${d.name()}, to ${cell(nr, nc)}, is a valid choice: the square is free and not on the path yet.${skippedNote(skipped)}`), 'reading', {
        calc: calc([tr('escolhas a partir de', 'choices from') + ` ${cell(r, c)}`, ...skipped.map(whyText), tr(`${d.arrow} ${cell(nr, nc)} é livre`, `${d.arrow} ${cell(nr, nc)} is free`)], true),
      }, { cand: [nr, nc], nope: skipped.filter(inside).map((item) => [item.nr, item.nc]) });
      skipped = [];
      inPath[nr][nc] = true;
      path.push([nr, nc]);
      step(GENERIC.apply, tr(`Anda para ${cell(nr, nc)}`, `Moves to ${cell(nr, nc)}`), tr(`Aplicar a escolha: o robô anda para ${cell(nr, nc)}, e a casa entra no caminho.`, `Apply the choice: the robot moves to ${cell(nr, nc)}, and the square joins the path.`), 'update', {}, { moved: true });
      step(GENERIC.call, tr(`Chama ${name(nr, nc)}`, `Calls ${name(nr, nc)}`), tr(`A busca continua do novo estado. ${name(r, c)} fica esperando na pilha, com as direções que ainda não testou.`, `The search goes on from the new state. ${name(r, c)} waits on the stack, with the directions it has not tested yet.`), 'reading', { action: actionPush(name(nr, nc)) });
      solve(nr, nc);
      path.pop();
      inPath[nr][nc] = false;
      seen[nr][nc] = true;
      step(GENERIC.undo, tr(`Volta para ${cell(r, c)}`, `Goes back to ${cell(r, c)}`), tr(`${name(nr, nc)} terminou. Desfazer a escolha: ${cell(nr, nc)} sai do caminho e o robô volta para ${cell(r, c)}, de onde vai tentar a próxima direção. É o "voltar atrás" do backtracking.`, `${name(nr, nc)} is over. Undo the choice: ${cell(nr, nc)} leaves the path and the robot goes back to ${cell(r, c)}, from where it will try the next direction. This is the "going back" of backtracking.`), 'remove', {}, { back: [nr, nc] });
    });
    delete frame.vars.escolha;
    if (!any) run.counters.dead += 1;
    const rest = skipped.length ? tr(`${skipped.map(whyText).join('; ')}.`, `${skipped.map(whyText).join('; ')}.`) : '';
    step(GENERIC.end, any
      ? tr(`Fim de ${name(r, c)}`, `End of ${name(r, c)}`)
      : tr(`Beco sem saída em ${cell(r, c)}`, `Dead end at ${cell(r, c)}`), any
      ? tr(`Não há mais escolhas válidas a partir de ${cell(r, c)}${rest ? `: ${rest}` : '.'} ${name(r, c)} termina e volta para quem chamou.`, `There are no more valid choices from ${cell(r, c)}${rest ? `: ${rest}` : '.'} ${name(r, c)} ends and goes back to its caller.`)
      : tr(`Nenhuma escolha válida a partir de ${cell(r, c)}: ${rest} O robô percebe que este caminho não leva à saída e precisa voltar.`, `No valid choice from ${cell(r, c)}: ${rest} The robot realizes this path does not lead to the exit and has to go back.`), any ? 'neutral' : 'warning', {
      calc: skipped.length ? calc([tr('escolhas restantes', 'remaining choices'), ...skipped.map(whyText)], false) : null,
      action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')),
    }, { nope: skipped.filter(inside).map((item) => [item.nr, item.nc]), dead: !any });
    run.leave();
  };

  inPath[start[0]][start[1]] = true;
  solve(start[0], start[1]);
  const { calls, dead } = run.counters;
  step(-1, found ? tr(`${pathsText(found)} até a saída`, `${pathsText(found)} to the exit`) : tr('Não há caminho até a saída', 'There is no path to the exit'), found
    ? tr(`A pilha esvaziou: o robô testou todas as escolhas e achou ${pathsText(found)} da entrada até a saída, em ${callsText(calls)} e ${plural(dead, 'beco sem saída', 'becos sem saída')}. As casas em vermelho foram visitadas e abandonadas: é ali que o backtracking voltou atrás.`, `The stack is empty: the robot tested every choice and found ${pathsText(found)} from the entrance to the exit, in ${callsText(calls)} and ${plural(dead, 'dead end', 'dead ends')}. The red squares were visited and abandoned: that is where backtracking went back.`)
    : tr(`A pilha esvaziou sem nenhum caminho registrado: as paredes isolam a saída. Foram ${callsText(calls)} e ${plural(dead, 'beco sem saída', 'becos sem saída')}; o backtracking só garante isso depois de testar todas as escolhas.`, `The stack is empty with no path recorded: the walls cut off the exit. There were ${callsText(calls)} and ${plural(dead, 'dead end', 'dead ends')}; backtracking can only tell after testing every choice.`), 'done');
  return run.done();
}

// ---------------------------------------------------------------------------
// N-Rainhas: referências e tabuleiro
// ---------------------------------------------------------------------------

/** Rainhas que atacam a casa (l, c), vindas das linhas de cima: `pos[r]` é a coluna da rainha da linha r. */
export function attackers(pos, l, c) {
  const list = [];
  for (let r = 0; r < l; r += 1) {
    const q = pos[r];
    if (q < 0) continue;
    if (q === c) list.push({ r, c: q, kind: 'col' });
    else if (q - r === c - l) list.push({ r, c: q, kind: 'main' });
    else if (q + r === c + l) list.push({ r, c: q, kind: 'anti' });
  }
  return list;
}

/** As casas entre a rainha que ataca e a casa testada (sem as duas pontas). */
const between = (hit, l, c) => {
  const cells = [];
  const dr = Math.sign(l - hit.r);
  const dc = Math.sign(c - hit.c);
  for (let r = hit.r + dr, k = hit.c + dc; r !== l || k !== c; r += dr, k += dc) cells.push([r, k]);
  return cells;
};

/** Todas as soluções das N-Rainhas (na ordem da busca), com as chamadas e os testes de SEGURO. */
export function queensAll(N) {
  const pos = new Array(N).fill(-1);
  const solutions = [];
  let calls = 0;
  let tests = 0;
  const solve = (l) => {
    calls += 1;
    if (l === N) {
      solutions.push([...pos]);
      return;
    }
    for (let c = 0; c < N; c += 1) {
      tests += 1;
      if (!attackers(pos, l, c).length) {
        pos[l] = c;
        solve(l + 1);
        pos[l] = -1;
      }
    }
  };
  solve(0);
  return { solutions, calls, tests };
}

/** A primeira solução (código de exemplo da aula), com as colocações e remoções na ordem da busca. */
export function queensFirst(N) {
  const pos = new Array(N).fill(-1);
  const moves = [];
  let calls = 0;
  let tests = 0;
  const solve = (l) => {
    calls += 1;
    if (l === N) return true;
    for (let c = 0; c < N; c += 1) {
      tests += 1;
      if (!attackers(pos, l, c).length) {
        pos[l] = c;
        moves.push(`+${l}${c}`);
        if (solve(l + 1)) return true;
        pos[l] = -1;
        moves.push(`-${l}${c}`);
      }
    }
    return false;
  };
  const ok = solve(0);
  return {
    ok, solution: ok ? pos : null, moves, calls, tests,
  };
}

const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

/** O tabuleiro do passo: as rainhas (`queens[r]` = coluna, ou -1) e as marcas. */
const boardOf = (N, pos, mark, names) => ({
  N, queens: [...pos], ...names, ...mark,
});

const solutionText = (pos) => pos.map((c, r) => cell(r, c)).join(' ');
const boardLines = (pos) => pos.map((q) => Array.from({ length: pos.length }, (_, c) => (c === q ? 'R' : '.')).join(' '));

const attackText = (hit) => ({
  col: tr(`mesma coluna: rainha em ${cell(hit.r, hit.c)}`, `same column: queen at ${cell(hit.r, hit.c)}`),
  main: tr(`mesma diagonal ↖: rainha em ${cell(hit.r, hit.c)}`, `same diagonal ↖: queen at ${cell(hit.r, hit.c)}`),
  anti: tr(`mesma diagonal ↗: rainha em ${cell(hit.r, hit.c)}`, `same diagonal ↗: queen at ${cell(hit.r, hit.c)}`),
})[hit.kind];

const queenStats = (k, depth) => ({
  [tr('chamadas', 'calls')]: k.calls,
  [tr('posições testadas', 'positions tested')]: k.tests,
  [tr('soluções', 'solutions')]: k.solutions,
  [tr('profundidade', 'depth')]: depth,
});

// ---------------------------------------------------------------------------
// 02 · N-Rainhas, todas as soluções (slide 28)
// ---------------------------------------------------------------------------

function queensSteps({ N }) {
  const pos = new Array(N).fill(-1);
  const names = { rowName: tr('linha', 'row'), colName: 'c' };
  let mark = {};
  const run = createRun({
    kind: 'queens',
    cols: N,
    caption: tr('Cada nó é uma chamada RAINHAS(linha), com uma casa por coluna: ♛ colocada, ✕ conflito. Cada rainha colocada abre a chamada da linha de baixo.', 'Each node is a call QUEENS(row), with one square per column: ♛ placed, ✕ conflict. Each queen placed opens the call for the row below.'),
    scene: () => ({ board: boardOf(N, pos, mark, names) }),
    stats: queenStats,
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  const name = (l) => tr(`RAINHAS(${l})`, `QUEENS(${l})`);

  const solve = (l, col) => {
    const frame = run.enter({
      name: name(l), vars: { linha: l }, col, row: l < N ? new Array(N).fill('') : null, label: l < N ? '' : '✓',
    });
    if (run.counters.calls === 1) {
      step(QUEENS.head, tr(`Chamada ${name(l)}`, `Call ${name(l)}`), tr(`Posicionar ${N} rainha${N === 1 ? '' : 's'} num tabuleiro ${N}×${N} sem que nenhuma ataque outra. Como vai uma rainha por linha, as linhas nunca conflitam: a busca começa na linha 0 e testa as colunas de 0 a ${N - 1}.`, `Place ${N} queen${N === 1 ? '' : 's'} on a ${N}×${N} board so that none attacks another. Since there is one queen per row, rows never conflict: the search starts at row 0 and tests the columns from 0 to ${N - 1}.`), 'neutral', { action: actionPush(name(l)) }, { row: l });
    }
    const full = l === N;
    step(QUEENS.test, tr(`SE linha == N: ${yesNo(full)}`, `IF row == N: ${yesNo(full)}`), full
      ? tr(`As ${N} linhas já têm rainha: o tabuleiro é uma solução.`, `All ${N} rows already have a queen: the board is a solution.`)
      : tr(`Ainda falta colocar a rainha da linha ${l}.`, `The queen of row ${l} still has to be placed.`), 'comparison', {
      calc: calc([tr('linha == N', 'row == N'), `${l} == ${N}`], full),
    }, { row: l, sol: full });
    if (full) {
      run.counters.solutions += 1;
      const k = run.counters.solutions;
      run.log.push(tr(`Solução ${k}: ${solutionText(pos)}`, `Solution ${k}: ${solutionText(pos)}`));
      run.mark(frame, 'sol');
      step(QUEENS.print, tr(`Imprime a solução ${k}`, `Prints solution ${k}`), tr(`As rainhas estão em ${solutionText(pos)}: nenhuma ataca outra. O tabuleiro vai para o console.`, `The queens are at ${solutionText(pos)}: none attacks another. The board goes to the console.`), 'found', {}, { sol: true });
      step(QUEENS.ret, tr('RETORNE', 'RETURN'), tr(`${name(l)} volta. A busca não para: as chamadas que esperam na pilha ainda vão testar as outras colunas, atrás de mais soluções.`, `${name(l)} goes back. The search does not stop: the calls waiting on the stack will still test the other columns, looking for more solutions.`), 'success', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) }, { sol: true });
      run.leave();
      return 1;
    }
    let below = 0;
    for (let c = 0; c < N; c += 1) {
      frame.vars.c = c;
      run.counters.tests += 1;
      const hits = attackers(pos, l, c);
      const safe = !hits.length;
      run.row(frame)[c] = safe ? 'ok' : 'x';
      step(QUEENS.safe, tr(`c = ${c}: SE ${cell(l, c)} é segura: ${yesNo(safe)}`, `c = ${c}: IF ${cell(l, c)} is safe: ${yesNo(safe)}`), safe
        ? tr(`Nenhuma rainha das linhas de cima está na coluna ${c} nem nas diagonais de ${cell(l, c)}.`, `No queen from the rows above is in column ${c} or on the diagonals of ${cell(l, c)}.`)
        : tr(`Conflito: ${hits.map(attackText).join('; ')}. A coluna ${c} é descartada sem descer mais: é a poda.`, `Conflict: ${hits.map(attackText).join('; ')}. Column ${c} is discarded without going deeper: this is the pruning.`), 'comparison', {
        calc: calc([tr(`SEGURO${cell(l, c)}`, `SAFE${cell(l, c)}`), ...(safe ? [tr('coluna e diagonais livres', 'column and diagonals free')] : hits.map(attackText))], safe),
      }, {
        row: l, col: c, test: [l, c], ok: safe, hits: hits.map((h) => [h.r, h.c]), line: hits.flatMap((h) => between(h, l, c)),
      });
      if (!safe) continue;
      pos[l] = c;
      run.row(frame)[c] = 'q';
      step(QUEENS.place, tr(`Coloca a rainha em ${cell(l, c)}`, `Places the queen at ${cell(l, c)}`), tr(`A rainha da linha ${l} fica na coluna ${c}, por enquanto.`, `The queen of row ${l} goes to column ${c}, for now.`), 'insert', {}, { row: l, col: c, placed: [l, c] });
      step(QUEENS.call, tr(`Chama ${name(l + 1)}`, `Calls ${name(l + 1)}`), l + 1 === N
        ? tr(`Todas as linhas receberam rainha; a chamada ${name(l + 1)} vai confirmar a solução. ${name(l)} espera na pilha com c = ${c}.`, `Every row got a queen; the call ${name(l + 1)} will confirm the solution. ${name(l)} waits on the stack with c = ${c}.`)
        : tr(`A busca desce para a linha ${l + 1}. ${name(l)} espera na pilha com c = ${c}: quando a chamada voltar, ela continua da coluna ${c + 1}.`, `The search goes down to row ${l + 1}. ${name(l)} waits on the stack with c = ${c}: when the call comes back, it continues from column ${c + 1}.`), 'reading', { action: actionPush(name(l + 1)) }, { row: l, col: c });
      const got = solve(l + 1, c);
      below += got;
      pos[l] = -1;
      run.row(frame)[c] = got ? 'good' : 'back';
      step(QUEENS.remove, tr(`Remove a rainha de ${cell(l, c)}`, `Removes the queen from ${cell(l, c)}`), got
        ? tr(`${name(l + 1)} voltou depois de achar ${solutionsText(got)} com a rainha em ${cell(l, c)}. Ela é removida para a busca testar as próximas colunas: o backtrack.`, `${name(l + 1)} came back after finding ${solutionsText(got)} with the queen at ${cell(l, c)}. It is removed so the search can test the next columns: the backtrack.`)
        : tr(`${name(l + 1)} voltou sem solução: com a rainha em ${cell(l, c)} as linhas de baixo não fecham. Desfaz a escolha (backtrack) e tenta a próxima coluna.`, `${name(l + 1)} came back with no solution: with the queen at ${cell(l, c)} the rows below cannot be completed. Undo the choice (backtrack) and try the next column.`), 'remove', {}, { row: l, col: c, removed: [l, c] });
    }
    frame.vars.c = N;
    if (!below) run.counters.dead += 1;
    run.mark(frame, below ? 'done' : 'dead');
    step(QUEENS.end, tr(`Fim de ${name(l)}`, `End of ${name(l)}`), below
      ? tr(`As ${N} colunas da linha ${l} foram testadas (${solutionsText(below)} a partir daqui). ${name(l)} volta para quem chamou.`, `All ${N} columns of row ${l} were tested (${solutionsText(below)} from here). ${name(l)} goes back to its caller.`)
      : tr(`Nenhuma coluna da linha ${l} levou a uma solução. ${name(l)} volta, e quem chamou vai remover a sua rainha: é o backtrack.`, `No column of row ${l} led to a solution. ${name(l)} goes back, and its caller will remove its queen: this is the backtrack.`), below ? 'neutral' : 'warning', {
      action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')),
    }, { row: l });
    run.leave();
    return below;
  };

  solve(0, null);
  const { calls, tests, solutions } = run.counters;
  step(-1, solutions ? tr(`${solutionsText(solutions)} para N = ${N}`, `${solutionsText(solutions)} for N = ${N}`) : tr(`Nenhuma solução para N = ${N}`, `No solution for N = ${N}`), tr(`A pilha esvaziou: a busca testou ${tests} posições em ${callsText(calls)} e achou ${solutionsText(solutions)}. Força bruta testaria os ${N ** N} tabuleiros com uma rainha por linha; a poda descarta cada ramo assim que aparece um conflito.`, `The stack is empty: the search tested ${tests} positions in ${callsText(calls)} and found ${solutionsText(solutions)}. Brute force would test all ${N ** N} boards with one queen per row; pruning discards each branch as soon as a conflict shows up.`), 'done');
  return run.done();
}

// ---------------------------------------------------------------------------
// 03 · N-Rainhas, primeira solução (código de exemplo da aula; slides 12 a 27)
// ---------------------------------------------------------------------------

function firstSteps({ N }) {
  const pos = new Array(N).fill(-1);
  const names = { rowName: tr('linha', 'row'), colName: 'col' };
  let mark = {};
  const run = createRun({
    kind: 'queens',
    cols: N,
    caption: tr('Cada nó é uma chamada resolver(linha), com uma casa por coluna: ♛ colocada, ✕ seguro devolveu falso. A busca para na primeira solução.', 'Each node is a call solve(row), with one square per column: ♛ placed, ✕ safe returned false. The search stops at the first solution.'),
    scene: () => ({ board: boardOf(N, pos, mark, names) }),
    stats: (k, depth) => ({
      [tr('chamadas de resolver', 'calls to solve')]: k.calls,
      [tr('chamadas de seguro', 'calls to safe')]: k.tests,
      [tr('profundidade', 'depth')]: depth,
    }),
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  const name = (l) => tr(`resolver(${l})`, `solve(${l})`);
  const safeName = (l, c) => tr(`seguro(${l}, ${c})`, `safe(${l}, ${c})`);

  /** As casas que um laço de `seguro` varre, de onde começa até a primeira rainha (ou a borda). */
  const scan = (l, c, dr, dc) => {
    const cells = [];
    if (dr === 0) {
      for (let i = 0; i < l; i += 1) {
        cells.push([i, c]);
        if (pos[i] === c) return { cells, hit: [i, c], i, j: c };
      }
      return { cells, hit: null, i: l, j: c };
    }
    let i = l - 1;
    let j = c + dc;
    while (i >= 0 && j >= 0 && j < N) {
      cells.push([i, j]);
      if (pos[i] === j) return { cells, hit: [i, j], i, j };
      i -= 1;
      j += dc;
    }
    return {
      cells, hit: null, i, j,
    };
  };

  const seguro = (l, c, parent) => {
    const frame = run.enter({
      name: safeName(l, c), vars: { l, c }, tree: false, count: false,
    });
    run.counters.tests += 1;
    const base = { row: l, col: c, test: [l, c] };
    const checks = [
      {
        dr: 0, dc: 0, line: FIRST.scanCol, ret: FIRST.hitCol, label: tr(`coluna ${c}`, `column ${c}`),
        what: tr(`coluna ${c}, linhas 0 a ${l - 1}`, `column ${c}, rows 0 to ${l - 1}`),
        free: tr(`Nenhuma rainha na coluna ${c} acima da linha ${l}.`, `No queen in column ${c} above row ${l}.`),
        none: tr('Não há linhas acima: o laço não roda.', 'There are no rows above: the loop does not run.'),
      },
      {
        dr: -1, dc: -1, line: FIRST.scanMain, ret: FIRST.hitMain, label: tr('diagonal ↖', 'diagonal ↖'),
        what: tr('diagonal ↖ (para cima e para a esquerda)', 'diagonal ↖ (up and to the left)'),
        free: tr(`Nenhuma rainha na diagonal ↖ de ${cell(l, c)}.`, `No queen on the ↖ diagonal of ${cell(l, c)}.`),
        none: tr(`Não há casas na diagonal ↖ de ${cell(l, c)}: o laço não roda.`, `There are no squares on the ↖ diagonal of ${cell(l, c)}: the loop does not run.`),
      },
      {
        dr: -1, dc: 1, line: FIRST.scanAnti, ret: FIRST.hitAnti, label: tr('diagonal ↗', 'diagonal ↗'),
        what: tr('diagonal ↗ (para cima e para a direita)', 'diagonal ↗ (up and to the right)'),
        free: tr(`Nenhuma rainha na diagonal ↗ de ${cell(l, c)}.`, `No queen on the ↗ diagonal of ${cell(l, c)}.`),
        none: tr(`Não há casas na diagonal ↗ de ${cell(l, c)}: o laço não roda.`, `There are no squares on the ↗ diagonal of ${cell(l, c)}: the loop does not run.`),
      },
    ];
    for (const check of checks) {
      const result = scan(l, c, check.dr, check.dc);
      frame.vars.i = result.i;
      if (check.dr !== 0) frame.vars.j = result.j;
      const seen = result.cells.map(([a, b]) => cell(a, b)).join(' ');
      step(check.line, result.hit
        ? tr(`Rainha em ${cell(...result.hit)}`, `Queen at ${cell(...result.hit)}`)
        : result.cells.length ? tr(`Varre a ${check.label}: livre`, `Scans the ${check.label}: free`) : tr(`${check.label}: nada a varrer`, `${check.label}: nothing to scan`), result.hit
        ? tr(`O laço varre a ${check.what} e acha tabuleiro[${result.hit[0]}][${result.hit[1]}] == 1: a rainha em ${cell(...result.hit)} ataca ${cell(l, c)}.`, `The loop scans the ${check.what} and finds board[${result.hit[0]}][${result.hit[1]}] == 1: the queen at ${cell(...result.hit)} attacks ${cell(l, c)}.`)
        : (result.cells.length ? check.free : check.none), 'comparison', {
        calc: calc([result.cells.length ? check.what : check.label, result.cells.length ? tr(`casas varridas: ${seen}`, `squares scanned: ${seen}`) : tr('nenhuma casa', 'no squares'), result.hit ? tr(`rainha em ${cell(...result.hit)}`, `queen at ${cell(...result.hit)}`) : ''], !result.hit),
      }, { ...base, scan: result.cells, hits: result.hit ? [result.hit] : [] });
      if (result.hit) {
        frame.result = FALSE();
        run.row(parent)[c] = 'x';
        step(check.ret, tr('RETORNE FALSO', 'RETURN FALSE'), tr(`${cell(l, c)} não é segura: ${safeName(l, c)} devolve falso, e resolver passa para a próxima coluna.`, `${cell(l, c)} is not safe: ${safeName(l, c)} returns false, and solve moves on to the next column.`), 'error', { action: actionReturn(FALSE()) }, { ...base, hits: [result.hit], line: between({ r: result.hit[0], c: result.hit[1] }, l, c) });
        run.leave();
        return false;
      }
    }
    frame.result = TRUE();
    run.row(parent)[c] = 'ok';
    step(FIRST.safeTrue, tr('RETORNE VERDADEIRO', 'RETURN TRUE'), tr(`A coluna e as duas diagonais de ${cell(l, c)} estão livres: ${safeName(l, c)} devolve verdadeiro.`, `The column and both diagonals of ${cell(l, c)} are free: ${safeName(l, c)} returns true.`), 'success', { action: actionReturn(TRUE()) }, { ...base, ok: true });
    run.leave();
    return true;
  };

  const solve = (l, col) => {
    const frame = run.enter({
      name: name(l), vars: { linha: l }, col, row: l < N ? new Array(N).fill('') : null, label: l < N ? '' : '✓',
    });
    const full = l === N;
    step(FIRST.test, tr(`SE linha == N: ${yesNo(full)}`, `IF row == N: ${yesNo(full)}`), full
      ? tr(`As ${N} rainhas estão colocadas: achou uma solução.`, `All ${N} queens are placed: a solution was found.`)
      : tr(`Ainda falta a rainha da linha ${l}.`, `The queen of row ${l} is still missing.`), 'comparison', {
      calc: calc([tr('linha == N', 'row == N'), `${l} == ${N}`], full),
    }, { row: l, sol: full });
    if (full) {
      run.counters.solutions += 1;
      run.mark(frame, 'sol');
      frame.result = TRUE();
      step(FIRST.retTrue, tr('RETORNE VERDADEIRO', 'RETURN TRUE'), tr(`${name(l)} devolve verdadeiro: todas as rainhas foram colocadas. A resposta vai subir pela pilha, e ninguém mais remove rainha.`, `${name(l)} returns true: every queen has been placed. The answer will climb up the stack, and nobody removes a queen anymore.`), 'found', { action: actionReturn(TRUE()) }, { sol: true });
      run.leave();
      return true;
    }
    let lastFalse = null;
    for (let c = 0; c < N; c += 1) {
      frame.vars.col = c;
      const before = lastFalse === null ? '' : tr(`${safeName(l, lastFalse)} devolveu falso. `, `${safeName(l, lastFalse)} returned false. `);
      step(FIRST.safe, tr(`col = ${c}: chama ${safeName(l, c)}`, `col = ${c}: calls ${safeName(l, c)}`), tr(`${before}A rainha da linha ${l} pode ficar na coluna ${c}? seguro olha as linhas de cima.`, `${before}Can the queen of row ${l} go to column ${c}? safe looks at the rows above.`), 'reading', { action: actionPush(safeName(l, c)) }, { row: l, col: c, test: [l, c] });
      if (!seguro(l, c, frame)) {
        lastFalse = c;
        continue;
      }
      lastFalse = null;
      pos[l] = c;
      run.row(frame)[c] = 'q';
      step(FIRST.place, tr(`tabuleiro[${l}][${c}] ← 1`, `board[${l}][${c}] ← 1`), tr(`${safeName(l, c)} devolveu verdadeiro: a rainha vai para ${cell(l, c)}.`, `${safeName(l, c)} returned true: the queen goes to ${cell(l, c)}.`), 'insert', {}, { row: l, col: c, placed: [l, c] });
      step(FIRST.call, tr(`Chama ${name(l + 1)}`, `Calls ${name(l + 1)}`), tr(`SE ${name(l + 1)}: a busca desce para a linha ${l + 1}, e ${name(l)} espera na pilha com col = ${c}.`, `IF ${name(l + 1)}: the search goes down to row ${l + 1}, and ${name(l)} waits on the stack with col = ${c}.`), 'reading', { action: actionPush(name(l + 1)) }, { row: l, col: c });
      if (solve(l + 1, c)) {
        run.row(frame)[c] = 'sol';
        run.mark(frame, 'sol');
        frame.result = TRUE();
        step(FIRST.found, tr('RETORNE VERDADEIRO', 'RETURN TRUE'), tr(`${name(l + 1)} devolveu verdadeiro: a rainha de ${cell(l, c)} faz parte da solução. ${name(l)} também devolve verdadeiro, sem testar as outras colunas.`, `${name(l + 1)} returned true: the queen at ${cell(l, c)} is part of the solution. ${name(l)} also returns true, without testing the other columns.`), 'success', { action: actionReturn(TRUE()) }, { sol: true, row: l });
        run.leave();
        return true;
      }
      pos[l] = -1;
      run.row(frame)[c] = 'back';
      step(FIRST.remove, tr(`tabuleiro[${l}][${c}] ← 0`, `board[${l}][${c}] ← 0`), tr(`${name(l + 1)} devolveu falso: com a rainha em ${cell(l, c)}, as linhas de baixo não fecham. Remove essa posição (backtrack) e tenta a próxima coluna.`, `${name(l + 1)} returned false: with the queen at ${cell(l, c)}, the rows below cannot be completed. Remove that position (backtrack) and try the next column.`), 'remove', {}, { row: l, col: c, removed: [l, c] });
    }
    frame.vars.col = N;
    run.counters.dead += 1;
    run.mark(frame, 'dead');
    frame.result = FALSE();
    const before = lastFalse === null ? '' : tr(`${safeName(l, lastFalse)} devolveu falso. `, `${safeName(l, lastFalse)} returned false. `);
    step(FIRST.retFalse, tr('RETORNE FALSO', 'RETURN FALSE'), tr(`${before}As ${N} colunas da linha ${l} falharam. ${name(l)} devolve falso, e quem chamou vai remover a sua rainha.`, `${before}All ${N} columns of row ${l} failed. ${name(l)} returns false, and its caller will remove its queen.`), 'warning', { action: actionReturn(FALSE()) }, { row: l });
    run.leave();
    return false;
  };

  step(FIRST.main, tr(`Chama ${name(0)}`, `Calls ${name(0)}`), tr(`O programa procura uma única forma de colocar ${N} rainha${N === 1 ? '' : 's'} no tabuleiro ${N}×${N}. resolver devolve verdadeiro assim que acha a primeira solução, e a busca para.`, `The program looks for a single way to place ${N} queen${N === 1 ? '' : 's'} on the ${N}×${N} board. solve returns true as soon as it finds the first solution, and the search stops.`), 'neutral', { action: actionPush(name(0)) });
  const ok = solve(0, null);
  const { calls, tests } = run.counters;
  if (ok) {
    run.log.push(...boardLines(pos));
    step(FIRST.show, tr('Mostra o tabuleiro', 'Shows the board'), tr(`resolver(0) devolveu verdadeiro: as rainhas ficaram em ${solutionText(pos)}. Foram ${callsText(calls)} de resolver e ${tests} de seguro; a busca parou na primeira solução.`, `solve(0) returned true: the queens ended up at ${solutionText(pos)}. There were ${callsText(calls)} to solve and ${tests} to safe; the search stopped at the first solution.`), 'done', {}, { sol: true });
  } else {
    run.log.push(tr('Sem solução!', 'No solution!'));
    step(FIRST.none, tr('Sem solução!', 'No solution!'), tr(`resolver(0) devolveu falso: depois de ${callsText(calls)} de resolver e ${tests} de seguro, não há como colocar ${N} rainhas sem ataque.`, `solve(0) returned false: after ${callsText(calls)} to solve and ${tests} to safe, there is no way to place ${N} queens without an attack.`), 'done');
  }
  return run.done();
}

// ---------------------------------------------------------------------------
// 04 · N-Rainhas, contagem das soluções (exercício)
// ---------------------------------------------------------------------------

/** Uma linha da contagem para cada N de 1 até `max`. */
export function countRows(max) {
  return Array.from({ length: max }, (_, index) => {
    const N = index + 1;
    const { solutions, calls, tests } = queensAll(N);
    return {
      N, count: solutions.length, calls, tests, fact: factorial(N), brute: N ** N, first: solutions[0] ?? null,
    };
  });
}

function countSteps({ N: max }) {
  const rows = countRows(max);
  const scene = (count, current = count - 1) => ({ count: { rows, shown: count, current } });
  const output = [];
  const steps = [
    S(COUNT.loop, tr(`Contar as soluções de N = 1 até ${max}`, `Count the solutions from N = 1 to ${max}`), tr(`Para cada tamanho de tabuleiro, o contador volta a 0 e RAINHAS(0) percorre a árvore de busca inteira. Em vez de imprimir, cada solução soma 1 no contador.`, `For each board size, the counter goes back to 0 and QUEENS(0) walks the whole search tree. Instead of printing, each solution adds 1 to the counter.`), 'neutral', {
      scene: scene(0, -1), variables: { Nmax: max },
    }),
  ];
  rows.forEach((row, index) => {
    output.push(tr(`N = ${row.N}: ${row.count}`, `N = ${row.N}: ${row.count}`));
    const extra = row.N >= 4 ? tr(` A força bruta testaria ${row.brute.toLocaleString('pt-BR')} tabuleiros (uma rainha por linha); a busca fez ${row.tests.toLocaleString('pt-BR')} testes de SEGURO.`, ` Brute force would test ${row.brute.toLocaleString('en-US')} boards (one queen per row); the search made ${row.tests.toLocaleString('en-US')} SAFE tests.`) : '';
    steps.push(S(COUNT.print, tr(`N = ${row.N}: ${solutionsText(row.count)}`, `N = ${row.N}: ${solutionsText(row.count)}`), (row.count
      ? tr(`O tabuleiro ${row.N}×${row.N} tem ${solutionsText(row.count)}, achadas em ${callsText(row.calls)}. Ao lado, a primeira delas.`, `The ${row.N}×${row.N} board has ${solutionsText(row.count)}, found in ${callsText(row.calls)}. Next to it, the first one.`)
      : tr(`O tabuleiro ${row.N}×${row.N} não tem solução: em ${callsText(row.calls)} toda tentativa acaba em conflito.`, `The ${row.N}×${row.N} board has no solution: in ${callsText(row.calls)} every attempt ends in a conflict.`)) + extra, row.count ? 'success' : 'warning', {
      scene: scene(index + 1), variables: { N: row.N, contador: row.count }, output: [...output],
    }));
  });
  const last = rows.at(-1);
  steps.push(S(-1, tr(`Até N = ${max}`, `Up to N = ${max}`), tr(`O número de chamadas cresce muito rápido com N (${last.calls.toLocaleString('pt-BR')} para N = ${max}): a busca é exponencial, da ordem de N!. Ainda assim, a poda é enorme perto da força bruta, que teria ${last.brute.toLocaleString('pt-BR')} tabuleiros para N = ${max}.${max >= 8 ? ' Para N = 8, o tabuleiro de xadrez, são 92 soluções.' : ''}`, `The number of calls grows very fast with N (${last.calls.toLocaleString('en-US')} for N = ${max}): the search is exponential, on the order of N!. Even so, pruning is huge next to brute force, which would have ${last.brute.toLocaleString('en-US')} boards for N = ${max}.${max >= 8 ? ' For N = 8, the chessboard, there are 92 solutions.' : ''}`), 'done', {
    scene: scene(max, -1), variables: { Nmax: max }, output: [...output],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// Subset-Sum: referências
// ---------------------------------------------------------------------------

/**
 * Os subconjuntos que somam T, na ordem da busca, e o número de chamadas. `mode`: `slide` (o pseudocódigo da
 * aula), `none` (sem a poda soma > T) ou `prune` (ordem decrescente e a poda do que resta).
 */
export function subsetSearch(pesos, T, mode = 'slide') {
  const A = mode === 'prune' ? [...pesos].sort((a, b) => b - a) : [...pesos];
  const n = A.length;
  const resto = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) resto[i] = A[i] + resto[i + 1];
  const atual = [];
  const found = [];
  let calls = 0;
  let cuts = 0;
  const solve = (i, soma) => {
    calls += 1;
    if (soma === T) {
      found.push([...atual]);
      return;
    }
    if (mode === 'prune') {
      if (i === n || soma > T || soma + resto[i] < T) {
        cuts += 1;
        return;
      }
    } else {
      if (i === n) return;
      if (mode === 'slide' && soma > T) {
        cuts += 1;
        return;
      }
    }
    atual.push(A[i]);
    solve(i + 1, soma + A[i]);
    atual.pop();
    solve(i + 1, soma);
  };
  solve(0, 0);
  return { found, calls, cuts };
}

// ---------------------------------------------------------------------------
// 05 e 06 · Subset-Sum (slide 37) e Subset-Sum com mais podas
// ---------------------------------------------------------------------------

function subsetRun({
  pesos, T, nomes, prune,
}) {
  const A = prune ? [...pesos].sort((a, b) => b - a) : [...pesos];
  const nameOf = new Map();
  if (nomes) pesos.forEach((p, index) => { if (!nameOf.has(p)) nameOf.set(p, nomes[index]); });
  const n = A.length;
  const resto = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) resto[i] = A[i] + resto[i + 1];
  const L = prune ? PRUNE : SUBSET;
  const atual = [];
  let sorted = !prune;
  let restReady = false;
  let mark = {};
  const run = createRun({
    caption: tr('Cada nó é uma chamada subsetSum(i, soma), com a soma dentro. À esquerda o item i entra (+peso), à direita fica de fora (+0).', 'Each node is a call subsetSum(i, sum), with the sum inside. On the left item i goes in (+weight), on the right it stays out (+0).'),
    scene: (frame) => {
      const i = frame?.vars?.i;
      const inCall = i !== undefined;
      const shown = sorted ? A : pesos;
      const pointers = inCall && i < n ? { [i]: ['i'] } : {};
      const inputs = [vec('A', shown, {
        pointers, past: inCall && i >= n ? 'i' : null, read: mark.read ?? [],
      })];
      if (prune) inputs.push(vec(tr('resto', 'rest'), restReady ? resto.slice(0, n + 1) : new Array(n + 1).fill(null), { pointers, read: mark.rest ?? [], write: mark.restAll ? Array.from({ length: n + 1 }, (_, k) => k) : [] }));
      const scalars = [{ name: 'T', value: String(T), changed: false }, { name: 'n', value: String(n), changed: false }];
      if (inCall) scalars.push({ name: tr('soma', 'sum'), value: String(frame.vars.soma), changed: false });
      return {
        memory: {
          inputs,
          scalars,
          main: atual.length ? vec(tr('atual', 'current'), atual, { write: mark.added ? [atual.length - 1] : [], answer: mark.sol ? atual.map((_, k) => k) : [] }) : null,
          placeholder: tr('atual = { } (vazio)', 'current = { } (empty)'),
        },
      };
    },
    stats: (k, depth) => ({
      [tr('chamadas', 'calls')]: k.calls,
      [tr('podas', 'prunings')]: k.cuts,
      [tr('soluções', 'solutions')]: k.solutions,
      [tr('profundidade', 'depth')]: depth,
    }),
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  const name = (i, soma) => `subsetSum(${i}, ${soma})`;
  const item = (i) => (nameOf.has(A[i]) ? tr(`A[${i}] = ${A[i]} (${nameOf.get(A[i])})`, `A[${i}] = ${A[i]} (${nameOf.get(A[i])})`) : `A[${i}] = ${A[i]}`);
  const backNote = (frame) => tr(`${frame} voltou. `, `${frame} came back. `);

  const solve = (i, soma, edge) => {
    const frame = run.enter({
      name: name(i, soma), vars: { i, soma }, label: String(soma), edge,
    });
    if (!prune && run.counters.calls === 1) {
      step(L.head, tr(`Chamada ${name(i, soma)}`, `Call ${name(i, soma)}`), tr(`Escolher um subconjunto de A que some exatamente T = ${T}. Para cada item há duas escolhas: pegar ou não pegar. A busca começa no item 0, com soma 0 e atual vazio.`, `Choose a subset of A that adds up to exactly T = ${T}. For each item there are two choices: take it or not. The search starts at item 0, with sum 0 and current empty.`), 'neutral', { action: actionPush(name(i, soma)) });
    }
    const hit = soma === T;
    step(L.test, tr(`SE soma == T: ${yesNo(hit)}`, `IF sum == T: ${yesNo(hit)}`), hit
      ? tr(`A soma chegou exatamente em ${T}: ${setText(atual)} é uma solução.`, `The sum reached exactly ${T}: ${setText(atual)} is a solution.`)
      : tr(`soma = ${soma}, ainda diferente de ${T}.`, `sum = ${soma}, still different from ${T}.`), 'comparison', {
      calc: calc([tr('soma == T', 'sum == T'), `${soma} == ${T}`], hit),
    }, { sol: hit });
    if (hit) {
      run.counters.solutions += 1;
      run.log.push(setText(atual));
      run.mark(frame, 'sol');
      step(L.print, tr(`Imprime ${setText(atual)}`, `Prints ${setText(atual)}`), tr(`O subconjunto atual, ${setText(atual)}, soma ${T} e vai para o console.`, `The current subset, ${setText(atual)}, adds up to ${T} and goes to the console.`), 'found', {}, { sol: true });
      step(L.found, tr('RETORNE', 'RETURN'), tr(`${name(i, soma)} volta. Como a busca lista todas as soluções, ela não para: continua testando as outras combinações que ficaram na pilha.`, `${name(i, soma)} goes back. Since the search lists every solution, it does not stop: it keeps testing the other combinations left on the stack.`), 'success', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) }, { sol: true });
      run.leave();
      return;
    }
    if (prune) {
      const end = i === n;
      const over = soma > T;
      const short = !end && !over && soma + resto[i] < T;
      const cut = end || over || short;
      const restText = i < n ? `${soma} + ${resto[i]} < ${T}` : `${soma} + 0 < ${T}`;
      step(L.cut, tr(`SE i == n OU soma > T OU soma + resto[i] < T: ${yesNo(cut)}`, `IF i == n OR sum > T OR sum + rest[i] < T: ${yesNo(cut)}`), end
        ? tr(`Os ${n} itens já foram decididos e a soma ${soma} não é ${T}.`, `All ${n} items have been decided and the sum ${soma} is not ${T}.`)
        : over
          ? tr(`A soma ${soma} já passou de ${T}: com pesos positivos, só pode crescer. Poda.`, `The sum ${soma} is already over ${T}: with positive weights, it can only grow. Pruned.`)
          : short
            ? tr(`Mesmo pegando todos os itens que faltam (resto[${i}] = ${resto[i]}), a soma chegaria só a ${soma + resto[i]} < ${T}. Poda: não adianta descer.`, `Even taking every item left (rest[${i}] = ${resto[i]}), the sum would only reach ${soma + resto[i]} < ${T}. Pruned: going down is pointless.`)
            : tr(`O ramo ainda pode chegar a ${T}: soma ${soma} ≤ ${T} e soma + resto[${i}] = ${soma + resto[i]} ≥ ${T}.`, `The branch can still reach ${T}: sum ${soma} ≤ ${T} and sum + rest[${i}] = ${soma + resto[i]} ≥ ${T}.`), 'comparison', {
        calc: calc([tr('as três condições de poda', 'the three pruning conditions'), `i == n: ${i} == ${n}`, `${tr('soma', 'sum')} > T: ${soma} > ${T}`, end ? '' : `${tr('soma + resto[i]', 'sum + rest[i]')} < T: ${restText}`], cut),
      }, { rest: i < n ? [i] : [] });
      if (cut) {
        if (end) {
          run.counters.dead += 1;
          run.mark(frame, 'dead');
        } else {
          run.counters.cuts += 1;
          run.mark(frame, 'cut');
        }
        step(L.cutRet, tr('RETORNE', 'RETURN'), end
          ? tr(`Fim da lista sem chegar a ${T}: ${name(i, soma)} volta sem solução.`, `End of the list without reaching ${T}: ${name(i, soma)} goes back with no solution.`)
          : tr(`O ramo é podado: ${name(i, soma)} volta sem olhar os itens de baixo.`, `The branch is pruned: ${name(i, soma)} goes back without looking at the items below.`), end ? 'neutral' : 'warning', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) });
        run.leave();
        return;
      }
    } else {
      const end = i === n;
      step(L.end, tr(`SE i == n: ${yesNo(end)}`, `IF i == n: ${yesNo(end)}`), end
        ? tr(`Os ${n} itens já foram decididos e a soma ${soma} não é ${T}.`, `All ${n} items have been decided and the sum ${soma} is not ${T}.`)
        : tr(`Ainda há itens a decidir: o próximo é ${item(i)}.`, `There are still items to decide: the next one is ${item(i)}.`), 'comparison', {
        calc: calc(['i == n', `${i} == ${n}`], end),
      });
      if (end) {
        run.counters.dead += 1;
        run.mark(frame, 'dead');
        step(L.endRet, tr('RETORNE', 'RETURN'), tr(`Não há mais itens: ${name(i, soma)} volta sem solução.`, `There are no more items: ${name(i, soma)} goes back with no solution.`), 'neutral', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) });
        run.leave();
        return;
      }
      const over = soma > T;
      step(L.over, tr(`SE soma > T: ${yesNo(over)}`, `IF sum > T: ${yesNo(over)}`), over
        ? tr(`A soma ${soma} já passou de ${T}. Como os pesos são positivos, pegar mais itens só aumenta a soma.`, `The sum ${soma} is already over ${T}. Since the weights are positive, taking more items only makes the sum bigger.`)
        : tr(`A soma ${soma} ainda não passou de ${T}.`, `The sum ${soma} is not over ${T} yet.`), 'comparison', {
        calc: calc([tr('soma > T', 'sum > T'), `${soma} > ${T}`], over),
      });
      if (over) {
        run.counters.cuts += 1;
        run.mark(frame, 'cut');
        step(L.overRet, tr('RETORNE (poda)', 'RETURN (pruning)'), tr(`O ramo é podado: ${name(i, soma)} volta sem testar os itens que faltam.`, `The branch is pruned: ${name(i, soma)} goes back without testing the items left.`), 'warning', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) });
        run.leave();
        return;
      }
    }
    atual.push(A[i]);
    step(L.add, tr(`Adiciona ${A[i]} em atual`, `Adds ${A[i]} to current`), tr(`Primeira escolha: pegar ${item(i)}. atual = ${setText(atual)}.`, `First choice: take ${item(i)}. current = ${setText(atual)}.`), 'insert', {}, { added: true, read: [i] });
    step(L.take, tr(`Chama ${name(i + 1, soma + A[i])}`, `Calls ${name(i + 1, soma + A[i])}`), tr(`Com o item, a soma vai a ${soma} + ${A[i]} = ${soma + A[i]}, e a busca passa para o item ${i + 1}. ${name(i, soma)} espera na pilha.`, `With the item, the sum goes to ${soma} + ${A[i]} = ${soma + A[i]}, and the search moves on to item ${i + 1}. ${name(i, soma)} waits on the stack.`), 'reading', { action: actionPush(name(i + 1, soma + A[i])) }, { read: [i] });
    solve(i + 1, soma + A[i], `+${A[i]}`);
    atual.pop();
    step(L.remove, tr(`Remove ${A[i]} de atual`, `Removes ${A[i]} from current`), backNote(name(i + 1, soma + A[i])) + tr(`Desfaz a escolha: ${A[i]} sai de atual, que volta a ser ${setText(atual)}. Agora a segunda escolha: não pegar ${item(i)}.`, `Undo the choice: ${A[i]} leaves current, which goes back to ${setText(atual)}. Now the second choice: do not take ${item(i)}.`), 'remove', {}, { read: [i] });
    step(L.skip, tr(`Chama ${name(i + 1, soma)}`, `Calls ${name(i + 1, soma)}`), tr(`Sem o item, a soma continua ${soma}, e a busca passa para o item ${i + 1}.`, `Without the item, the sum stays ${soma}, and the search moves on to item ${i + 1}.`), 'reading', { action: actionPush(name(i + 1, soma)) });
    solve(i + 1, soma, '+0');
    run.mark(frame, 'done');
    step(L.done, tr(`Fim de ${name(i, soma)}`, `End of ${name(i, soma)}`), backNote(name(i + 1, soma)) + tr(`As duas escolhas para ${item(i)} foram testadas: ${name(i, soma)} volta para quem chamou.`, `Both choices for ${item(i)} were tested: ${name(i, soma)} goes back to its caller.`), 'neutral', { action: actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns')) });
    run.leave();
  };

  if (prune) {
    run.enter({
      name: tr(`resolver(A, ${T})`, `solve(A, ${T})`), vars: { T }, tree: false, count: false,
    });
    step(PRUNE.head, tr(`Chamada resolver(A, ${T})`, `Call solve(A, ${T})`), tr(`A mesma busca do Subset-Sum, com duas ideias a mais: a ordem de exploração (os itens maiores primeiro) e a poda antecipada (cortar o ramo que não alcança mais T).`, `The same Subset-Sum search, with two more ideas: the exploration order (the larger items first) and early pruning (cutting the branch that can no longer reach T).`), 'neutral', { action: actionPush(tr(`resolver(A, ${T})`, `solve(A, ${T})`)) });
    sorted = true;
    step(PRUNE.sort, tr('Ordena A em ordem decrescente', 'Sorts A in decreasing order'), tr(`A = ${setText(A)}. Com os maiores na frente, a soma passa de T logo nos primeiros níveis, e a poda corta mais cedo.`, `A = ${setText(A)}. With the largest in front, the sum goes over T in the first levels, and pruning cuts earlier.`), 'update', {}, { read: A.map((_, k) => k) });
    restReady = true;
    step(PRUNE.rest, tr('Calcula resto[i]', 'Computes rest[i]'), tr(`resto[i] é a soma de A[i] até o fim (resto[0] = ${resto[0]}, resto[${n}] = 0): o máximo que ainda dá para somar a partir do item i.`, `rest[i] is the sum from A[i] to the end (rest[0] = ${resto[0]}, rest[${n}] = 0): the most that can still be added from item i on.`), 'update', {}, { restAll: true });
    step(PRUNE.start, tr('Chama subsetSum(0, 0)', 'Calls subsetSum(0, 0)'), tr('A busca começa no item 0, com soma 0 e atual vazio.', 'The search starts at item 0, with sum 0 and current empty.'), 'reading', { action: actionPush('subsetSum(0, 0)') });
    solve(0, 0, '');
    run.leave();
  } else {
    solve(0, 0, '');
  }

  const { calls, cuts, solutions } = run.counters;
  const full = 2 ** (n + 1) - 1;
  const slide = prune ? subsetSearch(pesos, T, 'slide').calls : null;
  const compare = prune
    ? tr(` Com os mesmos dados, a versão básica (sem ordenar, só com a poda soma > T) faz ${callsText(slide)}; sem nenhuma poda, a árvore inteira teria ${full} chamadas.`, ` With the same data, the basic version (no sorting, only the sum > T pruning) makes ${callsText(slide)}; with no pruning at all, the whole tree would have ${full} calls.`)
    : tr(` Sem a poda, a árvore inteira teria ${full} chamadas (2ⁿ⁺¹ − 1): o pior caso é O(2ⁿ).`, ` Without pruning, the whole tree would have ${full} calls (2ⁿ⁺¹ − 1): the worst case is O(2ⁿ).`);
  run.add(-1, solutions ? tr(`${solutionsText(solutions)} para T = ${T}`, `${solutionsText(solutions)} for T = ${T}`) : tr(`Nenhum subconjunto soma ${T}`, `No subset adds up to ${T}`), tr(`A pilha esvaziou: ${solutions ? `${solutionsText(solutions)} no console` : 'nenhuma solução'}, em ${callsText(calls)} e ${plural(cuts, 'poda', 'podas')}.`, `The stack is empty: ${solutions ? `${solutionsText(solutions)} in the console` : 'no solution'}, in ${callsText(calls)} and ${plural(cuts, 'pruning', 'prunings')}.`) + compare, 'done');
  return run.done();
}

// ---------------------------------------------------------------------------

export const BUILDERS = {
  labirinto: mazeSteps,
  rainhas: queensSteps,
  'rainhas-primeira': firstSteps,
  'rainhas-contagem': countSteps,
  'subset-sum': (data) => subsetRun({ ...data, prune: false }),
  'subset-sum-podas': (data) => subsetRun({ ...data, prune: true }),
};

