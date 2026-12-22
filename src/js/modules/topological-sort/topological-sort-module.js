import {
  ACTIVITIES, APART, CYCLIC, DEFAULT_DATA, DIAMOND, MAIN, MERGE, SHORTCUT, algorithms, buildSteps,
} from './algorithms.js';
import {
  LABEL, MAX_EDGES, MAX_VERTICES, compareVertex, formatGraph, readGraph,
} from '../bfs/model.js';
import { ERRORS } from '../shared/graph-input.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const on = (graph, extra = {}) => ({ ...graph, ...extra });
const order = (graph, text) => on(graph, { order: text.split(' ') });
const plan = (graph, off = []) => on(graph, { names: ACTIVITIES, off });
/** Ordem proposta: aceita vértices faltando, repetidos ou de fora, que o simulador deve recusar. */
const MAX_ORDER = MAX_VERTICES + 2;

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const GRAPHS = [
  [tr('Implantação de software: um DAG com duas fontes', 'Software deployment: a DAG with two sources'), MAIN],
  [tr('A implantação com a aresta (G, B)', 'The deployment with the edge (G, B)'), CYCLIC],
  [tr('Dois ramos independentes', 'Two independent branches'), DIAMOND],
  [tr('Duas fontes que convergem', 'Two sources that meet'), MERGE],
];
const PRESETS = {
  validar: [
    [tr('Ordem válida', 'Valid order'), order(MAIN, 'A H B C D E F G')],
    [tr('Outra ordem válida, começando por H', 'Another valid order, starting with H'), order(MAIN, 'H A B C D E F G')],
    [tr('D antes de C', 'D before C'), order(MAIN, 'A H B D C E F G')],
    [tr('Ordem incompleta', 'Incomplete order'), order(MAIN, 'A H B C D E F')],
    [tr('Vértice repetido', 'Repeated vertex'), order(MAIN, 'A H B C D E F F')],
    [tr('Sem aresta entre B e C', 'No edge between B and C'), order(DIAMOND, 'A B C D')],
  ],
  kahn: [...GRAPHS, [tr('Ciclo fora da primeira região', 'Cycle outside the first region'), APART]].map(([text, graph]) => [text, on(graph, { reverse: false })]),
  dfs: [...GRAPHS, [tr('Ciclo fora da primeira região', 'Cycle outside the first region'), APART]],
  ordens: GRAPHS,
  modelo: [
    [tr('Implantação de software', 'Software deployment'), plan(MAIN)],
    [tr('O projeto depende da implantação', 'The design depends on the deployment'), plan(CYCLIC)],
    [tr('A restrição (G, B) retirada', 'The constraint (G, B) removed'), plan(CYCLIC, [9])],
  ],
  erros: [
    [tr('Um atalho no meio do caminho', 'A shortcut along the way'), SHORTCUT],
    ...GRAPHS,
  ],
};

const tokens = (text) => String(text ?? '').toUpperCase().split(/[\s,;]+/).filter(Boolean);
const isOrderList = (value) => Array.isArray(value) && value.length > 0 && value.length <= MAX_ORDER
  && value.every((v) => typeof v === 'string' && LABEL.test(v));

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || vertices.length > MAX_VERTICES || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && LABEL.test(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = {
    vertices: [...vertices].sort(compareVertex),
    edges: edges.map(([u, v]) => [u, v]),
    ...(entry.pos ? { pos: { ...entry.pos } } : {}),
    ...(entry.pos && entry.bend ? { bend: { ...entry.bend } } : {}),
  };
  if (id === 'validar') graph.order = isOrderList(entry.order) ? [...entry.order] : [...graph.vertices];
  if (id === 'kahn') graph.reverse = entry.reverse === true || entry.reverse === 'true';
  if (id === 'modelo') {
    graph.off = Array.isArray(entry.off) ? entry.off.filter((i) => Number.isInteger(i) && i >= 0 && i < edges.length) : [];
    if (entry.names) graph.names = { ...entry.names };
  }
  return graph;
}

/** Um dígrafo de 6 a 8 vértices, acíclico pela construção; um terço das vezes ganha uma aresta de volta. */
function randomDigraph() {
  const n = 6 + Math.floor(Math.random() * 3);
  const vertices = [...'ABCDEFGH'.slice(0, n)];
  const edges = [];
  const add = (a, b) => { if (!edges.some(([u, v]) => u === a && v === b)) edges.push([a, b]); };
  const pick = (limit) => Math.floor(Math.random() * limit);
  // Duas fontes: B não recebe aresta.
  for (let i = 2; i < n; i += 1) add(vertices[pick(i)], vertices[i]);
  add(vertices[1], vertices[2 + pick(n - 2)]);
  for (let extra = 1 + pick(3); extra > 0; extra -= 1) {
    const j = 2 + pick(n - 2);
    add(vertices[pick(j)], vertices[j]);
  }
  if (Math.random() < 0.33) {
    const [u, v] = edges[pick(edges.length)];
    add(v, u);
  }
  return { vertices, edges };
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

export const topologicalSortModule = {
  id: 'topological-sort',
  name: tr('Ordenação Topológica', 'Topological Sorting'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('Primeiro o que vem antes', 'First things first'),
  defaultAlgorithmId: 'validar',
  defaultData: DEFAULT_DATA,
  defaultRandomCount: 7,
  algorithms,
  buildSteps,
  codeScroll: true,

  isValidData(value) {
    return Boolean(value) && typeof value === 'object';
  },

  sanitizeData(value) {
    const data = this.isValidData(value) ? value : DEFAULT_DATA;
    return Object.fromEntries(algorithms.map(({ id }) => [id, cleanEntry(id, data[id]) ?? cleanEntry(id, DEFAULT_DATA[id])]));
  },

  formatData(data) {
    return {
      ...Object.fromEntries(algorithms.map(({ id }) => [id, formatGraph({ ...data[id], directed: true })])),
      order: data.validar.order.join(' '),
    };
  },

  createInitialConfig() {
    return {};
  },

  normalizeConfig(data, config) {
    return { ...config };
  },

  renderEditor({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const draft = (key) => (typeof state.draft === 'object' ? state.draft[key] ?? '' : '');
    const second = id !== 'validar' ? '' : `
      <label class="field-label" for="ot-order">${tr('Ordem proposta', 'Proposed order')}</label>
      <div class="input-action-row">
        <input id="ot-order" class="text-input" value="${escapeText(draft('order'))}" placeholder="A B C D" data-module-input="order" data-module-enter="apply" spellcheck="false" autocomplete="off" />
      </div>`;
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o dígrafo', 'Draw the digraph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · E = ${entry.edges.length}</span>
      </div>
      <label class="field-label" for="ot-input">${tr('Arestas (u antes de v)', 'Edges (u before v)')}</label>
      <div class="input-action-row">
        <input id="ot-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft(id))}" placeholder="(A, B) (A, C)" aria-describedby="ot-help ot-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>${second}
      <p id="ot-help" class="field-help">${tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arestas. (A, B) é a aresta de A para B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} edges. (A, B) is the edge from A to B; a name on its own is an isolated vertex.`)}</p>
      <p id="ot-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear dígrafo', 'Random digraph')}</span></button></div>`;
  },

  renderConfig({ state }) {
    if (state.algorithmId !== 'kahn') return '';
    const { reverse } = state.data.kahn;
    const option = (value, label, selected) => `<option value="${value}" ${selected ? 'selected' : ''}>${label}</option>`;
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>
      <label class="config-field"><span>${tr('Laço das fontes (linha 08)', 'Source loop (line 08)')}</span><select data-module-input="reverse">${option('false', tr('ordem alfabética', 'alphabetical order'), !reverse)}${option('true', tr('ordem inversa', 'reverse order'), reverse)}</select></label>`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    return renderView(id, state.data[id], step.scene, escapeText);
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    if (name === 'draft' || name === 'order') {
      app.state.draft = { ...app.state.draft, [name === 'draft' ? id : 'order']: input.value };
      return;
    }
    app.setData({ ...app.state.data, [id]: { ...app.state.data[id], [name]: input.value === 'true' } });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });
    const fail = (message) => {
      app.state.inputError = message;
      app.renderEditor();
      document.querySelector('#ot-input')?.focus();
    };

    if (action === 'apply-data') {
      const { graph, error } = readGraph(app.state.draft[id] ?? '', true);
      if (error) { fail(ERRORS[error](true)); return; }
      // Mantém o desenho (e os nomes das atividades) do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      let proposed = [];
      if (id === 'validar') {
        proposed = tokens(app.state.draft.order);
        // Uma ordem que ficou do grafo anterior é descartada quando os vértices mudam.
        if (!same && proposed.join(' ') === current.order.join(' ')) proposed = [];
        if (proposed.length && !isOrderList(proposed)) {
          fail(tr(`A ordem tem até ${MAX_ORDER} nomes de vértice, como A H B.`, `The order has up to ${MAX_ORDER} vertex names, such as A H B.`));
          return;
        }
      }
      replace({
        ...graph,
        pos: same ? current.pos : undefined,
        bend: same ? current.bend : undefined,
        names: same ? current.names : undefined,
        reverse: current.reverse,
        order: proposed,
        off: [],
      });
      return;
    }
    if (action === 'preset') {
      replace({ ...PRESETS[id][Number(button.dataset.index)][1] });
      return;
    }
    if (action === 'random-data') {
      if (!button) { app.setData(DEFAULT_DATA); return; }
      const graph = randomDigraph();
      replace({
        ...graph, order: [...graph.vertices], reverse: current.reverse, off: [],
      });
      return;
    }
    if (action === 'link' && id === 'modelo') {
      const index = Number(button.dataset.index);
      replace({ ...current, off: current.off.includes(index) ? current.off.filter((i) => i !== index) : [...current.off, index] });
      return;
    }
    if (action === 'vertex' && id === 'validar') {
      const v = button.dataset.vertex;
      replace({ ...current, order: [...current.order.filter((other) => other !== v), v] });
    }
  },
};
