import {
  DEFAULT_DATA, DIAMOND, DIGRAPH, NETWORK, NETWORK_CUT, PIECES, RING, ROUTING, TREE, TRIANGLE, algorithms, buildSteps, sortVertices,
} from './algorithms.js';
import {
  LABEL, MAX_EDGES, MAX_VERTICES, edgeIndex, formatGraph, readGraph,
} from '../bfs/model.js';
import { ERRORS, randomGraph } from '../shared/graph-input.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const HAS_TARGET = ['caminho', 'comparar'];
const NO_SOURCE = ['floresta'];

const on = (graph, s, extra = {}) => ({ ...graph, s, ...extra });
/** Varredura completa com alguns enlaces derrubados, dados como pares "AB". */
const cut = (graph, pairs = []) => ({
  ...graph, down: pairs.map((pair) => edgeIndex(graph.edges, graph.directed, pair[0], pair[1])),
});

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const SEARCH_PRESETS = [
  [tr('Rede com sete instalações', 'Network with seven sites'), on(NETWORK, 'A')],
  [tr('A mesma rede, a partir de G', 'The same network, starting at G'), on(NETWORK, 'G')],
  [tr('Grafo dirigido: F não é alcançado a partir de A', 'Directed graph: F is not reached from A'), on(DIGRAPH, 'A')],
  [tr('Rede com G isolado', 'Network with G isolated'), on(NETWORK_CUT, 'A')],
  [tr('Uma árvore, sem ciclos', 'A tree, with no cycles'), on(TREE, 'A')],
];
const PRESETS = {
  dfs: SEARCH_PRESETS,
  iterativa: SEARCH_PRESETS,
  caminho: [
    [tr('De A até G', 'From A to G'), on(NETWORK, 'A', { t: 'G' })],
    [tr('De A até C: caminho longo para um vizinho', 'From A to C: a long way to a neighbor'), on(NETWORK, 'A', { t: 'C' })],
    [tr('Destino inalcançável: G isolado', 'Unreachable target: G isolated'), on(NETWORK_CUT, 'A', { t: 'G' })],
    [tr('Origem igual ao destino', 'Source equals target'), on(NETWORK, 'A', { t: 'A' })],
    [tr('Grafo dirigido, de A até E', 'Directed graph, from A to E'), on(DIGRAPH, 'A', { t: 'E' })],
  ],
  comparar: [
    [tr('Rede com sete instalações, de A até G', 'Network with seven sites, from A to G'), on(NETWORK, 'A', { t: 'G' })],
    [tr('Roteamento de S até T', 'Routing from S to T'), on(ROUTING, 'S', { t: 'T' })],
    [tr('Uma árvore: as rotas coincidem', 'A tree: the routes coincide'), on(TREE, 'A', { t: 'E' })],
    [tr('Destino inalcançável: G isolado', 'Unreachable target: G isolated'), on(NETWORK_CUT, 'A', { t: 'G' })],
  ],
  ordem: [
    [tr('Rede com sete instalações', 'Network with seven sites'), on(NETWORK, 'A')],
    [tr('Uma árvore: os pais não mudam', 'A tree: the parents do not change'), on(TREE, 'A')],
    [tr('Um anel de seis vértices', 'A ring of six vertices'), on(RING, 'A')],
    [tr('Grafo dirigido', 'Directed graph'), on(DIGRAPH, 'A')],
  ],
  floresta: [
    [tr('Falham os três enlaces de G', 'All three links of G fail'), cut(NETWORK, ['CG', 'EG', 'FG'])],
    [tr('Nenhuma falha', 'No failure'), cut(NETWORK)],
    [tr('Três partes separadas', 'Three separate parts'), cut(PIECES)],
    [tr('Grafo dirigido', 'Directed graph'), cut(DIGRAPH)],
  ],
  marcar: [
    [tr('Rede com sete instalações', 'Network with seven sites'), on(NETWORK, 'A')],
    [tr('O menor ciclo: um triângulo', 'The smallest cycle: a triangle'), on(TRIANGLE, 'A')],
    [tr('Dirigido sem ciclo: D é visitado duas vezes', 'Directed with no cycle: D is visited twice'), on(DIAMOND, 'A')],
  ],
};

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || vertices.length > MAX_VERTICES || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && LABEL.test(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = {
    vertices: sortVertices(vertices),
    edges: edges.map(([u, v]) => [u, v]),
    ...(entry.pos ? { pos: { ...entry.pos } } : {}),
    directed: Boolean(entry.directed),
  };
  if (!NO_SOURCE.includes(id)) graph.s = vertices.includes(entry.s) ? entry.s : graph.vertices[0];
  if (HAS_TARGET.includes(id)) graph.t = vertices.includes(entry.t) ? entry.t : graph.vertices.at(-1);
  if (id === 'floresta') graph.down = Array.isArray(entry.down) ? entry.down.filter((i) => Number.isInteger(i) && i >= 0 && i < edges.length) : [];
  return graph;
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

export const dfsModule = {
  id: 'dfs',
  name: tr('Busca em Profundidade', 'Depth-First Search'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('A busca, até o fundo e de volta', 'The search, down and back'),
  defaultAlgorithmId: 'dfs',
  defaultData: DEFAULT_DATA,
  defaultRandomCount: 6,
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
    return Object.fromEntries(algorithms.map(({ id }) => [id, formatGraph(data[id])]));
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
    const draft = typeof state.draft === 'object' ? state.draft[id] ?? '' : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · E = ${entry.edges.length}</span>
      </div>
      <label class="field-label" for="df-input">${entry.directed ? tr('Arcos (origem e destino)', 'Arcs (tail and head)') : tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="df-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${entry.directed ? '(A, B) (A, C)' : '{A, B} {A, C}'}" aria-describedby="df-help df-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="df-help" class="field-help">${entry.directed
        ? tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arcos. (A, B) é o arco de A para B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} arcs. (A, B) is the arc from A to B; a name on its own is an isolated vertex.`)
        : tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arestas. {A, B} liga A a B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} edges. {A, B} joins A and B; a name on its own is an isolated vertex.`)}</p>
      <p id="df-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear grafo', 'Random graph')}</span></button></div>`;
  },

  renderConfig({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const select = (name, label, options, value) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${options.map(([key, text]) => `<option value="${key}" ${key === value ? 'selected' : ''}>${escapeText(text)}</option>`).join('')}</select></label>`;
    const vertices = entry.vertices.map((v) => [v, v]);
    const fields = [select('directed', tr('Direção', 'Direction'), [['no', tr('Não dirigido', 'Undirected')], ['yes', tr('Dirigido', 'Directed')]], entry.directed ? 'yes' : 'no')];
    if (!NO_SOURCE.includes(id)) fields.push(select('s', tr('Origem s', 'Source s'), vertices, entry.s));
    if (HAS_TARGET.includes(id)) fields.push(select('t', tr('Destino t', 'Target t'), vertices, entry.t));
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>${fields.join('')}`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    return renderView(id, state.data[id], step.scene, escapeText);
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    if (name === 'draft') {
      app.state.draft = { ...app.state.draft, [id]: input.value };
      return;
    }
    const next = { ...current, [name]: name === 'directed' ? input.value === 'yes' : input.value };
    // Sem direção, AB e BA são a mesma aresta: a sobra é descartada (e as falhas, que guardam índices).
    if (name === 'directed' && !next.directed) {
      next.edges = current.edges.filter(([u, v], i) => edgeIndex(current.edges, false, u, v) === i);
      if (next.edges.length !== current.edges.length) next.down = [];
    }
    app.setData({ ...app.state.data, [id]: next });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });

    if (action === 'apply-data') {
      const { graph, error } = readGraph(app.state.draft[id] ?? '', current.directed);
      if (error) {
        app.state.inputError = ERRORS[error](current.directed);
        app.renderEditor();
        document.querySelector('#df-input')?.focus();
        return;
      }
      // Mantém o desenho do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      replace({
        ...current, ...graph, pos: same ? current.pos : undefined, down: [],
      });
      return;
    }
    if (action === 'preset') {
      replace({ ...PRESETS[id][Number(button.dataset.index)][1] });
      return;
    }
    if (action === 'random-data') {
      if (!button) { app.setData(DEFAULT_DATA); return; }
      const graph = randomGraph(current.directed, false);
      replace({
        ...graph, s: graph.vertices[0], t: graph.vertices.at(-1), down: [],
      });
      return;
    }
    if (action === 'link') {
      const index = Number(button.dataset.index);
      replace({ ...current, down: current.down.includes(index) ? current.down.filter((i) => i !== index) : [...current.down, index] });
      return;
    }
    if (action === 'vertex' && !NO_SOURCE.includes(id)) {
      replace({ ...current, [HAS_TARGET.includes(id) ? 't' : 's']: button.dataset.vertex });
    }
  },
};
