import {
  DEFAULT_DATA, LESSON, LIMITS, algorithms, buildSteps,
} from './algorithms.js';
import { mazeSearch, queensFirst, subsetSearch } from './steps.js';
import {
  renderBoard, renderCount, renderMaze, renderTree,
} from './views.js';
import { renderCalc, renderMemory } from '../dynamic-programming/views.js';
import { renderAction, renderCallStack } from '../recursion/views.js';
import { icons } from '../../core/icons.js';
import { legend, renderStats } from '../shared/sort-view.js';
import { tr } from '../../core/i18n.js';

const KINDS = {
  maze: ['labirinto'],
  queens: ['rainhas', 'rainhas-primeira'],
  count: ['rainhas-contagem'],
  subset: ['subset-sum', 'subset-sum-podas'],
};
const kindOf = (id) => Object.keys(KINDS).find((kind) => KINDS[kind].includes(id)) ?? 'maze';

const TEN = [3, 4, 5, 7, 12, 2, 9, 6, 8, 10];

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados].
const PRESETS = {
  labirinto: [
    [tr('O labirinto do robô', 'The robot maze'), { linhas: LESSON.maze }],
    [tr('Um labirinto sem saída', 'A maze with no exit'), { linhas: ['I..#.', '.#.#.', '...##', '.#.#.', '.#.#F'] }],
    [tr('Labirinto 6x6 com quatro caminhos', '6x6 maze with four paths'), { linhas: ['I.#...', '.##.#.', '...#..', '##...#', '...#..', '.#...F'] }],
    [tr('Grade 4x4 com seis caminhos', '4x4 grid with six paths'), { linhas: ['I...', '.#..', '...#', '#..F'] }],
  ],
  rainhas: [[tr('N = 4', 'N = 4'), { N: 4 }], [tr('N = 5: 10 soluções', 'N = 5: 10 solutions'), { N: 5 }], [tr('N = 3: sem solução', 'N = 3: no solution'), { N: 3 }]],
  'rainhas-primeira': [[tr('N = 4', 'N = 4'), { N: 4 }], [tr('N = 5', 'N = 5'), { N: 5 }], [tr('N = 6: muitas voltas', 'N = 6: many backtracks'), { N: 6 }], [tr('N = 3: sem solução', 'N = 3: no solution'), { N: 3 }]],
  'rainhas-contagem': [[tr('Até N = 8', 'Up to N = 8'), { N: 8 }], [tr('Até N = 6', 'Up to N = 6'), { N: 6 }], [tr('Até N = 10', 'Up to N = 10'), { N: 10 }]],
  'subset-sum': [
    [tr('Pesos 3, 4, 5, 7 e 12 com T = 12', 'Weights 3, 4, 5, 7 and 12 with T = 12'), { pesos: LESSON.weights, T: 12, nomes: LESSON.names }],
    [tr('Os mesmos pesos com T = 16', 'The same weights with T = 16'), { pesos: LESSON.weights, T: 16, nomes: LESSON.names }],
    [tr('Pesos 4, 6, 8 e 10 com T = 15: sem solução', 'Weights 4, 6, 8 and 10 with T = 15: no solution'), { pesos: [4, 6, 8, 10], T: 15 }],
    [tr('Pesos 2, 3, 5 e 8 com T = 10', 'Weights 2, 3, 5 and 8 with T = 10'), { pesos: [2, 3, 5, 8], T: 10 }],
  ],
  'subset-sum-podas': [
    [tr('Pesos 3, 4, 5, 7 e 12 com T = 12', 'Weights 3, 4, 5, 7 and 12 with T = 12'), { pesos: LESSON.weights, T: 12, nomes: LESSON.names }],
    [tr('10 itens com T = 60', '10 items with T = 60'), { pesos: TEN, T: 60 }],
    [tr('10 itens com T = 65: sem solução', '10 items with T = 65: no solution'), { pesos: TEN, T: 65 }],
    [tr('Os pesos 3, 4, 5, 7 e 12 com T = 16', 'The weights 3, 4, 5, 7 and 12 with T = 16'), { pesos: LESSON.weights, T: 16, nomes: LESSON.names }],
  ],
};

const TREE_LEGEND = [['current', tr('chamada executando', 'call running')], ['dp-wait', tr('esperando na pilha', 'waiting on the stack')]];
const LEGENDS = {
  maze: [['current', tr('caminho atual e robô', 'current path and robot')], ['compared', tr('escolha válida', 'valid choice')], ['warn', tr('visitada e abandonada', 'visited and abandoned')], ['result', tr('caminho até a saída', 'path to the exit')]],
  queens: [...TREE_LEGEND, ['compared', tr('casa testada', 'square tested')], ['warn', tr('conflito', 'conflict')], ['result', tr('solução', 'solution')]],
  count: [['current', tr('N atual', 'current N')], ['result', tr('soluções', 'solutions')], ['bk-dead', tr('Nᴺ: tabuleiros da força bruta (uma rainha por linha)', 'Nᴺ: brute force boards (one queen per row)')]],
  subset: [...TREE_LEGEND, ['result', tr('soma == T (solução)', 'sum == T (solution)')], ['warn', tr('podado', 'pruned')], ['bk-dead', tr('acabaram os itens', 'out of items')]],
};

const CALC_HINT = tr('Os testes de cada passo aparecem aqui.', 'The tests of each step appear here.');

// ---------------------------------------------------------------------------
// Validação
// ---------------------------------------------------------------------------

const isInt = (value, [min, max]) => Number.isInteger(value) && value >= min && value <= max;

/** Mensagem de erro dos dados de um simulador, ou '' se estiverem bons. */
function dataError(id, entry) {
  const limit = LIMITS[id];
  if (!entry) return tr('Dados inválidos.', 'Invalid data.');
  switch (kindOf(id)) {
    case 'maze': {
      const { linhas } = entry;
      const [min, max] = limit.side;
      if (!Array.isArray(linhas) || linhas.length < min || linhas.length > max || !linhas.every((line) => typeof line === 'string' && line.length === linhas[0].length)) {
        return tr(`Use de ${min} a ${max} linhas, todas do mesmo tamanho.`, `Use ${min} to ${max} rows, all of the same length.`);
      }
      if (linhas[0].length < min || linhas[0].length > max) return tr(`Cada linha deve ter de ${min} a ${max} casas.`, `Each row must have ${min} to ${max} squares.`);
      if (!linhas.every((line) => /^[IF#.]+$/.test(line))) return tr('Use só I (entrada), F (saída), # (parede) e . (livre).', 'Use only I (entrance), F (exit), # (wall) and . (free).');
      const text = linhas.join('');
      if (text.split('I').length !== 2 || text.split('F').length !== 2) return tr('O labirinto precisa de exatamente uma entrada I e uma saída F.', 'The maze needs exactly one entrance I and one exit F.');
      const { calls } = mazeSearch(linhas);
      if (calls > limit.calls) return tr(`Esse labirinto faria ${calls} chamadas; use mais paredes (até ${limit.calls} chamadas) para a busca caber.`, `This maze would make ${calls} calls; use more walls (up to ${limit.calls} calls) so the search fits.`);
      return '';
    }
    case 'queens':
    case 'count': {
      if (!isInt(entry.N, limit.N)) return tr(`Use um N inteiro de ${limit.N[0]} a ${limit.N[1]}.`, `Use a whole N from ${limit.N[0]} to ${limit.N[1]}.`);
      if (limit.tests) {
        const { tests } = queensFirst(entry.N);
        if (tests > limit.tests) return tr(`Com N = ${entry.N}, seguro seria chamado ${tests} vezes; use outro N (até ${limit.tests}).`, `With N = ${entry.N}, safe would be called ${tests} times; use another N (up to ${limit.tests}).`);
      }
      return '';
    }
    default: {
      const { pesos, T } = entry;
      if (!Array.isArray(pesos) || pesos.length < 1 || pesos.length > limit.items || !pesos.every((p) => isInt(p, [1, limit.weight]))) {
        return tr(`Use de 1 a ${limit.items} pesos inteiros, de 1 a ${limit.weight}.`, `Use 1 to ${limit.items} whole weights, from 1 to ${limit.weight}.`);
      }
      if (!isInt(T, limit.T)) return tr(`T deve ser um inteiro de ${limit.T[0]} a ${limit.T[1]}.`, `T must be a whole number from ${limit.T[0]} to ${limit.T[1]}.`);
      const { calls } = subsetSearch(pesos, T, id === 'subset-sum-podas' ? 'prune' : 'slide');
      if (calls > limit.calls) return tr(`Esses pesos com T = ${T} fariam ${calls} chamadas; use menos itens ou outro T (até ${limit.calls} chamadas) para a árvore caber.`, `These weights with T = ${T} would make ${calls} calls; use fewer items or another T (up to ${limit.calls} calls) so the tree fits.`);
      return '';
    }
  }
}

const copyEntry = (id, entry) => {
  switch (kindOf(id)) {
    case 'maze': return { linhas: [...entry.linhas] };
    case 'queens':
    case 'count': return { N: entry.N };
    default: {
      const copy = { pesos: [...entry.pesos], T: entry.T };
      if (Array.isArray(entry.nomes) && entry.nomes.length === entry.pesos.length) copy.nomes = [...entry.nomes];
      return copy;
    }
  }
};

// ---------------------------------------------------------------------------
// Leitura do editor
// ---------------------------------------------------------------------------

const numbers = (text) => String(text).split(/[^\d-]+/).filter(Boolean).map(Number);

const PARSERS = {
  maze: (text) => {
    const linhas = String(text).toUpperCase().split(/[\s/|,;]+/).filter(Boolean);
    return linhas.length ? { value: { linhas } } : { error: tr('Digite as linhas do labirinto separadas por /, como I..#/.#../...F.', 'Enter the rows of the maze separated by /, like I..#/.#../...F.') };
  },
  queens: (text) => {
    const values = numbers(text);
    return values.length === 1 ? { value: { N: values[0] } } : { error: tr('Digite um único número inteiro, o N.', 'Enter a single whole number, N.') };
  },
  subset: (text) => {
    const values = numbers(text);
    return values.length ? { value: { pesos: values } } : { error: tr('Digite os pesos separados por espaço ou vírgula, como 3 4 5 7 12.', 'Enter the weights separated by space or comma, like 3 4 5 7 12.') };
  },
};
PARSERS.count = PARSERS.queens;

const formatEntry = (id, entry) => {
  switch (kindOf(id)) {
    case 'maze': return entry.linhas.join('/');
    case 'queens':
    case 'count': return String(entry.N);
    default: return entry.pesos.join(' ');
  }
};

// ---------------------------------------------------------------------------
// Dados aleatórios
// ---------------------------------------------------------------------------

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function randomMaze() {
  const R = randomInt(4, 6);
  const C = randomInt(4, 6);
  const rows = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (__, c) => {
    if (r === 0 && c === 0) return 'I';
    if (r === R - 1 && c === C - 1) return 'F';
    return Math.random() < 0.34 ? '#' : '.';
  }).join(''));
  return { linhas: rows };
}

function randomEntry(id, current) {
  const limit = LIMITS[id];
  for (let attempt = 0; attempt < 400; attempt += 1) {
    let entry;
    switch (kindOf(id)) {
      case 'maze': {
        entry = randomMaze();
        const { calls, paths } = mazeSearch(entry.linhas);
        if (calls < 10 || (!paths.length && attempt < 300)) continue;
        break;
      }
      case 'queens':
      case 'count': entry = { N: randomInt(Math.max(3, limit.N[0]), limit.N[1]) }; break;
      default: {
        const count = randomInt(3, Math.min(limit.items, id === 'subset-sum' ? 5 : 8));
        const pesos = Array.from({ length: count }, () => randomInt(1, 15));
        const total = pesos.reduce((a, b) => a + b, 0);
        entry = { pesos, T: randomInt(Math.max(limit.T[0], 3), Math.max(3, Math.min(limit.T[1], Math.round(total * 0.6)))) };
      }
    }
    if (!dataError(id, entry) && JSON.stringify(entry) !== JSON.stringify(current)) return entry;
  }
  return DEFAULT_DATA[id];
}

// ---------------------------------------------------------------------------

const EDITORS = {
  maze: {
    title: tr('Desenhe o labirinto', 'Draw the maze'), label: tr('Linhas do labirinto, separadas por /', 'Rows of the maze, separated by /'), placeholder: 'I...#/##.##/...#./.##../....F', random: tr('Sortear labirinto', 'Random maze'),
    help: (id) => tr(`I é a entrada, F a saída, # parede e . casa livre. De ${LIMITS[id].side[0]} a ${LIMITS[id].side[1]} linhas e colunas, com até ${LIMITS[id].calls} chamadas.`, `I is the entrance, F the exit, # a wall and . a free square. ${LIMITS[id].side[0]} to ${LIMITS[id].side[1]} rows and columns, with up to ${LIMITS[id].calls} calls.`),
  },
  queens: {
    title: tr('Escolha o N', 'Choose N'), label: tr('Tamanho do tabuleiro N', 'Board size N'), placeholder: '4', random: tr('Sortear N', 'Random N'),
    help: (id) => tr(`Um inteiro de ${LIMITS[id].N[0]} a ${LIMITS[id].N[1]}: N rainhas num tabuleiro N×N.`, `A whole number from ${LIMITS[id].N[0]} to ${LIMITS[id].N[1]}: N queens on an N×N board.`),
  },
  count: {
    title: tr('Até qual N?', 'Up to which N?'), label: tr('Contar as soluções de N = 1 até', 'Count the solutions from N = 1 up to'), placeholder: '8', random: tr('Sortear N', 'Random N'),
    help: (id) => tr(`Um inteiro de ${LIMITS[id].N[0]} a ${LIMITS[id].N[1]}. Cada passo é um tabuleiro inteiro, de 1×1 a N×N.`, `A whole number from ${LIMITS[id].N[0]} to ${LIMITS[id].N[1]}. Each step is a whole board, from 1×1 to N×N.`),
  },
  subset: {
    title: tr('Escolha os pesos', 'Choose the weights'), label: tr('Pesos dos itens (A)', 'Item weights (A)'), placeholder: '3 4 5 7 12', random: tr('Sortear itens', 'Random items'),
    help: (id) => tr(`De 1 a ${LIMITS[id].items} pesos inteiros e positivos, de 1 a ${LIMITS[id].weight}, na ordem em que a busca os percorre. O alvo T fica nos parâmetros.`, `1 to ${LIMITS[id].items} positive whole weights, from 1 to ${LIMITS[id].weight}, in the order the search goes through them. The target T is in the parameters.`),
  },
};

function sizeBadge(id, entry) {
  switch (kindOf(id)) {
    case 'maze': return `${entry.linhas.length}x${entry.linhas[0].length}`;
    case 'queens': return `${entry.N}×${entry.N}`;
    case 'count': return tr(`N até ${entry.N}`, `N up to ${entry.N}`);
    default: return tr(`${entry.pesos.length} ite${entry.pesos.length === 1 ? 'm' : 'ns'}`, `${entry.pesos.length} item${entry.pesos.length === 1 ? '' : 's'}`);
  }
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const targetHelp = (id) => tr(`De ${LIMITS[id].T[0]} a ${LIMITS[id].T[1]}. O simulador muda assim que você digita.`, `From ${LIMITS[id].T[0]} to ${LIMITS[id].T[1]}. The simulator updates as you type.`);

export const backtrackingModule = {
  id: 'backtracking',
  name: tr('Backtracking', 'Backtracking'),
  category: { name: tr('Algoritmos', 'Algorithms'), anchor: 'algoritmos' },
  version: '1.0',
  visualizationTitle: tr('Tenta, checa, avança e volta', 'Try, check, advance and go back'),
  defaultAlgorithmId: 'labirinto',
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
      <label class="field-label" for="bk-input">${editor.label}</label>
      <div class="input-action-row">
        <input id="bk-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${escapeText(editor.placeholder)}" aria-describedby="bk-help bk-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="bk-help" class="field-help">${editor.help(id)}</p>
      <p id="bk-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${editor.random}</span></button></div>`;
  },

  renderConfig({ state }) {
    const id = state.algorithmId;
    if (kindOf(id) !== 'subset') return '';
    const [min, max] = LIMITS[id].T;
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Escolha o alvo', 'Choose the target')}</h2></div></div>
      <label class="config-field"><span>${tr('Peso total desejado (T)', 'Desired total weight (T)')}</span><input id="bk-target" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${state.data[id].T}" data-module-input="T" /><small id="bk-target-help">${targetHelp(id)}</small></label>`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    const kind = kindOf(id);
    const scene = step.scene ?? {};
    const calc = renderCalc(step, escapeText, CALC_HINT);
    if (kind === 'count') {
      return `
        <div class="sort-stage bk-stage">
          ${renderCount(scene.count, escapeText)}
          ${legend(LEGENDS.count)}
        </div>`;
    }
    if (kind === 'maze') {
      return `
        <div class="sort-stage bk-stage">
          ${renderMaze(scene.maze, escapeText)}
          ${calc}
          ${renderAction(step, escapeText)}
          ${renderStats(step)}
          ${legend(LEGENDS.maze)}
        </div>`;
    }
    const main = kind === 'queens'
      ? `${renderBoard(scene.board, escapeText)}${calc}${renderAction(step, escapeText)}`
      : `${renderMemory(scene.memory, escapeText)}${calc}${renderAction(step, escapeText)}`;
    return `
      <div class="cs-stage dp-stage bk-stage">
        ${renderTree(scene.tree, escapeText)}
        <div class="cs-body">
          <div class="cs-main">
            ${main}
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
    if (name !== 'T') return;
    const entry = { ...app.state.data[id], T: Number(input.value) };
    const help = document.querySelector('#bk-target-help');
    const error = input.value === '' ? tr('Digite um valor.', 'Enter a value.') : dataError(id, entry);
    input.classList.toggle('invalid', Boolean(error));
    if (help) help.textContent = error || targetHelp(id);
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
        if (kindOf(id) === 'subset' && JSON.stringify(entry.pesos) !== JSON.stringify(current.pesos)) delete entry.nomes;
        error = dataError(id, entry);
      }
      if (error) {
        app.state.inputError = error;
        app.renderEditor();
        document.querySelector('#bk-input')?.focus();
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

