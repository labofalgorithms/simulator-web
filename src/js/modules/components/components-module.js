import {
  DEFAULT_DATA, EMPTY, ISOLATED, LINE, MIXED, NETWORK, algorithms, buildSteps, sortVertices,
} from './algorithms.js';
import {
  LABEL, MAX_EDGES, MAX_VERTICES, edgeIndex, formatGraph, readGraph,
} from '../bfs/model.js';
import { ERRORS } from '../shared/graph-input.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const MAX_LINKS = 8;
/** Simuladores que aceitam o grafo vazio. */
const MAY_BE_EMPTY = ['contar', 'rotular'];

const on = (graph, extra = {}) => ({ ...graph, ...extra });

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const BASIC = [
  [tr('Rede com nove sensores', 'Network with nine sensors'), NETWORK],
  [tr('Nomes intercalados entre as componentes', 'Names interleaved across components'), MIXED],
  [tr('Três vértices isolados', 'Three isolated vertices'), ISOLATED],
  [tr('Conexo, com três vértices', 'Connected, with three vertices'), LINE],
];
const PRESETS = {
  relacao: [
    [tr('A, C e D: mesma região', 'A, C and D: same region'), on(NETWORK, { u: 'A', v: 'C', w: 'D' })],
    [tr('A não alcança E', 'A does not reach E'), on(NETWORK, { u: 'A', v: 'E', w: 'G' })],
    [tr('O passeio repete um vértice', 'The walk repeats a vertex'), on(NETWORK, { u: 'E', v: 'H', w: 'F' })],
    [tr('O vértice isolado', 'The isolated vertex'), on(NETWORK, { u: 'I', v: 'I', w: 'A' })],
  ],
  busca: [
    [tr('A partir de A', 'Starting at A'), on(NETWORK, { s: 'A' })],
    [tr('A partir de E', 'Starting at E'), on(NETWORK, { s: 'E' })],
    [tr('A partir do sensor isolado', 'Starting at the isolated sensor'), on(NETWORK, { s: 'I' })],
    [tr('Grafo conexo: uma busca basta', 'Connected graph: one search is enough'), on(LINE, { s: 'A' })],
  ],
  contar: [...BASIC, [tr('Grafo vazio', 'Empty graph'), EMPTY]],
  rotular: [...BASIC, [tr('Grafo vazio', 'Empty graph'), EMPTY]],
  comparar: BASIC,
  enlaces: [
    [tr('Unir com {B, E}', 'Join with {B, E}'), on(NETWORK, { novos: [['B', 'E']] })],
    [tr('{A, C} é redundante', '{A, C} is redundant'), on(NETWORK, { novos: [['A', 'C']] })],
    [tr('Integrar tudo com dois enlaces', 'Join everything with two links'), on(NETWORK, { novos: [['B', 'E'], ['G', 'I']] })],
    [tr('Quatro candidatos, nem todos úteis', 'Four candidates, not all useful'), on(NETWORK, { novos: [['A', 'C'], ['D', 'H'], ['B', 'F'], ['H', 'I']] })],
  ],
  erros: BASIC,
};

/** Os candidatos que fazem sentido no grafo: pontas existentes e diferentes, sem repetir aresta. */
function cleanLinks(graph, links) {
  const all = [...graph.edges];
  return (Array.isArray(links) ? links : []).filter((link) => {
    const [u, v] = link;
    if (u === v || !graph.vertices.includes(u) || !graph.vertices.includes(v) || edgeIndex(all, false, u, v) >= 0) return false;
    all.push([u, v]);
    return true;
  }).slice(0, MAX_LINKS).map(([u, v]) => [u, v]);
}

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || vertices.length > MAX_VERTICES || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.length && !MAY_BE_EMPTY.includes(id)) return null;
  if (!vertices.every((v) => typeof v === 'string' && LABEL.test(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = {
    vertices: sortVertices(vertices),
    edges: edges.map(([u, v]) => [u, v]),
    ...(entry.pos ? { pos: { ...entry.pos } } : {}),
  };
  const pick = (value, fallback) => (vertices.includes(value) ? value : fallback);
  if (id === 'busca') graph.s = pick(entry.s, graph.vertices[0]);
  if (id === 'relacao') {
    graph.u = pick(entry.u, graph.vertices[0]);
    graph.v = pick(entry.v, graph.vertices.at(-1));
    graph.w = pick(entry.w, graph.vertices.at(-1));
  }
  if (id === 'enlaces') {
    graph.novos = cleanLinks(graph, entry.novos);
    if (vertices.includes(entry.pick)) graph.pick = entry.pick;
  }
  return graph;
}

/** Um grafo com duas a quatro componentes; nomes seguidos ficam juntos, e o desenho em círculo não se cruza. */
function randomGraph() {
  const n = 7 + Math.floor(Math.random() * 3);
  const vertices = [...'ABCDEFGHI'.slice(0, n)];
  const groups = 2 + Math.floor(Math.random() * 3);
  const cuts = new Set();
  while (cuts.size < groups - 1) cuts.add(1 + Math.floor(Math.random() * (n - 1)));
  const edges = [];
  const add = (a, b) => { if (a !== b && edgeIndex(edges, false, a, b) < 0) edges.push([a, b]); };
  let start = 0;
  for (const end of [...[...cuts].sort((a, b) => a - b), n]) {
    const part = vertices.slice(start, end);
    for (let i = 1; i < part.length; i += 1) add(part[Math.floor(Math.random() * i)], part[i]);
    if (part.length > 2 && Math.random() < 0.7) add(part[0], part.at(-1));
    start = end;
  }
  return { vertices, edges };
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

export const componentsModule = {
  id: 'components',
  name: tr('Componentes Conexas', 'Connected Components'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('As regiões do grafo', 'The regions of the graph'),
  defaultAlgorithmId: 'relacao',
  defaultData: DEFAULT_DATA,
  defaultRandomCount: 8,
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
      ...Object.fromEntries(algorithms.map(({ id }) => [id, formatGraph({ ...data[id], directed: false })])),
      novos: formatGraph({ vertices: [], edges: data.enlaces.novos, directed: false }),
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
    const links = id !== 'enlaces' ? '' : `
      <label class="field-label" for="cc-links">${tr('Enlaces candidatos', 'Candidate links')}</label>
      <div class="input-action-row">
        <input id="cc-links" class="text-input" value="${escapeText(draft('novos'))}" placeholder="{B, E} {G, I}" data-module-input="links" data-module-enter="apply" spellcheck="false" autocomplete="off" />
      </div>`;
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · E = ${entry.edges.length}</span>
      </div>
      <label class="field-label" for="cc-input">${tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="cc-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft(id))}" placeholder="{A, B} {A, C} D" aria-describedby="cc-help cc-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>${links}
      <p id="cc-help" class="field-help">${tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arestas. {A, B} liga A a B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} edges. {A, B} joins A and B; a name on its own is an isolated vertex.`)}</p>
      <p id="cc-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear grafo', 'Random graph')}</span></button></div>`;
  },

  renderConfig({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const names = { busca: [['s', tr('Origem s', 'Source s')]], relacao: [['u', 'u'], ['v', 'v'], ['w', 'w']] }[id];
    if (!names) return '';
    const select = ([name, label]) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${entry.vertices.map((v) => `<option value="${v}" ${v === entry[name] ? 'selected' : ''}>${escapeText(v)}</option>`).join('')}</select></label>`;
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>${names.map(select).join('')}`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    return renderView(id, state.data[id], step.scene, escapeText);
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    if (name === 'draft' || name === 'links') {
      app.state.draft = { ...app.state.draft, [name === 'draft' ? id : 'novos']: input.value };
      return;
    }
    app.setData({ ...app.state.data, [id]: { ...app.state.data[id], [name]: input.value } });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });
    const fail = (message) => {
      app.state.inputError = message;
      app.renderEditor();
      document.querySelector('#cc-input')?.focus();
    };

    if (action === 'apply-data') {
      const { graph, error } = readGraph(app.state.draft[id] ?? '', false);
      if (error) { fail(ERRORS[error](false)); return; }
      let novos = current.novos;
      if (id === 'enlaces') {
        const text = (app.state.draft.novos ?? '').trim();
        const read = text ? readGraph(text, false) : { graph: { edges: [] } };
        if (read.error) { fail(ERRORS[read.error](false)); return; }
        novos = read.graph.edges;
        if (cleanLinks(graph, novos).length !== novos.length) {
          fail(tr(`Cada candidato liga dois vértices do grafo que ainda não têm aresta (até ${MAX_LINKS}).`, `Each candidate joins two vertices of the graph that have no edge yet (up to ${MAX_LINKS}).`));
          return;
        }
      }
      // Mantém o desenho do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      replace({
        ...current, ...graph, pos: same ? current.pos : undefined, novos, pick: undefined,
      });
      return;
    }
    if (action === 'preset') {
      replace({ ...PRESETS[id][Number(button.dataset.index)][1] });
      return;
    }
    if (action === 'random-data') {
      if (!button) { app.setData(DEFAULT_DATA); return; }
      replace(cleanEntry(id, { ...randomGraph(), novos: [] }));
      return;
    }
    if (action !== 'vertex') return;
    const v = button.dataset.vertex;
    if (id === 'busca') replace({ ...current, s: v });
    if (id === 'relacao') replace({ ...current, v });
    if (id === 'enlaces') {
      const { pick } = current;
      if (!pick) { replace({ ...current, pick: v }); return; }
      const novos = cleanLinks(current, [...current.novos, [pick, v].sort()]);
      replace({ ...current, novos, pick: undefined });
    }
  },
};
