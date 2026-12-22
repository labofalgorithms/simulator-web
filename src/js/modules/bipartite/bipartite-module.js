import {
  CROSS, DEFAULT_DATA, DIAGONAL, KITE, PAIRS, PARTS, SERVICES, SERVICE_NAMES, SIX, SQUARE, TREE, TRIANGLE,
  algorithms, buildSteps, cycleGraph, split,
} from './algorithms.js';
import { LABEL, readGraph, twoColor } from './model.js';
import {
  MAX_EDGES, MAX_VERTICES, compareVertex, edgeIndex, formatGraph,
} from '../bfs/model.js';
import { ERRORS } from '../shared/graph-input.js';
import { renderView } from './views.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const MAX_LINKS = 6;
const MIN_CYCLE = 3;
const MAX_CYCLE = 8;

const on = (graph, extra = {}) => ({ ...graph, ...extra });

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const COLORINGS = [
  [tr('Seis vértices numerados', 'Six numbered vertices'), SIX],
  [tr('Triângulo com uma cauda', 'Triangle with a tail'), TRIANGLE],
  [tr('Desconexo, com um triângulo', 'Disconnected, with a triangle'), PARTS],
  [tr('Quadrado: ciclo par', 'Square: an even cycle'), SQUARE],
];
const STRUCTURES = [
  [tr('Árvore', 'Tree'), TREE],
  [tr('Quadrado: ciclo par', 'Square: an even cycle'), SQUARE],
  [tr('Quadrado com diagonal', 'Square with a diagonal'), DIAGONAL],
  [tr('Triângulo com uma cauda', 'Triangle with a tail'), TRIANGLE],
  [tr('Desconexo, com um triângulo', 'Disconnected, with a triangle'), PARTS],
];
const services = (novos) => on(SERVICES, { novos, names: SERVICE_NAMES });
const PRESETS = {
  definicao: [
    [tr('Partição válida', 'Valid partition'), split(CROSS, ['A', 'B', 'C'])],
    [tr('Um vértice do lado errado', 'One vertex on the wrong side'), split(CROSS, ['A', 'B', 'Y'])],
    [tr('Quadrado com lados alternados', 'Square with alternating sides'), split(SQUARE, ['A', 'C'])],
    [tr('Triângulo: nenhuma partição serve', 'Triangle: no partition works'), split(TRIANGLE, ['A', 'D'])],
  ],
  ciclos: [3, 4, 5, 6].map((k) => [tr(`Ciclo de comprimento ${k}`, `Cycle of length ${k}`), cycleGraph(k)]),
  bfs: COLORINGS,
  dfs: [
    [tr('Quadrado com uma cauda', 'Square with a tail'), KITE],
    [tr('Árvore, sem ciclo', 'Tree, with no cycle'), TREE],
    [tr('Ciclo só na segunda componente', 'Cycle only in the second component'), PARTS],
    [tr('Duas componentes sem ciclo', 'Two components with no cycle'), PAIRS],
  ],
  comparar: STRUCTURES,
  turnos: [
    [tr('Seis serviços, sem conflito novo', 'Six services, no new conflict'), services([])],
    [tr('O conflito {A, C} fecha um triângulo', 'The conflict {A, C} closes a triangle'), services([['A', 'C']])],
    [tr('Um conflito já atendido', 'A conflict already satisfied'), services([['B', 'E']])],
    [tr('Conflito que obriga a refazer os turnos', 'A conflict that forces the shifts to be redone'), on(PAIRS, { novos: [['A', 'C']] })],
    [tr('Quatro serviços em quadrado', 'Four services in a square'), on(SQUARE, { novos: [['B', 'D']] })],
  ],
  erros: [
    [tr('Desconexo, com um triângulo', 'Disconnected, with a triangle'), PARTS],
    [tr('Quadrado: ciclo par', 'Square: an even cycle'), SQUARE],
    [tr('Árvore', 'Tree'), TREE],
    [tr('Seis vértices numerados', 'Six numbered vertices'), SIX],
  ],
};

/** Os conflitos que fazem sentido no grafo: pontas existentes e diferentes, sem repetir aresta. */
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
  if (id === 'ciclos') {
    const k = Number(entry?.k);
    return Number.isInteger(k) && k >= MIN_CYCLE && k <= MAX_CYCLE ? cycleGraph(k) : null;
  }
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || vertices.length > MAX_VERTICES || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && LABEL.test(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = {
    vertices: [...vertices].sort(compareVertex),
    edges: edges.map(([u, v]) => [u, v]),
    ...(entry.pos ? { pos: { ...entry.pos } } : {}),
  };
  if (id === 'definicao') {
    // Sem lados definidos, começa pela 2-coloração; se o grafo não for bipartido, o resto vai para W.
    const colored = twoColor(graph).color;
    graph.side = Object.fromEntries(graph.vertices.map((v) => [v, [0, 1].includes(entry.side?.[v]) ? entry.side[v] : (colored[v] === 0 ? 0 : 1)]));
  }
  if (id === 'turnos') {
    graph.novos = cleanLinks(graph, entry.novos);
    if (entry.names) graph.names = { ...entry.names };
    if (vertices.includes(entry.pick)) graph.pick = entry.pick;
  }
  return graph;
}

/** Um grafo de duas cores (bipartido), às vezes com uma aresta a mais dentro de um lado. */
function randomGraph() {
  const n = 6 + Math.floor(Math.random() * 3);
  const vertices = [...'ABCDEFGH'.slice(0, n)];
  const side = vertices.map((_, i) => i % 2);
  const edges = [];
  const add = (a, b) => { if (a !== b && edgeIndex(edges, false, a, b) < 0) edges.push([a, b]); };
  const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];
  // Cada vértice liga-se a um anterior do outro lado; às vezes começa outra componente.
  for (let i = 1; i < n; i += 1) {
    const other = vertices.slice(0, i).filter((_, j) => side[j] !== side[i]);
    if (Math.random() < 0.9 || i === 1) add(pickFrom(other), vertices[i]);
  }
  for (let extra = Math.floor(Math.random() * 3); extra > 0; extra -= 1) {
    const u = pickFrom(vertices.filter((_, i) => side[i] === 0));
    add(u, pickFrom(vertices.filter((_, i) => side[i] === 1)));
  }
  if (Math.random() < 0.4) {
    const same = vertices.filter((_, i) => side[i] === 0);
    add(same[0], same[1 + Math.floor(Math.random() * (same.length - 1))]);
  }
  return { vertices, edges };
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const presetRow = (id, escapeText, random) => `<div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${random}</span></button></div>`;

export const bipartiteModule = {
  id: 'bipartite',
  name: tr('Bipartidos e Ciclos', 'Bipartite Graphs and Cycles'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('Cores, grupos e ciclos', 'Colors, groups and cycles'),
  defaultAlgorithmId: 'definicao',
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
      novos: formatGraph({ vertices: [], edges: data.turnos.novos, directed: false }),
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
    const badge = `<span class="size-badge">V = ${entry.vertices.length} · E = ${entry.edges.length}</span>`;
    const heading = `<div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${id === 'ciclos' ? tr('Escolha o ciclo', 'Choose the cycle') : tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        ${badge}
      </div>`;
    if (id === 'ciclos') {
      return `${heading}
      <p class="error-message" role="alert">${escapeText(state.inputError)}</p>
      ${presetRow(id, escapeText, tr('Sortear comprimento', 'Random length'))}`;
    }
    const links = id !== 'turnos' ? '' : `
      <label class="field-label" for="bp-links">${tr('Conflitos novos', 'New conflicts')}</label>
      <div class="input-action-row">
        <input id="bp-links" class="text-input" value="${escapeText(draft('novos'))}" placeholder="{A, C} {B, E}" data-module-input="links" data-module-enter="apply" spellcheck="false" autocomplete="off" />
      </div>`;
    return `${heading}
      <label class="field-label" for="bp-input">${tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="bp-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft(id))}" placeholder="{A, B} {A, C} D" aria-describedby="bp-help bp-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>${links}
      <p id="bp-help" class="field-help">${tr(`Até ${MAX_VERTICES} vértices (A, B, R1... ou 0 a 9) e ${MAX_EDGES} arestas. {A, B} liga A a B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1... or 0 to 9) and ${MAX_EDGES} edges. {A, B} joins A and B; a name on its own is an isolated vertex.`)}</p>
      <p id="bp-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      ${presetRow(id, escapeText, tr('Sortear grafo', 'Random graph'))}`;
  },

  renderConfig({ state }) {
    if (state.algorithmId !== 'ciclos') return '';
    const { k } = state.data.ciclos;
    const options = Array.from({ length: MAX_CYCLE - MIN_CYCLE + 1 }, (_, i) => i + MIN_CYCLE)
      .map((n) => `<option value="${n}" ${n === k ? 'selected' : ''}>${n}</option>`).join('');
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>
      <label class="config-field"><span>${tr('Comprimento k', 'Length k')}</span><select data-module-input="k">${options}</select></label>`;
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
    if (name === 'k') app.setData({ ...app.state.data, ciclos: cycleGraph(Number(input.value)) });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });
    const fail = (message) => {
      app.state.inputError = message;
      app.renderEditor();
      document.querySelector('#bp-input')?.focus();
    };

    if (action === 'apply-data') {
      const { graph, error } = readGraph(app.state.draft[id] ?? '');
      if (error) { fail(ERRORS[error](false)); return; }
      let novos = current.novos;
      if (id === 'turnos') {
        const text = (app.state.draft.novos ?? '').trim();
        const read = text ? readGraph(text) : { graph: { edges: [] } };
        if (read.error) { fail(ERRORS[read.error](false)); return; }
        novos = read.graph.edges;
        if (cleanLinks(graph, novos).length !== novos.length) {
          fail(tr(`Cada conflito novo liga dois vértices do grafo que ainda não têm aresta (até ${MAX_LINKS}).`, `Each new conflict joins two vertices of the graph that have no edge yet (up to ${MAX_LINKS}).`));
          return;
        }
      }
      // Mantém o desenho (e os nomes dos serviços) do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      replace(cleanEntry(id, {
        ...graph, pos: same ? current.pos : undefined, names: same ? current.names : undefined, side: same ? current.side : undefined, novos,
      }));
      return;
    }
    if (action === 'preset') {
      replace({ ...PRESETS[id][Number(button.dataset.index)][1] });
      return;
    }
    if (action === 'random-data') {
      if (!button) { app.setData(DEFAULT_DATA); return; }
      if (id === 'ciclos') {
        const others = [3, 4, 5, 6, 7, 8].filter((k) => k !== current.k);
        replace(cycleGraph(others[Math.floor(Math.random() * others.length)]));
        return;
      }
      replace(cleanEntry(id, { ...randomGraph(), novos: [] }));
      return;
    }
    if (action !== 'vertex') return;
    const v = button.dataset.vertex;
    if (id === 'definicao') replace({ ...current, side: { ...current.side, [v]: 1 - current.side[v] } });
    if (id === 'turnos') {
      const { pick } = current;
      if (!pick) { replace({ ...current, pick: v }); return; }
      const novos = cleanLinks(current, [...current.novos, [pick, v].sort(compareVertex)]);
      replace({ ...current, novos, pick: undefined });
    }
  },
};
