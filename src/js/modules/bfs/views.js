import { tr } from '../../core/i18n.js';
import { renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import { bfs, edgeIndex } from './model.js';
import { show } from './steps.js';

const classes = (...list) => list.filter(Boolean).join(' ');
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;

const kindText = (entry) => [
  entry.directed ? tr('dirigido', 'directed') : tr('não dirigido', 'undirected'),
  `|V| = ${entry.vertices.length}`, `|E| = ${entry.edges.length}`, `s = ${entry.s}`, ...(entry.t ? [`t = ${entry.t}`] : []),
].join(' · ');

/** As arestas pai → filho: a árvore de busca em largura. */
const treeEdges = (entry, parent) => new Set(entry.vertices
  .filter((v) => parent[v])
  .map((v) => edgeIndex(entry.edges, entry.directed, parent[v], v)));

const drawing = (entry, escapeText, edgeClass, nodeClass, badge) => renderGraph(entry, {
  directed: entry.directed, escapeText, edgeClass, nodeClass, badge,
});

/** A tabela da aula: uma coluna por vértice, com visitado, dist e pai. */
function table(entry, scene, rows) {
  const { marks } = scene;
  const flag = (value) => (value === null || value === undefined ? '—' : (value ? tr('V', 'T') : 'F'));
  const text = {
    visited: [tr('visitado', 'visited'), (v) => flag(scene.visited[v])],
    dist: ['dist', (v) => (scene.dist[v] === undefined ? '—' : show(scene.dist[v]))],
    parent: [tr('pai', 'parent'), (v) => scene.parent[v] ?? '—'],
  };
  const head = entry.vertices.map((v) => `<th class="${marks.vertex === v || marks.look === v ? 'on' : ''}">${v}</th>`).join('');
  const body = rows.map((key) => `<tr><th>${text[key][0]}</th>${entry.vertices.map((v) => `<td class="${marks.cell === `${key}:${v}` ? 'on' : ''}">${text[key][1](v)}</td>`).join('')}</tr>`).join('');
  return `<div class="gf-scroll"><table class="gf-table bf-table"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Os vértices já alcançados, agrupados pela distância. */
function levels(entry, dist) {
  const reached = entry.vertices.filter((v) => Number.isInteger(dist[v]));
  const depths = [...new Set(reached.map((v) => dist[v]))].sort((a, b) => a - b);
  return set(tr('Níveis', 'Levels'), depths.map((d) => chip(`<small>${d}</small> ${reached.filter((v) => dist[v] === d).join(', ')}`)));
}

function queueStrip(queue, queued) {
  const items = (queue ?? []).map((v, i) => `<span class="${classes('bf-item', queued === i && 'on', queue.indexOf(v) !== queue.lastIndexOf(v) && 'dup')}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${tr('Fila Q', 'Queue Q')}</strong><small>${tr('frente', 'front')}</small><div>${items || `<span class="bf-empty">${queue ? tr('vazia', 'empty') : '—'}</span>`}</div><small>${tr('fim', 'back')}</small></div>`;
}

const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;

function searchView(id, entry, scene, escapeText) {
  const { marks, queue } = scene;
  const tree = treeEdges(entry, scene.parent);
  const late = id === 'marcar';
  const graph = drawing(
    entry,
    escapeText,
    (i) => (marks.edge === i ? 'bf-look' : (tree.has(i) ? 'walked' : '')),
    (v) => classes(
      scene.done.includes(v) && 'bf-done',
      queue?.includes(v) && 'bf-queued',
      scene.current === v && 'bf-current',
      (marks.look === v || (marks.vertex === v && scene.current !== v)) && 'bf-mark',
    ),
    (v) => (Number.isInteger(scene.dist[v]) ? String(scene.dist[v]) : ''),
  );
  const side = `${queueStrip(queue, marks.queued)}
    ${set(tr('Descobertos', 'Discovered'), scene.discovered.map((v) => chip(v, 'on')))}
    ${set(tr('Ignorados', 'Ignored'), scene.ignored.map((v) => chip(v)))}
    <p class="bf-count">${tr('Processados', 'Processed')}: <b>${scene.processed}</b> · ${tr('vizinhos examinados', 'neighbors examined')}: <b>${scene.examined}</b>${late ? ` · ${tr('entradas na fila', 'queue entries')}: <b>${scene.enqueued}</b>` : ''}</p>
    ${levels(entry, scene.dist)}`;
  return stage(kindText(entry), `${split(graph, side)}${table(entry, scene, ['visited', 'dist', 'parent'])}
    ${legend([['bf-leg-current', tr('em processamento (u)', 'being processed (u)')], ['bf-leg-queued', tr('na fila', 'in the queue')], ['bf-leg-done', tr('processado', 'processed')], ['result', tr('aresta da árvore', 'tree edge')], ['compared', tr('aresta examinada', 'edge being examined')]])}`);
}

function pathView(entry, scene, escapeText) {
  const { marks, path } = scene;
  const tree = treeEdges(entry, scene.parent);
  const walked = new Set(scene.walked);
  const graph = drawing(
    entry,
    escapeText,
    (i) => (walked.has(i) ? 'walked' : (tree.has(i) ? 'planned' : '')),
    (v) => classes(path?.includes(v) && 'done', marks.vertex === v && 'on', v === entry.t && 'picked'),
    (v) => (v === entry.s ? tr('origem', 'source') : (v === entry.t ? tr('destino', 'target') : '')),
  );
  const items = (path ?? []).map((v, i) => chip(v, marks.position === i ? 'on' : '')).join('<i class="bf-arrow">→</i>');
  const list = `<div class="gf-set"><strong>${tr('caminho', 'path')}</strong>${items || chip(path ? '∅' : '—')}</div>`;
  return stage(kindText(entry), `${split(graph, list)}${table(entry, scene, ['dist', 'parent'])}
    ${legend([['gf-violet', tr('árvore de busca', 'search tree')], ['result', tr('aresta do caminho', 'path edge')], ['current', tr('vértice v', 'vertex v')]])}`);
}

function metricsView(entry, scene, escapeText) {
  const { marks, counted } = scene;
  const tree = treeEdges(entry, scene.parent);
  const graph = drawing(
    entry,
    escapeText,
    (i) => (tree.has(i) ? 'walked' : ''),
    (v) => classes(counted.includes(v) && 'done', marks.vertex === v && 'on'),
    (v) => (v === entry.s ? tr('origem', 'source') : show(scene.dist[v]).toString()),
  );
  const side = `${set(tr('Contados', 'Counted'), counted.map((v) => chip(v)))}${levels(entry, scene.dist)}`;
  return stage(kindText(entry), `${split(graph, side)}${table(entry, scene, ['dist'])}
    ${legend([['result', tr('contado no alcance', 'counted in the reach')], ['current', tr('vértice v', 'vertex v')]])}`);
}

function timeView(entry, scene, escapeText) {
  const { marks, routes, totals } = scene;
  const walked = new Set(scene.walked);
  const path = routes[scene.active];
  const graph = drawing(
    entry,
    escapeText,
    (i) => (marks.edge === i ? 'on' : (walked.has(i) ? 'walked' : '')),
    (v) => classes(path.includes(v) && 'done', v === entry.t && 'picked'),
    (v) => (v === entry.s ? tr('origem', 'source') : (v === entry.t ? tr('destino', 'target') : '')),
  );
  const names = [tr('BFS', 'BFS'), tr('Comparada', 'Compared')];
  const rows = routes.map((route, i) => `<tr class="${scene.active === i ? 'bf-active' : ''}"><th>${names[i]}</th><td>${route.join(' → ') || '—'}</td><td>${route.length ? route.length - 1 : '—'}</td><td>${totals[i] === null ? '—' : `${totals[i]} min`}</td></tr>`).join('');
  const compare = `<div class="gf-scroll"><table class="gf-table bf-routes"><thead><tr><th>${tr('Rota', 'Route')}</th><th>${tr('Vértices', 'Vertices')}</th><th>${tr('Conexões', 'Connections')}</th><th>${tr('Tempo', 'Time')}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  return stage(`${kindText(entry)} · ${tr('pesos em minutos', 'weights in minutes')}`, `<div class="bf-draw">${graph}</div>${compare}
    ${legend([['current', tr('trecho atual', 'current leg')], ['result', tr('trecho já somado', 'leg already added')]])}`);
}

export function renderView(id, entry, scene, escapeText) {
  if (id === 'caminho') return pathView(entry, scene, escapeText);
  if (id === 'metricas') return metricsView(entry, scene, escapeText);
  if (id === 'custo') return timeView(entry, scene, escapeText);
  return searchView(id, entry, scene, escapeText);
}

/** Usado pelo editor para mostrar quantos vértices a origem alcança. */
export const reachOf = (entry) => bfs(entry, entry.s, entry.directed).order.length;
