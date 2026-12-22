import { tr } from '../../core/i18n.js';
import { edgeText } from '../graph-basics/graph.js';
import { renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import { edgeIndex } from '../bfs/model.js';
import { treeEdges } from './model.js';

// O desenho, a pilha e a tabela usam as mesmas peças (`gf-` e `bf-`) da Busca em Largura; `df-` são só as
// três cores dos vértices.

const classes = (...list) => list.filter(Boolean).join(' ');
const chip = (text, className = '') => `<span class="${classes('gf-chip', className)}">${text}</span>`;
const set = (title, items) => `<div class="gf-set"><strong>${title}</strong>${items.join('') || chip('∅')}</div>`;
const stage = (heading, body) => `<div class="sort-stage gf-stage bf-stage"><p class="gf-kind">${heading}</p>${body}</div>`;
const split = (graph, side) => `<div class="bf-split"><div class="bf-draw">${graph}</div><div class="bf-side">${side}</div></div>`;

const kindText = (entry) => [
  entry.directed ? tr('dirigido', 'directed') : tr('não dirigido', 'undirected'),
  `|V| = ${entry.vertices.length}`, `|E| = ${entry.edges.length}`, ...(entry.s ? [`s = ${entry.s}`] : []), ...(entry.t ? [`t = ${entry.t}`] : []),
].join(' · ');

const drawing = (entry, escapeText, options) => renderGraph(entry, { directed: entry.directed, escapeText, ...options });

/** A letra da cor: branco, cinza, preto. */
const LETTER = { white: tr('B', 'W'), gray: tr('C', 'G'), black: tr('P', 'B') };
const nodeColor = (color) => (color && color !== 'white' ? `df-${color}` : '');
const orDash = (value) => (value === undefined || value === 0 ? '—' : value);

const ROWS = {
  color: [tr('cor', 'color'), (scene, v) => LETTER[scene.color[v]] ?? '—'],
  parent: [tr('pai', 'parent'), (scene, v) => scene.parent[v] ?? '—'],
  d: ['d', (scene, v) => orDash(scene.d[v])],
  f: ['f', (scene, v) => orDash(scene.f[v])],
  next: [tr('proximo', 'next'), (scene, v) => scene.next[v] ?? '—'],
  calls: [tr('chamadas', 'calls'), (scene, v) => scene.calls[v]],
};

/** A tabela da aula: uma coluna por vértice. */
function table(entry, scene, rows) {
  const { marks } = scene;
  const head = entry.vertices.map((v) => `<th class="${marks.vertex === v || marks.look === v ? 'on' : ''}">${v}</th>`).join('');
  const body = rows.map((key) => `<tr><th>${ROWS[key][0]}</th>${entry.vertices.map((v) => `<td class="${marks.cell === `${key}:${v}` ? 'on' : ''}">${ROWS[key][1](scene, v)}</td>`).join('')}</tr>`).join('');
  return `<div class="gf-scroll"><table class="gf-table bf-table"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** A pilha com a base à esquerda e o topo à direita. */
function stackStrip(title, stack, pushed) {
  const items = stack.map((v, i) => `<span class="${classes('bf-item', 'df-item', pushed && i === stack.length - 1 && 'on')}">${v}</span>`).join('');
  return `<div class="bf-queue"><strong>${title}</strong><small>${tr('base', 'bottom')}</small><div>${items || `<span class="bf-empty">${tr('vazia', 'empty')}</span>`}</div><small>${tr('topo', 'top')}</small></div>`;
}

const colorLegend = [['df-leg-white', tr('branco', 'white')], ['df-leg-gray', tr('cinza (em exploração)', 'gray (being explored)')], ['df-leg-black', tr('preto (terminado)', 'black (done)')]];

/** Sob o vértice, "d/f" como nos livros. */
const times = (scene) => (v) => (scene.d[v] ? `${scene.d[v]}/${scene.f[v] || '–'}` : '');

function searchView(id, entry, scene, escapeText) {
  const { marks } = scene;
  const forest = id === 'floresta';
  // Só os enlaces no ar entram na árvore; `down` guarda os derrubados.
  const down = forest ? entry.down : [];
  const tree = treeEdges(entry, entry.directed, scene.parent);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (down.includes(i) ? 'down' : (marks.edge === i ? 'bf-look' : (tree.has(i) ? 'walked' : ''))),
    nodeClass: (v) => classes(nodeColor(scene.color[v]), scene.current === v && 'df-current', (marks.look === v || (marks.vertex === v && scene.current !== v)) && 'bf-mark'),
    badge: times(scene),
    toggle: forest ? (i) => {
      const [u, v] = entry.edges[i];
      const off = down.includes(i);
      const name = edgeText([u, v], entry.directed);
      return { off, label: off ? tr(`Religar o enlace ${name}`, `Restore link ${name}`) : tr(`Derrubar o enlace ${name}`, `Take link ${name} down`) };
    } : null,
  });
  const iterative = id === 'iterativa';
  const trees = forest
    ? set(tr('Árvores', 'Trees'), scene.trees.map(({ root, members }, i) => chip(`<small>${i + 1}</small> ${members.join(' ') || root}`)))
    : '';
  const side = `${stackStrip(iterative ? tr('Pilha', 'Stack') : tr('Pilha de chamadas', 'Call stack'), scene.stack, marks.pushed)}
    ${set(tr('Ordem de descoberta', 'Discovery order'), scene.order.map((v) => chip(v)))}
    ${set(tr('Ordem de retorno', 'Return order'), scene.returns.map((v) => chip(v)))}
    ${set(tr('Já visitados', 'Already visited'), scene.ignored.map((text) => chip(text)))}
    ${iterative ? `<p class="bf-count">${tr('Empilhamentos', 'Pushes')}: <b>${scene.pushes}</b> · ${tr('desempilhamentos', 'pops')}: <b>${scene.pops}</b></p>` : ''}
    ${trees}`;
  const rows = ['color', 'parent', 'd', 'f', ...(iterative ? ['next'] : [])];
  return stage(kindText(forest ? { ...entry, s: undefined } : entry), `${split(graph, side)}${table(entry, scene, rows)}
    ${legend([...colorLegend, ['result', tr('aresta da árvore', 'tree edge')], ['compared', tr('aresta examinada', 'edge being examined')]])}`);
}

function lateView(entry, scene, escapeText) {
  const { marks, stack } = scene;
  const open = new Set(stack.slice(1).map((v, i) => edgeIndex(entry.edges, entry.directed, stack[i], v)));
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (marks.edge === i ? 'bf-look' : (open.has(i) ? 'planned' : '')),
    nodeClass: (v) => classes(nodeColor(scene.color[v]), scene.current === v && 'df-current', marks.look === v && 'bf-mark'),
    badge: (v) => (scene.calls[v] ? `×${scene.calls[v]}` : ''),
  });
  const side = `${stackStrip(tr('Pilha de chamadas', 'Call stack'), stack, false)}
    <p class="bf-count">${tr('Chamadas abertas', 'Open calls')}: <b>${stack.length}</b></p>`;
  return stage(kindText(entry), `${split(graph, side)}${table(entry, scene, ['color', 'calls'])}
    ${legend([['df-leg-white', tr('branco', 'white')], ['df-leg-black', tr('preto (terminado)', 'black (done)')], ['gf-violet', tr('chamada aberta', 'open call')]])}`);
}

function pathView(entry, scene, escapeText) {
  const { marks, path } = scene;
  const tree = treeEdges(entry, entry.directed, scene.parent);
  const walked = new Set(scene.walked);
  const graph = drawing(entry, escapeText, {
    edgeClass: (i) => (walked.has(i) ? 'walked' : (tree.has(i) ? 'planned' : '')),
    nodeClass: (v) => classes(path?.includes(v) && 'done', marks.vertex === v && 'on', v === entry.t && 'picked'),
    badge: (v) => (v === entry.s ? tr('origem', 'source') : (v === entry.t ? tr('destino', 'target') : '')),
  });
  const items = (path ?? []).map((v, i) => chip(v, marks.position === i ? 'on' : '')).join('<i class="bf-arrow">→</i>');
  const list = `<div class="gf-set"><strong>${tr('caminho', 'path')}</strong>${items || chip(path ? '∅' : '—')}</div>`;
  return stage(kindText(entry), `${split(graph, list)}${table(entry, scene, ['color', 'parent'])}
    ${legend([['gf-violet', tr('árvore de busca', 'search tree')], ['result', tr('aresta do caminho', 'path edge')], ['current', tr('vértice v', 'vertex v')]])}`);
}

/** Duas árvores lado a lado. */
function pairView(id, entry, scene, escapeText) {
  const { marks } = scene;
  const titles = id === 'comparar'
    ? [tr('DFS (pilha)', 'DFS (stack)'), tr('BFS (fila)', 'BFS (queue)')]
    : [tr('Ordem crescente', 'Ascending order'), tr('Ordem decrescente', 'Descending order')];
  const panels = scene.sides.map((side, which) => {
    const tree = treeEdges(entry, entry.directed, side.parent);
    const route = new Set((side.path ?? []).slice(1).map((v, i) => edgeIndex(entry.edges, entry.directed, side.path[i], v)));
    const current = id === 'ordem' ? [marks.vertex, marks.other][which] : (marks.side === which ? marks.vertex : undefined);
    const graph = drawing(entry, escapeText, {
      edgeClass: (i) => (route.has(i) ? 'bf-look' : (tree.has(i) ? 'walked' : '')),
      nodeClass: (v) => classes(side.discovered.includes(v) && 'done', v === current && 'on', id === 'comparar' && v === entry.t && 'picked'),
      badge: (v) => (side.discovered.includes(v) ? String(side.discovered.indexOf(v) + 1) : ''),
    });
    const length = side.path ? ` · ${side.path.length ? `${side.path.join(' → ')} (${side.path.length - 1})` : tr('sem rota', 'no route')}` : '';
    return `<div class="df-panel"><p class="df-title"><b>${titles[which]}</b>${length}</p>${graph}${set(tr('Ordem', 'Order'), side.discovered.map((v) => chip(v)))}</div>`;
  }).join('');
  const heading = id === 'ordem' ? kindText({ ...entry, t: undefined }) : kindText(entry);
  return stage(heading, `<div class="df-pair">${panels}</div>
    ${legend([['result', tr('aresta da árvore', 'tree edge')], ...(id === 'comparar' ? [['compared', tr('rota até t', 'route to t')]] : []), ['current', tr('vértice do passo', 'vertex of this step')]])}
    <p class="bf-count">${tr('O número sob cada vértice é a posição na ordem de descoberta.', 'The number under each vertex is its position in the discovery order.')}</p>`);
}

export function renderView(id, entry, scene, escapeText) {
  if (id === 'caminho') return pathView(entry, scene, escapeText);
  if (id === 'comparar' || id === 'ordem') return pairView(id, entry, scene, escapeText);
  if (id === 'marcar') return lateView(entry, scene, escapeText);
  return searchView(id, entry, scene, escapeText);
}
