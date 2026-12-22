import {
  DEFAULT_DATA, DETOUR, LEVELS, ROUTERS, ROUTERS_ISOLATED, ROUTING, ROUTING_TIMES, TREE, VISIT_ORDER, algorithms, buildSteps, sortVertices,
} from './algorithms.js';
import {
  LABEL, MAX_EDGES, MAX_VERTICES, edgeIndex, formatGraph, readGraph, simpleRoutes,
} from './model.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const HAS_TARGET = ['caminho', 'custo'];

const on = (graph, s, extra = {}) => ({
  directed: false, ...graph, s, ...extra,
});

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const SEARCH_PRESETS = [
  [tr('Rede com 8 roteadores', 'Network with 8 routers'), on(ROUTERS, 'R1')],
  [tr('Ordem de visita a partir de B', 'Visit order starting at B'), on(VISIT_ORDER, 'B')],
  [tr('Quatro níveis, de A a G', 'Four levels, A to G'), on(LEVELS, 'A')],
  [tr('Árvore de busca com uma aresta de fora', 'Search tree with one edge left out'), on(TREE, 'A')],
  [tr('Roteamento de S até T', 'Routing from S to T'), on(ROUTING, 'S')],
  [tr('Um roteador isolado: R9', 'An isolated router: R9'), on(ROUTERS_ISOLATED, 'R1')],
];
const PRESETS = {
  bfs: SEARCH_PRESETS,
  caminho: [
    [tr('De R1 até R8', 'From R1 to R8'), on(ROUTERS, 'R1', { t: 'R8' })],
    [tr('De A até D: D → B → A', 'From A to D: D → B → A'), on(TREE, 'A', { t: 'D' })],
    [tr('Roteamento de S até T', 'Routing from S to T'), on(ROUTING, 'S', { t: 'T' })],
    [tr('Origem igual ao destino', 'Source equals target'), on(ROUTERS, 'R1', { t: 'R1' })],
    [tr('Destino inalcançável: R9', 'Unreachable target: R9'), on(ROUTERS_ISOLATED, 'R1', { t: 'R9' })],
  ],
  metricas: [
    [tr('Um roteador isolado, a partir de R1', 'One isolated router, from R1'), on(ROUTERS_ISOLATED, 'R1')],
    [tr('A partir de R4, no meio da rede', 'From R4, in the middle of the network'), on(ROUTERS, 'R4')],
    [tr('A partir de R8, na ponta', 'From R8, at the far end'), on(ROUTERS, 'R8')],
    [tr('A origem é o roteador isolado', 'The source is the isolated router'), on(ROUTERS_ISOLATED, 'R9')],
  ],
  marcar: [
    [tr('Rede com 8 roteadores', 'Network with 8 routers'), on(ROUTERS, 'R1')],
    [tr('O menor caso: um triângulo', 'The smallest case: a triangle'), on(readGraph('{A, B} {A, C} {B, C}', false).graph, 'A', { pos: undefined })],
    [tr('Roteamento de S até T', 'Routing from S to T'), on(ROUTING, 'S')],
  ],
  custo: [
    [tr('Um salto de 10 min ou dois de 2 min', 'One 10-minute hop or two 2-minute hops'), on(DETOUR, 'A', { t: 'C', route: 'A>B>C' })],
    [tr('Rede de S até T com tempos', 'Network from S to T with times'), on(ROUTING_TIMES, 'S', { t: 'T', route: '' })],
  ],
};

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || vertices.length > MAX_VERTICES || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && LABEL.test(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const directed = id !== 'custo' && Boolean(entry.directed);
  const graph = {
    vertices: sortVertices(vertices),
    edges: edges.map((edge) => [...edge]),
    ...(entry.pos ? { pos: { ...entry.pos } } : {}),
    directed,
  };
  graph.s = vertices.includes(entry.s) ? entry.s : graph.vertices[0];
  if (HAS_TARGET.includes(id)) graph.t = vertices.includes(entry.t) ? entry.t : graph.vertices.at(-1);
  if (id === 'custo') {
    const routes = simpleRoutes(graph, graph.s, graph.t).map((path) => path.join('>'));
    graph.route = routes.includes(entry.route) ? entry.route : routes[0] ?? '';
  }
  return graph;
}

function randomGraph(directed, weighted) {
  const n = 6 + Math.floor(Math.random() * 3);
  const vertices = [...'ABCDEFGH'.slice(0, n)];
  const edges = [];
  const add = (a, b) => { if (a !== b && edgeIndex(edges, false, a, b) < 0) edges.push([a, b]); };
  // Uma árvore geradora garante o grafo conexo; depois vêm algumas arestas, que criam ciclos.
  for (let i = 1; i < n; i += 1) add(vertices[Math.floor(Math.random() * i)], vertices[i]);
  const extra = 2 + Math.floor(Math.random() * 3);
  for (let tries = 0; tries < 200 && edges.length < n - 1 + extra; tries += 1) {
    add(vertices[Math.floor(Math.random() * n)], vertices[Math.floor(Math.random() * n)]);
  }
  return {
    vertices,
    edges: weighted ? edges.map(([u, v]) => [u, v, 1 + Math.floor(Math.random() * 9)]) : edges,
    directed,
  };
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const ERRORS = {
  format: (directed) => (directed
    ? tr('Use arcos como (R1, R2) (R1, R3).', 'Use arcs like (R1, R2) (R1, R3).')
    : tr('Use arestas como {R1, R2} {R1, R3}.', 'Use edges like {R1, R2} {R1, R3}.')),
  brackets: (directed) => (directed
    ? tr('Grafo dirigido: escreva cada arco com parênteses, como (R1, R2).', 'Directed graph: write each arc with parentheses, like (R1, R2).')
    : tr('Grafo não dirigido: escreva cada aresta com chaves, como {R1, R2}.', 'Undirected graph: write each edge with braces, like {R1, R2}.')),
  loop: (directed) => (directed
    ? tr('Grafo simples: não use laços como (A, A).', 'Simple graph: do not use self-loops like (A, A).')
    : tr('Grafo simples: não use laços como {A, A}.', 'Simple graph: do not use self-loops like {A, A}.')),
  repeated: (directed) => (directed
    ? tr('Há um arco repetido.', 'There is a repeated arc.')
    : tr('Há uma aresta repetida. {A, B} e {B, A} são a mesma.', 'There is a repeated edge. {A, B} and {B, A} are the same.')),
  vertices: () => tr(`Use no máximo ${MAX_VERTICES} vértices.`, `Use at most ${MAX_VERTICES} vertices.`),
  edges: () => tr(`Use no máximo ${MAX_EDGES} arestas.`, `Use at most ${MAX_EDGES} edges.`),
};

export const bfsModule = {
  id: 'bfs',
  name: tr('Busca em Largura', 'Breadth-First Search'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('A busca, nível por nível', 'The search, level by level'),
  defaultAlgorithmId: 'bfs',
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
    const weights = id === 'custo' ? tr(' {A, B, 5} dá 5 minutos; sem o número, vale 1.', ' {A, B, 5} gives 5 minutes; without the number it is 1.') : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · E = ${entry.edges.length}</span>
      </div>
      <label class="field-label" for="bf-input">${entry.directed ? tr('Arcos (origem e destino)', 'Arcs (tail and head)') : tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="bf-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${entry.directed ? '(R1, R2) (R1, R3)' : '{R1, R2} {R1, R3}'}" aria-describedby="bf-help bf-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="bf-help" class="field-help">${entry.directed
        ? tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arcos. (R1, R2) é o arco de R1 para R2; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} arcs. (R1, R2) is the arc from R1 to R2; a name on its own is an isolated vertex.`)
        : tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arestas. {R1, R2} liga R1 a R2; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} edges. {R1, R2} joins R1 and R2; a name on its own is an isolated vertex.`)}${weights}</p>
      <p id="bf-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear grafo', 'Random graph')}</span></button></div>`;
  },

  renderConfig({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const select = (name, label, options, value) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${options.map(([key, text]) => `<option value="${key}" ${key === value ? 'selected' : ''}>${escapeText(text)}</option>`).join('')}</select></label>`;
    const vertices = entry.vertices.map((v) => [v, v]);
    const fields = [];
    if (id !== 'custo') fields.push(select('directed', tr('Direção', 'Direction'), [['no', tr('Não dirigido', 'Undirected')], ['yes', tr('Dirigido', 'Directed')]], entry.directed ? 'yes' : 'no'));
    fields.push(select('s', tr('Origem s', 'Source s'), vertices, entry.s));
    if (HAS_TARGET.includes(id)) fields.push(select('t', tr('Destino t', 'Target t'), vertices, entry.t));
    if (id === 'custo') {
      const routes = simpleRoutes(entry, entry.s, entry.t).map((path) => [path.join('>'), path.join(' → ')]);
      fields.push(select('route', tr('Rota comparada', 'Compared route'), routes.length ? routes : [['', '—']], entry.route));
    }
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
    // Sem direção, AB e BA são a mesma aresta: a sobra é descartada.
    if (name === 'directed' && !next.directed) next.edges = current.edges.filter(([u, v], i) => edgeIndex(current.edges, false, u, v) === i);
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
        document.querySelector('#bf-input')?.focus();
        return;
      }
      // Mantém o desenho do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      replace({ ...current, ...graph, pos: same ? current.pos : undefined });
      return;
    }
    if (action === 'preset') {
      replace({ ...PRESETS[id][Number(button.dataset.index)][1] });
      return;
    }
    if (action === 'random-data') {
      if (!button) { app.setData(DEFAULT_DATA); return; }
      const graph = randomGraph(current.directed, id === 'custo');
      replace({ ...graph, s: graph.vertices[0], t: graph.vertices.at(-1) });
      return;
    }
    if (action === 'vertex') {
      const v = button.dataset.vertex;
      replace({ ...current, [HAS_TARGET.includes(id) ? 't' : 's']: v });
    }
  },
};
