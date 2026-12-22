import {
  DEFAULT_DATA, NETWORK, WEIGHTED_NETWORK, algorithms, buildSteps,
} from './algorithms.js';
import { compactGraph, copyGraph, formatGraph } from '../graph-basics/graph.js';
import {
  MAX_EDGES, NAMES, STRUCTURES, maxEdges, readGraph, uniqueEdges,
} from './model.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const MAX_V = 1000000;
const QUERIES = ['consultar', 'vizinhos'];
const PAIRS = ['consultar', 'inserir', 'remover'];
const STRUCTURE_NAMES = {
  matriz: tr('Matriz de adjacência', 'Adjacency matrix'),
  lista: tr('Lista de adjacência', 'Adjacency list'),
  arestas: tr('Lista de arestas', 'Edge list'),
};

const graphOf = (text, directed) => ({ ...compactGraph(text), directed });
const network = (directed) => ({ ...NETWORK, directed });

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const BUILD_PRESETS = [
  [tr('Rede logística não dirigida', 'Undirected delivery network'), network(false)],
  [tr('Rede logística dirigida', 'Directed delivery network'), network(true)],
  [tr('Rede ponderada (minutos)', 'Weighted network (minutes)'), { ...WEIGHTED_NETWORK, directed: true }],
  [tr('Ida e volta entre A e B', 'Both ways between A and B'), graphOf('AB BA', true)],
  [tr('Grafo denso: todas as arestas entre 5 vértices', 'Dense graph: every edge among 5 vertices'), graphOf('AB AC AD AE BC BD BE CD CE DE', false)],
  [tr('Um vértice isolado', 'One isolated vertex'), graphOf('AB BC AC D', false)],
];
const PRESETS = {
  matriz: BUILD_PRESETS,
  lista: BUILD_PRESETS,
  arestas: BUILD_PRESETS,
  incidencia: BUILD_PRESETS,
  consultar: [
    [tr('Existe (A, F)? Não', 'Is there (A, F)? No'), { ...network(true), u: 'A', v: 'F' }],
    [tr('Existe (B, D)? Sim', 'Is there (B, D)? Yes'), { ...network(true), u: 'B', v: 'D' }],
    [tr('Existe (E, F)? Sim, no fim da lista de arestas', 'Is there (E, F)? Yes, at the end of the edge list'), { ...network(true), u: 'E', v: 'F' }],
    [tr('Sem direção: existe {D, B}?', 'Undirected: is there {D, B}?'), { ...network(false), u: 'D', v: 'B' }],
  ],
  vizinhos: [
    [tr('Vizinhos de B', 'Neighbors of B'), { ...network(true), u: 'B' }],
    [tr('Sem direção: vizinhos de D', 'Undirected: neighbors of D'), { ...network(false), u: 'D' }],
    [tr('Um vértice sem saídas: F', 'A vertex with no way out: F'), { ...network(true), u: 'F' }],
  ],
  inserir: [
    [tr('Inserir (A, D)', 'Add (A, D)'), { ...network(true), u: 'A', v: 'D' }],
    [tr('Sem direção: inserir {A, D}', 'Undirected: add {A, D}'), { ...network(false), u: 'A', v: 'D' }],
    [tr('Duplicata: (A, B) já existe', 'Duplicate: (A, B) is already there'), { ...network(true), u: 'A', v: 'B' }],
    [tr('Laço em C', 'A self-loop at C'), { ...network(true), u: 'C', v: 'C' }],
    [tr('Vértice inválido: G', 'Invalid vertex: G'), { ...network(true), u: 'A', v: 'G' }],
  ],
  remover: [
    [tr('Remover (B, D)', 'Remove (B, D)'), { ...network(true), u: 'B', v: 'D' }],
    [tr('Sem direção: remover {B, D}', 'Undirected: remove {B, D}'), { ...network(false), u: 'B', v: 'D' }],
    [tr('Arco que não existe: (D, B)', 'A missing arc: (D, B)'), { ...network(true), u: 'D', v: 'B' }],
  ],
  memoria: [
    [tr('Rede logística dirigida: 6 vértices e 8 arcos', 'Directed delivery network: 6 vertices and 8 arcs'), { V: 6, E: 8, directed: true }],
    [tr('Rede logística não dirigida', 'Undirected delivery network'), { V: 6, E: 8, directed: false }],
    [tr('Rede viária: 10.000 interseções e 30.000 vias', 'Road network: 10,000 intersections and 30,000 roads'), { V: 10000, E: 30000, directed: true }],
    [tr('Esparso: 3 de 15 arestas', 'Sparse: 3 of 15 edges'), { V: 6, E: 3, directed: false }],
    [tr('Denso: 15 de 15 arestas', 'Dense: 15 of 15 edges'), { V: 6, E: 15, directed: false }],
  ],
};

/** O vértice que o grafo não tem, para testar a validação. */
const missingVertex = (vertices) => [...NAMES].find((v) => !vertices.includes(v));

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const directed = Boolean(entry?.directed);
  if (id === 'memoria') {
    const { V, E } = entry ?? {};
    if (!Number.isInteger(V) || V < 2 || V > MAX_V || !Number.isInteger(E) || E < 0 || E > maxEdges(V, directed)) return null;
    return { V, E, directed };
  }
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && v.length === 1 && NAMES.includes(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = { ...copyGraph(entry), directed };
  if (!QUERIES.includes(id) && !PAIRS.includes(id)) return graph;
  const known = (v) => vertices.includes(v) || (id !== 'consultar' && id !== 'vizinhos' && v === missingVertex(vertices));
  graph.u = known(entry.u) ? entry.u : vertices[0];
  if (PAIRS.includes(id)) graph.v = known(entry.v) ? entry.v : vertices.at(-1);
  if (QUERIES.includes(id)) graph.structure = STRUCTURES.includes(entry.structure) ? entry.structure : DEFAULT_DATA[id].structure;
  return graph;
}

function randomGraph(directed, weighted) {
  const n = 5 + Math.floor(Math.random() * 2);
  const vertices = [...NAMES.slice(0, n)];
  const edges = [];
  const has = (a, b) => edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
  // Uma árvore geradora garante que nenhum vértice fica solto; depois vêm mais algumas arestas.
  for (let i = 1; i < n; i += 1) edges.push([vertices[Math.floor(Math.random() * i)], vertices[i]]);
  const extra = 2 + Math.floor(Math.random() * 3);
  for (let tries = 0; tries < 200 && edges.length < n - 1 + extra; tries += 1) {
    const a = vertices[Math.floor(Math.random() * n)];
    const b = vertices[Math.floor(Math.random() * n)];
    if (a !== b && !has(a, b)) edges.push([a, b]);
  }
  const oriented = directed ? edges.map(([u, v]) => (Math.random() < 0.5 ? [u, v] : [v, u])) : edges;
  return { vertices, edges: weighted ? oriented.map(([u, v]) => [u, v, 1 + Math.floor(Math.random() * 9)]) : oriented };
}

function randomEntry(id, current) {
  if (id === 'memoria') {
    const V = [6, 10, 100, 1000, 10000][Math.floor(Math.random() * 5)];
    const E = Math.round(V * (1 + Math.random() * 1.5));
    return { V, E: Math.min(E, maxEdges(V, current.directed)), directed: current.directed };
  }
  const graph = randomGraph(current.directed, current.edges.some((edge) => edge.length > 2));
  const pick = () => graph.vertices[Math.floor(Math.random() * graph.vertices.length)];
  const [a, b] = graph.edges[Math.floor(Math.random() * graph.edges.length)];
  const next = { ...graph, directed: current.directed };
  if (QUERIES.includes(id)) next.structure = current.structure;
  if (id === 'vizinhos') next.u = a;
  if (id === 'consultar' || id === 'remover') Object.assign(next, Math.random() < 0.7 ? { u: a, v: b } : { u: pick(), v: pick() });
  if (id === 'inserir') Object.assign(next, { u: pick(), v: pick() });
  return next;
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const examplesRow = (id, escapeText, random) => `<div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${random}</span></button></div>`;

const ERRORS = {
  format: (directed) => (directed
    ? tr('Use vértices de A a H, como (A, B) (A, C).', 'Use vertices A to H, like (A, B) (A, C).')
    : tr('Use vértices de A a H, como {A, B} {A, C}.', 'Use vertices A to H, like {A, B} {A, C}.')),
  brackets: (directed) => (directed
    ? tr('Grafo dirigido: escreva cada arco com parênteses, como (A, B).', 'Directed graph: write each arc with parentheses, like (A, B).')
    : tr('Grafo não dirigido: escreva cada aresta com chaves, como {A, B}.', 'Undirected graph: write each edge with braces, like {A, B}.')),
  loop: (directed) => (directed
    ? tr('Grafo simples: não use laços como (A, A).', 'Simple graph: do not use self-loops like (A, A).')
    : tr('Grafo simples: não use laços como {A, A}.', 'Simple graph: do not use self-loops like {A, A}.')),
  repeated: (directed) => (directed
    ? tr('Grafo simples: há um arco repetido.', 'Simple graph: there is a repeated arc.')
    : tr('Grafo simples: há uma aresta repetida. {A, B} e {B, A} são a mesma.', 'Simple graph: there is a repeated edge. {A, B} and {B, A} are the same.')),
  size: () => tr(`Use no máximo ${MAX_EDGES} arestas.`, `Use at most ${MAX_EDGES} edges.`),
};

export const graphRepresentationsModule = {
  id: 'graph-representations',
  name: tr('Representações de Grafos', 'Graph Representations'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('O grafo na memória', 'The graph in memory'),
  defaultAlgorithmId: 'matriz',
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
    return Object.fromEntries(algorithms.map(({ id }) => [id, cleanEntry(id, data[id]) ?? cleanEntry(id, DEFAULT_DATA[id])]));
  },

  formatData(data) {
    return Object.fromEntries(algorithms.map(({ id }) => [id, id === 'memoria' ? { V: String(data[id].V), E: String(data[id].E) } : formatGraph(data[id], data[id].directed)]));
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
    const error = `<p id="rp-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>`;
    if (id === 'memoria') {
      const draft = state.draft[id] ?? { V: entry.V, E: entry.E };
      const field = (name, label) => `<label class="config-field"><span>${label}</span><input class="text-input rp-number" type="number" min="0" value="${escapeText(String(draft[name]))}" data-module-input="${name}" data-module-enter="apply" /></label>`;
      return `
        <div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Tamanho do grafo', 'Graph size')}</h2></div></div>
        <div class="input-action-row rp-size">${field('V', tr('Vértices (V)', 'Vertices (V)'))}${field('E', tr('Arestas (E)', 'Edges (E)'))}<button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button></div>
        ${error}${examplesRow(id, escapeText, tr('Sortear', 'Random'))}`;
    }
    const draft = typeof state.draft === 'object' ? state.draft[id] ?? '' : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · E = ${uniqueEdges(entry.edges, entry.directed).length}</span>
      </div>
      <label class="field-label" for="rp-input">${entry.directed ? tr('Arcos (origem e destino)', 'Arcs (tail and head)') : tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="rp-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${entry.directed ? '(A, B) (A, C) (B, C)' : '{A, B} {A, C} {B, C}'}" aria-describedby="rp-help rp-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="rp-help" class="field-help">${entry.directed
        ? tr(`Grafo simples: vértices de A a H e até ${MAX_EDGES} arcos. (A, B) é o arco de A para B; (A, B, 4) dá peso 4; uma letra sozinha é um vértice isolado.`, `Simple graph: vertices A to H and up to ${MAX_EDGES} arcs. (A, B) is the arc from A to B; (A, B, 4) gives weight 4; a single letter is an isolated vertex.`)
        : tr(`Grafo simples: vértices de A a H e até ${MAX_EDGES} arestas. {A, B} liga A a B; {A, B, 4} dá peso 4; uma letra sozinha é um vértice isolado.`, `Simple graph: vertices A to H and up to ${MAX_EDGES} edges. {A, B} joins A to B; {A, B, 4} gives weight 4; a single letter is an isolated vertex.`)}</p>
      ${error}${examplesRow(id, escapeText, tr('Sortear grafo', 'Random graph'))}`;
  },

  renderConfig({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    const select = (name, label, options, value) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${options.map(([key, text]) => `<option value="${key}" ${key === value ? 'selected' : ''}>${escapeText(text)}</option>`).join('')}</select></label>`;
    const direction = select('directed', tr('Direção', 'Direction'), [['yes', tr('Dirigido', 'Directed')], ['no', tr('Não dirigido', 'Undirected')]], entry.directed ? 'yes' : 'no');
    const extra = [];
    if (QUERIES.includes(id)) extra.push(select('structure', tr('Estrutura', 'Structure'), Object.entries(STRUCTURE_NAMES), entry.structure));
    if (id !== 'memoria' && (QUERIES.includes(id) || PAIRS.includes(id))) {
      const names = [...entry.vertices, ...(id === 'inserir' || id === 'remover' ? [missingVertex(entry.vertices)].filter(Boolean) : [])].map((v) => [v, v]);
      extra.push(select('u', PAIRS.includes(id) ? tr('Origem u', 'Source u') : tr('Vértice u', 'Vertex u'), names, entry.u));
      if (PAIRS.includes(id)) extra.push(select('v', tr('Destino v', 'Target v'), names, entry.v));
    }
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>${direction}${extra.join('')}`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    return renderView(id, state.data[id], step.scene, state.inspectedItem, escapeText);
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    if (name === 'draft') {
      app.state.draft = { ...app.state.draft, [id]: input.value };
      return;
    }
    if (name === 'V' || name === 'E') {
      app.state.draft = { ...app.state.draft, [id]: { ...app.state.draft[id], [name]: input.value } };
      return;
    }
    const value = name === 'directed' ? input.value === 'yes' : input.value;
    const next = { ...current, [name]: value };
    // Sem direção, AB e BA viram a mesma aresta; a sobra é descartada para o texto continuar válido.
    if (name === 'directed' && id !== 'memoria') next.edges = uniqueEdges(current.edges, value);
    if (name === 'directed' && id === 'memoria') next.E = Math.min(current.E, maxEdges(current.V, value));
    app.setData({ ...app.state.data, [id]: next });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });
    const reject = (error) => {
      app.state.inputError = error;
      app.renderEditor();
      document.querySelector('#data-editor input')?.focus();
    };

    if (action === 'apply-data') {
      if (id === 'memoria') {
        const V = Number(app.state.draft[id].V);
        const E = Number(app.state.draft[id].E);
        if (!Number.isInteger(V) || V < 2 || V > MAX_V) return reject(tr(`V deve ser um inteiro de 2 a ${MAX_V}.`, `V must be an integer from 2 to ${MAX_V}.`));
        const limit = maxEdges(V, current.directed);
        if (!Number.isInteger(E) || E < 0 || E > limit) return reject(tr(`E deve ser um inteiro de 0 a ${limit} para este V.`, `E must be an integer from 0 to ${limit} for this V.`));
        return replace({ ...current, V, E });
      }
      const { graph, error } = readGraph(app.state.draft[id] ?? '', current.directed);
      if (error) return reject(ERRORS[error](current.directed));
      // Mantém o desenho do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join('') === graph.vertices.join('');
      return replace({ ...current, ...graph, pos: same ? current.pos : undefined });
    }
    if (action === 'preset') return replace({ pos: undefined, ...current.structure && { structure: current.structure }, ...PRESETS[id][Number(button.dataset.index)][1] });
    if (action === 'random-data') {
      if (!button) return app.setData(DEFAULT_DATA);
      return replace(randomEntry(id, current));
    }
    if (action === 'vertex') {
      const v = button.dataset.vertex;
      if (QUERIES.includes(id)) return replace({ ...current, u: v });
      app.state.inspectedItem = app.state.inspectedItem === v ? null : v;
      app.renderSimulation();
    }
    return undefined;
  },
};
