import {
  ACTIVITIES, APART, BROKEN, CHAIN, DEFAULT_DATA, DIAMOND, PIPELINE, RING, STAR, TRIPLE, TWO_WAY, algorithms, buildSteps,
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
const pipeline = (graph, off = []) => on(graph, { names: ACTIVITIES, off });

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados que substituem os atuais].
const CYCLES = [
  [tr('Sete atividades: um DAG', 'Seven activities: a DAG'), PIPELINE],
  [tr('As sete atividades com o arco (G, B)', 'The seven activities with the arc (G, B)'), BROKEN],
  [tr('Um ciclo de comprimento 4', 'A cycle of length 4'), RING],
  [tr('Ramos que convergem', 'Branches that meet'), DIAMOND],
  [tr('Ciclo fora da primeira região visitada', 'Cycle outside the first region visited'), APART],
];
const PRESETS = {
  graus: [
    [tr('Dois arcos chegam em V e dois saem', 'Two arcs enter V and two leave'), STAR],
    [tr('Um ciclo: todo vértice tem 1 e 1', 'A cycle: every vertex has 1 and 1'), RING],
    [tr('As sete atividades', 'The seven activities'), PIPELINE],
  ],
  representacao: [
    [tr('Três vértices, três arcos', 'Three vertices, three arcs'), TRIPLE],
    [tr('Arcos nos dois sentidos', 'Arcs in both directions'), TWO_WAY],
    [tr('Um ciclo de comprimento 4', 'A cycle of length 4'), RING],
  ],
  alcance: [
    [tr('De A até E', 'From A to E'), on(DIAMOND, { s: 'A', t: 'E' })],
    [tr('De E até A: não há caminho', 'From E to A: there is no path'), on(DIAMOND, { s: 'E', t: 'A' })],
    [tr('Cadeia, contra os arcos: de E até C', 'Chain, against the arcs: from E to C'), on(CHAIN, { s: 'E', t: 'C' })],
    [tr('Cadeia: de A até E', 'Chain: from A to E'), on(CHAIN, { s: 'A', t: 'E' })],
    [tr('Em um ciclo, todos se alcançam', 'On a cycle everyone reaches everyone'), on(RING, { s: 'C', t: 'B' })],
  ],
  dfs: CYCLES,
  ordem: [
    [tr('Ordem alfabética', 'Alphabetical order'), order(DIAMOND, 'A B C D E')],
    [tr('Outra ordem válida', 'Another valid order'), order(DIAMOND, 'A C B D E')],
    [tr('D antes de C', 'D before C'), order(DIAMOND, 'A B D C E')],
    [tr('Um ciclo: nenhuma ordem serve', 'A cycle: no order works'), order(RING, 'A B C D')],
  ],
  viabilidade: [
    [tr('Pipeline de implantação', 'Deployment pipeline'), pipeline(PIPELINE)],
    [tr('A compilação depende da implantação', 'The build depends on the deployment'), pipeline(BROKEN)],
    [tr('A restrição (G, B) retirada', 'The constraint (G, B) removed'), pipeline(BROKEN, [8])],
  ],
  erros: [
    CYCLES[0],
    CYCLES[1],
    CYCLES[4],
    [tr('Ciclo de dois vértices', 'Two-vertex cycle'), TWO_WAY],
    CYCLES[3],
  ],
};

const isOrder = (value, vertices) => Array.isArray(value) && value.length === vertices.length
  && vertices.every((v) => value.includes(v));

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
  if (id === 'alcance') {
    graph.s = vertices.includes(entry.s) ? entry.s : graph.vertices[0];
    graph.t = vertices.includes(entry.t) ? entry.t : graph.vertices.at(-1);
  }
  if (id === 'ordem') graph.order = isOrder(entry.order, vertices) ? [...entry.order] : [...graph.vertices];
  if (id === 'viabilidade') {
    graph.off = Array.isArray(entry.off) ? entry.off.filter((i) => Number.isInteger(i) && i >= 0 && i < edges.length) : [];
    if (entry.names) graph.names = { ...entry.names };
  }
  return graph;
}

/** Um dígrafo de 6 ou 7 vértices, acíclico pela construção; metade das vezes ganha um arco de volta. */
function randomDigraph() {
  const n = 6 + Math.floor(Math.random() * 2);
  const vertices = [...'ABCDEFG'.slice(0, n)];
  const edges = [];
  const add = (a, b) => { if (!edges.some(([u, v]) => u === a && v === b)) edges.push([a, b]); };
  const pick = (limit) => Math.floor(Math.random() * limit);
  for (let i = 1; i < n; i += 1) add(vertices[pick(i)], vertices[i]);
  for (let extra = 1 + pick(3); extra > 0; extra -= 1) {
    const j = 1 + pick(n - 1);
    add(vertices[pick(j)], vertices[j]);
  }
  if (Math.random() < 0.5) {
    const [u, v] = edges[pick(edges.length)];
    add(vertices[Math.min(n - 1, vertices.indexOf(v) + pick(2))], u);
  }
  return { vertices, edges };
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

export const digraphsModule = {
  id: 'digraphs',
  name: tr('Grafos Dirigidos e DAGs', 'Directed Graphs and DAGs'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('A direção importa', 'Direction matters'),
  defaultAlgorithmId: 'graus',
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
      order: data.ordem.order.join(' '),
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
    const second = id !== 'ordem' ? '' : `
      <label class="field-label" for="dg-order">${tr('Ordem proposta', 'Proposed order')}</label>
      <div class="input-action-row">
        <input id="dg-order" class="text-input" value="${escapeText(draft('order'))}" placeholder="A B C D E" data-module-input="order" data-module-enter="apply" spellcheck="false" autocomplete="off" />
      </div>`;
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o dígrafo', 'Draw the digraph')}</h2></div>
        <span class="size-badge">V = ${entry.vertices.length} · A = ${entry.edges.length}</span>
      </div>
      <label class="field-label" for="dg-input">${tr('Arcos (origem e destino)', 'Arcs (tail and head)')}</label>
      <div class="input-action-row">
        <input id="dg-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft(id))}" placeholder="(A, B) (A, C)" aria-describedby="dg-help dg-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>${second}
      <p id="dg-help" class="field-help">${tr(`Até ${MAX_VERTICES} vértices (A, B, R1...) e ${MAX_EDGES} arcos. (A, B) é o arco de A para B; um nome sozinho é um vértice isolado.`, `Up to ${MAX_VERTICES} vertices (A, B, R1...) and ${MAX_EDGES} arcs. (A, B) is the arc from A to B; a name on its own is an isolated vertex.`)}</p>
      <p id="dg-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear dígrafo', 'Random digraph')}</span></button></div>`;
  },

  renderConfig({ state }) {
    if (state.algorithmId !== 'alcance') return '';
    const entry = state.data.alcance;
    const select = (name, label, value) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${entry.vertices.map((v) => `<option value="${v}" ${v === value ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Como executar', 'How to run')}</h2></div></div>
      ${select('s', tr('Origem s', 'Source s'), entry.s)}${select('t', tr('Destino t', 'Target t'), entry.t)}
      <button class="button secondary compact" type="button" data-module-action="swap">${tr('Inverter s e t', 'Swap s and t')}</button>`;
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
    app.setData({ ...app.state.data, [id]: { ...app.state.data[id], [name]: input.value } });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });
    const fail = (message) => {
      app.state.inputError = message;
      app.renderEditor();
      document.querySelector('#dg-input')?.focus();
    };

    if (action === 'apply-data') {
      const { graph, error } = readGraph(app.state.draft[id] ?? '', true);
      if (error) { fail(ERRORS[error](true)); return; }
      // Mantém o desenho (e os nomes das atividades) do exemplo quando os vértices são os mesmos.
      const same = current.vertices.join() === graph.vertices.join();
      let proposed = [];
      if (id === 'ordem') {
        proposed = String(app.state.draft.order ?? '').toUpperCase().split(/[\s,;]+/).filter(Boolean);
        // Uma ordem que ficou do grafo anterior é descartada quando os vértices mudam.
        if (!same && proposed.join(' ') === current.order.join(' ')) proposed = [];
        if (proposed.length && !(isOrder(proposed, graph.vertices))) {
          fail(tr('A ordem precisa ter cada vértice exatamente uma vez.', 'The order must list every vertex exactly once.'));
          return;
        }
      }
      replace({
        ...graph,
        pos: same ? current.pos : undefined,
        bend: same ? current.bend : undefined,
        names: same ? current.names : undefined,
        s: current.s,
        t: current.t,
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
        ...graph, s: graph.vertices[0], t: graph.vertices.at(-1), order: [...graph.vertices], off: [],
      });
      return;
    }
    if (action === 'swap') {
      replace({ ...current, s: current.t, t: current.s });
      return;
    }
    if (action === 'link' && id === 'viabilidade') {
      const index = Number(button.dataset.index);
      replace({ ...current, off: current.off.includes(index) ? current.off.filter((i) => i !== index) : [...current.off, index] });
      return;
    }
    if (action !== 'vertex') return;
    const v = button.dataset.vertex;
    if (id === 'alcance') replace({ ...current, t: v });
    if (id === 'ordem') replace({ ...current, order: [...current.order.filter((other) => other !== v), v] });
  },
};
