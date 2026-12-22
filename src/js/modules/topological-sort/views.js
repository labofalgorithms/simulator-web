import { tr } from '../../core/i18n.js';
import { edgeText } from '../graph-basics/graph.js';
import { renderCounters, renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import { edgeIndex } from '../bfs/model.js';

// O desenho, a fila, a pilha e as tabelas usam as peças dos outros módulos de grafos: `gf-` e `bf-`, as
// três cores `df-`, `bp-bad`, `cc-results` e as setas e a tabela de atividades `dg-`. `ot-` são os
// resultados com a ordem embaixo do nome.

const classes = (...list) => list.filter(Boolean).join(' ');
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;
const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage dg-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;
const verdict = (value, yes, no) => (value === undefined ? '' : `<p class="bf-count"><b class="${value ? 'bp-yes' : 'bp-no'}">${value ? yes : no}</b></p>`);
const arrows = (path) => path.map((v) => chip(v)).join('<i class="bf-arrow">→</i>');

const kindText = (entry, edges = entry.edges.length) => [tr('dirigido', 'directed'), `|V| = ${entry.vertices.length}`, `|E| = ${edges}`].join(' · ');
const drawing = (entry, escapeText, options) => renderGraph(entry, { directed: true, escapeText, ...options });

/** Uma fila ou uma pilha em linha, com o nome das duas pontas. */
function strip(title, items, [first, last], className = '') {
  const cells = (items ?? []).map((v) => `<span class="${classes('bf-item', className)}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${title}</strong><small>${first}</small><div>${cells || `<span class="bf-empty">${items ? tr('vazia', 'empty') : '—'}</span>`}</div><small>${last}</small></div>`;
}

function kahnView(entry, scene, escapeText) {
  const { marks, degree, queue, order, current } = scene;
  const used = new Set(scene.used);
  const cycle = new Set(scene.cycle);
  const done = new Set(order ?? []);
  const waiting = new Set(queue ?? []);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (cycle.has(i) ? 'bp-bad' : (marks.edge === i ? 'bf-look' : (used.has(i) ? 'walked' : ''))),
    nodeClass: (v) => classes(done.has(v) && 'bf-done', waiting.has(v) && 'bf-queued', current === v && 'df-current', marks.vertex === v && current !== v && 'bf-mark'),
  });
  // Quem já está na ordem deixa de ter grau restante.
  const shown = Object.fromEntries(entry.vertices.map((v) => [v, done.has(v) ? '–' : degree[v]]));
  const table = renderCounters(entry, [{ key: 'degree', label: tr('grau', 'degree'), values: shown }], marks);
  const side = `${strip(tr('Fila', 'Queue'), queue, [tr('início', 'front'), tr('fim', 'back')])}
    ${set(tr('ordem', 'order'), (order ?? []).map((v) => chip(v)))}
    ${verdict(scene.result, tr('Ordem completa', 'Complete order'), tr('Ciclo dirigido', 'Directed cycle'))}`;
  return stage(kindText(entry), `${split(graph, side)}${table}
    ${legend([['gf-violet', tr('retirado agora', 'being removed')], ['bp-leg-0', tr('na fila', 'queued')], ['result', tr('processado', 'processed')], ['bp-leg-bad', tr('ciclo', 'cycle')]])}`);
}

const colorLegend = [['df-leg-white', tr('branco', 'white')], ['df-leg-gray', tr('cinza', 'gray')], ['df-leg-black', tr('preto', 'black')]];

function dfsView(entry, scene, escapeText) {
  const { marks, color, stack, post, order, current } = scene;
  const tree = new Set(scene.tree);
  const cycle = new Set(scene.cycle);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (cycle.has(i) ? 'bp-bad' : (marks.edge === i ? 'bf-look' : (tree.has(i) ? 'walked' : ''))),
    nodeClass: (v) => classes(color[v] === 1 && 'df-gray', color[v] === 2 && 'df-black', current === v && 'df-current', (marks.look === v || (marks.vertex === v && current !== v)) && 'bf-mark'),
  });
  const side = `${strip(tr('Pilha de recursão', 'Recursion stack'), stack, [tr('base', 'bottom'), tr('topo', 'top')], 'df-item')}
    ${set(tr('pós-ordem', 'postorder'), (post ?? []).map((v) => chip(v)))}
    ${order ? `<div class="gf-set"><strong>${tr('invertida', 'reversed')}</strong>${arrows(order)}</div>` : ''}
    ${verdict(scene.result, tr('Ordem topológica', 'Topological order'), tr('Ciclo dirigido', 'Directed cycle'))}`;
  return stage(kindText(entry), `${split(graph, side)}
    ${legend([...colorLegend, ['result', tr('aresta da árvore', 'tree edge')], ['bp-leg-bad', tr('ciclo', 'cycle')]])}`);
}

function checkView(entry, scene, escapeText) {
  const { marks, checked, position } = scene;
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (checked[i] === 'bad' ? 'bp-bad' : (checked[i] === 'good' ? 'walked' : (marks.edge === i ? 'bf-look' : ''))),
    nodeClass: (v) => (marks.vertex === v ? 'bf-mark' : ''),
    badge: (v) => (position[v] === undefined ? '' : `pos=${position[v]}`),
  });
  const list = `<div class="gf-set"><strong>${tr('ordem', 'order')}</strong>${entry.order.map((v, i) => chip(`<small>${i + 1}</small> ${escapeText(v)}`, classes('dg-slot', marks.position === i && 'on'))).join('')}</div>`;
  return stage(kindText(entry), `${graph}${list}
    ${verdict(scene.result, tr('Ordem válida', 'Valid order'), tr('Ordem inválida', 'Invalid order'))}
    ${legend([['result', tr('aresta respeitada', 'edge respected')], ['bp-leg-bad', tr('aresta violada', 'edge violated')]])}`);
}

function planView(entry, scene, escapeText) {
  const { marks, order, position } = scene;
  const cycle = new Set(scene.cycle);
  const loop = new Set(scene.loop);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (entry.off.includes(i)) return 'down';
      if (cycle.has(i)) return 'bp-bad';
      if (marks.edge === i) return 'bf-look';
      return scene.built ? '' : 'planned';
    },
    nodeClass: (v) => classes(loop.has(v) && 'dg-loop', position[v] !== undefined && 'done', marks.vertex === v && 'bf-mark'),
    toggle: (i) => {
      const [u, v] = entry.edges[i];
      const off = entry.off.includes(i);
      const name = edgeText([u, v], true);
      return { off, label: off ? tr(`Devolver a restrição ${name}`, `Restore constraint ${name}`) : tr(`Retirar a restrição ${name}`, `Remove constraint ${name}`) };
    },
  });
  const before = (v) => entry.edges.filter(([, w], i) => w === v && !entry.off.includes(i)).map(([u]) => u).sort().join(', ') || '—';
  const activities = `<div class="gf-scroll"><table class="gf-table dg-activities"><thead><tr><th>V</th>${entry.names ? `<th>${tr('Atividade', 'Activity')}</th>` : ''}<th>${tr('Predecessoras', 'Predecessors')}</th><th>p</th></tr></thead><tbody>${entry.vertices.map((v) => `<tr class="${loop.has(v) ? 'dg-loop' : ''}"><th>${v}</th>${entry.names ? `<td class="dg-action">${escapeText(entry.names[v] ?? '—')}</td>` : ''}<td>${before(v)}</td><td>${position[v] ?? '—'}</td></tr>`).join('')}</tbody></table></div>`;
  const result = scene.result === false
    ? `<div class="gf-set"><strong>${tr('ciclo', 'cycle')}</strong>${arrows([...scene.loop, scene.loop[0]])}</div>`
    : (order ? `<div class="gf-set"><strong>${tr('sequência', 'sequence')}</strong>${arrows(order)}</div>` : '');
  return stage(kindText(entry, entry.edges.length - entry.off.length), `${split(graph, activities)}${result}
    ${verdict(scene.result, tr('Viável', 'Feasible'), tr('Inviável', 'Infeasible'))}
    ${legend([['result', tr('posição atribuída', 'position assigned')], ['bp-leg-bad', tr('restrição circular', 'circular constraint')]])}`);
}

const results = (list) => `<div class="cc-results ot-results">${list.map(({ name, answer, wrong }) => `<span class="${wrong ? 'wrong' : 'right'}"><small>${name}</small><b>${answer}</b></span>`).join('')}</div>`;

function compareView(entry, scene, escapeText) {
  const cycle = new Set(scene.cycle);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (cycle.has(i) ? 'bp-bad' : ''),
    badge: (v) => (scene.order ? `${scene.order.indexOf(v) + 1}º` : ''),
  });
  return stage(kindText(entry), split(graph, results(scene.results)));
}

function mistakeView(entry, scene, escapeText) {
  // O erro da aresta invertida desenha, tracejadas, as arestas como foram montadas.
  const extra = scene.extra ? entry.edges.filter(([u, v]) => edgeIndex(entry.edges, true, v, u) < 0).map(([u, v]) => [v, u]) : [];
  const shown = scene.extra ? { ...entry, edges: extra } : entry;
  const cycle = new Set(scene.cycle);
  const graph = drawing(shown, escapeText, {
    edgeClass: (i) => (scene.extra ? 'planned' : (cycle.has(i) ? 'bp-bad' : '')),
  });
  return stage(kindText(entry), `${split(graph, results(scene.results))}
    ${legend([['bp-leg-bad', tr('ciclo', 'cycle')], ['gf-violet', tr('arestas montadas ao contrário', 'edges built backwards')]])}`);
}

const VIEWS = {
  validar: checkView,
  kahn: kahnView,
  dfs: dfsView,
  ordens: compareView,
  modelo: planView,
  erros: mistakeView,
};

export function renderView(id, entry, scene, escapeText) {
  return VIEWS[id](entry, scene, escapeText);
}
