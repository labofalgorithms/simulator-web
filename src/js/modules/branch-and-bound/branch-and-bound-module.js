import {
  DEFAULT_DATA, LESSON, LIMITS, algorithms, buildSteps,
} from './algorithms.js';
import { knapSearch, pointNames, tspSearch } from './steps.js';
import {
  renderCompare, renderMap, renderTree, renderTspMemory,
} from './views.js';
import { renderCalc, renderMemory } from '../dynamic-programming/views.js';
import { renderAction, renderCallStack } from '../recursion/views.js';
import { icons } from '../../core/icons.js';
import { legend, renderStats } from '../shared/sort-view.js';
import { tr } from '../../core/i18n.js';

const KINDS = {
  knap: ['mochila', 'mochila-razao'],
  compare: ['mochila-comparacao'],
  tsp: ['caixeiro'],
};
const kindOf = (id) => Object.keys(KINDS).find((kind) => KINDS[kind].includes(id)) ?? 'knap';
const isKnap = (id) => kindOf(id) !== 'tsp';
const modeOf = (id) => (id === 'mochila-razao' ? 'ratio' : 'simple');

const I = (peso, valor) => ({ peso, valor });
const FOUR = [I(5, 10), I(4, 40), I(6, 30), I(3, 50)];
const EIGHT = [I(5, 40), I(4, 30), I(7, 50), I(3, 24), I(6, 42), I(2, 10), I(8, 56), I(4, 20)];
const TEN = [I(12, 24), I(7, 13), I(11, 23), I(8, 15), I(9, 16), I(6, 11), I(5, 9), I(4, 7), I(3, 6), I(2, 4)];
const SQUARE = [[0, 12, 10, 19], [12, 0, 8, 15], [10, 8, 0, 11], [19, 15, 11, 0]];
const PENTAGON = [[0, 10, 12, 11, 7], [10, 0, 8, 14, 17], [12, 8, 0, 9, 17], [11, 14, 9, 0, 11], [7, 17, 17, 11, 0]];

const lessonLabel = () => tr('Itens (2, 40), (3, 50), (4, 65) e W = 5', 'Items (2, 40), (3, 50), (4, 65) and W = 5');
const exerciseLabel = () => tr('Itens (4, 20), (3, 18), (2, 14), (1, 9) e W = 7', 'Items (4, 20), (3, 18), (2, 14), (1, 9) and W = 7');

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados].
const PRESETS = {
  mochila: [
    [lessonLabel(), { itens: LESSON.items, W: LESSON.W }],
    [exerciseLabel(), { itens: LESSON.exercise, W: LESSON.exerciseW }],
    [tr('Quatro itens e W = 10', 'Four items and W = 10'), { itens: FOUR, W: 10 }],
  ],
  'mochila-razao': [
    [lessonLabel(), { itens: LESSON.items, W: LESSON.W }],
    [tr('Quatro itens e W = 10', 'Four items and W = 10'), { itens: FOUR, W: 10 }],
    [exerciseLabel() + tr(': o limite simples ganha', ': the simple bound wins'), { itens: LESSON.exercise, W: LESSON.exerciseW }],
    [tr('Oito itens e W = 20', 'Eight items and W = 20'), { itens: EIGHT, W: 20 }],
  ],
  'mochila-comparacao': [
    [lessonLabel(), { itens: LESSON.items, W: LESSON.W }],
    [exerciseLabel(), { itens: LESSON.exercise, W: LESSON.exerciseW }],
    [tr('Oito itens e W = 20', 'Eight items and W = 20'), { itens: EIGHT, W: 20 }],
    [tr('Dez itens e W = 30', 'Ten items and W = 30'), { itens: TEN, W: 30 }],
  ],
  caixeiro: [
    [tr('Depósito S e os clientes A, B, C e D', 'Depot S and the clients A, B, C and D'), { dist: LESSON.dist }],
    [tr('Quatro clientes perto uns dos outros', 'Four clients close to one another'), { dist: PENTAGON }],
    [tr('Três clientes', 'Three clients'), { dist: SQUARE }],
  ],
};

const TREE_LEGEND = [['current', tr('chamada executando', 'call running')], ['dp-wait', tr('esperando na pilha', 'waiting on the stack')]];
const LEGENDS = {
  knap: [...TREE_LEGEND, ['result', tr('melhor solução até agora', 'best solution so far')], ['warn', tr('inválido (peso > W)', 'invalid (weight > W)')], ['bb-bound', tr('podado pelo limite', 'pruned by the bound')], ['bk-dead', tr('acabaram os itens', 'out of items')]],
  tsp: [...TREE_LEGEND, ['compared', tr('cliente candidato', 'candidate client')], ['result', tr('melhor rota até agora', 'best route so far')], ['bb-bound', tr('podado pelo limite', 'pruned by the bound')]],
};

const CALC_HINT = tr('As contas e os testes de cada passo aparecem aqui.', 'The computations and tests of each step appear here.');

// ---------------------------------------------------------------------------
// Validação
// ---------------------------------------------------------------------------

const isInt = (value, [min, max]) => Number.isInteger(value) && value >= min && value <= max;

/** Mensagem de erro dos dados de um simulador, ou '' se estiverem bons. */
function dataError(id, entry) {
  const limit = LIMITS[id];
  if (!entry) return tr('Dados inválidos.', 'Invalid data.');
  if (isKnap(id)) {
    const { itens, W } = entry;
    if (!Array.isArray(itens) || itens.length < 1 || itens.length > limit.items || !itens.every((item) => item && isInt(item.peso, [1, limit.weight]) && isInt(item.valor, [1, limit.value]))) {
      return tr(`Use de 1 a ${limit.items} itens, com peso inteiro de 1 a ${limit.weight} e valor inteiro de 1 a ${limit.value}.`, `Use 1 to ${limit.items} items, with a whole weight from 1 to ${limit.weight} and a whole value from 1 to ${limit.value}.`);
    }
    if (!isInt(W, limit.W)) return tr(`W deve ser um inteiro de ${limit.W[0]} a ${limit.W[1]}.`, `W must be a whole number from ${limit.W[0]} to ${limit.W[1]}.`);
    if (limit.calls) {
      const { calls } = knapSearch(itens, W, modeOf(id));
      if (calls > limit.calls) return tr(`Esses itens com W = ${W} fariam ${calls} chamadas; use menos itens ou outro W (até ${limit.calls} chamadas) para a árvore caber.`, `These items with W = ${W} would make ${calls} calls; use fewer items or another W (up to ${limit.calls} calls) so the tree fits.`);
    }
    return '';
  }
  const { dist } = entry;
  const [min, max] = limit.points;
  if (!Array.isArray(dist) || dist.length < min || dist.length > max || !dist.every((row) => Array.isArray(row) && row.length === dist.length)) {
    return tr(`Use uma matriz quadrada de ${min} a ${max} linhas (o depósito S e de ${min - 1} a ${max - 1} clientes).`, `Use a square matrix with ${min} to ${max} rows (the depot S and ${min - 1} to ${max - 1} clients).`);
  }
  for (let a = 0; a < dist.length; a += 1) {
    for (let b = 0; b < dist.length; b += 1) {
      if (a === b) {
        if (dist[a][b] !== 0) return tr('A diagonal da matriz deve ser 0 (a distância de um ponto até ele mesmo).', 'The diagonal of the matrix must be 0 (the distance from a point to itself).');
      } else if (!isInt(dist[a][b], [1, limit.dist])) {
        return tr(`Fora da diagonal, use distâncias inteiras de 1 a ${limit.dist}.`, `Off the diagonal, use whole distances from 1 to ${limit.dist}.`);
      } else if (dist[a][b] !== dist[b][a]) {
        const names = pointNames(dist.length);
        return tr(`A matriz deve ser simétrica: de ${names[a]} até ${names[b]} é ${dist[a][b]}, mas de ${names[b]} até ${names[a]} é ${dist[b][a]}.`, `The matrix must be symmetric: from ${names[a]} to ${names[b]} is ${dist[a][b]}, but from ${names[b]} to ${names[a]} is ${dist[b][a]}.`);
      }
    }
  }
  const { nodes } = tspSearch(dist);
  if (nodes > limit.nodes) return tr(`Essas distâncias fariam uma árvore de ${nodes} nós; use menos clientes ou outras distâncias (até ${limit.nodes} nós) para a árvore caber.`, `These distances would make a tree of ${nodes} nodes; use fewer clients or other distances (up to ${limit.nodes} nodes) so the tree fits.`);
  return '';
}

const copyEntry = (id, entry) => (isKnap(id)
  ? { itens: entry.itens.map((item) => ({ peso: item.peso, valor: item.valor })), W: entry.W }
  : { dist: entry.dist.map((row) => [...row]) });

// ---------------------------------------------------------------------------
// Leitura do editor
// ---------------------------------------------------------------------------

const numbers = (text) => String(text).split(/[^\d-]+/).filter(Boolean).map(Number);

const PARSERS = {
  knap: (text) => {
    const values = numbers(text);
    if (!values.length || values.length % 2) return { error: tr('Digite pares de peso e valor separados por ponto e vírgula, como 2 40; 3 50; 4 65.', 'Enter pairs of weight and value separated by semicolons, like 2 40; 3 50; 4 65.') };
    const itens = [];
    for (let k = 0; k < values.length; k += 2) itens.push(I(values[k], values[k + 1]));
    return { value: { itens } };
  },
  tsp: (text) => {
    const dist = String(text).split(/[/;\n]+/).map((row) => numbers(row)).filter((row) => row.length);
    return dist.length ? { value: { dist } } : { error: tr('Digite as linhas da matriz separadas por /, como 0 10 15 / 10 0 35 / 15 35 0.', 'Enter the rows of the matrix separated by /, like 0 10 15 / 10 0 35 / 15 35 0.') };
  },
};
PARSERS.compare = PARSERS.knap;

const formatEntry = (id, entry) => (isKnap(id)
  ? entry.itens.map((item) => `${item.peso} ${item.valor}`).join('; ')
  : entry.dist.map((row) => row.join(' ')).join(' / '));

// ---------------------------------------------------------------------------
// Dados aleatórios
// ---------------------------------------------------------------------------

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function randomEntry(id, current) {
  for (let attempt = 0; attempt < 400; attempt += 1) {
    let entry;
    if (isKnap(id)) {
      const count = id === 'mochila' ? randomInt(3, 4) : id === 'mochila-razao' ? randomInt(3, 5) : randomInt(6, 10);
      const itens = Array.from({ length: count }, () => {
        const peso = randomInt(1, 9);
        return I(peso, Math.min(99, peso * randomInt(3, 9) + randomInt(0, 6)));
      });
      const total = itens.reduce((sum, item) => sum + item.peso, 0);
      entry = { itens, W: Math.max(1, Math.min(LIMITS[id].W[1], Math.round(total * (0.4 + Math.random() * 0.25)))) };
      if (knapSearch(itens, entry.W, 'none').calls < 9) continue;
    } else {
      const m = randomInt(4, 5);
      const dist = Array.from({ length: m }, () => new Array(m).fill(0));
      for (let a = 0; a < m; a += 1) {
        for (let b = a + 1; b < m; b += 1) {
          dist[a][b] = randomInt(5, 40);
          dist[b][a] = dist[a][b];
        }
      }
      entry = { dist };
    }
    if (!dataError(id, entry) && JSON.stringify(entry) !== JSON.stringify(current)) return entry;
  }
  return DEFAULT_DATA[id];
}

// ---------------------------------------------------------------------------

const EDITORS = {
  knap: {
    title: tr('Monte os itens', 'Build the items'), label: tr('Itens: peso e valor', 'Items: weight and value'), placeholder: '2 40; 3 50; 4 65', random: tr('Sortear itens', 'Random items'),
    help: (id) => tr(`De 1 a ${LIMITS[id].items} itens separados por ponto e vírgula, cada um com peso (1 a ${LIMITS[id].weight}) e valor (1 a ${LIMITS[id].value}), como 2 40; 3 50; 4 65.${LIMITS[id].calls ? ` Até ${LIMITS[id].calls} chamadas, para a árvore caber.` : ''} A capacidade W fica nos parâmetros.`, `1 to ${LIMITS[id].items} items separated by semicolons, each with a weight (1 to ${LIMITS[id].weight}) and a value (1 to ${LIMITS[id].value}), like 2 40; 3 50; 4 65.${LIMITS[id].calls ? ` Up to ${LIMITS[id].calls} calls, so the tree fits.` : ''} The capacity W is in the parameters.`),
  },
  tsp: {
    title: tr('Distâncias entre os pontos', 'Distances between the points'), label: tr('Matriz de distâncias, linhas separadas por /', 'Distance matrix, rows separated by /'), placeholder: '0 12 10 / 12 0 8 / 10 8 0', random: tr('Sortear distâncias', 'Random distances'),
    help: (id) => tr(`A primeira linha é o depósito S, as outras são os clientes A, B, C... De ${LIMITS[id].points[0]} a ${LIMITS[id].points[1]} pontos, matriz simétrica com 0 na diagonal e distâncias de 1 a ${LIMITS[id].dist}, com até ${LIMITS[id].nodes} nós na árvore.`, `The first row is the depot S, the others are the clients A, B, C... ${LIMITS[id].points[0]} to ${LIMITS[id].points[1]} points, a symmetric matrix with 0 on the diagonal and distances from 1 to ${LIMITS[id].dist}, with up to ${LIMITS[id].nodes} nodes in the tree.`),
  },
};
EDITORS.compare = EDITORS.knap;

function sizeBadge(id, entry) {
  if (isKnap(id)) return tr(`${entry.itens.length} ite${entry.itens.length === 1 ? 'm' : 'ns'}`, `${entry.itens.length} item${entry.itens.length === 1 ? '' : 's'}`);
  const clients = entry.dist.length - 1;
  return tr(`${clients} clientes`, `${clients} clients`);
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const capacityHelp = (id) => tr(`De ${LIMITS[id].W[0]} a ${LIMITS[id].W[1]}. O simulador muda assim que você digita.`, `From ${LIMITS[id].W[0]} to ${LIMITS[id].W[1]}. The simulator updates as you type.`);

export const branchAndBoundModule = {
  id: 'branch-and-bound',
  name: tr('Branch and Bound', 'Branch and Bound'),
  category: { name: tr('Algoritmos', 'Algorithms'), anchor: 'algoritmos' },
  version: '1.0',
  visualizationTitle: tr('Ramificar, limitar e podar', 'Branch, bound and prune'),
  defaultAlgorithmId: 'mochila',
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
      <label class="field-label" for="bb-input">${editor.label}</label>
      <div class="input-action-row">
        <input id="bb-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${escapeText(editor.placeholder)}" aria-describedby="bb-help bb-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="bb-help" class="field-help">${editor.help(id)}</p>
      <p id="bb-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${editor.random}</span></button></div>`;
  },

  renderConfig({ state }) {
    const id = state.algorithmId;
    if (!isKnap(id)) return '';
    const [min, max] = LIMITS[id].W;
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Capacidade da mochila', 'Knapsack capacity')}</h2></div></div>
      <label class="config-field"><span>${tr('Capacidade da mochila (W)', 'Knapsack capacity (W)')}</span><input id="bb-capacity" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${state.data[id].W}" data-module-input="W" /><small id="bb-capacity-help">${capacityHelp(id)}</small></label>`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    const kind = kindOf(id);
    const scene = step.scene ?? {};
    const calc = renderCalc(step, escapeText, CALC_HINT);
    if (kind === 'compare') {
      return `
        <div class="sort-stage bb-stage">
          ${renderCompare(scene.compare, escapeText)}
        </div>`;
    }
    const main = kind === 'tsp'
      ? `<div class="bb-tsp">${renderMap(scene.graph, escapeText)}${renderTspMemory(scene.tspMemory, scene.graph, escapeText)}</div>`
      : renderMemory(scene.memory, escapeText);
    return `
      <div class="cs-stage dp-stage bb-stage">
        ${renderTree(scene.tree, escapeText)}
        <div class="cs-body">
          <div class="cs-main">
            ${main}
            ${calc}
            ${renderAction(step, escapeText)}
            ${renderStats(step)}
            ${legend(LEGENDS[kind])}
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
    if (name !== 'W') return;
    const entry = { ...app.state.data[id], W: Number(input.value) };
    const help = document.querySelector('#bb-capacity-help');
    const error = input.value === '' ? tr('Digite um valor.', 'Enter a value.') : dataError(id, entry);
    input.classList.toggle('invalid', Boolean(error));
    if (help) help.textContent = error || capacityHelp(id);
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
        document.querySelector('#bb-input')?.focus();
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
