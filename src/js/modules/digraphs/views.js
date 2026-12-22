import { tr } from '../../core/i18n.js';
import { edgeText } from '../graph-basics/graph.js';
import { renderCounters, renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import { edgeIndex } from '../bfs/model.js';

// O desenho, a pilha e as tabelas usam as peças dos outros módulos de grafos: `gf-` e `bf-`, as três cores
// `df-` da Busca em Profundidade, `rp-` das Representações e `bp-bad` dos Bipartidos. `dg-` é a tabela da
// execução manual e a das atividades.

const classes = (...list) => list.filter(Boolean).join(' ');
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;
const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage dg-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;
const verdict = (value, yes, no) => (value === undefined ? '' : `<p class="bf-count"><b class="${value ? 'bp-yes' : 'bp-no'}">${value ? yes : no}</b></p>`);
const arrows = (path, on) => path.map((v, i) => chip(v, on === i ? 'on' : '')).join('<i class="bf-arrow">→</i>');

const kindText = (entry, arcs = entry.edges.length) => [tr('dirigido', 'directed'), `|V| = ${entry.vertices.length}`, `|A| = ${arcs}`].join(' · ');
const drawing = (entry, escapeText, options) => renderGraph(entry, { directed: true, escapeText, ...options });

const colorLegend = [['df-leg-white', tr('branco (0)', 'white (0)')], ['df-leg-gray', tr('cinza (1)', 'gray (1)')], ['df-leg-black', tr('preto (2)', 'black (2)')]];

function strip(title, stack, pushed) {
  const items = stack.map((v, i) => `<span class="${classes('bf-item', 'df-item', pushed && i === stack.length - 1 && 'on')}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${title}</strong><small>${tr('base', 'bottom')}</small><div>${items || `<span class="bf-empty">${tr('vazia', 'empty')}</span>`}</div><small>${tr('topo', 'top')}</small></div>`;
}

function degreeView(entry, scene, escapeText) {
  const { marks } = scene;
  const seen = new Set(scene.seen);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (marks.edge === i ? 'bf-look' : (seen.has(i) ? 'walked' : '')),
    nodeClass: (v) => (marks.vertex === v ? 'bf-mark' : ''),
  });
  const table = renderCounters(entry, [
    { key: 'into', label: 'd⁻', values: scene.into },
    { key: 'out', label: 'd⁺', values: scene.out },
  ], marks);
  return stage(kindText(entry), `${graph}${table}
    ${legend([['compared', tr('arco do passo', 'arc of this step')], ['result', tr('arco contado', 'arc counted')]])}`);
}

function buildView(entry, scene, escapeText) {
  const { marks } = scene;
  const done = new Set(scene.arcs);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (marks.edge === i ? 'bf-look' : (done.has(i) ? 'walked' : '')),
    nodeClass: (v) => (marks.vertex === v || marks.other === v ? 'bf-mark' : ''),
  });
  const rows = scene.lists ? entry.vertices.map((u) => `<div class="${classes('rp-row', marks.vertex === u && 'on')}"><b>${u}</b><i>→</i>${scene.lists[u].map((v) => `<span class="${classes('rp-item', marks.vertex === u && marks.other === v && 'on')}">${v}</span>`).join('') || '<i>∅</i>'}</div>`).join('') : '';
  const has = (u, v) => scene.arcs.some((i) => entry.edges[i][0] === u && entry.edges[i][1] === v);
  const matrix = scene.matrix ? `<div class="gf-scroll"><table class="gf-table rp-matrix"><thead><tr><td class="rp-corner">M</td>${entry.vertices.map((v) => `<th>${v}</th>`).join('')}</tr></thead><tbody>${entry.vertices.map((u) => `<tr><th>${u}</th>${entry.vertices.map((v) => `<td class="${classes(has(u, v) && 'filled', marks.vertex === u && marks.other === v && done.has(marks.edge) && 'on')}">${has(u, v) ? 1 : 0}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const side = `<div class="rp-block"><h3>${tr('Lista de adjacência', 'Adjacency list')}</h3><div class="rp-lists">${rows || '—'}</div></div>
    <div class="rp-block"><h3>${tr('Matriz de adjacência (linha → coluna)', 'Adjacency matrix (row → column)')}</h3>${matrix || '—'}</div>`;
  return stage(kindText(entry), split(graph, side));
}

function reachView(entry, scene, escapeText) {
  const { marks, marked, path } = scene;
  const tree = new Set(scene.tree);
  const route = new Set((path ?? []).slice(1).map((v, i) => edgeIndex(entry.edges, true, path[i], v)));
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (route.has(i)) return 'walked';
      if (marks.edge === i) return 'bf-look';
      return tree.has(i) ? 'planned' : '';
    },
    nodeClass: (v) => classes(marked[v] && 'done', scene.current === v && 'on', (marks.look === v || marks.vertex === v) && 'bf-mark'),
    badge: (v) => (v === entry.s ? 's' : (v === entry.t ? 't' : '')),
  });
  const side = `${strip(tr('Pilha', 'Stack'), scene.stack, marks.pushed)}
    ${set(tr('Marcados', 'Marked'), entry.vertices.filter((v) => marked[v]).map((v) => chip(v)))}
    ${path ? `<div class="gf-set"><strong>${tr('caminho', 'path')}</strong>${arrows(path)}</div>` : ''}
    ${verdict(scene.result, tr(`${entry.s} alcança ${entry.t}`, `${entry.s} reaches ${entry.t}`), tr(`${entry.s} não alcança ${entry.t}`, `${entry.s} does not reach ${entry.t}`))}`;
  return stage(`${kindText(entry)} · s = ${entry.s} · t = ${entry.t}`, `${split(graph, side)}
    ${legend([['result', tr('marcado / caminho', 'marked / path')], ['gf-violet', tr('árvore de busca', 'search tree')], ['compared', tr('arco examinado', 'arc being examined')]])}`);
}

/** A tabela da execução manual: uma linha por ação, com as cores (0, 1, 2) e a pilha. */
function traceTable(entry, rows) {
  const recent = rows.slice(-5);
  const head = entry.vertices.map((v) => `<th>${v}</th>`).join('');
  const body = recent.map((row, i) => {
    const before = rows[row.n - 1]?.color;
    return `<tr class="${i === recent.length - 1 ? 'dg-last' : ''}"><th>${row.n}</th><td class="dg-action">${row.action}</td>${entry.vertices.map((v) => `<td class="${classes(`dg-c${row.color[v]}`, before && before[v] !== row.color[v] && 'dg-new')}">${row.color[v]}</td>`).join('')}<td class="dg-stack">${row.stack}</td></tr>`;
  }).join('');
  const empty = `<tr><th>—</th><td class="dg-action">—</td>${entry.vertices.map(() => '<td>—</td>').join('')}<td class="dg-stack">—</td></tr>`;
  return `<div class="gf-scroll"><table class="gf-table dg-trace"><thead><tr><th>#</th><th>${tr('Ação', 'Action')}</th>${head}<th>${tr('Pilha', 'Stack')}</th></tr></thead><tbody>${body || empty}</tbody></table></div>`;
}

function cycleView(entry, scene, escapeText) {
  const { marks, color } = scene;
  const tree = new Set(scene.tree);
  const black = new Set(scene.black);
  const cycle = new Set(scene.cycle);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (cycle.has(i)) return 'bp-bad';
      if (marks.edge === i) return 'bf-look';
      if (black.has(i)) return 'planned';
      return tree.has(i) ? 'walked' : '';
    },
    nodeClass: (v) => classes(color[v] === 1 && 'df-gray', color[v] === 2 && 'df-black', scene.current === v && 'df-current', (marks.look === v || (marks.vertex === v && scene.current !== v)) && 'bf-mark'),
  });
  const side = `${strip(tr('Pilha de recursão', 'Recursion stack'), scene.stack, false)}
    ${verdict(scene.result === undefined ? undefined : !scene.result, tr('É um DAG', 'It is a DAG'), tr('Tem ciclo dirigido', 'Has a directed cycle'))}`;
  return stage(kindText(entry), `${split(graph, side)}${traceTable(entry, scene.rows)}
    ${legend([...colorLegend, ['result', tr('arco da árvore', 'tree arc')], ['gf-violet', tr('arco para preto', 'arc into black')], ['bp-leg-bad', tr('ciclo', 'cycle')]])}`);
}

function orderView(entry, scene, escapeText) {
  const { marks, checked, position } = scene;
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (checked[i] === 'bad' ? 'bp-bad' : (checked[i] === 'good' ? 'walked' : (marks.edge === i ? 'bf-look' : ''))),
    nodeClass: (v) => (marks.vertex === v ? 'bf-mark' : ''),
    badge: (v) => (position[v] === undefined ? '' : `p=${position[v]}`),
  });
  const list = `<div class="gf-set"><strong>${tr('ordem', 'order')}</strong>${entry.order.map((v, i) => chip(`<small>${i}</small> ${v}`, classes('dg-slot', marks.position === i && 'on'))).join('')}</div>`;
  return stage(kindText(entry), `${graph}${list}
    ${verdict(scene.result, tr('Ordem válida', 'Valid order'), tr('Ordem inválida', 'Invalid order'))}
    ${legend([['result', tr('arco respeitado', 'arc respected')], ['bp-leg-bad', tr('arco violado', 'arc violated')]])}`);
}

function planView(entry, scene, escapeText) {
  const { marks } = scene;
  const added = new Set(scene.added);
  const cycle = new Set(scene.cycle);
  const loop = new Set(scene.loop);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => {
      if (entry.off.includes(i)) return 'down';
      if (cycle.has(i)) return 'bp-bad';
      if (marks.edge === i) return 'bf-look';
      return added.has(i) ? '' : 'planned';
    },
    nodeClass: (v) => (loop.has(v) ? 'dg-loop' : (scene.order ? 'done' : '')),
    toggle: (i) => {
      const [u, v] = entry.edges[i];
      const off = entry.off.includes(i);
      const name = edgeText([u, v], true);
      return { off, label: off ? tr(`Devolver a restrição ${name}`, `Restore constraint ${name}`) : tr(`Retirar a restrição ${name}`, `Remove constraint ${name}`) };
    },
  });
  const before = (v) => scene.added.filter((i) => entry.edges[i][1] === v).map((i) => entry.edges[i][0]).sort().join(', ') || '—';
  const activities = `<div class="gf-scroll"><table class="gf-table dg-activities"><thead><tr><th>V</th>${entry.names ? `<th>${tr('Atividade', 'Activity')}</th>` : ''}<th>${tr('Antecessores', 'Predecessors')}</th></tr></thead><tbody>${entry.vertices.map((v) => `<tr class="${loop.has(v) ? 'dg-loop' : ''}"><th>${v}</th>${entry.names ? `<td class="dg-action">${escapeText(entry.names[v] ?? '—')}</td>` : ''}<td>${before(v)}</td></tr>`).join('')}</tbody></table></div>`;
  const result = scene.order
    ? `<div class="gf-set"><strong>${tr('ordem viável', 'feasible order')}</strong>${arrows(scene.order)}</div>`
    : (scene.result === false ? `<div class="gf-set"><strong>${tr('ciclo', 'cycle')}</strong>${arrows([...scene.loop, scene.loop[0]])}</div>` : '');
  return stage(kindText(entry, entry.edges.length - entry.off.length), `${split(graph, activities)}${result}
    ${verdict(scene.result, tr('Viável', 'Feasible'), tr('Inviável', 'Infeasible'))}
    ${legend([['gf-violet', tr('restrição ainda não incluída', 'constraint not yet added')], ['bp-leg-bad', tr('restrição circular', 'circular constraint')]])}`);
}

function mistakeView(entry, scene, escapeText) {
  // O erro do arco inverso desenha, tracejados, os arcos que ele inventa.
  const extra = scene.extra ? entry.edges.filter(([u, v]) => edgeIndex(entry.edges, true, v, u) < 0).map(([u, v]) => [v, u]) : [];
  const shown = { ...entry, edges: [...entry.edges, ...extra] };
  const cycle = new Set(scene.cycle);
  const graph = drawing(shown, escapeText, {
    edgeClass: (i) => (i >= entry.edges.length ? 'planned' : (cycle.has(i) ? 'bp-bad' : '')),
  });
  const side = `<div class="cc-results">${scene.results.map(({ name, answer, wrong }) => `<span class="${wrong ? 'wrong' : 'right'}"><small>${name}</small><b>${answer}</b></span>`).join('')}</div>`;
  return stage(kindText(entry), `${split(graph, side)}
    ${legend([['bp-leg-bad', tr('ciclo apontado', 'cycle reported')], ['gf-violet', tr('arco inserido por engano', 'arc inserted by mistake')]])}`);
}

const VIEWS = {
  graus: degreeView,
  representacao: buildView,
  alcance: reachView,
  dfs: cycleView,
  ordem: orderView,
  viabilidade: planView,
  erros: mistakeView,
};

export function renderView(id, entry, scene, escapeText) {
  return VIEWS[id](entry, scene, escapeText);
}
