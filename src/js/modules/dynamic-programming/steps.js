import { NONE } from '../shared/sort-steps.js';
import { tr } from '../../core/i18n.js';
import { actionPush, actionReturn, createTracer } from '../shared/call-stack-trace.js';
import {
  BOTTOM, COIN_BU, COIN_REC, COIN_TD, FIB, GRID_DP, GRID_REC, KNAP_1D, KNAP_2D, KNAP_REC, MEMO, ROD_BU, ROD_REC, ROD_TD,
} from './pseudocode.js';

// Os passos de cada simulador de Programação Dinâmica, como num depurador: cada passo é uma linha do pseudocódigo.
//
// Os simuladores que têm execução passo a passo nos slides seguem o estilo de cada uma (ver docs/SIMULADORES.md):
// - fib_memo(3) e caminhos(1, 1): não há passo de entrada nas chamadas internas (a chamada aparece na linha que a
//   faz, e o próximo passo já é o primeiro teste da chamada nova); a linha da chamada volta a ser destacada quando
//   cada chamada retorna;
// - maneiras_rec: igual, com o passo de volta na linha do `sem ←` e do `com ←`;
// - fib_bottom: a saída do PARA e o FIM PARA são passos; o RETORNE, que os slides não mostram, também;
// - caminhosDP: os dois laços de inicialização são um passo cada (o laço inteiro), e a saída do PARA j é um passo;
//   o simulador mostra também as saídas dos dois laços no fim, que os slides pulam;
// - maneiras_bottomup: a saída de cada PARA é um passo, sem FIM PARA;
// - cutRodDP: sem passo de saída dos laços nem de FIM PARA;
// - knapDP: a linha 0 é preenchida num passo só, e cada célula termina num passo nos FIM SE (ou FIM SE e FIM PARA).
// Os simuladores sem execução nos slides seguem o estilo do mesmo problema: Fibonacci e caminhos como fib_memo,
// troco como maneiras_rec e maneiras_bottomup, corte de hastes como cutRodDP (sem saída dos laços) e mochila como
// knapDP. Todos começam com o passo da chamada inicial.

// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

export const show = (value) => {
  if (value === undefined || value === null) return NONE;
  if (value === -Infinity) return '-∞';
  if (value === Infinity) return '∞';
  return String(value);
};
const yesNo = (ok) => (ok ? tr('verdadeiro', 'true') : tr('falso', 'false'));
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const callsText = (count) => tr(plural(count, 'chamada', 'chamadas'), plural(count, 'call', 'calls'));
const waysText = (count) => tr(plural(count, 'maneira', 'maneiras'), plural(count, 'way', 'ways'));
const maxText = (a, b) => `max(${show(a)}, ${show(b)})`;

/** Um passo fora do rastreador de chamadas (os bottom-up). */
const S = (line, title, description, tone, extra = {}) => ({
  line, title, description, tone, variables: {}, output: [], ...extra,
});

/** O quadro de contas do passo: as linhas da conta e, num teste, o resultado (verdadeiro ou falso). */
const calc = (lines, verdict = null) => ({ lines: lines.filter(Boolean), verdict });

// ---------------------------------------------------------------------------
// Tabelas e vetores da memória
// ---------------------------------------------------------------------------

/**
 * Um vetor da memória. `write` é a posição escrita no passo, `read` as lidas, `hit` uma consulta que achou o valor
 * pronto, `hot` as posições a destacar (subproblemas repetidos ou atualizados nesta volta), `dim` um valor que
 * representa "ainda não calculado" (-1, -∞), `pointers` as fichas embaixo de cada índice ({ índice: [nomes] }) e
 * `past` uma ficha depois da última posição (o laço passou do fim).
 */
export const vec = (label, values, opts = {}) => ({
  kind: 'vector',
  label,
  cells: values.map((value) => (value === null ? '' : show(value))),
  start: opts.start ?? 0,
  write: opts.write ?? [],
  read: opts.read ?? [],
  hit: opts.hit ?? [],
  answer: opts.answer ?? [],
  hot: opts.hot ?? [],
  dim: opts.dim ?? null,
  pointers: opts.pointers ?? {},
  past: opts.past ?? null,
  note: opts.note ?? '',
  big: Boolean(opts.big),
});

/** Uma matriz da memória: as mesmas marcas de `vec`, com pares [linha, coluna], e as setas da linha e da coluna. */
export const mat = (label, cells, opts = {}) => ({
  kind: 'matrix',
  label,
  cells: cells.map((row) => row.map((value) => (value === null ? '' : show(value)))),
  rowTitle: opts.rowTitle ?? 'i',
  colTitle: opts.colTitle ?? 'j',
  write: opts.write ?? [],
  read: opts.read ?? [],
  hit: opts.hit ?? [],
  answer: opts.answer ?? [],
  hot: opts.hot ?? [],
  dim: opts.dim ?? null,
  rowPointer: opts.rowPointer ?? null,
  colPointer: opts.colPointer ?? null,
  note: opts.note ?? '',
});

const scalar = (name, value, changed = false) => ({ name, value: show(value), changed });

const range = (start, end) => Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index);
const pointer = (index, name) => (index === null || index === undefined ? null : { index, name });

// ---------------------------------------------------------------------------
// Execução recursiva: pilha de chamadas (shared/call-stack-trace.js) e árvore de chamadas
// ---------------------------------------------------------------------------

/**
 * Rastreador das versões recursivas. Cada chamada vira um quadro da pilha e um nó da árvore de chamadas
 * (`enter`); `finish` grava o retorno no quadro e no nó, e `leave` tira o quadro da pilha. `memory(frame)` devolve
 * o que a memória mostra naquele passo (tabelas e vetores), com o quadro que está executando.
 */
function createRun({
  caption, memory, stats, record = null,
}) {
  const t = createTracer();
  const nodes = [];
  const states = [];
  const values = [];
  const stack = [];
  const finished = new Set();
  const shape = { nodes, caption, width: 1, depth: 1 };
  const counters = { calls: 0, repeats: 0, hits: 0 };

  const top = () => stack.at(-1) ?? null;

  function add(line, title, description, tone, extra = {}) {
    const frame = top();
    const { calc: box = null, ...rest } = extra;
    t.add(line, title, description, tone, {
      ...rest,
      calc: box,
      scene: {
        tree: { shape, states: [...states], values: [...values], current: frame && frame.node !== null ? frame.node : null },
        memory: memory(frame),
      },
      stats: stats(counters, stack.length),
    });
  }

  /** Empilha uma chamada. `tree: false` deixa a chamada fora da árvore (a função de fora do top-down). */
  function enter({ key, label, edge = '', name, vars, tree = true }) {
    const parentFrame = top();
    const parent = parentFrame && parentFrame.node !== null ? parentFrame.node : null;
    let node = null;
    if (tree) {
      node = nodes.length;
      nodes.push({
        id: node, parent, key, label, edge, depth: parent === null ? 0 : nodes[parent].depth + 1, children: [],
      });
      if (parent !== null) nodes[parent].children.push(node);
      states.push('run');
      values.push(null);
      if (finished.has(key)) counters.repeats += 1;
      counters.calls += 1;
    }
    if (parent !== null) states[parent] = 'wait';
    const frame = {
      name, term: '', vars, note: '', result: undefined, node, key,
    };
    t.push(frame);
    stack.push(frame);
    return frame;
  }

  function finish(frame, value, state = 'done') {
    frame.result = value;
    if (frame.node !== null) {
      states[frame.node] = state;
      values[frame.node] = show(value);
      finished.add(frame.key);
      if (record) record(frame, value);
    }
  }

  function leave() {
    stack.pop();
    t.pop();
    const frame = top();
    if (frame && frame.node !== null) states[frame.node] = 'run';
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
    add, enter, finish, leave, done, top, counters, log: t.log, isRepeat: (key) => finished.has(key),
  };
}

const pureStats = (counters, depth) => ({
  [tr('chamadas', 'calls')]: counters.calls,
  [tr('subproblemas repetidos', 'repeated subproblems')]: counters.repeats,
  [tr('profundidade', 'depth')]: depth,
});
const memoStats = (counters, depth) => ({
  [tr('chamadas', 'calls')]: counters.calls,
  [tr('respostas prontas na tabela', 'answers ready in the table')]: counters.hits,
  [tr('profundidade', 'depth')]: depth,
});

const repeatNote = (run, key, name) => (run.isRepeat(key)
  ? tr(` ${name} já foi calculado antes, mas sem PD a recursão não guarda o resultado e vai calcular tudo de novo.`, ` ${name} has already been computed before, but without DP the recursion does not keep the result and will compute it all over again.`)
  : '');

// ---------------------------------------------------------------------------
// 01 · Fibonacci sem PD
// ---------------------------------------------------------------------------

export const fibonacci = (n) => {
  const values = [0, 1];
  for (let i = 2; i <= n; i += 1) values[i] = values[i - 1] + values[i - 2];
  return values[n];
};

function fibRecSteps({ n }) {
  const vals = new Array(n + 1).fill(null);
  const name = (k) => `fib(${k})`;
  const run = createRun({
    record: (frame, value) => { vals[frame.key] = value; },
    caption: tr('Cada nó é uma chamada fib(n), com o n dentro; embaixo, o que ela retornou.', 'Each node is a call fib(n), with n inside; below it, what it returned.'),
    memory: (frame) => ({
      main: vec(tr('fib(k) já calculados (a recursão não os guarda)', 'fib(k) already computed (the recursion does not keep them)'), vals, {
        write: frame?.key !== undefined && frame.node !== null ? [frame.key] : [],
      }),
    }),
    stats: pureStats,
  });

  const solve = (k) => {
    const frame = run.enter({
      key: k, label: String(k), name: name(k), vars: { n: k },
    });
    if (run.counters.calls === 1) {
      run.add(FIB.head, tr(`Chamada ${name(k)}`, `Call ${name(k)}`), tr(`O programa chama fib(${k}). A chamada entra na pilha com n = ${k} e vira a raiz da árvore de chamadas.`, `The program calls fib(${k}). The call goes onto the stack with n = ${k} and becomes the root of the call tree.`), 'neutral', { action: actionPush(name(k)) });
    }
    const base = k === 0 || k === 1;
    run.add(FIB.test, tr(`SE n == 0 OU n == 1: ${yesNo(base)}`, `IF n == 0 OR n == 1: ${yesNo(base)}`), base
      ? tr(`n = ${k}: é o caso base. ${name(k)} = ${k}, sem nenhuma nova chamada.`, `n = ${k}: it is the base case. ${name(k)} = ${k}, with no new call.`)
      : tr(`n = ${k} não é 0 nem 1: é preciso somar fib(${k - 1}) e fib(${k - 2}).`, `n = ${k} is neither 0 nor 1: we need to add fib(${k - 1}) and fib(${k - 2}).`) + repeatNote(run, k, name(k)), 'comparison', {
      calc: calc([tr('n == 0 OU n == 1', 'n == 0 OR n == 1'), tr(`${k} == 0 OU ${k} == 1`, `${k} == 0 OR ${k} == 1`)], base),
    });
    if (base) {
      run.finish(frame, k, 'base');
      run.add(FIB.base, tr(`Retorna ${k}`, `Returns ${k}`), tr(`${name(k)} devolve ${k} e sai da pilha.`, `${name(k)} returns ${k} and leaves the stack.`), 'success', { action: actionReturn(k) });
      run.leave();
      return k;
    }
    frame.note = `${name(k - 1)} + ${name(k - 2)}`;
    run.add(FIB.rec, tr(`Chama ${name(k - 1)}`, `Calls ${name(k - 1)}`), tr(`Para somar, primeiro é preciso saber ${name(k - 1)}. ${name(k)} fica esperando na pilha, com a conta ${frame.note} pendente.`, `To add, we first need ${name(k - 1)}. ${name(k)} waits on the stack, with the calculation ${frame.note} pending.`), 'reading', { action: actionPush(name(k - 1)) });
    const a = solve(k - 1);
    frame.note = `${a} + ${name(k - 2)}`;
    run.add(FIB.rec, tr(`${name(k - 1)} = ${a}; chama ${name(k - 2)}`, `${name(k - 1)} = ${a}; calls ${name(k - 2)}`), tr(`${name(k - 1)} voltou com ${a}. Agora a conta é ${frame.note}: falta ${name(k - 2)}.`, `${name(k - 1)} came back with ${a}. Now the calculation is ${frame.note}: ${name(k - 2)} is missing.`), 'reading', { action: actionPush(name(k - 2)) });
    const b = solve(k - 2);
    frame.note = `${a} + ${b}`;
    run.finish(frame, a + b);
    run.add(FIB.rec, tr(`Retorna ${a} + ${b} = ${a + b}`, `Returns ${a} + ${b} = ${a + b}`), tr(`${name(k - 2)} voltou com ${b}. ${name(k)} = ${a} + ${b} = ${a + b}, que volta para quem chamou.`, `${name(k - 2)} came back with ${b}. ${name(k)} = ${a} + ${b} = ${a + b}, which goes back to the caller.`), 'success', {
      action: actionReturn(a + b, tr(`Faz ${a} + ${b} = ${a + b}`, `Computes ${a} + ${b} = ${a + b}`)),
      calc: calc([`${name(k)} = ${name(k - 1)} + ${name(k - 2)}`, `= ${a} + ${b}`, `= ${a + b}`]),
    });
    run.leave();
    return a + b;
  };

  const result = solve(n);
  const { calls, repeats } = run.counters;
  run.log.push(`fib(${n}) = ${result}`);
  run.add(-1, tr(`fib(${n}) = ${result}`, `fib(${n}) = ${result}`), tr(`A pilha esvaziou: fib(${n}) = ${result}. Foram ${callsText(calls)} para só ${n + 1} subproblemas diferentes (fib(0) até fib(${n})): ${repeats} chamadas recalcularam algo que já tinha sido calculado. Esse retrabalho cresce exponencialmente com n.`, `The stack is empty: fib(${n}) = ${result}. There were ${callsText(calls)} for only ${n + 1} different subproblems (fib(0) to fib(${n})): ${repeats} calls recomputed something that had already been computed. This rework grows exponentially with n.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

// ---------------------------------------------------------------------------
// 02 · Fibonacci top-down (memoization)
// ---------------------------------------------------------------------------

function fibMemoSteps({ n }) {
  const tabela = new Array(Math.max(n, 1) + 1).fill(0);
  const name = (k) => `fib_memo(${k})`;
  const call = (k) => `fib_memo(${k}, ${tr('tabela', 'table')})`;
  let mark = {};
  const run = createRun({
    caption: tr('Cada nó é uma chamada fib_memo(n, tabela); as roxas acharam a resposta pronta na tabela.', 'Each node is a call fib_memo(n, table); the purple ones found the answer ready in the table.'),
    memory: () => ({ main: vec(tr('tabela', 'table'), tabela, { ...mark, big: true }) }),
    stats: memoStats,
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };

  const solve = (k) => {
    const frame = run.enter({
      key: k, label: String(k), name: name(k), vars: { n: k },
    });
    if (k === n && run.counters.calls === 1) {
      step(MEMO.head, tr(`Chamada ${call(k)}`, `Call ${call(k)}`), tr(`O programa chama ${call(k)}. A tabela começa toda com 0, que aqui quer dizer "ainda não calculado".`, `The program calls ${call(k)}. The table starts all 0, which here means "not computed yet".`), 'neutral', { action: actionPush(name(k)) });
    }
    const hit = tabela[k] !== 0;
    step(MEMO.hit, tr(`SE tabela[n] != 0: ${yesNo(hit)}`, `IF table[n] != 0: ${yesNo(hit)}`), hit
      ? tr(`tabela[${k}] = ${tabela[k]}: o valor de fib(${k}) já foi calculado antes. Não é preciso recalcular nada.`, `table[${k}] = ${tabela[k]}: the value of fib(${k}) has already been computed. Nothing needs to be recomputed.`)
      : tr(`tabela[${k}] = 0: fib(${k}) ainda não foi calculado${k === 0 ? ' (ou vale 0: o teste != 0 não distingue fib(0) de "não calculado", e fib(0) é sempre refeito, o que é barato)' : ''}.`, `table[${k}] = 0: fib(${k}) has not been computed yet${k === 0 ? ' (or is worth 0: the test != 0 cannot tell fib(0) from "not computed", so fib(0) is always redone, which is cheap)' : ''}.`), 'comparison', {
      calc: calc([tr('tabela[n] != 0', 'table[n] != 0'), `${tr('tabela', 'table')}[${k}] = ${tabela[k]}`], hit),
    }, hit ? { hit: [k] } : { read: [k] });
    if (hit) {
      run.counters.hits += 1;
      run.finish(frame, tabela[k], 'memo');
      step(MEMO.hitRet, tr(`Retorna tabela[${k}] = ${tabela[k]}`, `Returns table[${k}] = ${tabela[k]}`), tr(`${name(k)} devolve ${tabela[k]} direto da tabela, sem chamar ninguém. É aqui que a PD economiza: a subárvore inteira de fib(${k}) não é refeita.`, `${name(k)} returns ${tabela[k]} straight from the table, without calling anyone. This is where DP saves work: the whole subtree of fib(${k}) is not redone.`), 'success', { action: actionReturn(tabela[k]) }, { hit: [k] });
      run.leave();
      return tabela[k];
    }
    const base = k === 0 || k === 1;
    step(MEMO.test, tr(`SE n == 0 OU n == 1: ${yesNo(base)}`, `IF n == 0 OR n == 1: ${yesNo(base)}`), base
      ? tr(`n = ${k}: caso base.`, `n = ${k}: base case.`)
      : tr(`n = ${k}: é preciso calcular fib_memo(${k - 1}) + fib_memo(${k - 2}).`, `n = ${k}: we need to compute fib_memo(${k - 1}) + fib_memo(${k - 2}).`), 'comparison', {
      calc: calc([tr('n == 0 OU n == 1', 'n == 0 OR n == 1'), tr(`${k} == 0 OU ${k} == 1`, `${k} == 0 OR ${k} == 1`)], base),
    });
    if (base) {
      tabela[k] = k;
      step(MEMO.base, tr(`tabela[${k}] ← ${k}`, `table[${k}] ← ${k}`), tr(`O caso base grava fib(${k}) = ${k} na tabela.`, `The base case stores fib(${k}) = ${k} in the table.`), 'update', {}, { write: [k] });
    } else {
      frame.note = `${call(k - 1)} + ${call(k - 2)}`;
      step(MEMO.rec, tr(`Chama ${name(k - 1)}`, `Calls ${name(k - 1)}`), tr(`Para preencher tabela[${k}], primeiro é preciso fib_memo(${k - 1}). A chamada de n = ${k} fica esperando na pilha.`, `To fill table[${k}], fib_memo(${k - 1}) is needed first. The call with n = ${k} waits on the stack.`), 'reading', { action: actionPush(name(k - 1)) });
      const a = solve(k - 1);
      frame.note = `${a} + ${call(k - 2)}`;
      step(MEMO.rec, tr(`${name(k - 1)} = ${a}; chama ${name(k - 2)}`, `${name(k - 1)} = ${a}; calls ${name(k - 2)}`), tr(`fib_memo(${k - 1}) voltou com ${a}. Falta fib_memo(${k - 2}).`, `fib_memo(${k - 1}) came back with ${a}. fib_memo(${k - 2}) is still missing.`), 'reading', { action: actionPush(name(k - 2)) });
      const b = solve(k - 2);
      frame.note = `${a} + ${b} = ${a + b}`;
      tabela[k] = a + b;
      step(MEMO.rec, tr(`tabela[${k}] ← ${a} + ${b} = ${a + b}`, `table[${k}] ← ${a} + ${b} = ${a + b}`), tr(`fib_memo(${k - 2}) voltou com ${b}. A soma ${a} + ${b} = ${a + b} fica guardada em tabela[${k}]: da próxima vez que alguém pedir fib(${k}), a resposta já estará pronta.`, `fib_memo(${k - 2}) came back with ${b}. The sum ${a} + ${b} = ${a + b} is kept in table[${k}]: the next time anyone asks for fib(${k}), the answer will be ready.`), 'update', {
        calc: calc([`${tr('tabela', 'table')}[${k}] = fib_memo(${k - 1}) + fib_memo(${k - 2})`, `= ${a} + ${b}`, `= ${a + b}`]),
      }, { write: [k] });
    }
    run.finish(frame, tabela[k]);
    step(MEMO.ret, tr(`Retorna tabela[${k}] = ${tabela[k]}`, `Returns table[${k}] = ${tabela[k]}`), tr(`${name(k)} devolve ${tabela[k]} e sai da pilha.`, `${name(k)} returns ${tabela[k]} and leaves the stack.`), 'success', { action: actionReturn(tabela[k]) }, { read: [k] });
    run.leave();
    return tabela[k];
  };

  const result = solve(n);
  const { calls, hits } = run.counters;
  run.log.push(`fib_memo(${n}) = ${result}`);
  step(-1, `fib_memo(${n}) = ${result}`, tr(`A pilha esvaziou: fib(${n}) = ${result}, com ${callsText(calls)}${hits ? `, ${hits} delas respondida${hits === 1 ? '' : 's'} direto pela tabela` : ''}. Cada subproblema foi calculado uma vez só: O(n) chamadas, contra O(2ⁿ) da recursão pura.`, `The stack is empty: fib(${n}) = ${result}, with ${callsText(calls)}${hits ? `, ${hits} of them answered straight from the table` : ''}. Each subproblem was computed only once: O(n) calls, against O(2ⁿ) for the plain recursion.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

// ---------------------------------------------------------------------------
// 03 · Fibonacci bottom-up (tabulação)
// ---------------------------------------------------------------------------

function fibBottomSteps({ n }) {
  const tabela = new Array(Math.max(n, 1) + 1).fill(0);
  let i = null;
  let sums = 0;
  const memory = (marks = {}) => ({
    main: vec(tr('tabela', 'table'), tabela, { big: true, ...marks }),
  });
  const vars = () => ({ n, i: i ?? NONE });
  const stats = () => ({ [tr('somas', 'additions')]: sums });
  const step = (line, title, description, tone, marks = {}, extra = {}) => S(line, title, description, tone, {
    scene: { memory: memory(marks) }, variables: vars(), stats: stats(), ...extra,
  });

  const steps = [
    step(BOTTOM.head, tr(`Chamada fib_bottom(${n})`, `Call fib_bottom(${n})`), tr(`Em vez de começar por fib(${n}) e descer, o bottom-up começa pelos menores subproblemas e sobe até fib(${n}), sem recursão. A tabela começa com zeros.`, `Instead of starting at fib(${n}) and going down, bottom-up starts with the smallest subproblems and goes up to fib(${n}), without recursion. The table starts with zeros.`), 'neutral'),
  ];
  steps.push(step(BOTTOM.zero, tr('tabela[0] ← 0', 'table[0] ← 0'), tr('O primeiro caso base: fib(0) = 0.', 'The first base case: fib(0) = 0.'), 'update', { write: [0] }));
  tabela[1] = 1;
  steps.push(step(BOTTOM.one, tr('tabela[1] ← 1', 'table[1] ← 1'), tr('O segundo caso base: fib(1) = 1. Com os dois casos base prontos, cada próxima posição sai das duas anteriores.', 'The second base case: fib(1) = 1. With both base cases ready, each next position comes from the two before it.'), 'update', { write: [1] }));

  for (i = 2; i <= n; i += 1) {
    steps.push(step(BOTTOM.loop, tr(`PARA i = ${i} (${i} ≤ ${n})`, `FOR i = ${i} (${i} ≤ ${n})`), i === 2
      ? tr(`O laço começa em i = 2, a primeira posição que não é caso base.`, 'The loop starts at i = 2, the first position that is not a base case.')
      : tr(`i avança para ${i}; ${i} ≤ ${n}, então o laço continua.`, `i moves to ${i}; ${i} ≤ ${n}, so the loop goes on.`), 'reading', { pointers: { [i]: ['i'] } }, {
      calc: calc([`i ≤ n`, `${i} ≤ ${n}`], true),
    }));
    tabela[i] = tabela[i - 1] + tabela[i - 2];
    sums += 1;
    steps.push(step(BOTTOM.sum, tr(`tabela[${i}] ← ${tabela[i - 1]} + ${tabela[i - 2]} = ${tabela[i]}`, `table[${i}] ← ${tabela[i - 1]} + ${tabela[i - 2]} = ${tabela[i]}`), tr(`As duas posições anteriores já estão prontas: tabela[${i - 1}] = ${tabela[i - 1]} e tabela[${i - 2}] = ${tabela[i - 2]}. A soma é fib(${i}) = ${tabela[i]}.`, `The two previous positions are already ready: table[${i - 1}] = ${tabela[i - 1]} and table[${i - 2}] = ${tabela[i - 2]}. The sum is fib(${i}) = ${tabela[i]}.`), 'update', {
      write: [i], read: [i - 1, i - 2], pointers: { [i - 2]: ['i-2'], [i - 1]: ['i-1'], [i]: ['i'] },
    }, {
      calc: calc([`${tr('tabela', 'table')}[${i}] = ${tr('tabela', 'table')}[${i - 1}] + ${tr('tabela', 'table')}[${i - 2}]`, `= ${tabela[i - 1]} + ${tabela[i - 2]}`, `= ${tabela[i]}`]),
    }));
  }
  const past = i;
  steps.push(step(BOTTOM.loop, tr(`PARA: i = ${past} > ${n}`, `FOR: i = ${past} > ${n}`), tr(`i = ${past} passou de n = ${n}: o laço termina.`, `i = ${past} went past n = ${n}: the loop ends.`), 'reading', past < tabela.length ? { pointers: { [past]: ['i'] } } : { past: 'i' }, {
    calc: calc([`i ≤ n`, `${past} ≤ ${n}`], false),
  }));
  steps.push(step(BOTTOM.endFor, tr('FIM PARA', 'END FOR'), tr(`A tabela está pronta de 0 até ${n}.`, `The table is ready from 0 to ${n}.`), 'reading'));
  i = null;
  steps.push(step(BOTTOM.ret, tr(`Retorna tabela[${n}] = ${tabela[n]}`, `Returns table[${n}] = ${tabela[n]}`), tr(`fib(${n}) = ${tabela[n]}, com ${plural(sums, tr('soma', 'addition'), tr('somas', 'additions'))} e nenhuma chamada recursiva: O(n) de tempo, sem pilha.`, `fib(${n}) = ${tabela[n]}, with ${plural(sums, 'addition', 'additions')} and no recursive call: O(n) time, without a stack.`), 'done', { answer: [n] }, {
    output: [`fib_bottom(${n}) = ${tabela[n]}`],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// 04 · Caminhos em uma grade sem PD
// ---------------------------------------------------------------------------

export const gridPaths = (m, n) => {
  let result = 1;
  for (let k = 1; k <= n; k += 1) result = (result * (m + k)) / k;
  return Math.round(result);
};
/** Quantas chamadas caminhos(m, n) faz: 2 · C(m + n, n) − 1. */
export const gridCalls = (m, n) => 2 * gridPaths(m, n) - 1;

function gridRecSteps({ m, n }) {
  const vals = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
  const name = (i, j) => tr(`caminhos(${i}, ${j})`, `paths(${i}, ${j})`);
  const run = createRun({
    record: (frame, value) => { vals[frame.vars.i][frame.vars.j] = value; },
    caption: tr('Cada nó é uma chamada caminhos(i, j), com i, j dentro; embaixo, o que ela retornou.', 'Each node is a call paths(i, j), with i, j inside; below it, what it returned.'),
    memory: (frame) => ({
      main: mat(tr('caminhos(i, j) já calculados (a recursão não os guarda)', 'paths(i, j) already computed (the recursion does not keep them)'), vals, {
        write: frame?.node !== null && frame?.vars ? [[frame.vars.i, frame.vars.j]] : [],
      }),
    }),
    stats: pureStats,
  });

  const solve = (i, j) => {
    const key = `${i},${j}`;
    const frame = run.enter({
      key, label: `${i},${j}`, name: name(i, j), vars: { i, j },
    });
    const first = run.counters.calls === 1;
    if (first) {
      run.add(GRID_REC.head, tr(`Chamada ${name(i, j)}`, `Call ${name(i, j)}`), tr(`Quantos caminhos levam o robô de (0, 0) até (${i}, ${j}), andando só para a direita e para baixo? O último passo chega por cima, de (${i - 1}, ${j}), ou pela esquerda, de (${i}, ${j - 1}): a resposta é a soma das duas.`, `How many paths take the robot from (0, 0) to (${i}, ${j}), moving only right and down? The last move arrives from above, from (${i - 1}, ${j}), or from the left, from (${i}, ${j - 1}): the answer is the sum of the two.`), 'neutral', { action: actionPush(name(i, j)) });
    }
    const base = i === 0 || j === 0;
    run.add(GRID_REC.test, tr(`SE i == 0 OU j == 0: ${yesNo(base)}`, `IF i == 0 OR j == 0: ${yesNo(base)}`), base
      ? tr(`i = ${i}, j = ${j}: a posição está na primeira linha ou na primeira coluna, aonde só se chega de um jeito (só para a direita, ou só para baixo).`, `i = ${i}, j = ${j}: the position is on the first row or the first column, which can only be reached one way (only right, or only down).`)
      : tr(`i = ${i}, j = ${j}: não é borda, então os caminhos vêm de cima e da esquerda.`, `i = ${i}, j = ${j}: not an edge, so the paths come from above and from the left.`) + repeatNote(run, key, name(i, j)), 'comparison', {
      calc: calc([tr('i == 0 OU j == 0', 'i == 0 OR j == 0'), tr(`${i} == 0 OU ${j} == 0`, `${i} == 0 OR ${j} == 0`)], base),
    });
    if (base) {
      run.finish(frame, 1, 'base');
      run.add(GRID_REC.base, tr('Retorna 1', 'Returns 1'), tr(`${name(i, j)} devolve 1 e sai da pilha.`, `${name(i, j)} returns 1 and leaves the stack.`), 'success', { action: actionReturn(1) });
      run.leave();
      return 1;
    }
    frame.note = `${name(i - 1, j)} + ${name(i, j - 1)}`;
    run.add(GRID_REC.rec, tr(`Chama ${name(i - 1, j)}`, `Calls ${name(i - 1, j)}`), tr(`Primeiro, os caminhos que chegam por cima: ${name(i - 1, j)}. ${name(i, j)} fica esperando na pilha.`, `First, the paths that arrive from above: ${name(i - 1, j)}. ${name(i, j)} waits on the stack.`), 'reading', { action: actionPush(name(i - 1, j)) });
    const a = solve(i - 1, j);
    frame.note = `${a} + ${name(i, j - 1)}`;
    run.add(GRID_REC.rec, tr(`${name(i - 1, j)} = ${a}; chama ${name(i, j - 1)}`, `${name(i - 1, j)} = ${a}; calls ${name(i, j - 1)}`), tr(`Por cima chegam ${a}. Agora os que chegam pela esquerda: ${name(i, j - 1)}.`, `${a} arrive from above. Now the ones that arrive from the left: ${name(i, j - 1)}.`), 'reading', { action: actionPush(name(i, j - 1)) });
    const b = solve(i, j - 1);
    frame.note = `${a} + ${b}`;
    run.finish(frame, a + b);
    run.add(GRID_REC.rec, tr(`Retorna ${a} + ${b} = ${a + b}`, `Returns ${a} + ${b} = ${a + b}`), tr(`Pela esquerda chegam ${b}. ${name(i, j)} = ${a} + ${b} = ${a + b}.`, `${b} arrive from the left. ${name(i, j)} = ${a} + ${b} = ${a + b}.`), 'success', {
      action: actionReturn(a + b, tr(`Faz ${a} + ${b} = ${a + b}`, `Computes ${a} + ${b} = ${a + b}`)),
      calc: calc([`${name(i, j)} = ${name(i - 1, j)} + ${name(i, j - 1)}`, `= ${a} + ${b}`, `= ${a + b}`]),
    });
    run.leave();
    return a + b;
  };

  const result = solve(m, n);
  const { calls, repeats } = run.counters;
  run.log.push(`${name(m, n)} = ${result}`);
  run.add(-1, `${name(m, n)} = ${result}`, tr(`A pilha esvaziou: há ${result} caminhos. Foram ${callsText(calls)} para ${(m + 1) * (n + 1)} posições da grade; ${repeats} delas recalcularam uma posição já calculada.`, `The stack is empty: there are ${result} paths. There were ${callsText(calls)} for ${(m + 1) * (n + 1)} grid positions; ${repeats} of them recomputed a position already computed.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

// ---------------------------------------------------------------------------
// 05 · Caminhos em uma grade com PD (bottom-up)
// ---------------------------------------------------------------------------

function gridDpSteps({ m, n }) {
  let dp = null;
  let i = null;
  let j = null;
  let sums = 0;
  const memory = (marks = {}) => ({
    scalars: [scalar('m', m), scalar('n', n)],
    main: dp ? mat('dp', dp, {
      rowTitle: 'i', colTitle: 'j', rowPointer: pointer(i, 'i'), colPointer: pointer(j, 'j'), ...marks,
    }) : null,
    placeholder: tr('dp ainda não existe', 'dp does not exist yet'),
  });
  const vars = () => ({ m, n, i: i ?? NONE, j: j ?? NONE });
  const step = (line, title, description, tone, marks = {}, extra = {}) => S(line, title, description, tone, {
    scene: { memory: memory(marks) }, variables: vars(), stats: { [tr('somas', 'additions')]: sums }, ...extra,
  });
  const steps = [];
  steps.push(step(GRID_DP.head, tr(`Chamada caminhosDP(${m}, ${n})`, `Call pathsDP(${m}, ${n})`), tr(`Agora cada posição (i, j) da grade é resolvida uma vez só e guardada em dp[i][j], o número de caminhos de (0, 0) até (i, j).`, `Now each grid position (i, j) is solved only once and kept in dp[i][j], the number of paths from (0, 0) to (i, j).`), 'neutral'));
  dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
  steps.push(step(GRID_DP.create, tr(`criar dp[0..${m}][0..${n}]`, `create dp[0..${m}][0..${n}]`), tr(`A tabela tem ${m + 1} linhas (i de 0 a ${m}) e ${n + 1} colunas (j de 0 a ${n}).`, `The table has ${m + 1} rows (i from 0 to ${m}) and ${n + 1} columns (j from 0 to ${n}).`), 'update'));
  for (i = 0; i <= m; i += 1) {
    steps.push(step(GRID_DP.column - 1, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`O laço preenche a coluna 0, de i = 0 a ${m}.`, `The loop fills column 0, from i = 0 to ${m}.`), 'reading'));
    dp[i][0] = 1;
    steps.push(step(GRID_DP.column, tr(`dp[${i}][0] ← 1`, `dp[${i}][0] ← 1`), tr('Para descer pela borda esquerda só há um caminho.', 'There is only one path down the left edge.'), 'update', { write: [[i, 0]] }));
  }
  i = null;
  for (j = 0; j <= n; j += 1) {
    steps.push(step(GRID_DP.row - 1, tr(`PARA j = ${j}`, `FOR j = ${j}`), tr(`O laço preenche a linha 0, de j = 0 a ${n}.`, `The loop fills row 0, from j = 0 to ${n}.`), 'reading'));
    dp[0][j] = 1;
    steps.push(step(GRID_DP.row, tr(`dp[0][${j}] ← 1`, `dp[0][${j}] ← 1`), tr('Pela borda de cima também só há um caminho.', 'Along the top edge there is also only one path.'), 'update', { write: [[0, j]] }));
  }
  j = null;

  for (i = 1; i <= m; i += 1) {
    j = null;
    steps.push(step(GRID_DP.loopI, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`Linha i = ${i} (${i} ≤ ${m}).`, `Row i = ${i} (${i} ≤ ${m}).`), 'reading', {}, { calc: calc(['i ≤ m', `${i} ≤ ${m}`], true) }));
    for (j = 1; j <= n; j += 1) {
      steps.push(step(GRID_DP.loopJ, tr(`PARA j = ${j}`, `FOR j = ${j}`), tr(`Coluna j = ${j} (${j} ≤ ${n}).`, `Column j = ${j} (${j} ≤ ${n}).`), 'reading', {}, { calc: calc(['j ≤ n', `${j} ≤ ${n}`], true) }));
      dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
      sums += 1;
      steps.push(step(GRID_DP.sum, tr(`dp[${i}][${j}] ← ${dp[i - 1][j]} + ${dp[i][j - 1]} = ${dp[i][j]}`, `dp[${i}][${j}] ← ${dp[i - 1][j]} + ${dp[i][j - 1]} = ${dp[i][j]}`), tr(`Os caminhos até (${i}, ${j}) chegam por cima, dp[${i - 1}][${j}] = ${dp[i - 1][j]}, ou pela esquerda, dp[${i}][${j - 1}] = ${dp[i][j - 1]}. As duas já estão na tabela: nada é recalculado.`, `The paths to (${i}, ${j}) arrive from above, dp[${i - 1}][${j}] = ${dp[i - 1][j]}, or from the left, dp[${i}][${j - 1}] = ${dp[i][j - 1]}. Both are already in the table: nothing is recomputed.`), 'update', {
        write: [[i, j]], read: [[i - 1, j], [i, j - 1]],
      }, {
        calc: calc([`dp[${i}][${j}] = dp[${i - 1}][${j}] + dp[${i}][${j - 1}]`, `= ${dp[i - 1][j]} + ${dp[i][j - 1]}`, `= ${dp[i][j]}`]),
      }));
    }
    steps.push(step(GRID_DP.loopJ, tr(`PARA j: j = ${j} > ${n}`, `FOR j: j = ${j} > ${n}`), tr(`A linha ${i} está completa; o laço de j termina.`, `Row ${i} is complete; the j loop ends.`), 'reading', {}, { calc: calc(['j ≤ n', `${j} ≤ ${n}`], false) }));
  }
  j = null;
  steps.push(step(GRID_DP.loopI, tr(`PARA i: i = ${i} > ${m}`, `FOR i: i = ${i} > ${m}`), tr('Todas as linhas foram preenchidas; o laço de i termina.', 'Every row has been filled; the i loop ends.'), 'reading', {}, { calc: calc(['i ≤ m', `${i} ≤ ${m}`], false) }));
  i = null;
  steps.push(step(GRID_DP.ret, tr(`Retorna dp[${m}][${n}] = ${dp[m][n]}`, `Returns dp[${m}][${n}] = ${dp[m][n]}`), tr(`Há ${dp[m][n]} caminhos de (0, 0) até (${m}, ${n}). Cada uma das ${(m + 1) * (n + 1)} posições foi calculada uma vez: O(m · n), contra a explosão exponencial da recursão pura.`, `There are ${dp[m][n]} paths from (0, 0) to (${m}, ${n}). Each of the ${(m + 1) * (n + 1)} positions was computed once: O(m · n), against the exponential blow-up of the plain recursion.`), 'done', { answer: [[m, n]] }, {
    output: [tr(`caminhosDP(${m}, ${n}) = ${dp[m][n]}`, `pathsDP(${m}, ${n}) = ${dp[m][n]}`)],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// Troco com moedas: quantas maneiras de formar V
// ---------------------------------------------------------------------------

/** O número de maneiras (a ordem não importa), pela recorrência da aula. */
export function coinWays(moedas, V) {
  const dp = new Array(V + 1).fill(0);
  dp[0] = 1;
  moedas.forEach((m) => {
    for (let v = m; v <= V; v += 1) dp[v] += dp[v - m];
  });
  return dp[V];
}

/** Quantas chamadas maneiras_rec(moedas, 0, V) faz. */
export function coinCalls(moedas, V) {
  const memo = new Map();
  const count = (i, v) => {
    if (v === 0 || v < 0 || i === moedas.length) return 1;
    const key = `${i},${v}`;
    if (!memo.has(key)) memo.set(key, 1 + count(i + 1, v) + count(i, v - moedas[i]));
    return memo.get(key);
  };
  return count(0, V);
}

const coinsInput = (moedas, opts = {}) => vec(tr('moedas', 'coins'), moedas, opts);

function coinRecSteps({ moedas, V }) {
  const k = moedas.length;
  const vals = Array.from({ length: k + 1 }, () => new Array(V + 1).fill(null));
  const name = (i, v) => tr(`maneiras_rec(moedas, ${i}, ${v})`, `ways_rec(coins, ${i}, ${v})`);
  const run = createRun({
    record: (frame, value) => { if (frame.vars.v >= 0) vals[frame.vars.i][frame.vars.v] = value; },
    caption: tr('Cada nó é uma chamada com (i, v): a moeda i em diante para formar v. "sem" pula a moeda i; "com" usa a moeda i.', 'Each node is a call with (i, v): coin i onward to make v. "without" skips coin i; "with" uses coin i.'),
    memory: (frame) => {
      const fi = frame?.vars?.i;
      const fv = frame?.vars?.v;
      return {
        inputs: [coinsInput(moedas, { pointers: fi !== undefined && fi < k ? { [fi]: ['i'] } : {}, past: fi === k ? 'i' : null })],
        scalars: [scalar('V', V)],
        main: mat(tr('maneiras com (i, v) já calculadas (a recursão não as guarda)', 'ways with (i, v) already computed (the recursion does not keep them)'), vals, {
          rowTitle: 'i', colTitle: 'v',
          write: fi !== undefined && fv >= 0 ? [[fi, fv]] : [],
        }),
      };
    },
    stats: pureStats,
  });

  const solve = (i, v, edge) => {
    const key = `${i},${v}`;
    const frame = run.enter({
      key, label: `${i},${v}`, edge, name: name(i, v), vars: { i, v },
    });
    if (run.counters.calls === 1) {
      run.add(COIN_REC.head, tr(`Chamada ${name(i, v)}`, `Call ${name(i, v)}`), tr(`De quantas maneiras dá para formar ${V} com as moedas ${moedas.join(', ')}, usando cada uma quantas vezes quiser? Para cada moeda há duas escolhas: não usar (e passar para a próxima) ou usar (e continuar podendo usá-la).`, `In how many ways can ${V} be made with the coins ${moedas.join(', ')}, using each as many times as we like? For each coin there are two choices: not use it (and move to the next) or use it (and still be able to use it again).`), 'neutral', { action: actionPush(name(i, v)) });
    }
    const zero = v === 0;
    run.add(COIN_REC.zero, tr(`SE v == 0: ${yesNo(zero)}`, `IF v == 0: ${yesNo(zero)}`), zero
      ? tr('v = 0: as moedas escolhidas até aqui formam o valor exato. Achamos uma maneira.', 'v = 0: the coins chosen so far make the exact value. We found a way.')
      : tr(`v = ${v}: ainda falta formar ${v}.`, `v = ${v}: ${v} is still left to make.`) + repeatNote(run, key, `(${i}, ${v})`), 'comparison', {
      calc: calc(['v == 0', `${v} == 0`], zero),
    });
    if (zero) {
      run.finish(frame, 1, 'base');
      run.add(COIN_REC.one, tr('Retorna 1', 'Returns 1'), tr('Uma maneira encontrada: a chamada devolve 1.', 'One way found: the call returns 1.'), 'success', { action: actionReturn(1) });
      run.leave();
      return 1;
    }
    const out = v < 0 || i === k;
    run.add(COIN_REC.out, tr(`SE v < 0 OU i == tamanho(moedas): ${yesNo(out)}`, `IF v < 0 OR i == length(coins): ${yesNo(out)}`), v < 0
      ? tr(`v = ${v}: a última moeda passou do valor. Este caminho não forma ${V}.`, `v = ${v}: the last coin went over the value. This path does not make ${V}.`)
      : i === k
        ? tr(`i = ${i}: acabaram as moedas e ainda falta ${v}.`, `i = ${i}: we ran out of coins and ${v} is still left.`)
        : tr(`v = ${v} e ainda há moedas a partir da posição ${i}: a moeda ${moedas[i]}.`, `v = ${v} and there are still coins from position ${i}: the coin ${moedas[i]}.`), 'comparison', {
      calc: calc([tr('v < 0 OU i == tamanho(moedas)', 'v < 0 OR i == length(coins)'), tr(`${v} < 0 OU ${i} == ${k}`, `${v} < 0 OR ${i} == ${k}`)], out),
    });
    if (out) {
      run.finish(frame, 0, 'base');
      run.add(COIN_REC.none, tr('Retorna 0', 'Returns 0'), tr('Nenhuma maneira por aqui: a chamada devolve 0.', 'No way through here: the call returns 0.'), 'warning', { action: actionReturn(0) });
      run.leave();
      return 0;
    }
    const c = moedas[i];
    frame.note = `${tr('sem', 'without')} = ${name(i + 1, v)}`;
    run.add(COIN_REC.skip, tr(`sem ← ${name(i + 1, v)}`, `without ← ${name(i + 1, v)}`), tr(`Primeira escolha: não usar a moeda ${c} e tentar formar ${v} só com as moedas seguintes.`, `First choice: do not use the coin ${c} and try to make ${v} only with the next coins.`), 'reading', { action: actionPush(name(i + 1, v)) });
    const sem = solve(i + 1, v, tr('sem', 'without'));
    frame.vars.sem = sem;
    frame.note = `${tr('sem', 'without')} = ${sem}`;
    run.add(COIN_REC.skip, tr(`sem = ${sem}`, `without = ${sem}`), tr(`Sem a moeda ${c}, há ${waysText(sem)} de formar ${v}.`, `Without the coin ${c}, there ${sem === 1 ? 'is' : 'are'} ${waysText(sem)} to make ${v}.`), 'update');
    frame.note = `${sem} + ${name(i, v - c)}`;
    run.add(COIN_REC.take, tr(`com ← ${name(i, v - c)}`, `with ← ${name(i, v - c)}`), tr(`Segunda escolha: usar a moeda ${c}. Falta formar ${v} − ${c} = ${v - c}, e i continua em ${i}, porque a mesma moeda pode ser usada de novo.`, `Second choice: use the coin ${c}. ${v} − ${c} = ${v - c} is left to make, and i stays at ${i}, because the same coin can be used again.`), 'reading', { action: actionPush(name(i, v - c)) });
    const com = solve(i, v - c, `${tr('com', 'with')} ${c}`);
    frame.vars.com = com;
    frame.note = `${sem} + ${com}`;
    run.add(COIN_REC.take, tr(`com = ${com}`, `with = ${com}`), tr(`Usando a moeda ${c}, há ${waysText(com)}.`, `Using the coin ${c}, there ${com === 1 ? 'is' : 'are'} ${waysText(com)}.`), 'update');
    run.finish(frame, sem + com);
    run.add(COIN_REC.ret, tr(`Retorna ${sem} + ${com} = ${sem + com}`, `Returns ${sem} + ${com} = ${sem + com}`), tr(`As duas escolhas não se repetem (uma usa a moeda ${c}, a outra não), então as maneiras somam: ${sem} + ${com} = ${sem + com}.`, `The two choices never overlap (one uses the coin ${c}, the other does not), so the ways add up: ${sem} + ${com} = ${sem + com}.`), 'success', {
      action: actionReturn(sem + com, tr(`Faz ${sem} + ${com} = ${sem + com}`, `Computes ${sem} + ${com} = ${sem + com}`)),
      calc: calc([tr('sem + com', 'without + with'), `= ${sem} + ${com}`, `= ${sem + com}`]),
    });
    run.leave();
    return sem + com;
  };

  const result = solve(0, V, '');
  const { calls, repeats } = run.counters;
  run.log.push(`${name(0, V)} = ${result}`);
  run.add(-1, tr(`${waysText(result)} de formar ${V}`, `${waysText(result)} to make ${V}`), tr(`A pilha esvaziou: há ${waysText(result)} de formar ${V} com as moedas ${moedas.join(', ')}. Foram ${callsText(calls)}; ${repeats} delas repetiram um par (i, v) já resolvido.`, `The stack is empty: there ${result === 1 ? 'is' : 'are'} ${waysText(result)} to make ${V} with the coins ${moedas.join(', ')}. There were ${callsText(calls)}; ${repeats} of them repeated a pair (i, v) already solved.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

function coinTdSteps({ moedas, V }) {
  const k = moedas.length;
  const memo = Array.from({ length: k }, () => new Array(V + 1).fill(-1));
  const name = (i, v) => tr(`maneiras_topdown(moedas, ${i}, ${v})`, `ways_topdown(coins, ${i}, ${v})`);
  let mark = {};
  const run = createRun({
    caption: tr('Cada nó é uma chamada com (i, v); as roxas acharam a resposta pronta em memo[i][v].', 'Each node is a call with (i, v); the purple ones found the answer ready in memo[i][v].'),
    memory: (frame) => {
      const fi = frame?.vars?.i;
      return {
        inputs: [coinsInput(moedas, { pointers: fi !== undefined && fi < k ? { [fi]: ['i'] } : {}, past: fi === k ? 'i' : null })],
        scalars: [scalar('V', V)],
        main: mat('memo', memo, {
          rowTitle: 'i', colTitle: 'v', dim: '-1', ...mark,
        }),
      };
    },
    stats: memoStats,
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };

  const solve = (i, v, edge) => {
    const key = `${i},${v}`;
    const frame = run.enter({
      key, label: `${i},${v}`, edge, name: name(i, v), vars: { i, v },
    });
    if (run.counters.calls === 1) {
      step(COIN_TD.head, tr(`Chamada ${name(i, v)}`, `Call ${name(i, v)}`), tr(`A mesma recursão do troco, agora com a tabela memo[i][v], que começa toda com -1 (desconhecido). Cada par (i, v) será resolvido no máximo uma vez.`, `The same coin change recursion, now with the table memo[i][v], which starts all -1 (unknown). Each pair (i, v) will be solved at most once.`), 'neutral', { action: actionPush(name(i, v)) });
    }
    const zero = v === 0;
    step(COIN_TD.zero, tr(`SE v == 0: ${yesNo(zero)}`, `IF v == 0: ${yesNo(zero)}`), zero ? tr('v = 0: uma maneira encontrada.', 'v = 0: one way found.') : tr(`v = ${v}: ainda falta formar ${v}.`, `v = ${v}: ${v} is still left to make.`), 'comparison', { calc: calc(['v == 0', `${v} == 0`], zero) });
    if (zero) {
      run.finish(frame, 1, 'base');
      step(COIN_TD.one, tr('Retorna 1', 'Returns 1'), tr('A chamada devolve 1.', 'The call returns 1.'), 'success', { action: actionReturn(1) });
      run.leave();
      return 1;
    }
    const out = v < 0 || i === k;
    step(COIN_TD.out, tr(`SE v < 0 OU i == tamanho(moedas): ${yesNo(out)}`, `IF v < 0 OR i == length(coins): ${yesNo(out)}`), v < 0
      ? tr(`v = ${v}: passou do valor.`, `v = ${v}: went over the value.`)
      : i === k ? tr(`i = ${i}: acabaram as moedas.`, `i = ${i}: out of coins.`) : tr(`Ainda há moedas a partir de i = ${i}.`, `There are still coins from i = ${i}.`), 'comparison', {
      calc: calc([tr('v < 0 OU i == tamanho(moedas)', 'v < 0 OR i == length(coins)'), tr(`${v} < 0 OU ${i} == ${k}`, `${v} < 0 OR ${i} == ${k}`)], out),
    });
    if (out) {
      run.finish(frame, 0, 'base');
      step(COIN_TD.none, tr('Retorna 0', 'Returns 0'), tr('Nenhuma maneira por aqui: a chamada devolve 0.', 'No way through here: the call returns 0.'), 'warning', { action: actionReturn(0) });
      run.leave();
      return 0;
    }
    const hit = memo[i][v] !== -1;
    step(COIN_TD.hit, tr(`SE memo[${i}][${v}] != -1: ${yesNo(hit)}`, `IF memo[${i}][${v}] != -1: ${yesNo(hit)}`), hit
      ? tr(`memo[${i}][${v}] = ${memo[i][v]}: este subproblema já foi resolvido. A resposta está pronta.`, `memo[${i}][${v}] = ${memo[i][v]}: this subproblem has already been solved. The answer is ready.`)
      : tr(`memo[${i}][${v}] = -1: ainda desconhecido, então é preciso calcular.`, `memo[${i}][${v}] = -1: still unknown, so it must be computed.`), 'comparison', {
      calc: calc([`memo[i][v] != -1`, `memo[${i}][${v}] = ${memo[i][v]}`], hit),
    }, hit ? { hit: [[i, v]] } : { read: [[i, v]] });
    if (hit) {
      run.counters.hits += 1;
      run.finish(frame, memo[i][v], 'memo');
      step(COIN_TD.hitRet, tr(`Retorna memo[${i}][${v}] = ${memo[i][v]}`, `Returns memo[${i}][${v}] = ${memo[i][v]}`), tr(`A chamada devolve ${memo[i][v]} direto da tabela, sem explorar de novo as escolhas a partir de (${i}, ${v}).`, `The call returns ${memo[i][v]} straight from the table, without exploring the choices from (${i}, ${v}) again.`), 'success', { action: actionReturn(memo[i][v]) }, { hit: [[i, v]] });
      run.leave();
      return memo[i][v];
    }
    const c = moedas[i];
    frame.note = `${tr('sem', 'without')} = ${name(i + 1, v)}`;
    step(COIN_TD.skip, tr(`sem ← ${name(i + 1, v)}`, `without ← ${name(i + 1, v)}`), tr(`Não usar a moeda ${c}: formar ${v} com as moedas seguintes.`, `Do not use the coin ${c}: make ${v} with the next coins.`), 'reading', { action: actionPush(name(i + 1, v)) });
    const sem = solve(i + 1, v, tr('sem', 'without'));
    frame.vars.sem = sem;
    frame.note = `${tr('sem', 'without')} = ${sem}`;
    step(COIN_TD.skip, tr(`sem = ${sem}`, `without = ${sem}`), tr(`Sem a moeda ${c}: ${waysText(sem)}.`, `Without the coin ${c}: ${waysText(sem)}.`), 'update');
    frame.note = `${sem} + ${name(i, v - c)}`;
    step(COIN_TD.take, tr(`com ← ${name(i, v - c)}`, `with ← ${name(i, v - c)}`), tr(`Usar a moeda ${c}: falta formar ${v - c}, continuando na moeda ${i}.`, `Use the coin ${c}: ${v - c} is left to make, staying at coin ${i}.`), 'reading', { action: actionPush(name(i, v - c)) });
    const com = solve(i, v - c, `${tr('com', 'with')} ${c}`);
    frame.vars.com = com;
    frame.note = `${sem} + ${com}`;
    step(COIN_TD.take, tr(`com = ${com}`, `with = ${com}`), tr(`Com a moeda ${c}: ${waysText(com)}.`, `With the coin ${c}: ${waysText(com)}.`), 'update');
    memo[i][v] = sem + com;
    step(COIN_TD.store, tr(`memo[${i}][${v}] ← ${sem} + ${com} = ${sem + com}`, `memo[${i}][${v}] ← ${sem} + ${com} = ${sem + com}`), tr(`A resposta de (${i}, ${v}) fica guardada: se este par aparecer de novo, a chamada volta na hora.`, `The answer for (${i}, ${v}) is kept: if this pair shows up again, the call comes back right away.`), 'update', {
      calc: calc([tr('memo[i][v] = sem + com', 'memo[i][v] = without + with'), `= ${sem} + ${com}`, `= ${sem + com}`]),
    }, { write: [[i, v]] });
    run.finish(frame, sem + com);
    step(COIN_TD.ret, tr(`Retorna memo[${i}][${v}] = ${sem + com}`, `Returns memo[${i}][${v}] = ${sem + com}`), tr(`A chamada devolve ${sem + com} e sai da pilha.`, `The call returns ${sem + com} and leaves the stack.`), 'success', { action: actionReturn(sem + com) }, { read: [[i, v]] });
    run.leave();
    return sem + com;
  };

  const result = solve(0, V, '');
  const { calls, hits } = run.counters;
  run.log.push(`${name(0, V)} = ${result}`);
  step(-1, tr(`${waysText(result)} de formar ${V}`, `${waysText(result)} to make ${V}`), tr(`A pilha esvaziou: há ${waysText(result)} de formar ${V}. Foram ${callsText(calls)}${hits ? `, ${hits} delas respondida${hits === 1 ? '' : 's'} pela tabela` : ''}. Há no máximo n × (V + 1) = ${k * (V + 1)} pares (i, v), cada um calculado uma vez: O(n · V).`, `The stack is empty: there ${result === 1 ? 'is' : 'are'} ${waysText(result)} to make ${V}. There were ${callsText(calls)}${hits ? `, ${hits} of them answered by the table` : ''}. There are at most n × (V + 1) = ${k * (V + 1)} pairs (i, v), each computed once: O(n · V).`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

function coinBuSteps({ moedas, V }) {
  let dp = null;
  let ci = null;
  let m = null;
  let v = null;
  let sums = 0;
  const memory = (marks = {}) => ({
    inputs: [coinsInput(moedas, { pointers: ci !== null && ci < moedas.length ? { [ci]: ['m'] } : {}, past: ci === moedas.length ? 'm' : null })],
    scalars: [scalar('V', V), scalar('m', m), scalar('v', v)],
    main: dp ? vec('dp', dp, {
      big: true, pointers: v !== null && v <= V ? { [v]: ['v'] } : {}, past: v !== null && v > V ? `v = ${v}` : null, ...marks,
    }) : null,
    placeholder: tr('dp ainda não existe', 'dp does not exist yet'),
  });
  const vars = () => ({ V, m: m ?? NONE, v: v ?? NONE });
  const step = (line, title, description, tone, marks = {}, extra = {}) => S(line, title, description, tone, {
    scene: { memory: memory(marks) }, variables: vars(), stats: { [tr('somas', 'additions')]: sums }, ...extra,
  });
  const steps = [];
  steps.push(step(COIN_BU.head, tr(`Chamada maneiras_bottomup(moedas, ${V})`, `Call ways_bottomup(coins, ${V})`), tr(`dp[v] vai guardar de quantas maneiras dá para formar v com as moedas vistas até agora. As moedas ficam no laço de fora: assim cada combinação é contada uma vez só, sem importar a ordem.`, `dp[v] will keep in how many ways v can be made with the coins seen so far. The coins are in the outer loop: that way each combination is counted only once, whatever the order.`), 'neutral'));
  dp = new Array(V + 1).fill(0);
  steps.push(step(COIN_BU.create, tr(`criar dp[0..${V}] com 0`, `create dp[0..${V}] with 0`), tr(`Sem nenhuma moeda, não há maneira de formar valor nenhum.`, 'With no coin at all, there is no way to make any value.'), 'update'));
  dp[0] = 1;
  steps.push(step(COIN_BU.zero, 'dp[0] ← 1', tr('Formar 0 tem exatamente uma maneira: não escolher moeda nenhuma.', 'Making 0 has exactly one way: choosing no coin at all.'), 'update', { write: [0] }));

  moedas.forEach((coin, index) => {
    ci = index;
    m = coin;
    v = null;
    steps.push(step(COIN_BU.coins, tr(`PARA CADA moeda: m = ${coin}`, `FOR EACH coin: m = ${coin}`), index === 0
      ? tr(`Primeira moeda: m = ${coin}. Os valores a partir de ${coin} ganham as maneiras que usam ${coin}.`, `First coin: m = ${coin}. The values from ${coin} on gain the ways that use ${coin}.`)
      : tr(`Próxima moeda: m = ${coin}. dp já conta as maneiras com as moedas anteriores; agora entram as que usam ${coin}.`, `Next coin: m = ${coin}. dp already counts the ways with the previous coins; now the ones that use ${coin} come in.`), 'reading'));
    for (v = coin; v <= V; v += 1) {
      steps.push(step(COIN_BU.loop, tr(`PARA v = ${v}`, `FOR v = ${v}`), tr(`v = ${v} ≤ ${V}.`, `v = ${v} ≤ ${V}.`), 'reading', {}, { calc: calc(['v ≤ V', `${v} ≤ ${V}`], true) }));
      const before = dp[v];
      dp[v] += dp[v - coin];
      sums += 1;
      steps.push(step(COIN_BU.sum, `dp[${v}] ← ${before} + ${dp[v - coin]} = ${dp[v]}`, tr(`As ${before} maneiras que já formavam ${v} continuam valendo, e cada maneira de formar ${v} − ${coin} = ${v - coin} vira uma maneira nova de formar ${v}, com mais uma moeda de ${coin}.`, `The ${before} ways that already made ${v} still count, and each way to make ${v} − ${coin} = ${v - coin} becomes a new way to make ${v}, with one more ${coin} coin.`), 'update', { write: [v], read: [v - coin] }, {
        calc: calc([`dp[${v}] = dp[${v}] + dp[${v} − ${coin}]`, `= ${before} + dp[${v - coin}]`, `= ${before} + ${dp[v - coin]}`, `= ${dp[v]}`]),
      }));
    }
    steps.push(step(COIN_BU.loop, tr(`PARA v: v = ${v} > ${V}`, `FOR v: v = ${v} > ${V}`), coin > V
      ? tr(`A moeda ${coin} é maior que ${V}: o laço de v nem começa.`, `The coin ${coin} is bigger than ${V}: the v loop does not even start.`)
      : tr(`O laço de v termina: dp já conta as maneiras com as moedas até ${coin}.`, `The v loop ends: dp now counts the ways with the coins up to ${coin}.`), 'reading', {}, { calc: calc(['v ≤ V', `${v} ≤ ${V}`], false) }));
  });
  ci = moedas.length;
  m = null;
  v = null;
  steps.push(step(COIN_BU.coins, tr('PARA CADA: acabaram as moedas', 'FOR EACH: out of coins'), tr('Todas as moedas foram consideradas.', 'Every coin has been considered.'), 'reading'));
  ci = null;
  steps.push(step(COIN_BU.ret, tr(`Retorna dp[${V}] = ${dp[V]}`, `Returns dp[${V}] = ${dp[V]}`), tr(`Há ${waysText(dp[V])} de formar ${V} com as moedas ${moedas.join(', ')}. Foram ${plural(sums, tr('soma', 'addition'), tr('somas', 'additions'))}, uma por par (moeda, valor): O(n · V) de tempo e só O(V) de memória.`, `There ${dp[V] === 1 ? 'is' : 'are'} ${waysText(dp[V])} to make ${V} with the coins ${moedas.join(', ')}. There were ${plural(sums, 'addition', 'additions')}, one per pair (coin, value): O(n · V) time and only O(V) memory.`), 'done', { answer: [V] }, {
    output: [tr(`maneiras_bottomup(moedas, ${V}) = ${dp[V]}`, `ways_bottomup(coins, ${V}) = ${dp[V]}`)],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// Corte de hastes
// ---------------------------------------------------------------------------

/** O lucro máximo para cada tamanho de 0 a n (preco[0] = 0 é ignorado). */
export function rodBest(precos) {
  const preco = [0, ...precos];
  const best = [0];
  for (let j = 1; j <= precos.length; j += 1) {
    best[j] = -Infinity;
    for (let i = 1; i <= j; i += 1) best[j] = Math.max(best[j], preco[i] + best[j - i]);
  }
  return best;
}

const pricesInput = (preco, opts = {}) => vec(tr('preco', 'price'), preco, opts);

function rodRecSteps({ precos }) {
  const n = precos.length;
  const preco = [0, ...precos];
  const vals = new Array(n + 1).fill(null);
  const name = (k) => `cutRod(${tr('preco', 'price')}, ${k})`;
  const run = createRun({
    record: (frame, value) => { vals[frame.key] = value; },
    caption: tr('Cada nó é uma chamada cutRod(preco, n), com o n dentro; o rótulo da aresta é o primeiro corte i.', 'Each node is a call cutRod(price, n), with n inside; the edge label is the first cut i.'),
    memory: (frame) => ({
      inputs: [pricesInput(preco, { read: frame?.vars?.i !== undefined && frame.vars.i !== null ? [frame.vars.i] : [] })],
      main: vec(tr('cutRod(k) já calculados (a recursão não os guarda)', 'cutRod(k) already computed (the recursion does not keep them)'), vals, {
        write: frame?.key !== undefined ? [frame.key] : [],
      }),
    }),
    stats: pureStats,
  });

  const solve = (k, edge) => {
    const frame = run.enter({
      key: k, label: String(k), edge, name: name(k), vars: { n: k },
    });
    if (run.counters.calls === 1) {
      run.add(ROD_REC.head, tr(`Chamada ${name(k)}`, `Call ${name(k)}`), tr(`Uma barra de tamanho ${k} pode ser vendida inteira ou cortada. A recursão testa todos os primeiros cortes i (de 1 a ${k}): vende o pedaço i por preco[i] e resolve o resto, de tamanho ${k} − i, do mesmo jeito.`, `A rod of size ${k} can be sold whole or cut. The recursion tests every first cut i (from 1 to ${k}): it sells the piece i for price[i] and solves the rest, of size ${k} − i, the same way.`), 'neutral', { action: actionPush(name(k)) });
    }
    const base = k === 0;
    run.add(ROD_REC.test, tr(`SE n == 0: ${yesNo(base)}`, `IF n == 0: ${yesNo(base)}`), base
      ? tr('Barra de tamanho 0: não há o que vender.', 'Rod of size 0: there is nothing to sell.')
      : tr(`Barra de tamanho ${k}.`, `Rod of size ${k}.`) + repeatNote(run, k, `cutRod(${k})`), 'comparison', { calc: calc(['n == 0', `${k} == 0`], base) });
    if (base) {
      run.finish(frame, 0, 'base');
      run.add(ROD_REC.base, tr('Retorna 0', 'Returns 0'), tr('A chamada devolve 0.', 'The call returns 0.'), 'success', { action: actionReturn(0) });
      run.leave();
      return 0;
    }
    frame.vars.melhor = -Infinity;
    run.add(ROD_REC.init, tr('melhor ← -∞', 'best ← -∞'), tr('melhor começa em -∞: qualquer corte vai ser melhor que isso.', 'best starts at -∞: any cut will beat that.'), 'update');
    for (let i = 1; i <= k; i += 1) {
      frame.vars.i = i;
      run.add(ROD_REC.loop, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`Primeiro corte de tamanho ${i}: vende por preco[${i}] = ${preco[i]} e sobra uma barra de ${k - i}.`, `First cut of size ${i}: sells for price[${i}] = ${preco[i]} and a rod of ${k - i} is left.`), 'reading');
      const melhor = frame.vars.melhor;
      frame.note = `max(${show(melhor)}, ${preco[i]} + ${name(k - i)})`;
      run.add(ROD_REC.max, tr(`Chama cutRod(${k - i})`, `Calls cutRod(${k - i})`), tr(`Para comparar, é preciso o melhor lucro do resto: cutRod(preco, ${k - i}).`, `To compare, we need the best profit for the rest: cutRod(price, ${k - i}).`), 'reading', { action: actionPush(name(k - i)) });
      const r = solve(k - i, `i=${i}`);
      const cand = preco[i] + r;
      const best = Math.max(melhor, cand);
      frame.vars.melhor = best;
      frame.note = `${tr('melhor', 'best')} = ${show(best)}`;
      run.add(ROD_REC.max, tr(`melhor ← ${maxText(melhor, cand)} = ${best}`, `best ← ${maxText(melhor, cand)} = ${best}`), cand > melhor
        ? tr(`Cortar ${i} dá ${preco[i]} + ${r} = ${cand}, melhor que ${show(melhor)}.`, `Cutting ${i} gives ${preco[i]} + ${r} = ${cand}, better than ${show(melhor)}.`)
        : tr(`Cortar ${i} dá ${preco[i]} + ${r} = ${cand}, que não supera ${show(melhor)}.`, `Cutting ${i} gives ${preco[i]} + ${r} = ${cand}, which does not beat ${show(melhor)}.`), 'update', {
        calc: calc([tr('melhor = max(melhor, preco[i] + cutRod(preco, n − i))', 'best = max(best, price[i] + cutRod(price, n − i))'), `= max(${show(melhor)}, ${preco[i]} + cutRod(${k - i}))`, `= max(${show(melhor)}, ${preco[i]} + ${r})`, `= ${maxText(melhor, cand)}`, `= ${best}`]),
      });
    }
    const best = frame.vars.melhor;
    delete frame.vars.i;
    run.finish(frame, best);
    run.add(ROD_REC.ret, tr(`Retorna melhor = ${best}`, `Returns best = ${best}`), tr(`Todos os primeiros cortes foram testados: cutRod(${k}) = ${best}.`, `Every first cut has been tested: cutRod(${k}) = ${best}.`), 'success', { action: actionReturn(best) });
    run.leave();
    return best;
  };

  const result = solve(n, '');
  const { calls, repeats } = run.counters;
  run.log.push(`cutRod(${tr('preco', 'price')}, ${n}) = ${result}`);
  run.add(-1, tr(`Lucro máximo: ${result}`, `Maximum profit: ${result}`), tr(`A pilha esvaziou: o lucro máximo para a barra de ${n} é ${result}. Foram ${callsText(calls)} (2ⁿ = ${2 ** n}) para só ${n + 1} tamanhos diferentes; ${repeats} delas resolveram de novo um tamanho já resolvido.`, `The stack is empty: the maximum profit for the rod of ${n} is ${result}. There were ${callsText(calls)} (2ⁿ = ${2 ** n}) for only ${n + 1} different sizes; ${repeats} of them solved again a size already solved.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

function rodBuSteps({ precos }) {
  const n = precos.length;
  const preco = [0, ...precos];
  let dp = null;
  let j = null;
  let i = null;
  let melhor = null;
  const memory = (marks = {}, readPrice = null) => ({
    inputs: [pricesInput(preco, { read: readPrice === null ? [] : [readPrice] })],
    scalars: [scalar('n', n), scalar('j', j), scalar('i', i), scalar(tr('melhor', 'best'), melhor)],
    main: dp ? vec('dp', dp, { big: true, pointers: j !== null ? { [j]: ['j'] } : {}, ...marks }) : null,
    placeholder: tr('dp ainda não existe', 'dp does not exist yet'),
  });
  const vars = () => ({
    n, j: j ?? NONE, i: i ?? NONE, melhor: melhor === null ? NONE : show(melhor),
  });
  let maxes = 0;
  const step = (line, title, description, tone, marks = {}, extra = {}, readPrice = null) => S(line, title, description, tone, {
    scene: { memory: memory(marks, readPrice) }, variables: vars(), stats: { [tr('comparações max', 'max comparisons')]: maxes }, ...extra,
  });
  const steps = [];
  steps.push(step(ROD_BU.head, tr(`Chamada cutRodDP(preco, ${n})`, `Call cutRodDP(price, ${n})`), tr(`dp[j] vai guardar o melhor lucro para uma barra de tamanho j. Os tamanhos são resolvidos do menor para o maior, então o resto de qualquer corte já está na tabela quando é preciso.`, `dp[j] will keep the best profit for a rod of size j. The sizes are solved from smallest to largest, so the rest of any cut is already in the table when it is needed.`), 'neutral'));
  dp = new Array(n + 1).fill(null);
  steps.push(step(ROD_BU.create, tr(`criar tabela dp[0..${n}]`, `create table dp[0..${n}]`), tr(`Uma posição para cada tamanho, de 0 a ${n}.`, `One position for each size, from 0 to ${n}.`), 'update'));
  dp[0] = 0;
  steps.push(step(ROD_BU.zero, 'dp[0] ← 0', tr('Uma barra de tamanho 0 não vale nada.', 'A rod of size 0 is worth nothing.'), 'update', { write: [0] }));
  for (j = 1; j <= n; j += 1) {
    i = null;
    melhor = null;
    steps.push(step(ROD_BU.loopJ, tr(`PARA j = ${j}`, `FOR j = ${j}`), tr(`Agora o melhor lucro para uma barra de tamanho ${j}.`, `Now the best profit for a rod of size ${j}.`), 'reading'));
    melhor = -Infinity;
    steps.push(step(ROD_BU.init, tr('melhor ← -∞', 'best ← -∞'), tr('melhor começa em -∞.', 'best starts at -∞.'), 'update'));
    for (i = 1; i <= j; i += 1) {
      steps.push(step(ROD_BU.loopI, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`Primeiro corte de tamanho ${i}: sobra ${j} − ${i} = ${j - i}, cujo melhor lucro já está em dp[${j - i}].`, `First cut of size ${i}: ${j} − ${i} = ${j - i} is left, whose best profit is already in dp[${j - i}].`), 'reading'));
      const before = melhor;
      const cand = preco[i] + dp[j - i];
      melhor = Math.max(before, cand);
      maxes += 1;
      steps.push(step(ROD_BU.max, tr(`melhor ← ${maxText(before, cand)} = ${melhor}`, `best ← ${maxText(before, cand)} = ${melhor}`), cand > before
        ? tr(`preco[${i}] + dp[${j - i}] = ${preco[i]} + ${dp[j - i]} = ${cand}: melhor que ${show(before)}.`, `price[${i}] + dp[${j - i}] = ${preco[i]} + ${dp[j - i]} = ${cand}: better than ${show(before)}.`)
        : tr(`preco[${i}] + dp[${j - i}] = ${preco[i]} + ${dp[j - i]} = ${cand}: não supera ${show(before)}.`, `price[${i}] + dp[${j - i}] = ${preco[i]} + ${dp[j - i]} = ${cand}: does not beat ${show(before)}.`), 'update', { read: [j - i] }, {
        calc: calc([tr('melhor = max(melhor, preco[i] + dp[j − i])', 'best = max(best, price[i] + dp[j − i])'), `= max(${show(before)}, ${preco[i]} + dp[${j} − ${i}])`, `= max(${show(before)}, ${preco[i]} + dp[${j - i}])`, `= max(${show(before)}, ${preco[i]} + ${dp[j - i]})`, `= ${maxText(before, cand)}`, `= ${melhor}`]),
      }, i));
    }
    i = null;
    dp[j] = melhor;
    steps.push(step(ROD_BU.store, tr(`dp[${j}] ← ${melhor}`, `dp[${j}] ← ${melhor}`), tr(`O melhor lucro para tamanho ${j} é ${melhor}, e fica guardado para os tamanhos maiores.`, `The best profit for size ${j} is ${melhor}, and it is kept for the larger sizes.`), 'update', { write: [j] }));
  }
  j = null;
  steps.push(step(ROD_BU.ret, tr(`Retorna dp[${n}] = ${dp[n]}`, `Returns dp[${n}] = ${dp[n]}`), tr(`O lucro máximo para a barra de ${n} é ${dp[n]}. Foram ${maxes} comparações, n(n + 1)/2: O(n²), em vez das 2ⁿ chamadas da recursão pura.`, `The maximum profit for the rod of ${n} is ${dp[n]}. There were ${maxes} comparisons, n(n + 1)/2: O(n²), instead of the 2ⁿ calls of the plain recursion.`), 'done', { answer: [n] }, {
    output: [`cutRodDP(${tr('preco', 'price')}, ${n}) = ${dp[n]}`],
  }));
  return steps;
}

function rodTdSteps({ precos }) {
  const n = precos.length;
  const preco = [0, ...precos];
  let memo = null;
  let mark = {};
  let priceRead = null;
  const name = (t) => `solve(${t})`;
  const full = (t) => `solve(${t}, ${tr('preco', 'price')}, memo)`;
  const run = createRun({
    caption: tr('Cada nó é uma chamada solve(t), com o t dentro; as roxas acharam a resposta pronta em memo[t]. O rótulo da aresta é o corte i.', 'Each node is a call solve(t), with t inside; the purple ones found the answer ready in memo[t]. The edge label is the cut i.'),
    memory: () => ({
      inputs: [pricesInput(preco, { read: priceRead === null ? [] : [priceRead] })],
      main: memo ? vec('memo', memo, { big: true, dim: '-∞', ...mark }) : null,
      placeholder: tr('memo ainda não existe', 'memo does not exist yet'),
    }),
    stats: memoStats,
  });
  const step = (line, title, description, tone, extra = {}, marks = {}, price = null) => {
    mark = marks;
    priceRead = price;
    run.add(line, title, description, tone, extra);
    mark = {};
    priceRead = null;
  };

  const outer = run.enter({
    key: 'outer', name: `cutRodTopDown(${tr('preco', 'price')}, ${n})`, vars: { n }, tree: false,
  });
  step(ROD_TD.head, tr(`Chamada cutRodTopDown(preco, ${n})`, `Call cutRodTopDown(price, ${n})`), tr(`A recursão do corte de hastes com uma tabela memo: cada tamanho t é resolvido uma vez só por solve(t) e guardado em memo[t].`, `The rod cutting recursion with a memo table: each size t is solved only once by solve(t) and kept in memo[t].`), 'neutral', { action: actionPush(`cutRodTopDown(${n})`) });
  memo = new Array(n + 1).fill(-Infinity);
  step(ROD_TD.create, tr(`criar memo[0..${n}] com -∞`, `create memo[0..${n}] with -∞`), tr('-∞ marca "ainda não calculado".', '-∞ marks "not computed yet".'), 'update');
  memo[0] = 0;
  step(ROD_TD.zero, 'memo[0] ← 0', tr('O caso base já fica pronto na tabela: barra de tamanho 0 vale 0. Por isso solve não precisa testar t == 0.', 'The base case is ready in the table from the start: a rod of size 0 is worth 0. That is why solve does not need to test t == 0.'), 'update', {}, { write: [0] });
  outer.note = full(n);
  step(ROD_TD.call, tr(`Chama ${full(n)}`, `Calls ${full(n)}`), tr(`cutRodTopDown só prepara a tabela e chama solve(${n}).`, `cutRodTopDown only prepares the table and calls solve(${n}).`), 'reading', { action: actionPush(name(n)) });

  const solve = (t, edge) => {
    const frame = run.enter({
      key: t, label: String(t), edge, name: name(t), vars: { t },
    });
    const hit = memo[t] !== -Infinity;
    step(ROD_TD.hit, tr(`SE memo[${t}] != -∞: ${yesNo(hit)}`, `IF memo[${t}] != -∞: ${yesNo(hit)}`), hit
      ? tr(`memo[${t}] = ${memo[t]}: o tamanho ${t} já foi resolvido.`, `memo[${t}] = ${memo[t]}: size ${t} has already been solved.`)
      : tr(`memo[${t}] = -∞: o tamanho ${t} ainda não foi resolvido.`, `memo[${t}] = -∞: size ${t} has not been solved yet.`), 'comparison', {
      calc: calc(['memo[t] != -∞', `memo[${t}] = ${show(memo[t])}`], hit),
    }, hit ? { hit: [t] } : { read: [t] });
    if (hit) {
      run.counters.hits += 1;
      run.finish(frame, memo[t], 'memo');
      step(ROD_TD.hitRet, tr(`Retorna memo[${t}] = ${memo[t]}`, `Returns memo[${t}] = ${memo[t]}`), t === 0
        ? tr('solve(0) devolve 0, direto da tabela.', 'solve(0) returns 0, straight from the table.')
        : tr(`solve(${t}) devolve ${memo[t]} direto da tabela, sem testar os cortes de novo.`, `solve(${t}) returns ${memo[t]} straight from the table, without testing the cuts again.`), 'success', { action: actionReturn(memo[t]) }, { hit: [t] });
      run.leave();
      return memo[t];
    }
    frame.vars.melhor = -Infinity;
    step(ROD_TD.init, tr('melhor ← -∞', 'best ← -∞'), tr('melhor começa em -∞.', 'best starts at -∞.'), 'update');
    for (let i = 1; i <= t; i += 1) {
      frame.vars.i = i;
      delete frame.vars.cand;
      step(ROD_TD.loop, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`Primeiro corte de tamanho ${i}, vendido por preco[${i}] = ${preco[i]}; sobra ${t - i}.`, `First cut of size ${i}, sold for price[${i}] = ${preco[i]}; ${t - i} is left.`), 'reading', {}, {}, i);
      frame.note = `cand = ${preco[i]} + ${name(t - i)}`;
      step(ROD_TD.cand, tr(`Chama ${name(t - i)}`, `Calls ${name(t - i)}`), tr(`cand precisa do melhor lucro do resto: solve(${t - i}).`, `cand needs the best profit for the rest: solve(${t - i}).`), 'reading', { action: actionPush(name(t - i)) }, {}, i);
      const r = solve(t - i, `i=${i}`);
      const cand = preco[i] + r;
      frame.vars.cand = cand;
      frame.note = `cand = ${cand}`;
      step(ROD_TD.cand, `cand ← ${preco[i]} + ${r} = ${cand}`, tr(`solve(${t - i}) voltou com ${r}: cortar ${i} rende ${preco[i]} + ${r} = ${cand}.`, `solve(${t - i}) came back with ${r}: cutting ${i} yields ${preco[i]} + ${r} = ${cand}.`), 'update', {
        calc: calc([tr('cand = preco[i] + solve(t − i)', 'cand = price[i] + solve(t − i)'), `= ${preco[i]} + solve(${t - i})`, `= ${preco[i]} + ${r}`, `= ${cand}`]),
      }, {}, i);
      const melhor = frame.vars.melhor;
      const better = cand > melhor;
      step(ROD_TD.test, tr(`SE cand > melhor: ${yesNo(better)}`, `IF cand > best: ${yesNo(better)}`), better
        ? tr(`${cand} > ${show(melhor)}: este corte é o melhor até agora.`, `${cand} > ${show(melhor)}: this cut is the best so far.`)
        : tr(`${cand} não supera ${show(melhor)}.`, `${cand} does not beat ${show(melhor)}.`), 'comparison', {
        calc: calc([tr('cand > melhor', 'cand > best'), `${cand} > ${show(melhor)}`], better),
      });
      if (better) {
        frame.vars.melhor = cand;
        step(ROD_TD.update, tr(`melhor ← ${cand}`, `best ← ${cand}`), tr(`melhor passa a ser ${cand}.`, `best becomes ${cand}.`), 'update');
      }
    }
    delete frame.vars.i;
    delete frame.vars.cand;
    const best = frame.vars.melhor;
    memo[t] = best;
    frame.note = `memo[${t}] = ${best}`;
    step(ROD_TD.store, tr(`memo[${t}] ← ${best}`, `memo[${t}] ← ${best}`), tr(`O melhor lucro para tamanho ${t} fica guardado: quem pedir solve(${t}) depois recebe ${best} na hora.`, `The best profit for size ${t} is kept: whoever asks for solve(${t}) later gets ${best} right away.`), 'update', {}, { write: [t] });
    run.finish(frame, best);
    step(ROD_TD.ret, tr(`Retorna melhor = ${best}`, `Returns best = ${best}`), tr(`solve(${t}) devolve ${best} e sai da pilha.`, `solve(${t}) returns ${best} and leaves the stack.`), 'success', { action: actionReturn(best) });
    run.leave();
    return best;
  };

  const result = solve(n, '');
  outer.note = `${full(n)} = ${result}`;
  run.finish(outer, result);
  step(ROD_TD.call, tr(`Retorna ${result}`, `Returns ${result}`), tr(`solve(${n}) voltou com ${result}, que cutRodTopDown devolve ao programa.`, `solve(${n}) came back with ${result}, which cutRodTopDown returns to the program.`), 'success', { action: actionReturn(result) });
  run.leave();
  const { calls, hits } = run.counters;
  run.log.push(`cutRodTopDown(${tr('preco', 'price')}, ${n}) = ${result}`);
  step(-1, tr(`Lucro máximo: ${result}`, `Maximum profit: ${result}`), tr(`A pilha esvaziou: o lucro máximo é ${result}. solve foi chamada ${calls} vezes${hits ? ` (${hits} respondidas pela tabela)` : ''}, contra 2ⁿ = ${2 ** n} da recursão pura: cada tamanho é resolvido uma vez, testando até t cortes, O(n²).`, `The stack is empty: the maximum profit is ${result}. solve was called ${calls} times${hits ? ` (${hits} answered by the table)` : ''}, against 2ⁿ = ${2 ** n} for the plain recursion: each size is solved once, testing up to t cuts, O(n²).`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

// ---------------------------------------------------------------------------
// Mochila 0/1
// ---------------------------------------------------------------------------

/** A tabela da mochila 0/1: best[i][w] com os i primeiros itens e capacidade w. */
export function knapTable(itens, W) {
  const table = Array.from({ length: itens.length + 1 }, () => new Array(W + 1).fill(0));
  for (let i = 1; i <= itens.length; i += 1) {
    const { peso, valor } = itens[i - 1];
    for (let w = 0; w <= W; w += 1) {
      table[i][w] = table[i - 1][w];
      if (peso <= w) table[i][w] = Math.max(table[i][w], valor + table[i - 1][w - peso]);
    }
  }
  return table;
}

/** Quantas chamadas knap(n, W) faz. */
export function knapCalls(itens, W) {
  const count = (i, w) => {
    if (i === 0 || w === 0) return 1;
    if (itens[i - 1].peso > w) return 1 + count(i - 1, w);
    return 1 + count(i - 1, w) + count(i - 1, w - itens[i - 1].peso);
  };
  return count(itens.length, W);
}

const itemArrays = (itens, start, readIndex = null) => [
  vec(tr('valor', 'value'), itens.map((item) => item.valor), { start, read: readIndex === null ? [] : [readIndex] }),
  vec(tr('peso', 'weight'), itens.map((item) => item.peso), { start, read: readIndex === null ? [] : [readIndex] }),
];

function knapRecSteps({ itens, W }) {
  const n = itens.length;
  const vals = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(null));
  const name = (i, w) => `knap(${i}, ${w})`;
  const peso = (i) => itens[i - 1].peso;
  const valor = (i) => itens[i - 1].valor;
  const run = createRun({
    record: (frame, value) => { vals[frame.vars.i][frame.vars.W] = value; },
    caption: tr('Cada nó é uma chamada knap(i, W), com i, W dentro: o melhor valor com os itens 1..i e capacidade W.', 'Each node is a call knap(i, W), with i, W inside: the best value with items 1..i and capacity W.'),
    memory: (frame) => {
      const fi = frame?.vars?.i;
      return {
        inputs: itemArrays(itens, 1, fi !== undefined && fi >= 1 ? fi - 1 : null),
        main: mat(tr('knap(i, W) já calculados (a recursão não os guarda)', 'knap(i, W) already computed (the recursion does not keep them)'), vals, {
          rowTitle: 'i', colTitle: 'W',
          write: fi !== undefined ? [[fi, frame.vars.W]] : [],
        }),
      };
    },
    stats: pureStats,
  });

  const solve = (i, w, edge) => {
    const key = `${i},${w}`;
    const frame = run.enter({
      key, label: `${i},${w}`, edge, name: name(i, w), vars: { i, W: w },
    });
    if (run.counters.calls === 1) {
      run.add(KNAP_REC.head, tr(`Chamada ${name(i, w)}`, `Call ${name(i, w)}`), tr(`Qual o maior valor que cabe numa mochila de capacidade ${w}, usando cada item no máximo uma vez? A recursão olha para o último item (i = ${i}) e decide: deixar de fora ou colocar, se couber.`, `What is the largest value that fits in a knapsack of capacity ${w}, using each item at most once? The recursion looks at the last item (i = ${i}) and decides: leave it out or put it in, if it fits.`), 'neutral', { action: actionPush(name(i, w)) });
    }
    const base = i === 0 || w === 0;
    run.add(KNAP_REC.test, tr(`SE i == 0 OU W == 0: ${yesNo(base)}`, `IF i == 0 OR W == 0: ${yesNo(base)}`), base
      ? (i === 0 ? tr('Não há mais itens para escolher.', 'There are no more items to choose from.') : tr('A mochila não tem mais espaço.', 'The knapsack has no room left.'))
      : tr(`Item ${i}: peso ${peso(i)}, valor ${valor(i)}; capacidade ${w}.`, `Item ${i}: weight ${peso(i)}, value ${valor(i)}; capacity ${w}.`) + repeatNote(run, key, name(i, w)), 'comparison', {
      calc: calc([tr('i == 0 OU W == 0', 'i == 0 OR W == 0'), tr(`${i} == 0 OU ${w} == 0`, `${i} == 0 OR ${w} == 0`)], base),
    });
    if (base) {
      run.finish(frame, 0, 'base');
      run.add(KNAP_REC.base, tr('Retorna 0', 'Returns 0'), tr('Nada mais entra: a chamada devolve 0.', 'Nothing else goes in: the call returns 0.'), 'success', { action: actionReturn(0) });
      run.leave();
      return 0;
    }
    const heavy = peso(i) > w;
    run.add(KNAP_REC.heavy, tr(`SE peso[${i}] > W: ${yesNo(heavy)}`, `IF weight[${i}] > W: ${yesNo(heavy)}`), heavy
      ? tr(`O item ${i} pesa ${peso(i)} e só há ${w} de espaço: ele não cabe e fica de fora.`, `Item ${i} weighs ${peso(i)} and there is only ${w} of room: it does not fit and stays out.`)
      : tr(`O item ${i} cabe (${peso(i)} ≤ ${w}): há duas escolhas a comparar.`, `Item ${i} fits (${peso(i)} ≤ ${w}): there are two choices to compare.`), 'comparison', {
      calc: calc([tr('peso[i] > W', 'weight[i] > W'), `${peso(i)} > ${w}`], heavy),
    });
    if (heavy) {
      frame.note = name(i - 1, w);
      run.add(KNAP_REC.skip, tr(`Chama ${name(i - 1, w)}`, `Calls ${name(i - 1, w)}`), tr(`A resposta é a mesma sem o item ${i}: knap(${i - 1}, ${w}).`, `The answer is the same without item ${i}: knap(${i - 1}, ${w}).`), 'reading', { action: actionPush(name(i - 1, w)) });
      const r = solve(i - 1, w, tr('não cabe', 'too heavy'));
      frame.note = `${r}`;
      run.finish(frame, r);
      run.add(KNAP_REC.skip, tr(`Retorna ${r}`, `Returns ${r}`), tr(`${name(i - 1, w)} voltou com ${r}, que ${name(i, w)} devolve.`, `${name(i - 1, w)} came back with ${r}, which ${name(i, w)} returns.`), 'success', { action: actionReturn(r) });
      run.leave();
      return r;
    }
    frame.note = `${tr('excluir', 'exclude')} = ${name(i - 1, w)}`;
    run.add(KNAP_REC.exclude, tr(`excluir ← ${name(i - 1, w)}`, `exclude ← ${name(i - 1, w)}`), tr(`Primeira escolha: deixar o item ${i} de fora. O espaço continua ${w} para os itens 1..${i - 1}.`, `First choice: leave item ${i} out. The room stays ${w} for items 1..${i - 1}.`), 'reading', { action: actionPush(name(i - 1, w)) });
    const ex = solve(i - 1, w, tr('exclui', 'out'));
    frame.vars.excluir = ex;
    frame.note = `${tr('excluir', 'exclude')} = ${ex}`;
    run.add(KNAP_REC.exclude, tr(`excluir = ${ex}`, `exclude = ${ex}`), tr(`Sem o item ${i}, o melhor valor é ${ex}.`, `Without item ${i}, the best value is ${ex}.`), 'update');
    frame.note = `${tr('incluir', 'include')} = ${valor(i)} + ${name(i - 1, w - peso(i))}`;
    run.add(KNAP_REC.include, tr(`incluir ← ${valor(i)} + ${name(i - 1, w - peso(i))}`, `include ← ${valor(i)} + ${name(i - 1, w - peso(i))}`), tr(`Segunda escolha: colocar o item ${i} (valor ${valor(i)}). Sobra ${w} − ${peso(i)} = ${w - peso(i)} de espaço para os itens 1..${i - 1}.`, `Second choice: put item ${i} in (value ${valor(i)}). ${w} − ${peso(i)} = ${w - peso(i)} of room is left for items 1..${i - 1}.`), 'reading', { action: actionPush(name(i - 1, w - peso(i))) });
    const r = solve(i - 1, w - peso(i), tr('inclui', 'in'));
    const inc = valor(i) + r;
    frame.vars.incluir = inc;
    frame.note = `max(${inc}, ${ex})`;
    run.add(KNAP_REC.include, tr(`incluir = ${valor(i)} + ${r} = ${inc}`, `include = ${valor(i)} + ${r} = ${inc}`), tr(`Com o item ${i}, o valor é ${valor(i)} + ${r} = ${inc}.`, `With item ${i}, the value is ${valor(i)} + ${r} = ${inc}.`), 'update', {
      calc: calc([tr('incluir = valor[i] + knap(i − 1, W − peso[i])', 'include = value[i] + knap(i − 1, W − weight[i])'), `= ${valor(i)} + ${name(i - 1, w - peso(i))}`, `= ${valor(i)} + ${r}`, `= ${inc}`]),
    });
    const best = Math.max(inc, ex);
    run.finish(frame, best);
    run.add(KNAP_REC.ret, tr(`Retorna max(${inc}, ${ex}) = ${best}`, `Returns max(${inc}, ${ex}) = ${best}`), inc > ex
      ? tr(`Vale mais colocar o item ${i}: ${inc} > ${ex}.`, `It is worth more to put item ${i} in: ${inc} > ${ex}.`)
      : inc === ex ? tr(`As duas escolhas empatam em ${best}.`, `Both choices tie at ${best}.`) : tr(`Vale mais deixar o item ${i} de fora: ${ex} > ${inc}.`, `It is worth more to leave item ${i} out: ${ex} > ${inc}.`), 'success', {
      action: actionReturn(best),
      calc: calc([tr('max(incluir, excluir)', 'max(include, exclude)'), `= max(${inc}, ${ex})`, `= ${best}`]),
    });
    run.leave();
    return best;
  };

  const result = solve(n, W, '');
  const { calls, repeats } = run.counters;
  run.log.push(`${name(n, W)} = ${result}`);
  run.add(-1, tr(`Melhor valor: ${result}`, `Best value: ${result}`), tr(`A pilha esvaziou: o maior valor que cabe na mochila de capacidade ${W} é ${result}. Foram ${callsText(calls)}${repeats ? `, ${repeats} delas repetindo um par (i, W) já resolvido` : ''}. No pior caso, a recursão testa as 2ⁿ combinações de itens.`, `The stack is empty: the largest value that fits in the knapsack of capacity ${W} is ${result}. There were ${callsText(calls)}${repeats ? `, ${repeats} of them repeating a pair (i, W) already solved` : ''}. In the worst case, the recursion tests all 2ⁿ combinations of items.`), 'done', {
    action: actionReturn(result, tr('Devolve ao programa', 'Returns to the program')),
  });
  return run.done();
}

function knap2dSteps({ itens, W }) {
  const n = itens.length;
  let tabela = null;
  let i = null;
  let w = null;
  let incluir = null;
  let excluir = null;
  let cells = 0;
  const memory = (marks = {}, item = null) => ({
    inputs: itemArrays(itens, 0, item),
    scalars: [scalar('W', W), scalar('i', i), scalar('w', w), scalar(tr('incluir', 'include'), incluir), scalar(tr('excluir', 'exclude'), excluir)],
    main: tabela ? mat(tr('tabela', 'table'), tabela, {
      rowTitle: 'i', colTitle: 'w', rowPointer: pointer(i, 'i'), colPointer: pointer(w, 'w'), ...marks,
    }) : null,
    placeholder: tr('a tabela ainda não existe', 'the table does not exist yet'),
  });
  const vars = () => ({
    W, i: i ?? NONE, w: w ?? NONE, incluir: incluir ?? NONE, excluir: excluir ?? NONE,
  });
  const step = (line, title, description, tone, marks = {}, extra = {}, item = null) => S(line, title, description, tone, {
    scene: { memory: memory(marks, item) }, variables: vars(), stats: { [tr('células preenchidas', 'cells filled')]: cells }, ...extra,
  });
  const steps = [];
  steps.push(step(KNAP_2D.head, tr(`Chamada knapDP(peso, valor, ${n}, ${W})`, `Call knapDP(weight, value, ${n}, ${W})`), tr(`tabela[i][w] vai guardar o melhor valor usando só os i primeiros itens com capacidade w. Cada linha acrescenta um item; a resposta fica em tabela[${n}][${W}].`, `table[i][w] will keep the best value using only the first i items with capacity w. Each row adds one item; the answer ends up in table[${n}][${W}].`), 'neutral'));
  tabela = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(null));
  steps.push(step(KNAP_2D.create, tr(`criar tabela[0..${n}][0..${W}]`, `create table[0..${n}][0..${W}]`), tr(`${n + 1} linhas (0 a ${n} itens) e ${W + 1} colunas (capacidade de 0 a ${W}).`, `${n + 1} rows (0 to ${n} items) and ${W + 1} columns (capacity from 0 to ${W}).`), 'update'));
  i = 0;
  steps.push(step(KNAP_2D.loopI, tr('PARA i = 0', 'FOR i = 0'), tr('Linha 0: nenhum item disponível.', 'Row 0: no item available.'), 'reading'));
  w = 0;
  steps.push(step(KNAP_2D.loopW, tr('PARA w = 0', 'FOR w = 0'), tr('Coluna 0.', 'Column 0.'), 'reading'));
  steps.push(step(KNAP_2D.base, tr('SE i == 0 OU w == 0: verdadeiro', 'IF i == 0 OR w == 0: true'), tr('i = 0: sem itens, nada entra na mochila.', 'i = 0: with no items, nothing goes into the knapsack.'), 'comparison', {}, { calc: calc([tr('i == 0 OU w == 0', 'i == 0 OR w == 0'), tr('0 == 0 OU 0 == 0', '0 == 0 OR 0 == 0')], true) }));
  for (w = 0; w <= W; w += 1) {
    if (w) {
      steps.push(step(KNAP_2D.loopW, tr(`PARA w = ${w}`, `FOR w = ${w}`), tr(`Coluna ${w}.`, `Column ${w}.`), 'reading'));
      steps.push(step(KNAP_2D.base, tr('SE i == 0 OU w == 0: verdadeiro', 'IF i == 0 OR w == 0: true'), tr('i = 0: sem itens, nada entra na mochila.', 'i = 0: with no items, nothing goes into the knapsack.'), 'comparison'));
    }
    tabela[0][w] = 0;
    cells += 1;
    steps.push(step(KNAP_2D.zero, tr(`tabela[0][${w}] ← 0`, `table[0][${w}] ← 0`), tr('Sem itens, o melhor valor é 0.', 'With no items, the best value is 0.'), 'update', { write: [[0, w]] }));
  }

  for (i = 1; i <= n; i += 1) {
    const { peso, valor } = itens[i - 1];
    w = null;
    steps.push(step(KNAP_2D.loopI, tr(`PARA i = ${i}`, `FOR i = ${i}`), tr(`Linha ${i}: agora o item ${i - 1} da lista (peso ${peso}, valor ${valor}) também pode entrar.`, `Row ${i}: now item ${i - 1} of the list (weight ${peso}, value ${valor}) can also go in.`), 'reading', {}, {}, i - 1));
    for (w = 0; w <= W; w += 1) {
      incluir = null;
      excluir = null;
      steps.push(step(KNAP_2D.loopW, tr(`PARA w = ${w}`, `FOR w = ${w}`), tr(`Capacidade w = ${w}.`, `Capacity w = ${w}.`), 'reading', {}, {}, i - 1));
      const base = w === 0;
      steps.push(step(KNAP_2D.base, tr(`SE i == 0 OU w == 0: ${yesNo(base)}`, `IF i == 0 OR w == 0: ${yesNo(base)}`), base ? tr('w = 0: a mochila não tem espaço.', 'w = 0: the knapsack has no room.') : tr(`i = ${i} e w = ${w}: é preciso decidir sobre o item.`, `i = ${i} and w = ${w}: we must decide about the item.`), 'comparison', {}, {
        calc: calc([tr('i == 0 OU w == 0', 'i == 0 OR w == 0'), tr(`${i} == 0 OU ${w} == 0`, `${i} == 0 OR ${w} == 0`)], base),
      }, i - 1));
      if (base) {
        tabela[i][w] = 0;
        cells += 1;
        steps.push(step(KNAP_2D.zero, tr(`tabela[${i}][0] ← 0`, `table[${i}][0] ← 0`), tr('Capacidade 0: valor 0.', 'Capacity 0: value 0.'), 'update', { write: [[i, w]] }, {}, i - 1));
        steps.push(step([KNAP_2D.endOuter, KNAP_2D.endFor], tr('FIM SE · FIM PARA', 'END IF · END FOR'), tr('A célula está pronta; o laço de w segue para a próxima capacidade.', 'The cell is ready; the w loop moves on to the next capacity.'), 'reading', {}, {}, i - 1));
        continue;
      }
      const fits = peso <= w;
      steps.push(step(KNAP_2D.fits, tr(`SE peso[${i - 1}] <= ${w}: ${yesNo(fits)}`, `IF weight[${i - 1}] <= ${w}: ${yesNo(fits)}`), fits
        ? tr(`O item pesa ${peso} e cabe em ${w}: vale comparar colocar e não colocar.`, `The item weighs ${peso} and fits in ${w}: we compare putting it in and leaving it out.`)
        : tr(`O item pesa ${peso} e não cabe em ${w}.`, `The item weighs ${peso} and does not fit in ${w}.`), 'comparison', {}, {
        calc: calc([tr('peso[i-1] <= w', 'weight[i-1] <= w'), `${peso} <= ${w}`], fits),
      }, i - 1));
      if (fits) {
        incluir = valor + tabela[i - 1][w - peso];
        steps.push(step(KNAP_2D.include, tr(`incluir ← ${valor} + ${tabela[i - 1][w - peso]} = ${incluir}`, `include ← ${valor} + ${tabela[i - 1][w - peso]} = ${incluir}`), tr(`Colocando o item: o valor dele, ${valor}, mais o melhor para o espaço que sobra, ${w} − ${peso} = ${w - peso}, com os itens anteriores: tabela[${i - 1}][${w - peso}] = ${tabela[i - 1][w - peso]}.`, `Putting the item in: its value, ${valor}, plus the best for the room left, ${w} − ${peso} = ${w - peso}, with the previous items: table[${i - 1}][${w - peso}] = ${tabela[i - 1][w - peso]}.`), 'update', { read: [[i - 1, w - peso]] }, {
          calc: calc([tr('incluir = valor[i-1] + tabela[i-1][w − peso[i-1]]', 'include = value[i-1] + table[i-1][w − weight[i-1]]'), `= ${valor} + ${tr('tabela', 'table')}[${i - 1}][${w} − ${peso}]`, `= ${valor} + ${tr('tabela', 'table')}[${i - 1}][${w - peso}]`, `= ${valor} + ${tabela[i - 1][w - peso]}`, `= ${incluir}`]),
        }, i - 1));
        excluir = tabela[i - 1][w];
        steps.push(step(KNAP_2D.exclude, tr(`excluir ← ${excluir}`, `exclude ← ${excluir}`), tr(`Deixando o item de fora: o melhor com os itens anteriores na mesma capacidade, tabela[${i - 1}][${w}] = ${excluir} (a célula de cima).`, `Leaving the item out: the best with the previous items at the same capacity, table[${i - 1}][${w}] = ${excluir} (the cell above).`), 'update', { read: [[i - 1, w]] }, {
          calc: calc([tr('excluir = tabela[i-1][w]', 'exclude = table[i-1][w]'), `= ${tr('tabela', 'table')}[${i - 1}][${w}]`, `= ${excluir}`]),
        }, i - 1));
        tabela[i][w] = Math.max(incluir, excluir);
        cells += 1;
        steps.push(step(KNAP_2D.max, tr(`tabela[${i}][${w}] ← max(${incluir}, ${excluir}) = ${tabela[i][w]}`, `table[${i}][${w}] ← max(${incluir}, ${excluir}) = ${tabela[i][w]}`), incluir > excluir
          ? tr(`Colocar o item vale mais.`, 'Putting the item in is worth more.')
          : incluir === excluir ? tr('As duas escolhas empatam.', 'Both choices tie.') : tr('Deixar o item de fora vale mais.', 'Leaving the item out is worth more.'), 'update', { write: [[i, w]], read: [[i - 1, w], [i - 1, w - peso]] }, {
          calc: calc([`max(${tr('incluir', 'include')}, ${tr('excluir', 'exclude')})`, `= max(${incluir}, ${excluir})`, `= ${tabela[i][w]}`]),
        }, i - 1));
      } else {
        tabela[i][w] = tabela[i - 1][w];
        cells += 1;
        steps.push(step(KNAP_2D.copy, tr(`tabela[${i}][${w}] ← tabela[${i - 1}][${w}] = ${tabela[i][w]}`, `table[${i}][${w}] ← table[${i - 1}][${w}] = ${tabela[i][w]}`), tr(`Sem caber, o item não muda nada: a célula copia a de cima.`, 'Since it does not fit, the item changes nothing: the cell copies the one above.'), 'update', { write: [[i, w]], read: [[i - 1, w]] }, {}, i - 1));
      }
      steps.push(step([KNAP_2D.endInner, KNAP_2D.endOuter], tr('FIM SE · FIM SE', 'END IF · END IF'), tr(`tabela[${i}][${w}] = ${tabela[i][w]} está pronta.`, `table[${i}][${w}] = ${tabela[i][w]} is ready.`), 'reading', {}, {}, i - 1));
    }
  }
  i = null;
  w = null;
  incluir = null;
  excluir = null;
  const result = tabela[n][W];
  steps.push(step(KNAP_2D.ret, tr(`Retorna tabela[${n}][${W}] = ${result}`, `Returns table[${n}][${W}] = ${result}`), tr(`O melhor valor com os ${n} itens e capacidade ${W} é ${result}. A tabela tem (n + 1) × (W + 1) = ${(n + 1) * (W + 1)} células, cada uma calculada uma vez: O(n · W).`, `The best value with the ${n} items and capacity ${W} is ${result}. The table has (n + 1) × (W + 1) = ${(n + 1) * (W + 1)} cells, each computed once: O(n · W).`), 'done', { answer: [[n, W]] }, {
    output: [`knapDP(${tr('peso, valor', 'weight, value')}, ${n}, ${W}) = ${result}`],
  }));
  return steps;
}

function knap1dSteps({ itens, W }) {
  const n = itens.length;
  let dp = null;
  let i = null;
  let w = null;
  let incluir = null;
  let excluir = null;
  let updated = [];
  let updates = 0;
  const memory = (marks = {}) => ({
    inputs: itemArrays(itens, 0, i),
    scalars: [scalar('W', W), scalar('i', i), scalar('w', w), scalar(tr('incluir', 'include'), incluir), scalar(tr('excluir', 'exclude'), excluir)],
    main: dp ? vec('dp', dp, {
      big: true, pointers: w !== null ? { [w]: ['w'] } : {}, hot: updated, ...marks,
    }) : null,
    placeholder: tr('dp ainda não existe', 'dp does not exist yet'),
  });
  const vars = () => ({
    W, i: i ?? NONE, w: w ?? NONE, incluir: incluir ?? NONE, excluir: excluir ?? NONE,
  });
  const step = (line, title, description, tone, marks = {}, extra = {}) => S(line, title, description, tone, {
    scene: { memory: memory(marks) }, variables: vars(), stats: { [tr('atualizações', 'updates')]: updates }, ...extra,
  });
  const steps = [];
  steps.push(step(KNAP_1D.head, tr(`Chamada knapDP1D(peso, valor, ${n}, ${W})`, `Call knapDP1D(weight, value, ${n}, ${W})`), tr(`A tabela 2D só usa a linha de cima para preencher a linha de baixo. Então basta um vetor dp[0..${W}], atualizado item por item, de trás para frente.`, `The 2D table only uses the row above to fill the row below. So one array dp[0..${W}] is enough, updated item by item, from back to front.`), 'neutral'));
  dp = new Array(W + 1).fill(0);
  steps.push(step(KNAP_1D.create, tr(`criar dp[0..${W}] com 0`, `create dp[0..${W}] with 0`), tr('Sem nenhum item, o melhor valor é 0 para qualquer capacidade.', 'With no item at all, the best value is 0 for any capacity.'), 'update'));
  for (i = 0; i < n; i += 1) {
    const { peso, valor } = itens[i];
    w = null;
    updated = [];
    steps.push(step(KNAP_1D.loopI, tr(`PARA i = ${i}`, `FOR i = ${i}`), peso > W
      ? tr(`Item ${i}: peso ${peso}, valor ${valor}. Ele pesa mais que a mochila inteira (${W}): o laço de w, de ${W} até ${peso}, não roda nenhuma vez.`, `Item ${i}: weight ${peso}, value ${valor}. It weighs more than the whole knapsack (${W}): the w loop, from ${W} down to ${peso}, does not run at all.`)
      : tr(`Item ${i}: peso ${peso}, valor ${valor}. Agora dp guarda o melhor valor com os itens 0..${i - 1}; ao fim desta volta, com os itens 0..${i}.`, `Item ${i}: weight ${peso}, value ${valor}. Now dp keeps the best value with items 0..${i - 1}; at the end of this turn, with items 0..${i}.`), 'reading'));
    for (w = W; w >= peso; w -= 1) {
      incluir = null;
      excluir = null;
      steps.push(step(KNAP_1D.loopW, tr(`PARA w = ${w}`, `FOR w = ${w}`), w === W
        ? tr(`w começa no fim, em ${W}, e desce até ${peso} (abaixo de ${peso} o item não cabe e dp[w] fica como está).`, `w starts at the end, at ${W}, and goes down to ${peso} (below ${peso} the item does not fit and dp[w] stays as it is).`)
        : tr(`w desce para ${w}.`, `w goes down to ${w}.`), 'reading'));
      incluir = valor + dp[w - peso];
      steps.push(step(KNAP_1D.include, tr(`incluir ← ${valor} + dp[${w - peso}] = ${incluir}`, `include ← ${valor} + dp[${w - peso}] = ${incluir}`), tr(`dp[${w - peso}] = ${dp[w - peso]} ainda é o valor sem o item ${i}, porque as posições menores que ${w} ainda não foram atualizadas nesta volta. Por isso o laço anda de trás para frente: o item ${i} não é usado duas vezes.`, `dp[${w - peso}] = ${dp[w - peso]} is still the value without item ${i}, because the positions below ${w} have not been updated in this turn yet. That is why the loop runs from back to front: item ${i} is not used twice.`), 'update', { read: [w - peso] }, {
        calc: calc([tr('incluir = valor[i] + dp[w − peso[i]]', 'include = value[i] + dp[w − weight[i]]'), `= ${valor} + dp[${w} − ${peso}]`, `= ${valor} + ${dp[w - peso]}`, `= ${incluir}`]),
      }));
      excluir = dp[w];
      steps.push(step(KNAP_1D.exclude, tr(`excluir ← dp[${w}] = ${excluir}`, `exclude ← dp[${w}] = ${excluir}`), tr(`Sem o item ${i}, o melhor para capacidade ${w} é o que dp[${w}] já guarda.`, `Without item ${i}, the best for capacity ${w} is what dp[${w}] already keeps.`), 'update', { read: [w] }));
      const before = dp[w];
      dp[w] = Math.max(incluir, excluir);
      updated = [...updated, w];
      updates += 1;
      steps.push(step(KNAP_1D.max, tr(`dp[${w}] ← max(${incluir}, ${excluir}) = ${dp[w]}`, `dp[${w}] ← max(${incluir}, ${excluir}) = ${dp[w]}`), dp[w] !== before
        ? tr(`Colocar o item ${i} melhora a capacidade ${w}: ${before} vira ${dp[w]}.`, `Putting item ${i} in improves capacity ${w}: ${before} becomes ${dp[w]}.`)
        : tr(`O item ${i} não melhora a capacidade ${w}: continua ${dp[w]}.`, `Item ${i} does not improve capacity ${w}: it stays ${dp[w]}.`), 'update', { write: [w] }, {
        calc: calc([`max(${tr('incluir', 'include')}, ${tr('excluir', 'exclude')})`, `= max(${incluir}, ${excluir})`, `= ${dp[w]}`]),
      }));
    }
  }
  i = null;
  w = null;
  incluir = null;
  excluir = null;
  updated = [];
  steps.push(step(KNAP_1D.ret, tr(`Retorna dp[${W}] = ${dp[W]}`, `Returns dp[${W}] = ${dp[W]}`), tr(`O melhor valor é ${dp[W]}, o mesmo da tabela 2D, com O(n · W) de tempo mas só O(W) de memória.`, `The best value is ${dp[W]}, the same as the 2D table, with O(n · W) time but only O(W) memory.`), 'done', { answer: [W] }, {
    output: [`knapDP1D(${tr('peso, valor', 'weight, value')}, ${n}, ${W}) = ${dp[W]}`],
  }));
  return steps;
}

export const BUILDERS = {
  'fib-recursivo': fibRecSteps,
  'fib-top-down': fibMemoSteps,
  'fib-bottom-up': fibBottomSteps,
  'caminhos-recursivo': gridRecSteps,
  'caminhos-bottom-up': gridDpSteps,
  'troco-recursivo': coinRecSteps,
  'troco-top-down': coinTdSteps,
  'troco-bottom-up': coinBuSteps,
  'hastes-recursivo': rodRecSteps,
  'hastes-bottom-up': rodBuSteps,
  'hastes-top-down': rodTdSteps,
  'mochila-recursivo': knapRecSteps,
  'mochila-2d': knap2dSteps,
  'mochila-1d': knap1dSteps,
};
