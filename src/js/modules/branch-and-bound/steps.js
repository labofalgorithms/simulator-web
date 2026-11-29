import { locale, tr } from '../../core/i18n.js';
import { actionPush, actionReturn, createTracer } from '../shared/call-stack-trace.js';
import { fmt } from '../shared/sort-steps.js';
import { vec } from '../dynamic-programming/steps.js';
import {
  COMPARE, KNAP, RATIO, TSP,
} from './pseudocode.js';

// Os passos de cada simulador de Branch and Bound, como num depurador: cada passo é uma linha do pseudocódigo.
// A mochila segue a execução linha a linha dos slides 17 a 148:
// - o primeiro passo é a linha do PROCEDIMENTO, com a chamada Knapsack(0, 0, 0);
// - uma chamada aparece na linha que a faz, e o próximo passo já é o primeiro teste da chamada nova (os slides
//   33, 47 e 88 repetem a linha do PROCEDIMENTO em três das doze chamadas recursivas; as outras nove não);
// - o laço do limite tem um passo por teste do PARA (inclusive o falso, que sai do laço) e um por soma;
// - quando uma chamada volta, o próximo passo é a linha seguinte de quem chamou (a outra chamada ou o
//   FIM PROCEDIMENTO), e o FIM PROCEDIMENTO é um passo.
// A mochila pela razão segue o mesmo estilo. O caixeiro viajante não tem execução nos slides; segue o estilo do
// módulo de Backtracking (sem passo de saída do laço: o fim do laço aparece junto com o fim do procedimento).

// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

const yesNo = (ok) => (ok ? tr('verdadeiro', 'true') : tr('falso', 'false'));
const plural = (count, one, many) => `${count.toLocaleString(locale)} ${count === 1 ? one : many}`;
const callsText = (count) => tr(plural(count, 'chamada', 'chamadas'), plural(count, 'call', 'calls'));
const num = (value) => (value === Infinity ? '∞' : fmt(value));
const listText = (items) => {
  if (!items.length) return tr('nenhum', 'none');
  if (items.length === 1) return String(items[0]);
  return tr(`${items.slice(0, -1).join(', ')} e ${items.at(-1)}`, `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
};
const itemsText = (items) => (items.length
  ? tr(`${items.length === 1 ? 'item' : 'itens'} ${listText(items)}`, `${items.length === 1 ? 'item' : 'items'} ${listText(items)}`)
  : tr('nenhum item', 'no item'));

/** O quadro de contas do passo: as linhas da conta e, num teste, o resultado (verdadeiro ou falso). */
const calc = (lines, verdict = null) => ({ lines: lines.filter(Boolean), verdict });

const back = () => actionReturn(tr('volta', 'back'), tr('Retorna', 'Returns'));

// ---------------------------------------------------------------------------
// Execução recursiva: pilha de chamadas (shared/call-stack-trace.js) e árvore de busca
// ---------------------------------------------------------------------------

/**
 * Rastreador das buscas. Cada chamada vira um quadro da pilha e um nó da árvore (`enter`); `cutNode` põe na árvore
 * um filho podado antes da chamada (o caixeiro poda o candidato sem chamar). `mark` dá o estado do nó (`done`,
 * `cut` inválido, `bound` podado pelo limite, `dead` sem itens), `sub` o texto embaixo do nó (o limite) e `best` o
 * nó da melhor solução até agora. `scene(frame)` devolve o resto da cena e `globals()` as variáveis globais.
 */
function createRun({
  caption, kind, scene, stats, globals,
}) {
  const t = createTracer();
  const nodes = [];
  const states = [];
  const subs = [];
  const stack = [];
  const shape = {
    nodes, caption, kind, width: 1, depth: 1, slot: 40,
  };
  const counters = {
    calls: 0, invalid: 0, bound: 0, leaves: 0,
  };
  let best = null;

  const top = () => stack.at(-1) ?? null;
  const nodeOf = () => top()?.node ?? null;

  function add(line, title, description, tone, extra = {}) {
    const { calc: box = null, ...rest } = extra;
    const frame = top();
    const variables = {};
    if (frame) Object.entries(frame.vars).forEach(([name, value]) => { variables[name] = typeof value === 'number' ? num(value) : value; });
    Object.assign(variables, globals());
    t.add(line, title, description, tone, {
      variables,
      ...rest,
      calc: box,
      scene: {
        tree: {
          shape, states: [...states], subs: [...subs], current: nodeOf(), best,
        },
        ...scene(frame),
      },
      stats: stats(counters, stack.length),
    });
  }

  function node(label, edge) {
    const parent = nodeOf();
    const id = nodes.length;
    nodes.push({
      id, parent, label, edge, depth: parent === null ? 0 : nodes[parent].depth + 1, children: [],
    });
    if (parent !== null) nodes[parent].children.push(id);
    subs.push('');
    return id;
  }

  function enter({
    name, vars, label, edge = '',
  }) {
    const parent = nodeOf();
    const id = node(label, edge);
    if (parent !== null) states[parent] = 'wait';
    states.push('run');
    counters.calls += 1;
    const frame = {
      name, term: '', vars, note: '', result: undefined, node: id,
    };
    t.push(frame);
    stack.push(frame);
    return frame;
  }

  function cutNode(label, edge, sub) {
    const id = node(label, edge);
    states.push('bound');
    subs[id] = sub;
    return id;
  }

  const mark = (frame, state) => { states[frame.node] = state; };
  const sub = (frame, text) => { subs[frame.node] = text; };
  const setBest = (id) => { best = id; };

  function leave() {
    stack.pop();
    t.pop();
    const parent = nodeOf();
    if (parent !== null) states[parent] = 'run';
  }

  function done() {
    let leaf = 0;
    const place = (id) => {
      const item = nodes[id];
      if (!item.children.length) {
        item.x = leaf;
        leaf += 1;
      } else {
        item.children.forEach(place);
        item.x = (nodes[item.children[0]].x + nodes[item.children.at(-1)].x) / 2;
      }
    };
    if (nodes.length) place(0);
    shape.width = Math.max(1, leaf);
    shape.depth = nodes.reduce((max, item) => Math.max(max, item.depth + 1), 1);
    const longest = nodes.reduce((max, item) => Math.max(max, item.label.length), 1);
    const longestSub = subs.reduce((max, text) => Math.max(max, text.length), 0);
    shape.slot = Math.max(40, longest * 7.4 + 22, longestSub * 6 + 14);
    return t.finish();
  }

  return {
    add, enter, cutNode, mark, sub, setBest, leave, done, top, counters, log: t.log,
  };
}

// ---------------------------------------------------------------------------
// Mochila: referências
// ---------------------------------------------------------------------------

/**
 * Os itens na ordem da busca. `ratio` ordena por v/p, do maior para o menor (empate: a ordem original); `orig[i]`
 * é o número do item na lista digitada.
 */
export function orderItems(itens, ratio) {
  const orig = itens.map((_, index) => index);
  if (ratio) orig.sort((a, b) => (itens[b].valor * itens[a].peso - itens[a].valor * itens[b].peso) || a - b);
  return {
    p: orig.map((k) => itens[k].peso), v: orig.map((k) => itens[k].valor), orig,
  };
}

/**
 * A busca da mochila, sem passos. `mode`: `none` (backtracking, só a poda por peso), `simple` (o limite do slide 16,
 * a soma dos valores restantes) ou `ratio` (o limite pela razão, com os itens em ordem de v/p). Devolve o melhor
 * valor, os itens (números da lista digitada) da primeira solução que o alcançou e as contagens.
 */
export function knapSearch(itens, W, mode = 'simple') {
  const { p, v, orig } = orderItems(itens, mode === 'ratio');
  const n = p.length;
  const taken = [];
  let best = 0;
  let bestItems = [];
  const counts = {
    calls: 0, invalid: 0, bound: 0, leaves: 0,
  };
  const solve = (i, peso, valor) => {
    counts.calls += 1;
    if (peso > W) {
      counts.invalid += 1;
      return;
    }
    if (valor > best) {
      best = valor;
      bestItems = taken.map((k) => orig[k]).sort((a, b) => a - b);
    }
    if (i === n) {
      counts.leaves += 1;
      return;
    }
    if (mode === 'simple') {
      let limite = valor;
      for (let j = i; j < n; j += 1) limite += v[j];
      if (limite < best) {
        counts.bound += 1;
        return;
      }
    } else if (mode === 'ratio') {
      // limite = valor + (W − peso) · v[i] / p[i]; a comparação com melhorValor é feita em inteiros.
      if (valor * p[i] + (W - peso) * v[i] < best * p[i]) {
        counts.bound += 1;
        return;
      }
    }
    taken.push(i);
    solve(i + 1, peso + p[i], valor + v[i]);
    taken.pop();
    solve(i + 1, peso, valor);
  };
  solve(0, 0, 0);
  return { best, items: bestItems, ...counts };
}

// ---------------------------------------------------------------------------
// 01 e 02 · Mochila com o limite simples (slide 16) e com o limite pela razão
// ---------------------------------------------------------------------------

function knapRun({ itens, W, ratio }) {
  const { p, v, orig } = orderItems(itens, ratio);
  const n = p.length;
  const L = ratio ? RATIO : KNAP;
  const moved = orig.some((k, index) => k !== index);
  const taken = [];
  let melhor = 0;
  let bestItems = null;
  let sorted = !ratio;
  let started = false;
  let mark = {};

  const ratioText = (k) => fmt(v[k] / p[k]);
  const run = createRun({
    kind: 'knap',
    caption: ratio
      ? tr('Cada nó é uma chamada Knapsack(i, peso, valor), com o limite (≤) embaixo. À esquerda o item i entra, à direita fica de fora.', 'Each node is a call Knapsack(i, weight, value), with the bound (≤) below it. On the left item i goes in, on the right it stays out.')
      : tr('Cada nó é uma chamada Knapsack(i, peso, valor), com o limite (≤) embaixo. À esquerda o item i entra, à direita fica de fora.', 'Each node is a call Knapsack(i, weight, value), with the bound (≤) below it. On the left item i goes in, on the right it stays out.'),
    globals: () => (started ? { melhorValor: num(melhor) } : {}),
    scene: (frame) => {
      const vars = frame?.vars ?? {};
      const { i, j } = vars;
      const pointers = {};
      const point = (index, name) => {
        if (index === undefined || index >= n) return;
        pointers[index] = [...(pointers[index] ?? []), name];
      };
      point(i, 'i');
      const vPointers = { ...pointers };
      if (j !== undefined && j < n) vPointers[j] = [...(vPointers[j] ?? []), 'j'];
      const pastV = [i !== undefined && i >= n ? 'i' : null, j !== undefined && j >= n ? 'j' : null].filter(Boolean).join(', ') || null;
      const pastP = i !== undefined && i >= n ? 'i' : null;
      const inputs = [
        vec('v', sorted ? v : itens.map((item) => item.valor), { pointers: vPointers, past: pastV, read: mark.v ?? [] }),
        vec('p', sorted ? p : itens.map((item) => item.peso), { pointers, past: pastP, read: mark.p ?? [] }),
      ];
      if (ratio) inputs.push(vec('v/p', (sorted ? orig : itens.map((_, k) => k)).map((k) => fmt(itens[k].valor / itens[k].peso)), { pointers, read: mark.ratio ?? [] }));
      if (ratio && moved) inputs.push(vec(tr('item', 'item'), sorted ? orig : itens.map((_, k) => k), { pointers }));
      const scalars = [
        { name: 'W', value: String(W), changed: false },
        { name: 'n', value: String(n), changed: false },
      ];
      if (started) scalars.push({ name: tr('melhorValor', 'bestValue'), value: num(melhor), changed: Boolean(mark.best) });
      if (frame) {
        scalars.push({ name: 'i', value: String(i), changed: false });
        scalars.push({ name: tr('peso', 'weight'), value: String(vars.peso), changed: false });
        scalars.push({ name: tr('valor', 'value'), value: String(vars.valor), changed: false });
        if (vars.limite !== undefined) scalars.push({ name: tr('limite', 'bound'), value: typeof vars.limite === 'number' ? num(vars.limite) : vars.limite, changed: Boolean(mark.limit) });
        if (j !== undefined) scalars.push({ name: 'j', value: String(j), changed: false });
      }
      return { memory: { inputs, scalars } };
    },
    stats: (k, depth) => ({
      [tr('chamadas', 'calls')]: k.calls,
      [tr('podas por peso', 'weight prunings')]: k.invalid,
      [tr('podas por limite', 'bound prunings')]: k.bound,
      [tr('sem itens (i == n)', 'out of items (i == n)')]: k.leaves,
      [tr('profundidade', 'depth')]: depth,
    }),
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  const name = (i, peso, valor) => `Knapsack(${i}, ${peso}, ${valor})`;
  const item = (i) => (moved ? tr(`o item ${i} (item ${orig[i]} da lista)`, `item ${i} (item ${orig[i]} of the list)`) : tr(`o item ${i}`, `item ${i}`));
  const backNote = (callee) => tr(`${callee} voltou. `, `${callee} came back. `);

  const solve = (i, peso, valor, edge) => {
    const frame = run.enter({
      name: name(i, peso, valor), vars: { i, peso, valor }, label: `(${i},${peso},${valor})`, edge,
    });
    if (run.counters.calls === 1) {
      started = true;
      step(L.head, tr(`Chamada ${name(i, peso, valor)}`, `Call ${name(i, peso, valor)}`), tr(`melhorValor começa em 0. A busca decide item por item: pegar (se couber) ou não pegar, como no backtracking. A diferença é o limite: antes de descer por um ramo, a busca estima o máximo que ele ainda pode valer e, se nem isso supera melhorValor, o ramo é podado.`, `bestValue starts at 0. The search decides item by item: take it (if it fits) or not, as in backtracking. The difference is the bound: before going down a branch, the search estimates the most it can still be worth and, if not even that beats bestValue, the branch is pruned.`), 'neutral', { action: actionPush(name(i, peso, valor)) });
    }

    const over = peso > W;
    step(L.over, tr(`SE peso > W: ${yesNo(over)}`, `IF weight > W: ${yesNo(over)}`), over
      ? tr(`O peso ${peso} passou da capacidade ${W}: esta combinação é inválida.`, `The weight ${peso} is over the capacity ${W}: this combination is invalid.`)
      : tr(`O peso ${peso} cabe na mochila de capacidade ${W}.`, `The weight ${peso} fits in the knapsack of capacity ${W}.`), 'comparison', {
      calc: calc([tr('peso > W', 'weight > W'), `${peso} > ${W}`], over),
    }, { p: [] });
    if (over) {
      run.counters.invalid += 1;
      run.mark(frame, 'cut');
      step(L.overRet, tr('RETORNE (inválido)', 'RETURN (invalid)'), tr(`O peso atual estoura a capacidade: ${name(i, peso, valor)} volta sem olhar mais nada. Esta é a poda que o backtracking já fazia: cortar o que viola a restrição.`, `The current weight goes over the capacity: ${name(i, peso, valor)} goes back without looking at anything else. This is the pruning backtracking already did: cutting what breaks the constraint.`), 'warning', { action: back() });
      run.leave();
      return;
    }

    const better = valor > melhor;
    step(L.better, tr(`SE valor > melhorValor: ${yesNo(better)}`, `IF value > bestValue: ${yesNo(better)}`), better
      ? tr(`O valor ${valor} supera o melhor encontrado até agora (${num(melhor)}).`, `The value ${valor} beats the best found so far (${num(melhor)}).`)
      : tr(`O valor ${valor} não supera o melhor encontrado até agora (${num(melhor)}).`, `The value ${valor} does not beat the best found so far (${num(melhor)}).`), 'comparison', {
      calc: calc([tr('valor > melhorValor', 'value > bestValue'), `${valor} > ${num(melhor)}`], better),
    });
    if (better) {
      melhor = valor;
      bestItems = taken.map((k) => orig[k]).sort((a, b) => a - b);
      run.setBest(frame.node);
      step(L.update, tr(`melhorValor ← ${valor}`, `bestValue ← ${valor}`), tr(`A mochila atual (${itemsText(bestItems)}, peso ${peso}) é a melhor solução até agora. Qualquer ramo que não possa passar de ${valor} será podado.`, `The current knapsack (${itemsText(bestItems)}, weight ${peso}) is the best solution so far. Any branch that cannot go over ${valor} will be pruned.`), 'found', {}, { best: true });
    }

    const end = i === n;
    step(L.end, tr(`SE i == n: ${yesNo(end)}`, `IF i == n: ${yesNo(end)}`), end
      ? tr(`Os ${n} itens já foram decididos.`, `All ${n} items have been decided.`)
      : tr(`Ainda há itens a decidir: o próximo é ${item(i)}.`, `There are still items to decide: the next one is ${item(i)}.`), 'comparison', {
      calc: calc(['i == n', `${i} == ${n}`], end),
    });
    if (end) {
      run.counters.leaves += 1;
      run.mark(frame, 'dead');
      step(L.endRet, tr('RETORNE', 'RETURN'), tr(`Não temos mais itens: ${name(i, peso, valor)} volta.`, `There are no more items: ${name(i, peso, valor)} goes back.`), 'neutral', { action: back() });
      run.leave();
      return;
    }

    let limite;
    let prune;
    if (ratio) {
      limite = valor + ((W - peso) * v[i]) / p[i];
      prune = valor * p[i] + (W - peso) * v[i] < melhor * p[i];
      frame.vars.limite = limite;
      run.sub(frame, `≤${num(limite)}`);
      step(L.bound, tr(`limite ← ${num(limite)}`, `bound ← ${num(limite)}`), tr(`Sobram ${W - peso} de espaço. Como os itens estão em ordem de v/p, nenhum item que falta rende mais que ${ratioText(i)} por unidade de peso (a razão de ${item(i)}): mesmo enchendo todo o espaço com essa razão, o ramo não passa de ${num(limite)}.`, `There are ${W - peso} units of room left. Since the items are in order of v/p, no remaining item yields more than ${ratioText(i)} per unit of weight (the ratio of ${item(i)}): even filling all the room at that ratio, the branch cannot go over ${num(limite)}.`), 'update', {
        calc: calc([tr('limite = valor + (W − peso) × v[i] / p[i]', 'bound = value + (W − weight) × v[i] / p[i]'), `= ${valor} + (${W} − ${peso}) × ${v[i]} / ${p[i]}`, `= ${valor} + ${W - peso} × ${ratioText(i)}`, `= ${num(limite)}`]),
      }, {
        limit: true, v: [i], p: [i], ratio: [i],
      });
    } else {
      limite = valor;
      frame.vars.limite = limite;
      step(L.start, tr(`limite ← ${valor}`, `bound ← ${valor}`), tr(`O limite otimista começa no valor atual e vai somar os valores de todos os itens que faltam (de ${i} até ${n - 1}), como se todos coubessem.`, `The optimistic bound starts at the current value and will add the values of every item left (from ${i} to ${n - 1}), as if they all fit.`), 'update', {}, { limit: true });
      for (let j = i; j < n; j += 1) {
        frame.vars.j = j;
        step(L.loop, tr(`PARA j: j = ${j} ≤ ${n - 1}`, `FOR j: j = ${j} ≤ ${n - 1}`), tr(`j = ${j} ainda está no laço (j ≤ n − 1 = ${n - 1}).`, `j = ${j} is still in the loop (j ≤ n − 1 = ${n - 1}).`), 'comparison', {
          calc: calc(['j <= n-1', `${j} <= ${n - 1}`], true),
        }, { v: [j] });
        const old = limite;
        limite += v[j];
        frame.vars.limite = limite;
        step(L.add, tr(`limite ← ${old} + ${v[j]} = ${limite}`, `bound ← ${old} + ${v[j]} = ${limite}`), tr(`Soma v[${j}] = ${v[j]} ao limite.`, `Adds v[${j}] = ${v[j]} to the bound.`), 'update', {
          calc: calc([tr('limite ← limite + v[j]', 'bound ← bound + v[j]'), `= ${old} + ${v[j]}`, `= ${limite}`]),
        }, { v: [j], limit: true });
      }
      frame.vars.j = n;
      step(L.loop, tr(`PARA j: j = ${n} > ${n - 1}, fim do laço`, `FOR j: j = ${n} > ${n - 1}, end of the loop`), tr(`O laço terminou: mesmo pegando tudo o que falta, este ramo não passa de ${limite}.`, `The loop is over: even taking everything left, this branch cannot go over ${limite}.`), 'comparison', {
        calc: calc(['j <= n-1', `${n} <= ${n - 1}`], false),
      });
      delete frame.vars.j;
      run.sub(frame, `≤${limite}`);
      prune = limite < melhor;
    }

    step(L.prune, tr(`SE limite < melhorValor: ${yesNo(prune)}`, `IF bound < bestValue: ${yesNo(prune)}`), prune
      ? tr(`Nem no melhor caso este ramo chega a ${num(melhor)}: o máximo possível é ${num(limite)}.`, `Not even in the best case does this branch reach ${num(melhor)}: the most it can get is ${num(limite)}.`)
      : tr(`O ramo ainda pode chegar a ${num(limite)} ≥ ${num(melhor)}: vale a pena descer.`, `The branch can still reach ${num(limite)} ≥ ${num(melhor)}: it is worth going down.`), 'comparison', {
      calc: calc([tr('limite < melhorValor', 'bound < bestValue'), `${num(limite)} < ${num(melhor)}`], prune),
    });
    if (prune) {
      run.counters.bound += 1;
      run.mark(frame, 'bound');
      step(L.pruneRet, tr('RETORNE (poda por limite)', 'RETURN (bound pruning)'), tr(`Não tem como melhorar: ${name(i, peso, valor)} volta sem testar os itens que faltam. O ramo é válido (cabe na mochila), mas não é promissor; esta é a poda que o backtracking não faz.`, `There is no way to improve: ${name(i, peso, valor)} goes back without testing the items left. The branch is valid (it fits in the knapsack), but not promising; this is the pruning backtracking does not do.`), 'warning', { action: back() });
      run.leave();
      return;
    }

    const takeName = name(i + 1, peso + p[i], valor + v[i]);
    step(L.take, tr(`Chama ${takeName}`, `Calls ${takeName}`), tr(`Primeira escolha: pegar ${item(i)} (peso ${p[i]}, valor ${v[i]}) e tentar o próximo item. ${name(i, peso, valor)} espera na pilha.`, `First choice: take ${item(i)} (weight ${p[i]}, value ${v[i]}) and try the next item. ${name(i, peso, valor)} waits on the stack.`), 'reading', {
      action: actionPush(takeName),
      calc: calc([tr('os argumentos da chamada', 'the arguments of the call'), `i = ${i} + 1 = ${i + 1}`, `${tr('peso', 'weight')} = ${peso} + ${p[i]} = ${peso + p[i]}`, `${tr('valor', 'value')} = ${valor} + ${v[i]} = ${valor + v[i]}`]),
    }, { v: [i], p: [i] });
    taken.push(i);
    solve(i + 1, peso + p[i], valor + v[i], tr(`pega ${i}`, `take ${i}`));
    taken.pop();

    const skipName = name(i + 1, peso, valor);
    step(L.skip, tr(`Chama ${skipName}`, `Calls ${skipName}`), backNote(takeName) + tr(`Segunda escolha: não pegar ${item(i)} e tentar o próximo item, com o mesmo peso e o mesmo valor.`, `Second choice: do not take ${item(i)} and try the next item, with the same weight and the same value.`), 'reading', {
      action: actionPush(skipName),
      calc: calc([tr('os argumentos da chamada', 'the arguments of the call'), `i = ${i} + 1 = ${i + 1}`, `${tr('peso', 'weight')} = ${peso}`, `${tr('valor', 'value')} = ${valor}`]),
    });
    solve(i + 1, peso, valor, tr(`não ${i}`, `skip ${i}`));

    run.mark(frame, 'done');
    step(L.done, tr(`Fim de ${name(i, peso, valor)}`, `End of ${name(i, peso, valor)}`), backNote(skipName) + tr(`As duas escolhas para ${item(i)} foram testadas: ${name(i, peso, valor)} volta para quem chamou.`, `Both choices for ${item(i)} were tested: ${name(i, peso, valor)} goes back to its caller.`), 'neutral', { action: back() });
    run.leave();
  };

  if (ratio) {
    step(RATIO.sort, tr('Ordena os itens por v/p', 'Sorts the items by v/p'), moved
      ? tr(`Os itens passam a ficar do que rende mais por unidade de peso para o que rende menos (a linha "item" guarda o número de cada um na lista). Assim, a razão do item i é a maior entre os que faltam, e o limite fica simples de calcular.`, `The items are now ordered from the one that yields the most per unit of weight to the one that yields the least (the "item" row keeps each one's number in the list). This way, the ratio of item i is the largest among those left, and the bound is easy to compute.`)
      : tr(`Os itens já estão do que rende mais por unidade de peso para o que rende menos: a ordem não muda. Assim, a razão do item i é a maior entre os que faltam, e o limite fica simples de calcular.`, `The items are already ordered from the one that yields the most per unit of weight to the one that yields the least: the order does not change. This way, the ratio of item i is the largest among those left, and the bound is easy to compute.`), 'update', {}, { ratio: itens.map((_, k) => k) });
    sorted = true;
    started = true;
    step(RATIO.init, tr('melhorValor ← 0', 'bestValue ← 0'), tr('Nenhuma solução ainda: o melhor valor começa em 0.', 'No solution yet: the best value starts at 0.'), 'update', {}, { best: true });
  }
  solve(0, 0, 0, '');

  const { calls, invalid, bound } = run.counters;
  run.log.push(tr(`Melhor valor: ${melhor}`, `Best value: ${melhor}`));
  run.log.push(tr(`Itens escolhidos: ${bestItems?.length ? listText(bestItems) : 'nenhum'}`, `Chosen items: ${bestItems?.length ? listText(bestItems) : 'none'}`));
  const none = knapSearch(itens, W, 'none').calls;
  const other = knapSearch(itens, W, ratio ? 'simple' : 'ratio').calls;
  const compare = ratio
    ? tr(` Com os mesmos itens, o limite simples (a soma dos valores restantes) faz ${callsText(other)}, e o backtracking sem limite, ${callsText(none)}.`, ` With the same items, the simple bound (the sum of the remaining values) makes ${callsText(other)}, and backtracking with no bound, ${callsText(none)}.`)
    : tr(` Sem o limite (só com a poda por peso, como no backtracking) seriam ${callsText(none)}; com o limite pela razão v/p, ${callsText(other)}.`, ` Without the bound (only the weight pruning, as in backtracking) there would be ${callsText(none)}; with the ratio bound v/p, ${callsText(other)}.`);
  run.add(-1, tr(`Melhor valor: ${melhor}`, `Best value: ${melhor}`), tr(`A pilha esvaziou: o maior valor que cabe na mochila de capacidade ${W} é ${melhor}, com ${itemsText(bestItems ?? [])}. Foram ${callsText(calls)}, ${plural(invalid, 'poda', 'podas')} por peso e ${plural(bound, 'poda', 'podas')} por limite.`, `The stack is empty: the largest value that fits in the knapsack of capacity ${W} is ${melhor}, with ${itemsText(bestItems ?? [])}. There were ${callsText(calls)}, ${plural(invalid, 'weight pruning', 'weight prunings')} and ${plural(bound, 'bound pruning', 'bound prunings')}.`) + compare, 'done');
  return run.done();
}

// ---------------------------------------------------------------------------
// 03 · Comparação: backtracking, limite simples e limite pela razão
// ---------------------------------------------------------------------------

export const VERSIONS = [
  { mode: 'none', name: () => tr('backtracking (sem limite)', 'backtracking (no bound)') },
  { mode: 'simple', name: () => tr('limite simples', 'simple bound') },
  { mode: 'ratio', name: () => tr('limite pela razão v/p', 'ratio bound v/p') },
];

/** Uma linha da comparação para cada versão. */
export const compareRows = (itens, W) => VERSIONS.map(({ mode, name }) => ({ mode, name: name(), ...knapSearch(itens, W, mode) }));

function compareSteps({ itens, W }) {
  const rows = compareRows(itens, W);
  const n = itens.length;
  const full = 2 ** (n + 1) - 1;
  const scene = (shown, current = shown - 1) => ({
    compare: {
      rows, shown, current, full,
    },
  });
  const S = (line, title, description, tone, extra = {}) => ({
    line, title, description, tone, variables: {}, output: [], ...extra,
  });
  const output = [];
  const steps = [
    S(COMPARE.loop, tr('Três versões da mesma busca', 'Three versions of the same search'), tr(`Os mesmos ${n} itens e a mesma mochila (W = ${W}), com três podas diferentes. Todas acham o mesmo melhor valor; o que muda é quantas chamadas cada uma faz. Sem poda nenhuma, a árvore teria ${callsText(full)} (2ⁿ⁺¹ − 1).`, `The same ${n} items and the same knapsack (W = ${W}), with three different prunings. They all find the same best value; what changes is how many calls each one makes. With no pruning at all, the tree would have ${callsText(full)} (2ⁿ⁺¹ − 1).`), 'neutral', {
      scene: scene(0, -1), variables: { W, n },
    }),
  ];
  const texts = {
    none: (row) => tr(`O backtracking só corta o que é inválido (peso > W): fez ${callsText(row.calls)}, com ${plural(row.invalid, 'poda', 'podas')} por peso. Ele visita todas as combinações que cabem, mesmo as que não têm chance de ganhar.`, `Backtracking only cuts what is invalid (weight > W): it made ${callsText(row.calls)}, with ${plural(row.invalid, 'weight pruning', 'weight prunings')}. It visits every combination that fits, even those with no chance of winning.`),
    simple: (row) => tr(`O limite simples soma os valores de todos os itens que faltam: ${callsText(row.calls)}, ${plural(row.bound, 'poda', 'podas')} por limite. É um limite fácil, mas folgado (supõe que tudo cabe).`, `The simple bound adds the values of every item left: ${callsText(row.calls)}, ${plural(row.bound, 'bound pruning', 'bound prunings')}. It is an easy bound, but a loose one (it assumes everything fits).`),
    ratio: (row) => tr(`O limite pela razão enche o espaço que sobra com a melhor razão v/p: ${callsText(row.calls)}, ${plural(row.bound, 'poda', 'podas')} por limite. Um limite mais apertado poda mais cedo.`, `The ratio bound fills the room left with the best ratio v/p: ${callsText(row.calls)}, ${plural(row.bound, 'bound pruning', 'bound prunings')}. A tighter bound prunes earlier.`),
  };
  rows.forEach((row, index) => {
    output.push(`${row.name}: ${callsText(row.calls)}, ${tr('melhorValor', 'bestValue')} = ${row.best}`);
    steps.push(S(COMPARE.print, `${row.name}: ${callsText(row.calls)}`, texts[row.mode](row), index ? 'success' : 'warning', {
      scene: scene(index + 1), variables: { 'versão': row.name, chamadas: row.calls, melhorValor: row.best }, output: [...output],
    }));
  });
  const [none, simple, ratio] = rows;
  const winner = ratio.calls < simple.calls
    ? tr(' Aqui o limite pela razão, que leva em conta o espaço livre, podou mais cedo.', ' Here the ratio bound, which takes the free room into account, pruned earlier.')
    : ratio.calls > simple.calls
      ? tr(' Aqui o limite simples ganhou: quando sobra espaço e os itens que faltam são poucos, encher todo o espaço com a melhor razão promete mais que a soma deles. Nenhum dos dois limites é sempre o menor; o da mochila fracionária (os itens inteiros por ordem de v/p e uma fração do próximo) nunca é maior que nenhum deles.', ' Here the simple bound won: when there is room left and few items remain, filling all the room at the best ratio promises more than their sum. Neither bound is always the smaller one; the fractional knapsack bound (whole items in order of v/p and a fraction of the next) is never larger than either.')
      : tr(' Aqui os dois limites fizeram o mesmo número de chamadas.', ' Here both bounds made the same number of calls.');
  steps.push(S(-1, tr(`Melhor valor: ${ratio.best}`, `Best value: ${ratio.best}`), tr(`As três versões acham o mesmo melhor valor, ${ratio.best} (${itemsText(ratio.items)}): um limite correto nunca corta a solução ótima, só ramos que não podem superá-la. Foram ${callsText(none.calls)} no backtracking, ${callsText(simple.calls)} com o limite simples e ${callsText(ratio.calls)} com o limite pela razão.`, `All three versions find the same best value, ${ratio.best} (${itemsText(ratio.items)}): a correct bound never cuts the optimal solution, only branches that cannot beat it. There were ${callsText(none.calls)} with backtracking, ${callsText(simple.calls)} with the simple bound and ${callsText(ratio.calls)} with the ratio bound.`) + winner, 'done', {
    scene: scene(rows.length, -1), variables: { W, n }, output: [...output],
  }));
  return steps;
}

// ---------------------------------------------------------------------------
// Caixeiro viajante: referências
// ---------------------------------------------------------------------------

/** Os nomes dos pontos: S (o depósito) e os clientes A, B, C... */
export const pointNames = (count) => ['S', ...Array.from({ length: count - 1 }, (_, k) => String.fromCharCode(65 + k))];

/**
 * A estimativa mínima do slide 155 para ir de c até o fim da rota: a menor distância de c até um cliente ainda
 * não visitado (sem contar c) mais a menor distância de um desses clientes até S; se c é o último, dist[c][S].
 * Devolve o valor e os pontos usados (para o quadro de contas).
 */
export function minimumEstimate(dist, c, visited) {
  const left = dist.map((_, k) => k).filter((k) => k !== 0 && k !== c && !visited.has(k));
  if (!left.length) return { value: dist[c][0], left, to: null, from: null };
  const to = left.reduce((a, b) => (dist[c][b] < dist[c][a] ? b : a));
  const from = left.reduce((a, b) => (dist[b][0] < dist[a][0] ? b : a));
  return {
    value: dist[c][to] + dist[from][0], left, to, from,
  };
}

/** A busca do caixeiro, sem passos: o melhor custo, a melhor rota e as contagens. */
export function tspSearch(dist) {
  const m = dist.length;
  const visited = new Set();
  const route = [0];
  let best = Infinity;
  let bestRoute = null;
  const counts = { calls: 0, cuts: 0, routes: 0 };
  const search = (r, custo) => {
    counts.calls += 1;
    if (visited.size === m - 1) {
      counts.routes += 1;
      const total = custo + dist[r][0];
      if (total < best) {
        best = total;
        bestRoute = [...route, 0];
      }
      return;
    }
    for (let c = 1; c < m; c += 1) {
      if (visited.has(c)) continue;
      const novo = custo + dist[r][c];
      const limite = novo + minimumEstimate(dist, c, visited).value;
      if (limite < best) {
        visited.add(c);
        route.push(c);
        search(c, novo);
        route.pop();
        visited.delete(c);
      } else {
        counts.cuts += 1;
      }
    }
  };
  search(0, 0);
  return {
    best, route: bestRoute, ...counts, nodes: counts.calls + counts.cuts,
  };
}

const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

// ---------------------------------------------------------------------------
// 04 · Caixeiro viajante (exercício 2)
// ---------------------------------------------------------------------------

function tspSteps({ dist }) {
  const m = dist.length;
  const names = pointNames(m);
  const visited = new Set();
  const route = [0];
  let best = Infinity;
  let bestRoute = null;
  let started = false;
  let routes = 0;
  let mark = {};
  const routeText = (list) => list.map((k) => names[k]).join(' → ');
  const setText = (set) => `{${[...set].sort((a, b) => a - b).map((k) => names[k]).join(', ')}}`;
  const run = createRun({
    kind: 'tsp',
    caption: tr('Cada nó é uma chamada busca, com o ponto r e o custo até ele; embaixo, o limite (≥) com que foi aceito. Em vermelho, clientes podados pelo limite, sem chamada.', 'Each node is a call search, with the point r and the cost up to it; below, the bound (≥) it was accepted with. In red, clients pruned by the bound, with no call.'),
    globals: () => (started ? { melhorCusto: num(best) } : {}),
    scene: (frame) => {
      const vars = frame?.vars ?? {};
      return {
        graph: {
          names,
          dist,
          route: [...route],
          visited: [...visited],
          current: frame ? frame.r : null,
          cand: mark.cand ?? null,
          closing: Boolean(mark.closing),
          best: bestRoute ? [...bestRoute] : null,
          bestCost: best,
          read: mark.read ?? [],
          lowRead: mark.low ?? [],
        },
        tspMemory: {
          scalars: [
            ...(started ? [{ name: tr('melhorCusto', 'bestCost'), value: num(best), changed: Boolean(mark.best) }] : []),
            ...(frame ? [{ name: tr('custo', 'cost'), value: String(vars.custo), changed: false }] : []),
            ...(vars.c !== undefined ? [{ name: 'c', value: vars.c, changed: false }] : []),
            ...(vars.novoCusto !== undefined ? [{ name: tr('novoCusto', 'newCost'), value: String(vars.novoCusto), changed: Boolean(mark.newCost) }] : []),
            ...(vars.limite !== undefined ? [{ name: tr('limite', 'bound'), value: String(vars.limite), changed: Boolean(mark.limit) }] : []),
            ...(vars.custoTotal !== undefined ? [{ name: tr('custoTotal', 'totalCost'), value: String(vars.custoTotal), changed: Boolean(mark.total) }] : []),
          ],
        },
      };
    },
    stats: (k, depth) => ({
      [tr('chamadas', 'calls')]: k.calls,
      [tr('rotas completas', 'complete routes')]: routes,
      [tr('podas por limite', 'bound prunings')]: k.bound,
      [tr('profundidade', 'depth')]: depth,
    }),
  });
  const step = (line, title, description, tone, extra = {}, marks = {}) => {
    mark = marks;
    run.add(line, title, description, tone, extra);
    mark = {};
  };
  // visitados é um só conjunto, compartilhado por todas as chamadas: cada quadro da pilha mostra o conjunto atual.
  const frames = [];
  const syncVisited = () => frames.forEach((frame) => { frame.vars.visitados = setText(visited); });
  const callName = (r, custo) => tr(`busca(${names[r]}, ${setText(visited)}, ${custo})`, `search(${names[r]}, ${setText(visited)}, ${custo})`);
  const d = (a, b) => `dist[${names[a]}][${names[b]}]`;

  const search = (r, custo, edge, accepted) => {
    const name = callName(r, custo);
    const frame = run.enter({
      name, vars: { r: names[r], visitados: setText(visited), custo }, label: `${names[r]} ${custo}`, edge,
    });
    frame.r = r;
    frames.push(frame);
    if (accepted !== null) run.sub(frame, `≥${accepted}`);
    if (run.counters.calls === 1) {
      step(TSP.head, tr(`Chamada ${name}`, `Call ${name}`), tr(`A rota sai do depósito S, visita cada um dos ${m - 1} clientes uma vez e volta para S. melhorCusto começa em ∞ (nenhuma rota ainda). A cada cliente candidato, a busca calcula um limite inferior: o custo até ele mais uma estimativa mínima do que falta. Se nem esse mínimo fica abaixo de melhorCusto, o cliente é podado.`, `The route leaves the depot S, visits each of the ${m - 1} clients once and comes back to S. bestCost starts at ∞ (no route yet). For each candidate client, the search computes a lower bound: the cost up to it plus a minimum estimate of what is left. If not even that minimum is below bestCost, the client is pruned.`), 'neutral', { action: actionPush(name) });
    }
    const all = visited.size === m - 1;
    const left = names.filter((_, k) => k && !visited.has(k));
    step(TSP.all, tr(`SE todos os clientes foram visitados: ${yesNo(all)}`, `IF every client has been visited: ${yesNo(all)}`), all
      ? tr(`Os ${m - 1} clientes estão na rota: falta só voltar para S.`, `All ${m - 1} clients are on the route: it only has to go back to S.`)
      : tr(`Ainda falta${left.length === 1 ? '' : 'm'} ${listText(left)}.`, `${listText(left)} still ${left.length === 1 ? 'has' : 'have'} to be visited.`), 'comparison', {
      calc: calc([tr('visitados', 'visited'), `${setText(visited)}: ${visited.size} ${tr('de', 'of')} ${m - 1}`], all),
    });
    if (all) {
      routes += 1;
      const total = custo + dist[r][0];
      frame.vars.custoTotal = total;
      run.sub(frame, `=${total}`);
      step(TSP.total, tr(`custoTotal ← ${custo} + ${dist[r][0]} = ${total}`, `totalCost ← ${custo} + ${dist[r][0]} = ${total}`), tr(`Fechando a rota ${routeText([...route, 0])}: o custo até ${names[r]} mais a volta para S.`, `Closing the route ${routeText([...route, 0])}: the cost up to ${names[r]} plus the way back to S.`), 'update', {
        calc: calc([tr('custoTotal = custo + dist[r][S]', 'totalCost = cost + dist[r][S]'), `= ${custo} + ${d(r, 0)}`, `= ${custo} + ${dist[r][0]}`, `= ${total}`]),
      }, { closing: true, read: [[r, 0]], total: true });
      const better = total < best;
      step(TSP.better, tr(`SE custoTotal < melhorCusto: ${yesNo(better)}`, `IF totalCost < bestCost: ${yesNo(better)}`), better
        ? tr(`${total} é menor que ${num(best)}: esta é a melhor rota até agora.`, `${total} is less than ${num(best)}: this is the best route so far.`)
        : tr(`${total} não é menor que ${num(best)}: a melhor rota continua a mesma.`, `${total} is not less than ${num(best)}: the best route stays the same.`), 'comparison', {
        calc: calc([tr('custoTotal < melhorCusto', 'totalCost < bestCost'), `${total} < ${num(best)}`], better),
      }, { closing: true });
      if (better) {
        best = total;
        run.setBest(frame.node);
        step(TSP.update, tr(`melhorCusto ← ${total}`, `bestCost ← ${total}`), tr(`A partir de agora, todo cliente cujo limite não fique abaixo de ${total} é podado.`, `From now on, every client whose bound is not below ${total} is pruned.`), 'found', {}, { closing: true, best: true });
        bestRoute = [...route, 0];
        run.log.push(tr(`Nova melhor rota: ${routeText(bestRoute)} (${total})`, `New best route: ${routeText(bestRoute)} (${total})`));
        step(TSP.route, tr(`melhorRota ← ${routeText(bestRoute)}`, `bestRoute ← ${routeText(bestRoute)}`), tr(`A rota atual é guardada como a melhor, e vai para o console.`, `The current route is kept as the best one, and goes to the console.`), 'found');
      }
      run.mark(frame, 'done');
      step(TSP.ret, tr('RETORNE', 'RETURN'), tr(`${name} volta para quem chamou, que vai tentar os outros clientes.`, `${name} goes back to its caller, which will try the other clients.`), 'neutral', { action: back() });
      frames.pop();
      run.leave();
      return;
    }

    let any = false;
    for (let c = 1; c < m; c += 1) {
      if (visited.has(c)) continue;
      ['novoCusto', 'limite'].forEach((key) => { delete frame.vars[key]; });
      frame.vars.c = names[c];
      const others = names.filter((_, k) => k && k !== c && !visited.has(k));
      step(TSP.loop, tr(`Cliente c = ${names[c]}`, `Client c = ${names[c]}`), tr(`${names[c]} ainda não foi visitado: a busca considera ir de ${names[r]} para ${names[c]}.`, `${names[c]} has not been visited yet: the search considers going from ${names[r]} to ${names[c]}.`), 'reading', {}, { cand: c });
      const novo = custo + dist[r][c];
      frame.vars.novoCusto = novo;
      step(TSP.cost, tr(`novoCusto ← ${custo} + ${dist[r][c]} = ${novo}`, `newCost ← ${custo} + ${dist[r][c]} = ${novo}`), tr(`O custo da rota até ${names[c]}: o que já foi percorrido mais a distância de ${names[r]} até ${names[c]}.`, `The cost of the route up to ${names[c]}: what has been traveled plus the distance from ${names[r]} to ${names[c]}.`), 'update', {
        calc: calc([tr('novoCusto = custo + dist[r][c]', 'newCost = cost + dist[r][c]'), `= ${custo} + ${d(r, c)}`, `= ${custo} + ${dist[r][c]}`, `= ${novo}`]),
      }, { cand: c, read: [[r, c]], newCost: true });
      const est = minimumEstimate(dist, c, visited);
      const limite = novo + est.value;
      frame.vars.limite = limite;
      const estLines = est.to === null
        ? [tr(`${names[c]} é o último cliente: só falta voltar`, `${names[c]} is the last client: only the way back is left`), `${d(c, 0)} = ${dist[c][0]}`]
        : [tr(`ainda não visitados (sem ${names[c]}): ${listText(others)}`, `not visited yet (without ${names[c]}): ${listText(others)}`), tr(`menor ${d(c, est.to)} = ${dist[c][est.to]}`, `shortest ${d(c, est.to)} = ${dist[c][est.to]}`), tr(`menor ${d(est.from, 0)} = ${dist[est.from][0]}`, `shortest ${d(est.from, 0)} = ${dist[est.from][0]}`)];
      step(TSP.bound, tr(`limite ← ${novo} + ${est.value} = ${limite}`, `bound ← ${novo} + ${est.value} = ${limite}`), est.to === null
        ? tr(`${names[c]} é o último cliente: a estimativa é a volta exata para S (${dist[c][0]}), e o limite é o custo da rota inteira, ${limite}.`, `${names[c]} is the last client: the estimate is the exact way back to S (${dist[c][0]}), and the bound is the cost of the whole route, ${limite}.`)
        : tr(`Depois de ${names[c]}, a rota ainda precisa sair de ${names[c]} para um cliente não visitado (no mínimo ${dist[c][est.to]}) e, no fim, chegar em S vindo de um deles (no mínimo ${dist[est.from][0]}). Qualquer rota por este ramo custa pelo menos ${limite}.`, `After ${names[c]}, the route still has to leave ${names[c]} for a client not visited (at least ${dist[c][est.to]}) and, at the end, reach S from one of them (at least ${dist[est.from][0]}). Any route down this branch costs at least ${limite}.`), 'update', {
        calc: calc([tr('limite = novoCusto + estimativaMinima', 'bound = newCost + minimumEstimate'), ...estLines, `= ${novo} + ${est.value} = ${limite}`]),
      }, {
        cand: c, read: est.to === null ? [[c, 0]] : [], low: est.to === null ? [] : [[c, est.to], [est.from, 0]], limit: true,
      });
      const ok = limite < best;
      step(TSP.test, tr(`SE limite < melhorCusto: ${yesNo(ok)}`, `IF bound < bestCost: ${yesNo(ok)}`), ok
        ? tr(`${limite} < ${num(best)}: o ramo ainda pode dar uma rota melhor. A busca vai até ${names[c]}.`, `${limite} < ${num(best)}: the branch can still give a better route. The search goes to ${names[c]}.`)
        : tr(`Toda rota por ${names[c]} custa pelo menos ${limite}, e já temos uma de ${num(best)}: ${names[c]} é podado, sem chamada.`, `Every route through ${names[c]} costs at least ${limite}, and we already have one of ${num(best)}: ${names[c]} is pruned, with no call.`), 'comparison', {
        calc: calc([tr('limite < melhorCusto', 'bound < bestCost'), `${limite} < ${num(best)}`], ok),
      }, { cand: c });
      if (!ok) {
        run.counters.bound += 1;
        run.cutNode(`${names[c]} ✕`, `+${dist[r][c]}`, `≥${limite}`);
        continue;
      }
      any = true;
      visited.add(c);
      route.push(c);
      syncVisited();
      step(TSP.mark, tr(`Marca ${names[c]} como visitado`, `Marks ${names[c]} as visited`), tr(`${names[c]} entra na rota atual: ${routeText(route)}.`, `${names[c]} joins the current route: ${routeText(route)}.`), 'insert', {}, { read: [[r, c]] });
      const next = callName(c, novo);
      step(TSP.call, tr(`Chama ${next}`, `Calls ${next}`), tr(`A busca continua a partir de ${names[c]}, com custo ${novo}. ${name} espera na pilha.`, `The search goes on from ${names[c]}, with cost ${novo}. ${name} waits on the stack.`), 'reading', { action: actionPush(next) });
      search(c, novo, `+${dist[r][c]}`, limite);
      visited.delete(c);
      route.pop();
      syncVisited();
      step(TSP.unmark, tr(`Desmarca ${names[c]}`, `Unmarks ${names[c]}`), tr(`${next} voltou. ${names[c]} sai da rota, que volta a ser ${routeText(route)}, e a busca tenta o próximo cliente (o backtrack).`, `${next} came back. ${names[c]} leaves the route, which goes back to ${routeText(route)}, and the search tries the next client (the backtrack).`), 'remove');
    }
    ['c', 'novoCusto', 'limite'].forEach((key) => { delete frame.vars[key]; });
    run.mark(frame, 'done');
    step(TSP.done, tr(`Fim de ${name}`, `End of ${name}`), any
      ? tr(`Todos os clientes não visitados foram testados a partir de ${names[r]}: ${name} volta para quem chamou.`, `Every client not visited was tested from ${names[r]}: ${name} goes back to its caller.`)
      : tr(`Todos os clientes que faltavam foram podados pelo limite: nada por aqui supera ${num(best)}. ${name} volta.`, `Every client left was pruned by the bound: nothing here beats ${num(best)}. ${name} goes back.`), 'neutral', { action: back() });
    frames.pop();
    run.leave();
  };

  started = true;
  search(0, 0, '', null);
  const { calls, bound } = run.counters;
  const total = factorial(m - 1);
  run.add(-1, tr(`Melhor rota: ${routeText(bestRoute)} (${best})`, `Best route: ${routeText(bestRoute)} (${best})`), tr(`A pilha esvaziou: a rota mais curta é ${routeText(bestRoute)}, com custo ${best}. Foram ${callsText(calls)}, ${plural(routes, 'rota completa', 'rotas completas')} e ${plural(bound, 'poda', 'podas')} por limite. A força bruta testaria todas as ${total} ordens dos ${m - 1} clientes ((n − 1)!), e o número de rotas cresce como um fatorial.`, `The stack is empty: the shortest route is ${routeText(bestRoute)}, with cost ${best}. There were ${callsText(calls)}, ${plural(routes, 'complete route', 'complete routes')} and ${plural(bound, 'bound pruning', 'bound prunings')}. Brute force would test all ${total} orders of the ${m - 1} clients ((n − 1)!), and the number of routes grows like a factorial.`), 'done');
  return run.done();
}

// ---------------------------------------------------------------------------

export const BUILDERS = {
  mochila: (data) => knapRun({ ...data, ratio: false }),
  'mochila-razao': (data) => knapRun({ ...data, ratio: true }),
  'mochila-comparacao': compareSteps,
  caixeiro: tspSteps,
};
