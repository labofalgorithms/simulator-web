import {
  DEFAULT_DATA, LESSON, LIMITS, algorithms, buildSteps,
} from './algorithms.js';
import { coinCalls, gridCalls, knapCalls } from './steps.js';
import { renderCalc, renderMemory, renderTree } from './views.js';
import { renderAction, renderCallStack } from '../recursion/views.js';
import { icons } from '../../core/icons.js';
import { legend, renderStats } from '../shared/sort-view.js';
import { tr } from '../../core/i18n.js';

const KINDS = {
  fib: ['fib-recursivo', 'fib-top-down', 'fib-bottom-up'],
  grid: ['caminhos-recursivo', 'caminhos-bottom-up'],
  coins: ['troco-recursivo', 'troco-top-down', 'troco-bottom-up'],
  rod: ['hastes-recursivo', 'hastes-bottom-up', 'hastes-top-down'],
  knap: ['mochila-recursivo', 'mochila-2d', 'mochila-1d'],
};
const kindOf = (id) => Object.keys(KINDS).find((kind) => KINDS[kind].includes(id)) ?? 'fib';
/** As versões que desenham a árvore e a pilha de chamadas. */
const RECURSIVE = new Set(['fib-recursivo', 'fib-top-down', 'caminhos-recursivo', 'troco-recursivo', 'troco-top-down', 'hastes-recursivo', 'hastes-top-down', 'mochila-recursivo']);
const MEMO = new Set(['fib-top-down', 'troco-top-down', 'hastes-top-down']);

const I = (peso, valor) => ({ peso, valor });

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados].
const PRESETS = {
  'fib-recursivo': [[tr('fib(4)', 'fib(4)'), { n: 4 }], [tr('fib(5)', 'fib(5)'), { n: 5 }], [tr('fib(7): 41 chamadas', 'fib(7): 41 calls'), { n: 7 }]],
  'fib-top-down': [[tr('fib_memo(3)', 'fib_memo(3)'), { n: 3 }], [tr('fib_memo(5)', 'fib_memo(5)'), { n: 5 }], [tr('fib_memo(7)', 'fib_memo(7)'), { n: 7 }]],
  'fib-bottom-up': [[tr('fib_bottom(3)', 'fib_bottom(3)'), { n: 3 }], [tr('fib_bottom(7)', 'fib_bottom(7)'), { n: 7 }], [tr('fib_bottom(12)', 'fib_bottom(12)'), { n: 12 }]],
  'caminhos-recursivo': [[tr('Grade 1x1', '1x1 grid'), { m: 1, n: 1 }], [tr('Grade 2x2', '2x2 grid'), { m: 2, n: 2 }], [tr('Grade 3x2', '3x2 grid'), { m: 3, n: 2 }], [tr('Grade 3x3', '3x3 grid'), { m: 3, n: 3 }]],
  'caminhos-bottom-up': [[tr('Grade 2x2', '2x2 grid'), { m: 2, n: 2 }], [tr('Grade 3x3', '3x3 grid'), { m: 3, n: 3 }], [tr('Grade 5x4', '5x4 grid'), { m: 5, n: 4 }]],
  'troco-recursivo': [[tr('Moedas {1, 2} e V = 3', 'Coins {1, 2} and V = 3'), { moedas: LESSON.coins, V: 3 }], [tr('Moedas {1, 2, 5} e V = 5', 'Coins {1, 2, 5} and V = 5'), { moedas: LESSON.coinsBig, V: 5 }], [tr('Moedas {2, 3} e V = 7', 'Coins {2, 3} and V = 7'), { moedas: [2, 3], V: 7 }]],
  'troco-top-down': [[tr('Moedas {1, 2} e V = 3', 'Coins {1, 2} and V = 3'), { moedas: LESSON.coins, V: 3 }], [tr('Moedas {1, 2, 5} e V = 5', 'Coins {1, 2, 5} and V = 5'), { moedas: LESSON.coinsBig, V: 5 }], [tr('Moedas {1, 2, 5} e V = 10', 'Coins {1, 2, 5} and V = 10'), { moedas: LESSON.coinsBig, V: 10 }]],
  'troco-bottom-up': [[tr('Moedas {1, 2} e V = 3', 'Coins {1, 2} and V = 3'), { moedas: LESSON.coins, V: 3 }], [tr('Moedas {1, 2, 5} e V = 5', 'Coins {1, 2, 5} and V = 5'), { moedas: LESSON.coinsBig, V: 5 }], [tr('Moedas {1, 2, 5} e V = 30', 'Coins {1, 2, 5} and V = 30'), { moedas: LESSON.coinsBig, V: 30 }]],
  'hastes-recursivo': [[tr('Barra de 4, preços 2, 5, 7 e 8', 'Rod of 4, prices 2, 5, 7 and 8'), { precos: LESSON.prices }], [tr('Barra de 3, preços 1, 5 e 8', 'Rod of 3, prices 1, 5 and 8'), { precos: [1, 5, 8] }], [tr('Barra de 5: vender inteira é o melhor', 'Rod of 5: selling it whole is best'), { precos: [1, 3, 4, 6, 12] }]],
  'hastes-bottom-up': [[tr('Barra de 4, preços 2, 5, 7 e 8', 'Rod of 4, prices 2, 5, 7 and 8'), { precos: LESSON.prices }], [tr('Barra de 8, preços 1, 5, 8, 9, 10, 17, 17 e 20', 'Rod of 8, prices 1, 5, 8, 9, 10, 17, 17 and 20'), { precos: [1, 5, 8, 9, 10, 17, 17, 20] }], [tr('Barra de 5: vender inteira é o melhor', 'Rod of 5: selling it whole is best'), { precos: [1, 3, 4, 6, 12] }]],
  'hastes-top-down': [[tr('Barra de 4, preços 2, 5, 7 e 8', 'Rod of 4, prices 2, 5, 7 and 8'), { precos: LESSON.prices }], [tr('Barra de 6, preços 1, 5, 8, 9, 10 e 17', 'Rod of 6, prices 1, 5, 8, 9, 10 and 17'), { precos: [1, 5, 8, 9, 10, 17] }], [tr('Barra de 5: vender inteira é o melhor', 'Rod of 5: selling it whole is best'), { precos: [1, 3, 4, 6, 12] }]],
  'mochila-recursivo': [[tr('Itens (1, 1), (3, 4), (4, 5) e W = 4', 'Items (1, 1), (3, 4), (4, 5) and W = 4'), { itens: LESSON.items, W: 4 }], [tr('Quatro itens e W = 7', 'Four items and W = 7'), { itens: LESSON.itemsBig, W: 7 }], [tr('Itens (2, 3), (3, 4), (4, 5) e W = 5', 'Items (2, 3), (3, 4), (4, 5) and W = 5'), { itens: [I(2, 3), I(3, 4), I(4, 5)], W: 5 }]],
  'mochila-2d': [[tr('Itens (1, 1), (3, 4), (4, 5) e W = 4', 'Items (1, 1), (3, 4), (4, 5) and W = 4'), { itens: LESSON.items, W: 4 }], [tr('Quatro itens e W = 7', 'Four items and W = 7'), { itens: LESSON.itemsBig, W: 7 }], [tr('Itens (2, 3), (3, 4), (4, 5) e W = 5', 'Items (2, 3), (3, 4), (4, 5) and W = 5'), { itens: [I(2, 3), I(3, 4), I(4, 5)], W: 5 }]],
  'mochila-1d': [[tr('Itens (1, 1), (3, 4), (4, 5) e W = 4', 'Items (1, 1), (3, 4), (4, 5) and W = 4'), { itens: LESSON.items, W: 4 }], [tr('Quatro itens e W = 7', 'Four items and W = 7'), { itens: LESSON.itemsBig, W: 7 }], [tr('Um item mais pesado que a mochila', 'An item heavier than the knapsack'), { itens: [I(2, 3), I(9, 20), I(3, 4)], W: 6 }]],
};

const TREE_LEGEND = [['current', tr('chamada executando', 'call running')], ['dp-wait', tr('esperando na pilha', 'waiting on the stack')], ['result', tr('já retornou', 'already returned')]];
const LEGENDS = {
  pure: [...TREE_LEGEND, ['warn', tr('mesmo subproblema, calculado de novo', 'same subproblem, computed again')]],
  memo: [...TREE_LEGEND, ['dp-memo', tr('resposta pronta na tabela', 'answer ready in the table')], ['compared', tr('posição lida', 'position read')]],
  table: [['current', tr('posição escrita', 'position written')], ['compared', tr('posições lidas', 'positions read')], ['result', tr('resposta', 'answer')]],
  knap1d: [['current', tr('posição escrita', 'position written')], ['compared', tr('posições lidas', 'positions read')], ['dp-hot', tr('já atualizada com este item', 'already updated with this item')], ['result', tr('resposta', 'answer')]],
};
const legendOf = (id) => (id === 'mochila-1d' ? LEGENDS.knap1d : MEMO.has(id) ? LEGENDS.memo : RECURSIVE.has(id) ? LEGENDS.pure : LEGENDS.table);

const CALC_HINT = tr('As contas e os testes de cada passo aparecem aqui.', 'The calculations and tests of each step appear here.');

// ---------------------------------------------------------------------------
// Validação
// ---------------------------------------------------------------------------

const isInt = (value, [min, max]) => Number.isInteger(value) && value >= min && value <= max;

/** Mensagem de erro dos dados de um simulador, ou '' se estiverem bons. */
function dataError(id, entry) {
  const limit = LIMITS[id];
  if (!entry) return tr('Dados inválidos.', 'Invalid data.');
  switch (kindOf(id)) {
    case 'fib':
      return isInt(entry.n, limit.n) ? '' : tr(`Use um n inteiro de ${limit.n[0]} a ${limit.n[1]}.`, `Use a whole n from ${limit.n[0]} to ${limit.n[1]}.`);
    case 'grid': {
      const side = limit.side;
      if (!isInt(entry.m, side) || !isInt(entry.n, side)) return tr(`Use m e n inteiros de ${side[0]} a ${side[1]}.`, `Use whole m and n from ${side[0]} to ${side[1]}.`);
      if (limit.calls && gridCalls(entry.m, entry.n) > limit.calls) return tr(`A grade ${entry.m}x${entry.n} faria ${gridCalls(entry.m, entry.n)} chamadas; use uma grade menor (até ${limit.calls} chamadas) para a árvore caber.`, `The ${entry.m}x${entry.n} grid would make ${gridCalls(entry.m, entry.n)} calls; use a smaller grid (up to ${limit.calls} calls) so the tree fits.`);
      return '';
    }
    case 'coins': {
      const { moedas, V } = entry;
      if (!Array.isArray(moedas) || moedas.length < 1 || moedas.length > limit.coins || !moedas.every((c) => isInt(c, [1, limit.coin])) || new Set(moedas).size !== moedas.length) {
        return tr(`Use de 1 a ${limit.coins} moedas diferentes, de 1 a ${limit.coin}.`, `Use 1 to ${limit.coins} different coins, from 1 to ${limit.coin}.`);
      }
      if (!isInt(V, limit.V)) return tr(`V deve ser um inteiro de ${limit.V[0]} a ${limit.V[1]}.`, `V must be a whole number from ${limit.V[0]} to ${limit.V[1]}.`);
      if (limit.calls && coinCalls(moedas, V) > limit.calls) return tr(`Com essas moedas, V = ${V} faria ${coinCalls(moedas, V)} chamadas recursivas; use um V menor (até ${limit.calls} chamadas) para a árvore caber.`, `With these coins, V = ${V} would make ${coinCalls(moedas, V)} recursive calls; use a smaller V (up to ${limit.calls} calls) so the tree fits.`);
      return '';
    }
    case 'rod': {
      const { precos } = entry;
      if (!Array.isArray(precos) || precos.length < limit.n[0] || precos.length > limit.n[1] || !precos.every((p) => isInt(p, [0, limit.price]))) {
        return tr(`Use de ${limit.n[0]} a ${limit.n[1]} preços inteiros, de 0 a ${limit.price} (o tamanho da barra é a quantidade de preços).`, `Use ${limit.n[0]} to ${limit.n[1]} whole prices, from 0 to ${limit.price} (the rod size is the number of prices).`);
      }
      return '';
    }
    default: {
      const { itens, W } = entry;
      if (!Array.isArray(itens) || itens.length < 1 || itens.length > limit.items || !itens.every((item) => item && isInt(item.peso, [1, limit.weight]) && isInt(item.valor, [1, limit.value]))) {
        return tr(`Use de 1 a ${limit.items} itens, com peso inteiro de 1 a ${limit.weight} e valor inteiro de 1 a ${limit.value}.`, `Use 1 to ${limit.items} items, with a whole weight from 1 to ${limit.weight} and a whole value from 1 to ${limit.value}.`);
      }
      if (!isInt(W, limit.W)) return tr(`W deve ser um inteiro de ${limit.W[0]} a ${limit.W[1]}.`, `W must be a whole number from ${limit.W[0]} to ${limit.W[1]}.`);
      if (limit.calls && knapCalls(itens, W) > limit.calls) return tr(`Esses itens com W = ${W} fariam ${knapCalls(itens, W)} chamadas; use menos itens ou um W menor (até ${limit.calls} chamadas) para a árvore caber.`, `These items with W = ${W} would make ${knapCalls(itens, W)} calls; use fewer items or a smaller W (up to ${limit.calls} calls) so the tree fits.`);
      return '';
    }
  }
}

const copyEntry = (id, entry) => {
  switch (kindOf(id)) {
    case 'fib': return { n: entry.n };
    case 'grid': return { m: entry.m, n: entry.n };
    case 'coins': return { moedas: [...entry.moedas], V: entry.V };
    case 'rod': return { precos: [...entry.precos] };
    default: return { itens: entry.itens.map((item) => ({ peso: item.peso, valor: item.valor })), W: entry.W };
  }
};

// ---------------------------------------------------------------------------
// Leitura do editor
// ---------------------------------------------------------------------------

const numbers = (text) => String(text).split(/[^\d-]+/).filter(Boolean).map(Number);

const PARSERS = {
  fib: (text) => {
    const values = numbers(text);
    return values.length === 1 ? { value: { n: values[0] } } : { error: tr('Digite um único número inteiro, o n.', 'Enter a single whole number, n.') };
  },
  grid: (text) => {
    const values = numbers(text);
    return values.length === 2 ? { value: { m: values[0], n: values[1] } } : { error: tr('Digite dois números, m e n, como 2x2 ou 3 4.', 'Enter two numbers, m and n, like 2x2 or 3 4.') };
  },
  coins: (text) => {
    const values = numbers(text);
    return values.length ? { value: { moedas: values } } : { error: tr('Digite as moedas separadas por espaço ou vírgula, como 1, 2, 5.', 'Enter the coins separated by space or comma, like 1, 2, 5.') };
  },
  rod: (text) => {
    const values = numbers(text);
    return values.length ? { value: { precos: values } } : { error: tr('Digite os preços dos pedaços de tamanho 1, 2, 3..., como 2 5 7 8.', 'Enter the prices of pieces of size 1, 2, 3..., like 2 5 7 8.') };
  },
  knap: (text) => {
    const values = numbers(text);
    if (!values.length || values.length % 2) return { error: tr('Digite cada item como peso e valor, separados por ponto e vírgula: 1 1; 3 4; 4 5.', 'Enter each item as weight and value, separated by semicolons: 1 1; 3 4; 4 5.') };
    const itens = [];
    for (let k = 0; k < values.length; k += 2) itens.push(I(values[k], values[k + 1]));
    return { value: { itens } };
  },
};

const formatEntry = (id, entry) => {
  switch (kindOf(id)) {
    case 'fib': return String(entry.n);
    case 'grid': return `${entry.m}x${entry.n}`;
    case 'coins': return entry.moedas.join(', ');
    case 'rod': return entry.precos.join(' ');
    default: return entry.itens.map((item) => `${item.peso} ${item.valor}`).join('; ');
  }
};

// ---------------------------------------------------------------------------
// Dados aleatórios
// ---------------------------------------------------------------------------

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function randomEntry(id, current) {
  const limit = LIMITS[id];
  for (let attempt = 0; attempt < 200; attempt += 1) {
    let entry;
    switch (kindOf(id)) {
      case 'fib': entry = { n: randomInt(Math.max(2, limit.n[0]), limit.n[1]) }; break;
      case 'grid': entry = { m: randomInt(1, limit.side[1]), n: randomInt(1, limit.side[1]) }; break;
      case 'coins': entry = { moedas: current.moedas, V: randomInt(Math.max(2, limit.V[0]), limit.V[1]) }; break;
      case 'rod': {
        const n = randomInt(Math.max(3, limit.n[0]), limit.n[1]);
        let price = 0;
        entry = { precos: Array.from({ length: n }, () => { price += randomInt(1, 6); return price; }) };
        break;
      }
      default: {
        const count = randomInt(2, limit.items);
        entry = { itens: Array.from({ length: count }, () => I(randomInt(1, 6), randomInt(1, 12))), W: randomInt(Math.max(3, limit.W[0]), limit.W[1]) };
      }
    }
    if (!dataError(id, entry) && JSON.stringify(entry) !== JSON.stringify(current)) return entry;
  }
  return DEFAULT_DATA[id];
}

// ---------------------------------------------------------------------------

const EDITORS = {
  fib: {
    title: tr('Escolha o n', 'Choose n'), label: tr('Calcular fib(n) para n =', 'Compute fib(n) for n ='), placeholder: '5', random: tr('Sortear n', 'Random n'),
    help: (id) => tr(`Um inteiro de ${LIMITS[id].n[0]} a ${LIMITS[id].n[1]}.`, `A whole number from ${LIMITS[id].n[0]} to ${LIMITS[id].n[1]}.`),
  },
  grid: {
    title: tr('Escolha a grade', 'Choose the grid'), label: tr('Grade de movimento m x n', 'Movement grid m x n'), placeholder: '2x2', random: tr('Sortear grade', 'Random grid'),
    help: (id) => tr(`m movimentos para baixo e n para a direita, de ${LIMITS[id].side[0]} a ${LIMITS[id].side[1]} cada, como 2x2 ou 3 4. O robô vai de (0, 0) até (m, n).${LIMITS[id].calls ? ` Sem PD, até ${LIMITS[id].calls} chamadas.` : ''}`, `m moves down and n to the right, from ${LIMITS[id].side[0]} to ${LIMITS[id].side[1]} each, like 2x2 or 3 4. The robot goes from (0, 0) to (m, n).${LIMITS[id].calls ? ` Without DP, up to ${LIMITS[id].calls} calls.` : ''}`),
  },
  coins: {
    title: tr('Escolha as moedas', 'Choose the coins'), label: tr('Moedas disponíveis', 'Available coins'), placeholder: '1, 2, 5', random: tr('Sortear V', 'Random V'),
    help: (id) => tr(`De 1 a ${LIMITS[id].coins} moedas diferentes, de 1 a ${LIMITS[id].coin}, na ordem em que o algoritmo as percorre. Cada moeda pode ser usada quantas vezes for preciso.`, `1 to ${LIMITS[id].coins} different coins, from 1 to ${LIMITS[id].coin}, in the order the algorithm goes through them. Each coin can be used as many times as needed.`),
  },
  rod: {
    title: tr('Escolha os preços', 'Choose the prices'), label: tr('preco[1..n]: o preço de um pedaço de tamanho 1, 2, 3...', 'price[1..n]: the price of a piece of size 1, 2, 3...'), placeholder: '2 5 7 8', random: tr('Sortear preços', 'Random prices'),
    help: (id) => tr(`De ${LIMITS[id].n[0]} a ${LIMITS[id].n[1]} preços inteiros, de 0 a ${LIMITS[id].price}. A barra tem o tamanho da lista (n), e preco[0] = 0 é ignorado.`, `${LIMITS[id].n[0]} to ${LIMITS[id].n[1]} whole prices, from 0 to ${LIMITS[id].price}. The rod has the size of the list (n), and price[0] = 0 is ignored.`),
  },
  knap: {
    title: tr('Monte os itens', 'Build the items'), label: tr('Itens: peso e valor', 'Items: weight and value'), placeholder: '1 1; 3 4; 4 5', random: tr('Sortear itens', 'Random items'),
    help: (id) => tr(`De 1 a ${LIMITS[id].items} itens separados por ponto e vírgula, cada um com peso (1 a ${LIMITS[id].weight}) e valor (1 a ${LIMITS[id].value}), como 1 1; 3 4; 4 5.`, `1 to ${LIMITS[id].items} items separated by semicolons, each with a weight (1 to ${LIMITS[id].weight}) and a value (1 to ${LIMITS[id].value}), like 1 1; 3 4; 4 5.`),
  },
};

function sizeBadge(id, entry) {
  switch (kindOf(id)) {
    case 'fib': return `n = ${entry.n}`;
    case 'grid': return tr(`grade ${entry.m}x${entry.n}`, `${entry.m}x${entry.n} grid`);
    case 'coins': return tr(`${entry.moedas.length} moeda${entry.moedas.length === 1 ? '' : 's'}`, `${entry.moedas.length} coin${entry.moedas.length === 1 ? '' : 's'}`);
    case 'rod': return `n = ${entry.precos.length}`;
    default: return tr(`${entry.itens.length} ite${entry.itens.length === 1 ? 'm' : 'ns'}`, `${entry.itens.length} item${entry.itens.length === 1 ? '' : 's'}`);
  }
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

export const dynamicProgrammingModule = {
  id: 'programacao-dinamica',
  name: tr('Programação Dinâmica', 'Dynamic Programming'),
  category: { name: tr('Algoritmos', 'Algorithms'), anchor: 'algoritmos' },
  version: '1.0',
  visualizationTitle: tr('Subproblemas passo a passo', 'Subproblems step by step'),
  defaultAlgorithmId: 'fib-recursivo',
  defaultData: DEFAULT_DATA,
  defaultRandomCount: 5,
  algorithms,
  buildSteps,
  codeScroll: true,

  isValidData(value) {
    return Boolean(value) && typeof value === 'object';
  },

  sanitizeData(value) {
    const data = this.isValidData(value) ? value : DEFAULT_DATA;
    return Object.fromEntries(algorithms.map(({ id }) => {
      const entry = data[id];
      return [id, copyEntry(id, entry && !dataError(id, entry) ? entry : DEFAULT_DATA[id])];
    }));
  },

  formatData(data) {
    return Object.fromEntries(algorithms.map(({ id }) => [id, formatEntry(id, data[id])]));
  },

  createInitialConfig() {
    return {};
  },

  normalizeConfig(data, config) {
    return { ...config };
  },

  renderEditor({ state, escapeText }) {
    const id = state.algorithmId;
    const editor = EDITORS[kindOf(id)];
    const draft = typeof state.draft === 'object' ? state.draft[id] ?? '' : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${editor.title}</h2></div>
        <span class="size-badge">${sizeBadge(id, state.data[id])}</span>
      </div>
      <label class="field-label" for="dp-input">${editor.label}</label>
      <div class="input-action-row">
        <input id="dp-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${escapeText(editor.placeholder)}" aria-describedby="dp-help dp-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="dp-help" class="field-help">${editor.help(id)}</p>
      <p id="dp-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${editor.random}</span></button></div>`;
  },

  renderConfig({ state }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const heading = (title) => `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${title}</h2></div></div>`;
    const kind = kindOf(id);
    if (kind === 'coins') {
      const [min, max] = LIMITS[id].V;
      return `${heading(tr('Escolha o valor', 'Choose the value'))}
        <label class="config-field"><span>${tr('Valor a formar (V)', 'Value to make (V)')}</span><input id="dp-target" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${entry.V}" data-module-input="V" /><small id="dp-target-help">${tr(`De ${min} a ${max}. O simulador muda assim que você digita.`, `From ${min} to ${max}. The simulator updates as you type.`)}</small></label>`;
    }
    if (kind === 'knap') {
      const [min, max] = LIMITS[id].W;
      return `${heading(tr('Escolha a capacidade', 'Choose the capacity'))}
        <label class="config-field"><span>${tr('Capacidade da mochila (W)', 'Knapsack capacity (W)')}</span><input id="dp-target" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${entry.W}" data-module-input="W" /><small id="dp-target-help">${tr(`De ${min} a ${max}. O simulador muda assim que você digita.`, `From ${min} to ${max}. The simulator updates as you type.`)}</small></label>`;
    }
    return '';
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    const scene = step.scene;
    const memory = renderMemory(scene.memory, escapeText);
    const calc = renderCalc(step, escapeText, CALC_HINT);
    if (!RECURSIVE.has(id)) {
      return `
        <div class="sort-stage dp-stage">
          ${memory}
          ${calc}
          ${renderStats(step)}
          ${legend(legendOf(id))}
        </div>`;
    }
    return `
      <div class="cs-stage dp-stage">
        ${renderTree(scene.tree, escapeText)}
        ${memory}
        ${calc}
        <div class="cs-body">
          <div class="cs-main">
            ${renderAction(step, escapeText)}
            ${renderStats(step)}
            ${legend(legendOf(id))}
          </div>
          ${renderCallStack(step, escapeText)}
        </div>
      </div>`;
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    if (name === 'draft') {
      app.state.draft = { ...app.state.draft, [id]: input.value };
      return;
    }
    if (name !== 'V' && name !== 'W') return;
    const value = Number(input.value);
    const entry = { ...app.state.data[id], [name]: value };
    const help = document.querySelector('#dp-target-help');
    const [min, max] = LIMITS[id][name];
    const error = input.value === '' ? tr('Digite um valor.', 'Enter a value.') : dataError(id, entry);
    input.classList.toggle('invalid', Boolean(error));
    if (help) help.textContent = error || tr(`De ${min} a ${max}. O simulador muda assim que você digita.`, `From ${min} to ${max}. The simulator updates as you type.`);
    if (error) return;
    app.state.data = { ...app.state.data, [id]: entry };
    app.rebuildSteps();
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];

    if (action === 'apply-data') {
      const parsed = PARSERS[kindOf(id)](app.state.draft[id] ?? '');
      let error = parsed.error;
      let entry;
      if (!error) {
        entry = { ...current, ...parsed.value };
        error = dataError(id, entry);
      }
      if (error) {
        app.state.inputError = error;
        app.renderEditor();
        document.querySelector('#dp-input')?.focus();
        return;
      }
      app.setData({ ...app.state.data, [id]: copyEntry(id, entry) });
      return;
    }

    if (action === 'preset') {
      app.setData({ ...app.state.data, [id]: copyEntry(id, PRESETS[id][Number(button.dataset.index)][1]) });
      return;
    }

    if (action === 'random-data') {
      if (!button) {
        app.setData(DEFAULT_DATA);
        return;
      }
      app.setData({ ...app.state.data, [id]: randomEntry(id, current) });
    }
  },
};
