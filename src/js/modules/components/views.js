import { tr } from '../../core/i18n.js';
import { renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import { edgeIndex } from '../bfs/model.js';
import { labelComponents } from './model.js';

// O desenho e a fila usam as peças (`gf-` e `bf-`) dos outros módulos de grafos; `cc-` são as cores das
// componentes.

const COLORS = 6;
const classes = (...list) => list.filter(Boolean).join(' ');
const tone = (id) => (id === undefined ? '' : `cc-c${id % COLORS}`);
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;
const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;

const kindText = (entry) => [tr('não dirigido', 'undirected'), `|V| = ${entry.vertices.length}`, `|E| = ${entry.edges.length}`].join(' · ');

const drawing = (entry, escapeText, options) => renderGraph(entry, { directed: false, escapeText, ...options });

const componentSet = (parts, open) => set(tr('Componentes', 'Components'), parts
  .map((part, i) => (part?.length ? chip(`<small>C${i}</small> ${part.join(' ')}`, classes('cc-chip', tone(i), open === i && 'on')) : ''))
  .filter(Boolean));

/** A fila com a frente à esquerda. */
function queueStrip(queue, pushed) {
  const items = queue.map((v, i) => `<span class="${classes('bf-item', pushed && i === queue.length - 1 && 'on')}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${tr('Fila Q', 'Queue Q')}</strong><small>${tr('frente', 'front')}</small><div>${items || `<span class="bf-empty">${tr('vazia', 'empty')}</span>`}</div><small>${tr('fim', 'back')}</small></div>`;
}

/** O vetor `visitado` ou `rotulo`, uma coluna por vértice. */
function vector(entry, scene, name) {
  const { marks } = scene;
  if (!entry.vertices.length) return `<p class="bf-count">V = ∅ · ${name} = [ ]</p>`;
  const head = entry.vertices.map((v) => `<th class="${marks.vertex === v || marks.look === v ? 'on' : ''}">${v}</th>`).join('');
  const show = (value) => {
    if (value === undefined) return '—';
    if (typeof value === 'boolean') return value ? tr('V', 'T') : 'F';
    return value < 0 ? '−1' : value;
  };
  const body = entry.vertices.map((v) => `<td class="${classes(tone(scene.group[v]), marks.cell === v && 'on')}">${show(scene.value[v])}</td>`).join('');
  return `<div class="gf-scroll"><table class="gf-table bf-table cc-table"><thead><tr><td></td>${head}</tr></thead><tbody><tr><th>${name}</th>${body}</tr></tbody></table></div>`;
}

const groupLegend = ['cc-leg', tr('cor: componente', 'color: component')];

function searchView(id, entry, scene, escapeText) {
  const { marks } = scene;
  const tree = new Set(scene.tree);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (marks.edge === i ? 'bf-look' : (tree.has(i) ? 'walked' : '')),
    nodeClass: (v) => classes(tone(scene.group[v]), (marks.current === v || scene.current === v) && 'cc-current', (marks.look === v || marks.vertex === v) && 'bf-mark', id === 'busca' && v === entry.s && 'cc-source'),
    badge: (v) => (id === 'rotular' && scene.value[v] >= 0 ? String(scene.value[v]) : (id === 'busca' && v === entry.s ? tr('origem', 'source') : '')),
  });
  const count = scene.k === undefined ? '' : `<p class="bf-count">${id === 'rotular' ? 'id' : 'k'} = <b>${scene.k}</b></p>`;
  const side = `${queueStrip(scene.queue, marks.pushed)}${componentSet(scene.parts)}${count}`;
  const name = id === 'rotular' ? tr('rotulo', 'label') : tr('visitado', 'visited');
  const heading = id === 'busca' ? `${kindText(entry)} · s = ${entry.s}` : kindText(entry);
  return stage(heading, `${split(graph, side)}${vector(entry, scene, name)}
    ${legend([groupLegend, ['result', tr('aresta da floresta', 'forest edge')], ['compared', tr('aresta examinada', 'edge being examined')]])}`);
}

function linkView(entry, scene, escapeText) {
  const { marks } = scene;
  // Os candidatos entram no desenho como arestas depois das que já existem.
  const all = { ...entry, edges: [...entry.edges, ...entry.novos] };
  const tree = new Set(scene.tree);
  const state = { waiting: 'planned', current: 'bf-look', joined: 'walked', redundant: 'down' };
  const graph = drawing(all, escapeText, {
    edgeClass: (i) => (i >= entry.edges.length ? state[scene.links[i - entry.edges.length]] : (tree.has(i) ? '' : '')),
    nodeClass: (v) => classes(tone(scene.group[v]), (marks.vertex === v || marks.other === v) && 'bf-mark', entry.pick === v && 'cc-current'),
  });
  const names = { waiting: '', current: 'on', joined: 'cc-joined', redundant: 'cc-redundant' };
  const links = entry.novos.map(([u, v], i) => chip(`{${u}, ${v}}`, names[scene.links[i]]));
  const count = scene.k === undefined ? '' : `<p class="bf-count">k = <b>${scene.k}</b></p>`;
  const side = `${set(tr('Candidatos', 'Candidates'), links)}${componentSet(scene.parts)}${count}`;
  return stage(kindText(entry), `${split(graph, side)}${vector(entry, scene, tr('rotulo', 'label'))}
    ${legend([groupLegend, ['gf-violet', tr('candidato', 'candidate')], ['result', tr('uniu regiões', 'merged regions')], ['cc-leg-redundant', tr('redundante', 'redundant')]])}`);
}

function relationView(entry, scene, escapeText) {
  const found = labelComponents(entry);
  const walked = new Set(scene.walked);
  const onPath = new Set(scene.path);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (walked.has(i) ? 'walked' : ''),
    nodeClass: (v) => classes(scene.classes && tone(found.label[v]), onPath.has(v) && 'on'),
    badge: (v) => ['u', 'v', 'w'].filter((name) => entry[name] === v).join(' = '),
  });
  const path = scene.path.map((v) => chip(v)).join('<i class="bf-arrow">→</i>');
  const side = `<div class="gf-set"><strong>${tr('caminho', 'path')}</strong>${path || chip('—')}</div>
    ${scene.classes ? componentSet(found.parts) : ''}`;
  return stage(`${kindText(entry)} · u = ${entry.u}, v = ${entry.v}, w = ${entry.w}`, `${split(graph, side)}
    ${legend([['current', tr('vértice do caminho', 'path vertex')], ['result', tr('aresta do caminho', 'path edge')], ...(scene.classes ? [groupLegend] : [])])}`);
}

/** BFS e DFS lado a lado. */
function pairView(entry, scene, escapeText) {
  const { marks } = scene;
  const titles = [tr('BFS (fila)', 'BFS (queue)'), tr('DFS (pilha)', 'DFS (stack)')];
  const panels = scene.sides.map((side, which) => {
    const tree = new Set(side.tree);
    const current = [marks.vertex, marks.other][which];
    const graph = drawing(entry, escapeText, {
      edgeClass: (i) => (tree.has(i) ? 'walked' : ''),
      nodeClass: (v) => classes(side.discovered.includes(v) && tone(scene.label[v]), v === current && 'cc-current'),
      badge: (v) => (side.discovered.includes(v) ? String(side.discovered.indexOf(v) + 1) : ''),
    });
    return `<div class="df-panel"><p class="df-title"><b>${titles[which]}</b></p>${graph}${set(tr('Ordem', 'Order'), side.discovered.map((v) => chip(v, classes('cc-chip', tone(scene.label[v])))))}</div>`;
  }).join('');
  return stage(kindText(entry), `<div class="df-pair">${panels}</div>
    ${legend([groupLegend, ['result', tr('aresta da floresta', 'forest edge')]])}
    <p class="bf-count">${tr('O número sob cada vértice é a posição na ordem de descoberta.', 'The number under each vertex is its position in the discovery order.')}</p>`);
}

function mistakeView(entry, scene, escapeText) {
  const tree = new Set(scene.tree);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (tree.has(i) ? 'walked' : ''),
    nodeClass: (v) => tone(scene.group[v]),
    badge: (v) => scene.badge[v] ?? '',
  });
  const side = `<div class="cc-results">${scene.results.map(({ name, k, wrong }) => `<span class="${wrong ? 'wrong' : 'right'}"><small>${name}</small><b>k = ${k}</b></span>`).join('')}</div>`;
  return stage(kindText(entry), `${split(graph, side)}
    ${legend([['cc-leg', tr('cor: componente contada', 'color: component counted')], ['result', tr('aresta da floresta', 'forest edge')]])}`);
}

export function renderView(id, entry, scene, escapeText) {
  if (id === 'relacao') return relationView(entry, scene, escapeText);
  if (id === 'comparar') return pairView(entry, scene, escapeText);
  if (id === 'enlaces') return linkView(entry, scene, escapeText);
  if (id === 'erros') return mistakeView(entry, scene, escapeText);
  return searchView(id, entry, scene, escapeText);
}
