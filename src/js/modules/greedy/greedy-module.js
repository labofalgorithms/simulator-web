import {
  ACTIVITIES, COUNTER_COINS, DEFAULT_DATA, LESSON_COINS, LIMITS, TRIP_ITEMS, algorithms, buildSteps, descending, greedyChange,
} from './algorithms.js';
import {
  renderActivities, renderCriteria, renderKnapsack, renderMemory, renderStacks, renderSweep, renderVersus,
} from './views.js';
import { icons } from '../../core/icons.js';
import { legend, renderCompare, renderStats } from '../shared/sort-view.js';
import { fmt } from '../shared/sort-steps.js';
import { tr } from '../../core/i18n.js';

const COIN_SIMS = ['troco-ideia', 'troco', 'troco-falha', 'troco-sistemas'];
const ACTIVITY_SIMS = ['atividades', 'atividades-criterios'];
const kindOf = (id) => (COIN_SIMS.includes(id) ? 'coins' : ACTIVITY_SIMS.includes(id) ? 'activities' : 'items');

const A = (nome, inicio, fim) => ({ nome, inicio, fim });
const I = (nome, peso, valor) => ({ nome, peso, valor });
const CAMPING = [I(tr('Barraca', 'Tent'), 4, 40), I(tr('Lanterna', 'Torch'), 1, 15), I(tr('Livro', 'Book'), 2, 10), I(tr('Lanche', 'Snack'), 1, 12)];

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados].
const PRESETS = {
  'troco-ideia': [
    [tr('37 centavos com 50, 25, 10, 5 e 1', '37 cents with 50, 25, 10, 5 and 1'), { moedas: LESSON_COINS, valor: 37 }],
    [tr('99 centavos com 50, 25, 10, 5 e 1', '99 cents with 50, 25, 10, 5 and 1'), { moedas: LESSON_COINS, valor: 99 }],
    [tr('9 centavos com 5 e 3: o guloso fica sem opção', '9 cents with 5 and 3: greedy runs out of options'), { moedas: [5, 3], valor: 9 }],
  ],
  troco: [
    [tr('91 centavos com 50, 25, 10, 5 e 1', '91 cents with 50, 25, 10, 5 and 1'), { moedas: LESSON_COINS, valor: 91 }],
    [tr('99 centavos com 50, 25, 10, 5 e 1', '99 cents with 50, 25, 10, 5 and 1'), { moedas: LESSON_COINS, valor: 99 }],
    [tr('30 centavos com 25, 10 e 1', '30 cents with 25, 10 and 1'), { moedas: [25, 10, 1], valor: 30 }],
  ],
  'troco-falha': [
    [tr('Moedas {1, 3, 4} e troco de 6', 'Coins {1, 3, 4} and change of 6'), { moedas: COUNTER_COINS, valor: 6 }],
    [tr('Moedas {1, 10, 25} e troco de 30', 'Coins {1, 10, 25} and change of 30'), { moedas: [25, 10, 1], valor: 30 }],
    [tr('Moedas {3, 5} e troco de 9: o guloso trava', 'Coins {3, 5} and change of 9: greedy gets stuck'), { moedas: [5, 3], valor: 9 }],
    [tr('Moedas de 50, 25, 10, 5 e 1 e troco de 91: o guloso acerta', 'Coins of 50, 25, 10, 5 and 1 and change of 91: greedy gets it right'), { moedas: LESSON_COINS, valor: 91 }],
  ],
  'troco-sistemas': [
    [tr('Sistema {1, 3, 4}', 'System {1, 3, 4}'), { moedas: COUNTER_COINS }],
    [tr('Sistema {1, 5, 10, 25, 50}', 'System {1, 5, 10, 25, 50}'), { moedas: LESSON_COINS }],
    [tr('Sistema {1, 10, 25}', 'System {1, 10, 25}'), { moedas: [25, 10, 1] }],
    [tr('Sistema {3, 5}, sem a moeda de 1', 'System {3, 5}, without the 1 coin'), { moedas: [5, 3] }],
  ],
  atividades: [
    [tr('A1 (3, 4), A2 (0, 5), A3 (1, 2), A4 (5, 7)', 'A1 (3, 4), A2 (0, 5), A3 (1, 2), A4 (5, 7)'), { lista: ACTIVITIES.debug }],
    [tr('Cinco atividades de 0 a 9', 'Five activities from 0 to 9'), { lista: ACTIVITIES.timeline }],
    [tr('Cinco atividades: a seleção fica com A1, A4 e A5', 'Five activities: the selection keeps A1, A4 and A5'), { lista: ACTIVITIES.java }],
  ],
  'atividades-criterios': [
    [tr('Uma atividade longa e uma curta que atrapalham', 'A long activity and a short one that get in the way'), { lista: ACTIVITIES.criteria }],
    [tr('Cinco atividades de 0 a 9', 'Five activities from 0 to 9'), { lista: ACTIVITIES.timeline }],
    [tr('A curta no meio de duas longas', 'The short one between two long ones'), { lista: [A('A1', 0, 5), A('A2', 4, 7), A('A3', 6, 11)] }],
  ],
  mochila: [
    [tr('Viagem: água, comida e roupas, 5 kg', 'Trip: water, food and clothes, 5 kg'), { itens: TRIP_ITEMS, capacidade: 5 }],
    [tr('Os mesmos itens, 6 kg: tudo cabe', 'The same items, 6 kg: everything fits'), { itens: TRIP_ITEMS, capacidade: 6 }],
    [tr('Acampamento, 5 kg', 'Camping, 5 kg'), { itens: CAMPING, capacidade: 5 }],
  ],
  'mochila-01': [
    [tr('Viagem: água, comida e roupas, 5 kg', 'Trip: water, food and clothes, 5 kg'), { itens: TRIP_ITEMS, capacidade: 5 }],
    [tr('Os mesmos itens, 6 kg: o guloso acerta', 'The same items, 6 kg: greedy gets it right'), { itens: TRIP_ITEMS, capacidade: 6 }],
    [tr('Acampamento, 5 kg', 'Camping, 5 kg'), { itens: CAMPING, capacidade: 5 }],
  ],
};

const LEGENDS = {
  'troco-ideia': [['current', tr('moeda escolhida', 'coin chosen')], ['outside', tr('moeda descartada', 'coin discarded')], ['gr-new', tr('moeda que acabou de entrar no troco', 'coin that just went into the change')]],
  troco: [['current', tr('moeda (a seta do PARA CADA)', 'coin (the FOR EACH arrow)')], ['outside', tr('moeda já tentada', 'coin already tried')], ['gr-new', tr('moeda que acabou de entrar na solução', 'coin that just went into the solution')]],
  'troco-falha': [['current', tr('moeda testada', 'coin tested')], ['result', tr('ótimo', 'optimal')], ['warn', tr('guloso pior que o ótimo', 'greedy worse than the optimum')]],
  'troco-sistemas': [['result', tr('guloso = ótimo', 'greedy = optimal')], ['warn', tr('guloso erra', 'greedy goes wrong')], ['outside', tr('sem troco exato', 'no exact change')]],
  atividades: [['current', tr('atividade em teste', 'activity being tested')], ['result', tr('na solução', 'in the solution')], ['outside', tr('não selecionada', 'not selected')], ['pointer-i', tr('fim_atual', 'current_end')]],
  'atividades-criterios': [['current', tr('atividade da rodada', 'activity of the round')], ['result', tr('escolhida', 'chosen')], ['warn', tr('conflita com uma escolhida', 'conflicts with a chosen one')], ['outside', tr('descartada', 'discarded')]],
  mochila: [['current', tr('item em teste', 'item being tested')], ['result', tr('na mochila (inteiro ou em parte)', 'in the knapsack (whole or in part)')], ['outside', tr('ficou de fora', 'left out')]],
  'mochila-01': [['current', tr('item em teste', 'item being tested')], ['result', tr('na mochila', 'in the knapsack')], ['outside', tr('ficou de fora', 'left out')]],
};

const HINTS = {
  'troco-ideia': tr('O teste "escolha for viável" (a moeda cabe no que falta?) aparece aqui.', 'The test "choice is feasible" (does the coin fit in what is left?) appears here.'),
  troco: tr('O teste valor ≥ moeda do ENQUANTO aparece aqui.', 'The WHILE test value ≥ coin appears here.'),
  'troco-falha': tr('Cada moeda é testada contra o valor que falta.', 'Each coin is tested against the value left.'),
  atividades: tr('O teste inicio ≥ fim_atual aparece aqui.', 'The test start ≥ current_end appears here.'),
  mochila: tr('Os testes item.peso ≤ espaco e espaco > 0 aparecem aqui.', 'The tests item.weight ≤ space and space > 0 appear here.'),
  'mochila-01': tr('O teste item.peso ≤ espaco aparece aqui.', 'The test item.weight ≤ space appears here.'),
};

const VIEWS = {
  stacks: renderStacks, memory: renderMemory, versus: renderVersus, sweep: renderSweep, activities: renderActivities, criteria: renderCriteria, knapsack: renderKnapsack,
};

// ---------------------------------------------------------------------------
// Validação e leitura dos dados
// ---------------------------------------------------------------------------

const isCoins = (values) => Array.isArray(values) && values.length >= LIMITS.coins.min && values.length <= LIMITS.coins.max
  && values.every((value) => Number.isInteger(value) && value >= 1 && value <= LIMITS.coins.value);
const isChange = (value) => Number.isInteger(value) && value >= LIMITS.change.min && value <= LIMITS.change.max;
const isActivity = (a) => a && typeof a.nome === 'string' && a.nome && Number.isInteger(a.inicio) && Number.isInteger(a.fim) && a.inicio >= 0 && a.fim <= LIMITS.activities.time && a.inicio < a.fim;
const isActivities = (list) => Array.isArray(list) && list.length >= LIMITS.activities.min && list.length <= LIMITS.activities.max
  && list.every(isActivity) && new Set(list.map((a) => a.nome)).size === list.length;
const isItem = (item) => item && typeof item.nome === 'string' && item.nome && Number.isFinite(item.peso) && Number.isFinite(item.valor)
  && item.peso > 0 && item.peso <= LIMITS.items.weight && item.valor > 0 && item.valor <= LIMITS.items.value;
const isItems = (items) => Array.isArray(items) && items.length >= LIMITS.items.min && items.length <= LIMITS.items.max
  && items.every(isItem) && new Set(items.map((item) => item.nome)).size === items.length;
const isCapacity = (value) => Number.isFinite(value) && value > 0 && value <= LIMITS.items.capacity;

/** Um troco desenhável: o guloso não passa de LIMITS.change.coins moedas. */
const changeError = (valor, moedas) => {
  if (!isChange(valor)) return tr(`O troco deve ser um número inteiro de ${LIMITS.change.min} a ${LIMITS.change.max}.`, `The change must be a whole number from ${LIMITS.change.min} to ${LIMITS.change.max}.`);
  const count = greedyChange(valor, moedas).coins.length;
  if (count > LIMITS.change.coins) return tr(`Esse troco precisaria de ${count} moedas; use um valor menor (até ${LIMITS.change.coins} moedas) para a visualização caber.`, `That change would need ${count} coins; use a smaller value (up to ${LIMITS.change.coins} coins) so the visualization fits.`);
  return '';
};

function validEntry(id, entry) {
  if (!entry) return false;
  if (kindOf(id) === 'coins') return isCoins(entry.moedas) && (id === 'troco-sistemas' || !changeError(entry.valor, entry.moedas));
  if (kindOf(id) === 'activities') return isActivities(entry.lista);
  return isItems(entry.itens) && isCapacity(entry.capacidade);
}

const copyEntry = (id, entry) => {
  if (kindOf(id) === 'coins') return id === 'troco-sistemas' ? { moedas: descending(entry.moedas) } : { moedas: descending(entry.moedas), valor: entry.valor };
  if (kindOf(id) === 'activities') return { lista: entry.lista.map((a) => ({ ...a })) };
  return { itens: entry.itens.map((item) => ({ ...item })), capacidade: entry.capacidade };
};

function parseCoins(text) {
  const tokens = String(text).split(/[;,\s{}]+/).filter(Boolean);
  if (tokens.length < LIMITS.coins.min) return { error: tr('Digite pelo menos uma moeda.', 'Enter at least one coin.') };
  const values = tokens.map(Number);
  if (!values.every((value) => Number.isInteger(value) && value >= 1 && value <= LIMITS.coins.value)) {
    return { error: tr(`Use apenas valores inteiros de moeda, de 1 a ${LIMITS.coins.value} centavos, separados por espaço ou vírgula.`, `Use only whole coin values, from 1 to ${LIMITS.coins.value} cents, separated by space or comma.`) };
  }
  const coins = descending(values);
  if (coins.length > LIMITS.coins.max) return { error: tr(`Use no máximo ${LIMITS.coins.max} moedas diferentes.`, `Use at most ${LIMITS.coins.max} different coins.`) };
  return { value: coins };
}

const NAME = /^[\p{L}_][\p{L}\p{N}_]{0,5}$/u;

/** "A1(3,4) A2(0,5)", "(3, 4); (0, 5)" ou "3-4, 0-5". Sem nome, a atividade vira A1, A2... */
function parseActivities(text) {
  const pattern = /(?:([\p{L}_][\p{L}\p{N}_]*)\s*)?\(\s*(\d+)\s*[,;]\s*(\d+)\s*\)|(\d+)\s*-\s*(\d+)/gu;
  const list = [];
  let rest = String(text);
  for (const match of String(text).matchAll(pattern)) {
    const [whole, name, a, b, c, d] = match;
    rest = rest.replace(whole, ' ');
    list.push({ nome: name ?? '', inicio: Number(a ?? c), fim: Number(b ?? d) });
  }
  const format = tr('Escreva cada atividade como A1(3, 4), com o nome, o início e o fim; ou só 3-4.', 'Write each activity as A1(3, 4), with the name, the start and the finish; or just 3-4.');
  if (rest.replace(/[\s,;]+/g, '') !== '') return { error: format };
  if (list.length < LIMITS.activities.min) return { error: tr(`Digite pelo menos ${LIMITS.activities.min} atividades. ${format}`, `Enter at least ${LIMITS.activities.min} activities. ${format}`) };
  if (list.length > LIMITS.activities.max) return { error: tr(`Use no máximo ${LIMITS.activities.max} atividades para a linha do tempo caber.`, `Use at most ${LIMITS.activities.max} activities so the timeline fits.`) };
  list.forEach((a, index) => { if (!a.nome) a.nome = `A${index + 1}`; });
  if (list.some((a) => !NAME.test(a.nome))) return { error: tr('Os nomes devem ter até 6 letras ou números, começando por uma letra.', 'Names must have up to 6 letters or digits, starting with a letter.') };
  if (new Set(list.map((a) => a.nome)).size !== list.length) return { error: tr('Cada atividade precisa de um nome diferente.', 'Each activity needs a different name.') };
  if (list.some((a) => a.fim > LIMITS.activities.time)) return { error: tr(`Os horários vão de 0 a ${LIMITS.activities.time}.`, `Times go from 0 to ${LIMITS.activities.time}.`) };
  if (list.some((a) => a.inicio >= a.fim)) return { error: tr('Cada atividade precisa começar antes de terminar (início < fim).', 'Each activity has to start before it finishes (start < finish).') };
  return { value: list };
}

/** "Água 1 60; Comida 2 100" (nome, peso, utilidade), um item por ponto e vírgula ou por linha. */
function parseItems(text) {
  const chunks = String(text).split(/[;\n]+/).map((chunk) => chunk.trim()).filter(Boolean);
  const format = tr('Escreva cada item como nome, peso e utilidade, separados por espaço, e os itens por ponto e vírgula: Água 1 60; Comida 2 100.', 'Write each item as name, weight and usefulness, separated by spaces, and the items by semicolons: Water 1 60; Food 2 100.');
  if (chunks.length < LIMITS.items.min) return { error: tr(`Digite pelo menos ${LIMITS.items.min} itens. ${format}`, `Enter at least ${LIMITS.items.min} items. ${format}`) };
  if (chunks.length > LIMITS.items.max) return { error: tr(`Use no máximo ${LIMITS.items.max} itens.`, `Use at most ${LIMITS.items.max} items.`) };
  const items = [];
  for (const [index, chunk] of chunks.entries()) {
    const parts = chunk.split(/\s+/);
    if (parts.length < 2) return { error: format };
    const valor = Number(parts.pop().replace(',', '.'));
    const peso = Number(parts.pop().replace(',', '.'));
    const nome = parts.join(' ') || tr(`Item ${index + 1}`, `Item ${index + 1}`);
    if (!Number.isFinite(peso) || !Number.isFinite(valor)) return { error: format };
    if (peso <= 0 || peso > LIMITS.items.weight) return { error: tr(`O peso de ${nome} deve ser maior que 0 e no máximo ${LIMITS.items.weight}.`, `The weight of ${nome} must be greater than 0 and at most ${LIMITS.items.weight}.`) };
    if (valor <= 0 || valor > LIMITS.items.value) return { error: tr(`A utilidade de ${nome} deve ser maior que 0 e no máximo ${LIMITS.items.value}.`, `The usefulness of ${nome} must be greater than 0 and at most ${LIMITS.items.value}.`) };
    if (nome.length > 14) return { error: tr('Use nomes de até 14 caracteres.', 'Use names of up to 14 characters.') };
    items.push({ nome, peso, valor });
  }
  if (new Set(items.map((item) => item.nome)).size !== items.length) return { error: tr('Cada item precisa de um nome diferente.', 'Each item needs a different name.') };
  return { value: items };
}

const PARSERS = { coins: parseCoins, activities: parseActivities, items: parseItems };

const formatEntry = (id, entry) => {
  if (kindOf(id) === 'coins') return entry.moedas.join(', ');
  if (kindOf(id) === 'activities') return entry.lista.map((a) => `${a.nome}(${a.inicio}, ${a.fim})`).join(' ');
  return entry.itens.map((item) => `${item.nome} ${fmt(item.peso)} ${fmt(item.valor)}`).join('; ');
};

// ---------------------------------------------------------------------------
// Dados aleatórios
// ---------------------------------------------------------------------------

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function randomEntry(id, current) {
  if (id === 'troco-sistemas') {
    const set = new Set([1]);
    const size = randomInt(2, 3);
    while (set.size < size + 1) set.add(randomInt(2, 30));
    return { moedas: descending([...set]) };
  }
  if (kindOf(id) === 'coins') {
    let valor;
    do valor = randomInt(5, 199); while (changeError(valor, current.moedas));
    return { moedas: current.moedas, valor };
  }
  if (kindOf(id) === 'activities') {
    const count = randomInt(4, 6);
    const lista = Array.from({ length: count }, (_, index) => {
      const inicio = randomInt(0, 9);
      return A(`A${index + 1}`, inicio, Math.min(12, inicio + randomInt(1, 4)));
    });
    return { lista };
  }
  const names = tr('Água Comida Roupas Lanterna Barraca Livro Lanche', 'Water Food Clothes Torch Tent Book Snack').split(' ');
  const count = randomInt(3, 5);
  const itens = names.slice(0, count).map((nome) => I(nome, randomInt(1, 5), randomInt(2, 20) * 5));
  const total = itens.reduce((sum, item) => sum + item.peso, 0);
  return { itens, capacidade: Math.max(1, Math.round(total * (0.4 + Math.random() * 0.3))) };
}

// ---------------------------------------------------------------------------

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const EDITORS = {
  coins: {
    title: tr('Escolha as moedas', 'Choose the coins'),
    label: tr('Moedas disponíveis (em centavos)', 'Available coins (in cents)'),
    help: tr(`De ${LIMITS.coins.min} a ${LIMITS.coins.max} moedas diferentes, de 1 a ${LIMITS.coins.value} centavos, separadas por espaço ou vírgula. O algoritmo as usa da maior para a menor.`, `From ${LIMITS.coins.min} to ${LIMITS.coins.max} different coins, from 1 to ${LIMITS.coins.value} cents, separated by space or comma. The algorithm uses them from largest to smallest.`),
    placeholder: '50, 25, 10, 5, 1',
    random: tr('Sortear troco', 'Random change'),
  },
  activities: {
    title: tr('Monte as atividades', 'Build the activities'),
    label: tr('Atividades: nome(início, fim)', 'Activities: name(start, finish)'),
    help: tr(`De ${LIMITS.activities.min} a ${LIMITS.activities.max} atividades com horários inteiros de 0 a ${LIMITS.activities.time}, como A1(3, 4) A2(0, 5). Uma atividade pode começar no mesmo instante em que outra termina.`, `From ${LIMITS.activities.min} to ${LIMITS.activities.max} activities with whole times from 0 to ${LIMITS.activities.time}, like A1(3, 4) A2(0, 5). An activity can start at the same moment another one finishes.`),
    placeholder: 'A1(3, 4) A2(0, 5) A3(1, 2) A4(5, 7)',
    random: tr('Sortear atividades', 'Random activities'),
  },
  items: {
    title: tr('Monte os itens', 'Build the items'),
    label: tr('Itens: nome, peso (kg) e utilidade', 'Items: name, weight (kg) and usefulness'),
    help: tr(`De ${LIMITS.items.min} a ${LIMITS.items.max} itens separados por ponto e vírgula, como Água 1 60; Comida 2 100. Pesos e utilidades podem ter casas decimais.`, `From ${LIMITS.items.min} to ${LIMITS.items.max} items separated by semicolons, like Water 1 60; Food 2 100. Weights and usefulness can have decimals.`),
    placeholder: tr('Água 1 60; Comida 2 100; Roupas 3 120', 'Water 1 60; Food 2 100; Clothes 3 120'),
    random: tr('Sortear itens', 'Random items'),
  },
};

function sizeBadge(id, entry) {
  if (kindOf(id) === 'coins') return tr(`${entry.moedas.length} moeda${entry.moedas.length === 1 ? '' : 's'}`, `${entry.moedas.length} coin${entry.moedas.length === 1 ? '' : 's'}`);
  if (kindOf(id) === 'activities') return tr(`${entry.lista.length} atividades`, `${entry.lista.length} activities`);
  return tr(`${entry.itens.length} itens`, `${entry.itens.length} items`);
}

export const greedyModule = {
  id: 'algoritmos-gulosos',
  name: tr('Algoritmos Gulosos', 'Greedy Algorithms'),
  category: { name: tr('Algoritmos', 'Algorithms'), anchor: 'algoritmos' },
  version: '1.0',
  visualizationTitle: tr('Escolhas gulosas passo a passo', 'Greedy choices step by step'),
  defaultAlgorithmId: 'troco-ideia',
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
    return Object.fromEntries(algorithms.map(({ id }) => [id, copyEntry(id, validEntry(id, data[id]) ? data[id] : DEFAULT_DATA[id])]));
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
    const draft = typeof state.draft === 'object' ? state.draft[id] : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${editor.title}</h2></div>
        <span class="size-badge">${sizeBadge(id, state.data[id])}</span>
      </div>
      <label class="field-label" for="greedy-input">${editor.label}</label>
      <div class="input-action-row">
        <input id="greedy-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${escapeText(editor.placeholder)}" aria-describedby="greedy-help greedy-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="greedy-help" class="field-help">${editor.help}</p>
      <p id="greedy-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${id === 'troco-sistemas' ? tr('Sortear moedas', 'Random coins') : editor.random}</span></button></div>`;
  },

  renderConfig({ state }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const heading = (title) => `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${title}</h2></div></div>`;
    if (kindOf(id) === 'coins' && id !== 'troco-sistemas') {
      return `${heading(tr('Escolha o troco', 'Choose the change'))}
        <label class="config-field"><span>${tr('Troco (em centavos)', 'Change (in cents)')}</span><input id="change-input" type="number" inputmode="numeric" min="${LIMITS.change.min}" max="${LIMITS.change.max}" step="1" value="${entry.valor}" data-module-input="valor" /><small id="change-help">${tr(`De ${LIMITS.change.min} a ${LIMITS.change.max}. O simulador muda assim que você digita.`, `From ${LIMITS.change.min} to ${LIMITS.change.max}. The simulator updates as you type.`)}</small></label>`;
    }
    if (kindOf(id) === 'items') {
      return `${heading(tr('Escolha a capacidade', 'Choose the capacity'))}
        <label class="config-field"><span>${tr('Capacidade da mochila (kg)', 'Knapsack capacity (kg)')}</span><input id="capacity-input" type="number" inputmode="decimal" min="0.5" max="${LIMITS.items.capacity}" step="any" value="${entry.capacidade}" data-module-input="capacidade" /><small id="capacity-help">${tr(`Maior que 0 e até ${LIMITS.items.capacity} kg. O simulador muda assim que você digita.`, `Greater than 0 and up to ${LIMITS.items.capacity} kg. The simulator updates as you type.`)}</small></label>`;
    }
    return '';
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    const scene = step.scene;
    const body = VIEWS[scene.kind](scene, escapeText);
    const compare = HINTS[id] ? renderCompare(step, escapeText, HINTS[id]) : '';
    return `
      <div class="sort-stage gr-stage">
        ${body}
        ${compare}
        ${renderStats(step)}
        ${legend(LEGENDS[id] ?? [])}
      </div>`;
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    switch (name) {
      case 'draft':
        app.state.draft = { ...app.state.draft, [id]: input.value };
        break;
      case 'valor': {
        const value = Number(input.value);
        const help = document.querySelector('#change-help');
        const error = input.value === '' ? tr('Digite um valor.', 'Enter a value.') : changeError(value, app.state.data[id].moedas);
        input.classList.toggle('invalid', Boolean(error));
        if (help) help.textContent = error || tr(`De ${LIMITS.change.min} a ${LIMITS.change.max}. O simulador muda assim que você digita.`, `From ${LIMITS.change.min} to ${LIMITS.change.max}. The simulator updates as you type.`);
        if (error) break;
        app.state.data = { ...app.state.data, [id]: { ...app.state.data[id], valor: value } };
        app.rebuildSteps();
        break;
      }
      case 'capacidade': {
        const value = Number(input.value);
        const ok = input.value !== '' && isCapacity(value);
        input.classList.toggle('invalid', !ok);
        if (!ok) break;
        app.state.data = { ...app.state.data, [id]: { ...app.state.data[id], capacidade: value } };
        app.rebuildSteps();
        break;
      }
      default:
        break;
    }
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];

    if (action === 'apply-data') {
      const kind = kindOf(id);
      const parsed = PARSERS[kind](app.state.draft[id] ?? '');
      let error = parsed.error;
      let entry;
      if (!error) {
        if (kind === 'coins') entry = id === 'troco-sistemas' ? { moedas: parsed.value } : { moedas: parsed.value, valor: current.valor };
        else if (kind === 'activities') entry = { lista: parsed.value };
        else entry = { itens: parsed.value, capacidade: current.capacidade };
        if (kind === 'coins' && id !== 'troco-sistemas') error = changeError(entry.valor, entry.moedas);
      }
      if (error) {
        app.state.inputError = error;
        app.renderEditor();
        document.querySelector('#greedy-input')?.focus();
        return;
      }
      app.setData({ ...app.state.data, [id]: entry });
      return;
    }

    if (action === 'preset') {
      app.setData({ ...app.state.data, [id]: PRESETS[id][Number(button.dataset.index)][1] });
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

