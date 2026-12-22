import {
  CAMPUS, DEFAULT_DATA, ONE_WAY, WALK_GRAPH, algorithms, buildSteps,
} from './algorithms.js';
import {
  MAX_EDGES, NAMES, compactGraph, copyGraph, edgeText, formatGraph, parseGraph,
} from './graph.js';
import {
  kindText, renderClasses, renderCounters, renderEdgeSet, renderGraph, renderParts, renderSequence, renderVertex,
} from './views.js';
import { legend } from '../shared/sort-view.js';
import { icons } from '../../core/icons.js';
import { tr } from '../../core/i18n.js';

const MAX_SEQUENCE = 16;

// Exemplos: [rótulo (vai no title e no aria-label do botão numerado), dados].
const PRESETS = {
  graus: [
    [tr('Rede com 5 vértices e 7 arestas', 'Network with 5 vertices and 7 edges'), CAMPUS],
    [tr('Multigrafo: duas arestas entre A e B', 'Multigraph: two edges between A and B'), compactGraph('AB AB BC CD DA')],
    [tr('Pseudografo: laço em A e arestas paralelas', 'Pseudograph: a loop at A and parallel edges'), compactGraph('AA AB BC BC CD')],
    [tr('Grafo ponderado', 'Weighted graph'), compactGraph('AB:7 AC:4 BD:9 CD:2 BC:3')],
    [tr('Um vértice isolado', 'One isolated vertex'), compactGraph('AB BC AC D')],
  ],
  dirigido: [
    [tr('Seis arcos', 'Six arcs'), ONE_WAY],
    [tr('Ida e volta entre A e B', 'Both ways between A and B'), compactGraph('AB BA BC CD DA')],
    [tr('Um vértice só de saída e um só de entrada', 'A source and a sink'), compactGraph('AB AC AD BD CD')],
  ],
  percurso: [
    [tr('A – B – F – C – B', 'A – B – F – C – B'), { ...WALK_GRAPH, seq: [...'ABFCB'] }],
    [tr('A – B – C – D – E', 'A – B – C – D – E'), { ...WALK_GRAPH, seq: [...'ABCDE'] }],
    [tr('A – F – E – D – C – B – A', 'A – F – E – D – C – B – A'), { ...WALK_GRAPH, seq: [...'AFEDCBA'] }],
    [tr('A – B – C – B – F', 'A – B – C – B – F'), { ...WALK_GRAPH, seq: [...'ABCBF'] }],
    [tr('A – B – D', 'A – B – D'), { ...WALK_GRAPH, seq: [...'ABD'] }],
  ],
  falha: [
    [tr('Caem {C, E} e {D, E}', '{C, E} and {D, E} go down'), { ...CAMPUS, down: [5, 6], from: 'A', to: 'E' }],
    [tr('Caem {A, C}, {B, C} e {B, D}', '{A, C}, {B, C} and {B, D} go down'), { ...CAMPUS, down: [1, 2, 3], from: 'A', to: 'E' }],
    [tr('Nenhuma falha', 'No failure'), { ...CAMPUS, down: [], from: 'A', to: 'E' }],
  ],
};

/** Copia os dados de um simulador; devolve `null` quando não servem. */
function cleanEntry(id, entry) {
  const vertices = entry?.vertices;
  const edges = entry?.edges;
  if (!Array.isArray(vertices) || !vertices.length || !Array.isArray(edges) || edges.length > MAX_EDGES) return null;
  if (!vertices.every((v) => typeof v === 'string' && v.length === 1 && NAMES.includes(v))) return null;
  if (!edges.every((edge) => vertices.includes(edge[0]) && vertices.includes(edge[1]))) return null;
  const graph = copyGraph(entry);
  if (id === 'percurso') {
    const seq = Array.isArray(entry.seq) ? entry.seq.filter((v) => vertices.includes(v)).slice(0, MAX_SEQUENCE) : [];
    return { ...graph, seq };
  }
  if (id === 'falha') {
    const down = Array.isArray(entry.down) ? [...new Set(entry.down)].filter((i) => Number.isInteger(i) && i >= 0 && i < edges.length).sort((a, b) => a - b) : [];
    const from = vertices.includes(entry.from) ? entry.from : vertices[0];
    const to = vertices.includes(entry.to) ? entry.to : vertices.at(-1);
    return { ...graph, down, from, to };
  }
  return graph;
}

/** Desenho do exemplo cujos vértices coincidem com os do grafo digitado. */
const layoutFor = (graph, current) => {
  const same = current.vertices.join('') === graph.vertices.join('');
  return same && current.pos ? { ...graph, pos: current.pos } : graph;
};

function randomGraph(id) {
  const n = 5 + Math.floor(Math.random() * 2);
  const vertices = [...NAMES.slice(0, n)];
  const edges = [];
  const has = (a, b) => edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
  // Uma árvore geradora garante o grafo conexo; depois vêm mais algumas arestas.
  for (let i = 1; i < n; i += 1) edges.push([vertices[Math.floor(Math.random() * i)], vertices[i]]);
  const extra = 2 + Math.floor(Math.random() * 3);
  for (let tries = 0; tries < 200 && edges.length < n - 1 + extra; tries += 1) {
    const a = vertices[Math.floor(Math.random() * n)];
    const b = vertices[Math.floor(Math.random() * n)];
    if (a !== b && !has(a, b)) edges.push([a, b]);
  }
  if (id === 'dirigido') return { vertices, edges: edges.map(([u, v]) => (Math.random() < 0.5 ? [u, v] : [v, u])) };
  return { vertices, edges };
}

function randomEntry(id) {
  const graph = randomGraph(id);
  if (id === 'percurso') {
    const seq = [graph.vertices[Math.floor(Math.random() * graph.vertices.length)]];
    const length = 3 + Math.floor(Math.random() * 3);
    while (seq.length <= length) {
      const near = graph.edges.flatMap(([u, v]) => (u === seq.at(-1) ? [v] : (v === seq.at(-1) ? [u] : [])));
      seq.push(near[Math.floor(Math.random() * near.length)]);
    }
    return { ...graph, seq };
  }
  if (id === 'falha') {
    const down = [...graph.edges.keys()].sort(() => Math.random() - 0.5).slice(0, 2);
    return { ...graph, down, from: graph.vertices[0], to: graph.vertices.at(-1) };
  }
  return graph;
}

const presetButtons = (id, escapeText) => PRESETS[id].map(([text], index) => `<button class="button secondary compact" type="button" data-module-action="preset" data-index="${index}" title="${escapeText(text)}" aria-label="${tr('Exemplo', 'Example')} ${index + 1}: ${escapeText(text)}">${index + 1}</button>`).join('');

const sequenceHelp = () => tr(`Até ${MAX_SEQUENCE} vértices, como A B F C B. Clicar em um vértice acrescenta à sequência.`, `Up to ${MAX_SEQUENCE} vertices, like A B F C B. Clicking a vertex appends it to the sequence.`);

export const graphBasicsModule = {
  id: 'graph-basics',
  name: tr('Fundamentos de Grafos', 'Graph Fundamentals'),
  category: { name: tr('Grafos', 'Graphs'), anchor: 'grafos' },
  version: '1.0',
  visualizationTitle: tr('Vértices e arestas', 'Vertices and edges'),
  defaultAlgorithmId: 'graus',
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
    return Object.fromEntries(algorithms.map(({ id }) => [id, formatGraph(data[id], id === 'dirigido')]));
  },

  createInitialConfig() {
    return {};
  },

  normalizeConfig(data, config) {
    return { ...config };
  },

  renderEditor({ state, escapeText }) {
    const id = state.algorithmId;
    const directed = id === 'dirigido';
    const graph = state.data[id];
    const draft = typeof state.draft === 'object' ? state.draft[id] ?? '' : '';
    return `
      <div class="panel-heading compact-heading">
        <div><span class="eyebrow">${tr('Dados de entrada', 'Input data')}</span><h2 id="data-editor-title">${tr('Desenhe o grafo', 'Draw the graph')}</h2></div>
        <span class="size-badge">n = ${graph.vertices.length} · m = ${graph.edges.length}</span>
      </div>
      <label class="field-label" for="gf-input">${directed ? tr('Arcos (origem e destino)', 'Arcs (tail and head)') : tr('Arestas', 'Edges')}</label>
      <div class="input-action-row">
        <input id="gf-input" class="text-input ${state.inputError ? 'invalid' : ''}" value="${escapeText(draft)}" placeholder="${directed ? '(A, B) (A, C) (B, C)' : '{A, B} {A, C} {B, C}'}" aria-describedby="gf-help gf-error" data-module-input="draft" data-module-enter="apply" spellcheck="false" autocomplete="off" />
        <button class="button primary" type="button" data-module-action="apply-data">${icons.check}<span>${tr('Aplicar', 'Apply')}</span></button>
      </div>
      <p id="gf-help" class="field-help">${directed
        ? tr(`Vértices de A a H e até ${MAX_EDGES} arcos. (A, B) é o arco de A para B; (A, B, 7) dá peso 7; uma letra sozinha é um vértice isolado.`, `Vertices A to H and up to ${MAX_EDGES} arcs. (A, B) is the arc from A to B; (A, B, 7) gives weight 7; a single letter is an isolated vertex.`)
        : tr(`Vértices de A a H e até ${MAX_EDGES} arestas. {A, B} liga A a B; {A, B, 7} dá peso 7; uma letra sozinha é um vértice isolado; {A, A} é um laço.`, `Vertices A to H and up to ${MAX_EDGES} edges. {A, B} joins A to B; {A, B, 7} gives weight 7; a single letter is an isolated vertex; {A, A} is a loop.`)}</p>
      <p id="gf-error" class="error-message" role="alert">${escapeText(state.inputError)}</p>
      <div class="preset-row"><span>${tr('Exemplos', 'Examples')}</span>${presetButtons(id, escapeText)}<button class="button secondary compact" type="button" data-module-action="random-data">${icons.shuffle}<span>${tr('Sortear grafo', 'Random graph')}</span></button></div>`;
  },

  renderConfig({ state, escapeText }) {
    const id = state.algorithmId;
    const entry = state.data[id];
    if (id === 'percurso') {
      return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Escolha a sequência', 'Choose the sequence')}</h2></div></div>
        <label class="config-field"><span>${tr('Sequência S', 'Sequence S')}</span><input id="gf-seq" class="gf-seq-input" value="${escapeText(entry.seq.join(' '))}" data-module-input="seq" spellcheck="false" autocomplete="off" /><small id="gf-seq-help">${sequenceHelp()}</small></label>
        <div class="preset-row"><button class="button secondary compact" type="button" data-module-action="undo" ${entry.seq.length ? '' : 'disabled'}>${tr('Apagar último', 'Delete last')}</button><button class="button secondary compact" type="button" data-module-action="clear" ${entry.seq.length ? '' : 'disabled'}>${tr('Limpar', 'Clear')}</button></div>`;
    }
    if (id !== 'falha') return '';
    const select = (name, label) => `<label class="config-field"><span>${label}</span><select data-module-input="${name}">${entry.vertices.map((v) => `<option ${v === entry[name] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    const links = entry.edges.map(([u, v], i) => `<button class="gf-link ${entry.down.includes(i) ? 'off' : ''}" type="button" data-module-action="link" data-index="${i}" aria-pressed="${entry.down.includes(i)}">${edgeText([u, v])}</button>`).join('');
    return `<div class="panel-heading compact-heading"><div><span class="eyebrow">${tr('Parâmetros', 'Parameters')}</span><h2 id="config-title">${tr('Escolha as falhas', 'Choose the failures')}</h2></div></div>
      ${select('from', tr('Origem', 'Source'))}${select('to', tr('Destino', 'Target'))}
      <div class="gf-links"><span>${tr('Enlaces (riscado = caiu)', 'Links (struck = down)')}</span>${links}</div>`;
  },

  renderVisualization({ state, step, escapeText }) {
    const id = state.algorithmId;
    const graph = state.data[id];
    const scene = step.scene;
    const { marks } = scene;
    const directed = id === 'dirigido';
    const heading = `<p class="gf-kind">${kindText(graph, directed)}</p>`;

    if (id === 'graus' || id === 'dirigido') {
      const picked = state.inspectedItem;
      const touches = (i) => picked !== null && (graph.edges[i][0] === picked || graph.edges[i][1] === picked);
      const rows = directed
        ? [{ key: 'out', label: tr('saída', 'out'), values: scene.out }, { key: 'into', label: tr('entrada', 'in'), values: scene.into }]
        : [{ key: 'degree', label: tr('grau', 'deg'), values: scene.degree }];
      const badge = (v) => {
        if (directed) return scene.out[v] === null ? '' : `${scene.out[v]}↑ ${scene.into[v] ?? 0}↓`;
        return scene.degree[v] === null ? '' : String(scene.degree[v]);
      };
      return `<div class="sort-stage gf-stage">${heading}
        ${renderGraph(graph, {
    directed, escapeText, badge,
    edgeClass: (i) => (marks.allEdges || marks.edge === i ? 'on' : (touches(i) ? 'picked' : '')),
    nodeClass: (v) => [marks.allVertices || marks.vertex === v ? 'on' : '', picked === v ? 'picked' : '', marks.check ? 'done' : ''].join(' '),
  })}
        ${renderVertex(graph, picked, directed, escapeText)}
        ${renderEdgeSet(graph, directed, marks.edge ?? scene.edge, marks.allEdges)}
        ${renderCounters(graph, rows, marks)}
        ${legend([['current', tr('em uso neste passo', 'in use in this step')], ['gf-violet', tr('vértice clicado', 'clicked vertex')]])}
      </div>`;
    }

    if (id === 'percurso') {
      const walked = new Set(scene.used ?? []);
      const planned = new Set(scene.seq.slice(1).flatMap((v, i) => graph.edges.flatMap(([a, b], k) => ((a === scene.seq[i] && b === v) || (b === scene.seq[i] && a === v) ? [k] : []))));
      return `<div class="sort-stage gf-stage">${heading}
        ${renderGraph(graph, {
    escapeText,
    ghost: marks.missing,
    edgeClass: (i) => (marks.edge === i ? 'on' : (walked.has(i) ? 'walked' : (planned.has(i) ? 'planned' : ''))),
    nodeClass: (v) => [marks.vertex === v || scene.seq[marks.position] === v ? 'on' : '', scene.visited?.includes(v) ? 'seen' : ''].join(' '),
  })}
        ${renderSequence(scene.seq, marks)}
        ${renderClasses(scene)}
        ${legend([['current', tr('trecho atual', 'current leg')], ['result', tr('aresta percorrida', 'walked edge')], ['gf-violet', tr('ainda por percorrer', 'still to be walked')]])}
      </div>`;
    }

    const partOf = (v) => scene.parts.findIndex((part) => part.includes(v)) % 4;
    const route = new Set(scene.route);
    return `<div class="sort-stage gf-stage">${heading}
      ${renderGraph(graph, {
    escapeText,
    badge: (v) => (v === scene.from ? tr('origem', 'source') : (v === scene.to ? tr('destino', 'target') : '')),
    edgeClass: (i) => (scene.removed.includes(i) ? 'down' : (marks.edge === i ? 'on' : (route.has(i) ? 'walked' : ''))),
    nodeClass: (v) => `part-${partOf(v)}`,
    toggle: (i) => {
      const off = graph.down.includes(i);
      const name = edgeText(graph.edges[i].slice(0, 2));
      return { off, label: off ? tr(`Religar o enlace ${name}`, `Restore link ${name}`) : tr(`Derrubar o enlace ${name}`, `Take link ${name} down`) };
    },
  })}
      ${renderParts(scene.parts)}
      ${legend([['result', tr('um caminho da origem ao destino', 'a path from source to target')], ['warn', tr('enlace fora do ar', 'link down')]])}
    </div>`;
  },

  handleInput(name, input, app) {
    const id = app.state.algorithmId;
    if (name === 'draft') {
      app.state.draft = { ...app.state.draft, [id]: input.value };
      return;
    }
    const current = app.state.data[id];
    if (name === 'seq') {
      const letters = input.value.toUpperCase().replace(/[\s,;–-]+/g, '');
      const unknown = [...letters].find((v) => !current.vertices.includes(v));
      const error = unknown ? tr(`${unknown} não é um vértice deste grafo.`, `${unknown} is not a vertex of this graph.`)
        : (letters.length > MAX_SEQUENCE ? tr(`Use no máximo ${MAX_SEQUENCE} vértices.`, `Use at most ${MAX_SEQUENCE} vertices.`) : '');
      const help = document.querySelector('#gf-seq-help');
      input.classList.toggle('invalid', Boolean(error));
      if (help) help.textContent = error || sequenceHelp();
      if (error) return;
      app.state.data = { ...app.state.data, [id]: { ...current, seq: [...letters] } };
      app.rebuildSteps();
      return;
    }
    if (name === 'from' || name === 'to') app.setData({ ...app.state.data, [id]: { ...current, [name]: input.value } });
  },

  handleAction(action, button, app) {
    const id = app.state.algorithmId;
    const current = app.state.data[id];
    const replace = (next) => app.setData({ ...app.state.data, [id]: next });

    if (action === 'apply-data') {
      const directed = id === 'dirigido';
      const { graph, error: problem } = parseGraph(app.state.draft[id] ?? '', directed);
      let error = '';
      if (problem === 'brackets') error = directed
        ? tr('Grafo dirigido: escreva cada arco com parênteses, como (A, B).', 'Directed graph: write each arc with parentheses, like (A, B).')
        : tr('Grafo não dirigido: escreva cada aresta com chaves, como {A, B}.', 'Undirected graph: write each edge with braces, like {A, B}.');
      else if (problem) error = directed
        ? tr('Use vértices de A a H, como (A, B) (A, C).', 'Use vertices A to H, like (A, B) (A, C).')
        : tr('Use vértices de A a H, como {A, B} {A, C}.', 'Use vertices A to H, like {A, B} {A, C}.');
      else if (graph.edges.length > MAX_EDGES) error = tr(`Use no máximo ${MAX_EDGES} arestas.`, `Use at most ${MAX_EDGES} edges.`);
      if (error) {
        app.state.inputError = error;
        app.renderEditor();
        document.querySelector('#gf-input')?.focus();
        return;
      }
      // A sequência e as falhas que ainda fazem sentido no grafo novo são mantidas.
      replace({ ...current, pos: undefined, ...layoutFor(graph, current), ...(id === 'falha' ? { down: [] } : {}) });
      return;
    }
    if (action === 'preset') {
      replace(PRESETS[id][Number(button.dataset.index)][1]);
      return;
    }
    if (action === 'random-data') {
      if (!button) app.setData(DEFAULT_DATA);
      else replace(randomEntry(id));
      return;
    }
    if (action === 'vertex') {
      const v = button.dataset.vertex;
      if (id === 'percurso') {
        if (current.seq.length < MAX_SEQUENCE) replace({ ...current, seq: [...current.seq, v] });
      } else if (id !== 'falha') {
        app.state.inspectedItem = app.state.inspectedItem === v ? null : v;
        app.renderSimulation();
      }
      return;
    }
    if (action === 'undo') replace({ ...current, seq: current.seq.slice(0, -1) });
    if (action === 'clear') replace({ ...current, seq: [] });
    if (action === 'link') {
      const index = Number(button.dataset.index);
      replace({ ...current, down: current.down.includes(index) ? current.down.filter((i) => i !== index) : [...current.down, index] });
    }
  },
};
