import { tr } from '../../core/i18n.js';
import { renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';

// O desenho, a fila e as tabelas usam as peças (`gf-` e `bf-`) dos outros módulos de grafos; as duas cores
// são `cc-c0` e `cc-c1`, das Componentes Conexas; `bp-` é o que falta: a aresta de conflito e os turnos.

const classes = (...list) => list.filter(Boolean).join(' ');
const tone = (color) => (color === 0 || color === 1 ? `cc-c${color}` : '');
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;
const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;

const kindText = (entry) => [tr('não dirigido', 'undirected'), `|V| = ${entry.vertices.length}`, `|E| = ${entry.edges.length}`].join(' · ');
const drawing = (entry, escapeText, options) => renderGraph(entry, { directed: false, escapeText, ...options });
const colorText = (color) => (color === undefined ? '—' : (color < 0 ? '−1' : color));

const colorLegend = [['bp-leg-0', tr('cor 0 (U)', 'color 0 (U)')], ['bp-leg-1', tr('cor 1 (W)', 'color 1 (W)')]];

const group = (name, vertices, color, which) => set(name, vertices.filter((v) => color[v] === which).map((v) => chip(v, classes('cc-chip', tone(which)))));
const groups = (entry, color) => `${group('U', entry.vertices, color, 0)}${group('W', entry.vertices, color, 1)}`;

/** Uma coluna por vértice; `rows` são pares [título, função do vértice → { text, className }]. */
function table(entry, marks, rows) {
  const head = entry.vertices.map((v) => `<th class="${marks.vertex === v || marks.look === v ? 'on' : ''}">${v}</th>`).join('');
  const body = rows.map(([title, key, cell]) => `<tr><th>${title}</th>${entry.vertices.map((v) => {
    const { text, className } = cell(v);
    return `<td class="${classes(className, (marks.cell === v || marks.cell === `${key}:${v}`) && 'on')}">${text}</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="gf-scroll"><table class="gf-table bf-table cc-table"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

const colorRow = (title, color) => [title, 'color', (v) => ({ text: colorText(color[v]), className: tone(color[v]) })];

/** A fila com a frente à esquerda, ou a pilha com a base à esquerda. */
function strip(title, items, from, to, pushed) {
  const list = items.map((v, i) => `<span class="${classes('bf-item', pushed && i === items.length - 1 && 'on')}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${title}</strong><small>${from}</small><div>${list || `<span class="bf-empty">${tr('vazia', 'empty')}</span>`}</div><small>${to}</small></div>`;
}

const verdict = (value, yes, no) => (value === undefined ? '' : `<p class="bf-count"><b class="${value ? 'bp-yes' : 'bp-no'}">${value ? yes : no}</b></p>`);

function partitionView(entry, scene, escapeText) {
  const { marks, color, checked } = scene;
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => classes(checked[i] === 'bad' && 'bp-bad', checked[i] === 'good' && 'walked', marks.edge === i && checked[i] === undefined && 'bf-look'),
    nodeClass: (v) => classes(tone(color[v]), (marks.vertex === v || marks.other === v) && 'bf-mark'),
    badge: (v) => (color[v] === 0 ? 'U' : 'W'),
  });
  return stage(kindText(entry), `${split(graph, groups(entry, color))}
    ${legend([...colorLegend, ['result', tr('aresta que atravessa', 'crossing edge')], ['bp-leg-bad', tr('aresta dentro de um lado', 'edge inside one side')]])}`);
}

function alternateView(entry, scene, escapeText) {
  const { marks, color, closing } = scene;
  const walked = new Set(scene.walked);
  const last = entry.edges.length - 1;
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => classes(walked.has(i) && 'walked', i === last && closing === 'bad' && 'bp-bad', i === last && closing === 'good' && 'walked', marks.edge === i && !closing && 'bf-look'),
    nodeClass: (v) => classes(tone(color[v]), marks.vertex === v && 'bf-mark'),
    badge: (v) => (color[v] === 0 ? 'U' : (color[v] === 1 ? 'W' : '')),
  });
  const side = `${groups(entry, color)}<p class="bf-count">${tr('comprimento', 'length')} k = <b>${entry.vertices.length}</b></p>`;
  return stage(tr(`ciclo de ${entry.vertices.length} vértices`, `cycle of ${entry.vertices.length} vertices`), `${split(graph, side)}
    ${legend([...colorLegend, ['result', tr('aresta percorrida', 'edge walked')], ['bp-leg-bad', tr('conflito', 'conflict')]])}`);
}

function coloringView(entry, scene, escapeText) {
  const { marks, color } = scene;
  const tree = new Set(scene.tree);
  const cycle = new Set(marks.showCycle ? scene.cycle : []);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (scene.conflict === i || cycle.has(i)) return 'bp-bad';
      if (marks.edge === i) return 'bf-look';
      return tree.has(i) ? 'walked' : '';
    },
    nodeClass: (v) => classes(tone(color[v]), scene.current === v && 'cc-current', (marks.look === v || marks.vertex === v) && 'bf-mark'),
  });
  const side = `${strip(tr('Fila', 'Queue'), scene.queue, tr('frente', 'front'), tr('fim', 'back'), marks.pushed)}
    ${groups(entry, color)}
    ${verdict(scene.result, tr('Bipartido', 'Bipartite'), tr('Não é bipartido', 'Not bipartite'))}`;
  return stage(kindText(entry), `${split(graph, side)}${table(entry, marks, [colorRow(tr('cor', 'color'), color)])}
    ${legend([...colorLegend, ['result', tr('aresta da floresta', 'forest edge')], ['compared', tr('aresta examinada', 'edge being examined')], ['bp-leg-bad', tr('conflito', 'conflict')]])}`);
}

function cycleView(entry, scene, escapeText) {
  const { marks, visited, parent } = scene;
  const tree = new Set(scene.tree);
  const cycle = new Set(scene.cycle);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (cycle.has(i)) return 'bp-bad';
      if (marks.edge === i) return 'bf-look';
      return tree.has(i) ? 'walked' : '';
    },
    nodeClass: (v) => classes(visited[v] && 'done', scene.current === v && 'on', (marks.look === v || (marks.vertex === v && scene.current !== v)) && 'bf-mark'),
  });
  const side = `${strip(tr('Pilha de chamadas', 'Call stack'), scene.stack, tr('base', 'bottom'), tr('topo', 'top'), false)}
    ${set(tr('Arestas para o pai', 'Edges to the parent'), scene.skipped.map((text) => chip(text)))}
    ${verdict(scene.result === undefined ? undefined : !scene.result, tr('Sem ciclo', 'No cycle'), tr('Tem ciclo', 'Has a cycle'))}`;
  const flag = (v) => ({ text: visited[v] === undefined ? '—' : (visited[v] ? tr('V', 'T') : 'F'), className: '' });
  const rows = [[tr('visitado', 'visited'), 'visited', flag], [tr('pai', 'parent'), 'parent', (v) => ({ text: parent[v] ?? '—', className: '' })]];
  return stage(kindText(entry), `${split(graph, side)}${table(entry, marks, rows)}
    ${legend([['result', tr('aresta da árvore', 'tree edge')], ['compared', tr('aresta examinada', 'edge being examined')], ['bp-leg-bad', tr('ciclo encontrado', 'cycle found')]])}`);
}

function questionView(entry, scene, escapeText) {
  const cycle = new Set(scene.cycle);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => classes(cycle.has(i) && 'walked', scene.conflict === i && 'bp-bad'),
    nodeClass: (v) => tone(scene.color[v]),
  });
  const { bipartite, cycle: has } = scene.answers;
  const cell = (b, c, text) => {
    const active = bipartite === b && has === c;
    return `<td class="${classes(active && 'on')}">${text}</td>`;
  };
  const matrix = `<div class="gf-scroll"><table class="gf-table bp-matrix"><thead><tr><td></td><th>${tr('sem ciclo', 'no cycle')}</th><th>${tr('com ciclo', 'with a cycle')}</th></tr></thead><tbody>
    <tr><th>${tr('bipartido', 'bipartite')}</th>${cell(true, false, tr('floresta', 'forest'))}${cell(true, true, tr('só ciclos pares', 'even cycles only'))}</tr>
    <tr><th>${tr('não bipartido', 'not bipartite')}</th>${cell(false, false, tr('impossível', 'impossible'))}${cell(false, true, tr('há ciclo ímpar', 'has an odd cycle'))}</tr></tbody></table></div>`;
  return stage(kindText(entry), `${split(graph, matrix)}
    ${legend([...colorLegend, ['result', tr('ciclo achado pela DFS', 'cycle found by DFS')], ['bp-leg-bad', tr('conflito de cores', 'color conflict')]])}`);
}

function shiftView(entry, scene, escapeText) {
  const { marks, color } = scene;
  const all = { ...entry, edges: [...entry.edges, ...entry.novos] };
  const cycle = new Set(scene.cycle);
  const state = { waiting: 'planned', current: 'bf-look', added: '' };
  const graph = drawing(all, escapeText, {
    edgeClass: (i) => {
      if (scene.conflict === i || cycle.has(i)) return 'bp-bad';
      return i >= entry.edges.length ? state[scene.links[i - entry.edges.length]] : '';
    },
    nodeClass: (v) => classes(tone(color[v]), (marks.vertex === v || marks.other === v) && 'bf-mark', entry.pick === v && 'cc-current'),
    badge: (v) => entry.names?.[v] ?? '',
  });
  const shift = (which) => `<div class="bp-shift cc-c${which}"><b>${tr('Turno', 'Shift')} ${which}</b><span>${entry.vertices.filter((v) => color[v] === which).map((v) => entry.names?.[v] ?? v).join(', ') || '—'}</span></div>`;
  const names = { waiting: '', current: 'on', added: 'cc-joined' };
  const links = entry.novos.map(([u, v], i) => chip(`{${u}, ${v}}`, names[scene.links[i]]));
  const side = `<div class="bp-shifts">${shift(0)}${shift(1)}</div>
    ${set(tr('Conflitos novos', 'New conflicts'), links)}
    ${verdict(scene.result, tr('Viável', 'Feasible'), tr('Inviável em dois turnos', 'Infeasible in two shifts'))}`;
  return stage(kindText(entry), `${split(graph, side)}${table(entry, marks, [colorRow('x', color)])}
    ${legend([['bp-leg-0', tr('turno 0', 'shift 0')], ['bp-leg-1', tr('turno 1', 'shift 1')], ['gf-violet', tr('conflito ainda não incluído', 'conflict not yet added')], ['bp-leg-bad', tr('ciclo ímpar', 'odd cycle')]])}`);
}

function mistakeView(entry, scene, escapeText) {
  const cycle = new Set(scene.cycle);
  const dim = new Set(scene.dim);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => classes(cycle.has(i) && 'walked', scene.conflict === i && 'bp-bad'),
    nodeClass: (v) => classes(tone(scene.color[v]), dim.has(v) && 'bp-dim'),
  });
  const side = `<div class="cc-results">${scene.results.map(({ name, answer, wrong }) => `<span class="${wrong ? 'wrong' : 'right'}"><small>${name}</small><b>${answer}</b></span>`).join('')}</div>`;
  return stage(kindText(entry), `${split(graph, side)}
    ${legend([...colorLegend, ['result', tr('ciclo', 'cycle')], ['bp-leg-bad', tr('conflito de cores', 'color conflict')]])}`);
}

const VIEWS = {
  definicao: partitionView,
  ciclos: alternateView,
  bfs: coloringView,
  dfs: cycleView,
  comparar: questionView,
  turnos: shiftView,
  erros: mistakeView,
};

export function renderView(id, entry, scene, escapeText) {
  return VIEWS[id](entry, scene, escapeText);
}
