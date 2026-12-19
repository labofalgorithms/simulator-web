import { tr } from '../../core/i18n.js';
import { renderGraph } from '../graph-basics/views.js';
import { legend } from '../shared/sort-view.js';
import {
  adjacency, isWeighted, matrixCells, maxEdges, uniqueEdges,
} from './model.js';
import { num, pairText, percent } from './steps.js';

const classes = (...list) => list.filter(Boolean).join(' ');

export function kindText(entry, edges) {
  return [entry.directed ? tr('dirigido', 'directed') : tr('não dirigido', 'undirected'),
    isWeighted(edges) ? tr('ponderado', 'weighted') : tr('sem pesos', 'unweighted'),
    `|V| = ${entry.vertices.length}`, `|E| = ${edges.length}`].join(' · ');
}

const drawing = (graph, directed, escapeText, edgeClass, nodeClass) => renderGraph(graph, {
  directed, escapeText, edgeClass, nodeClass,
});

/**
 * Tabela de matriz. `rows` e `cols` são `{ key, label }`; `cell(r, c)` devolve `{ text, className }`;
 * `extra` acrescenta colunas de total.
 */
function table({
  corner = '', rows, cols, cell, rowClass = () => '', colClass = () => '', extra = [], foot = null,
}) {
  const head = `<tr><th class="rp-corner">${corner}</th>${cols.map((c) => `<th class="${colClass(c.key)}">${c.label}</th>`).join('')}${extra.map((e) => `<th class="rp-total">${e.label}</th>`).join('')}</tr>`;
  const body = rows.map((r) => `<tr><th class="${rowClass(r.key)}">${r.label}</th>${cols.map((c) => {
    const { text, className = '' } = cell(r.key, c.key);
    return `<td class="${className}">${text}</td>`;
  }).join('')}${extra.map((e) => `<td class="rp-total">${e.value(r.key)}</td>`).join('')}</tr>`).join('');
  const bottom = foot ? `<tr><th class="rp-total">${foot.label}</th>${cols.map((c) => `<td class="rp-total">${foot.value(c.key)}</td>`).join('')}${extra.map(() => '<td class="rp-corner"></td>').join('')}</tr>` : '';
  return `<div class="gf-scroll"><table class="gf-table rp-matrix"><thead>${head}</thead><tbody>${body}${bottom}</tbody></table></div>`;
}

const named = (vertices) => vertices.map((v) => ({ key: v, label: v }));

function matrixTable({
  vertices, cells, absent, marks = {}, picked = null, seen = [], degrees = null, directed,
}) {
  const sum = (keys) => keys.filter((key) => cells[key] !== undefined).length;
  const extra = [];
  let foot = null;
  if (degrees) {
    extra.push({ label: directed ? tr('saída', 'out') : tr('grau', 'deg'), value: (u) => sum(vertices.map((v) => `${u}:${v}`)) });
    if (directed) foot = { label: tr('entrada', 'in'), value: (v) => sum(vertices.map((u) => `${u}:${v}`)) };
  }
  const [mu, mv] = marks.cell ?? marks.pair ?? [];
  return table({
    rows: named(vertices),
    cols: named(vertices),
    rowClass: (u) => classes(u === mu && 'on', u === picked && 'picked'),
    colClass: (v) => classes(v === mv && 'on', v === picked && 'picked'),
    cell: (u, v) => {
      const value = cells[`${u}:${v}`];
      return {
        text: value ?? absent,
        className: classes(value !== undefined && 'filled', seen.includes(`${u}:${v}`) && 'seen', (u === picked || v === picked) && 'picked', u === mu && v === mv && 'on'),
      };
    },
    extra,
    foot,
  });
}

/** Listas de adjacência, uma linha por vértice. */
function listRows({
  vertices, lists, marks = {}, picked = null, seenOf = null, seen = [], added = [],
}) {
  return `<div class="rp-lists">${vertices.map((v) => {
    const list = lists[v];
    const items = !list ? '' : list.map((item, i) => `<span class="${classes('rp-item', seenOf === v && seen.includes(i) && 'seen', marks.list === v && marks.item === i && 'on', added.some(([a, b]) => a === v && b === item.to) && 'added')}">${item.to}${item.w === undefined ? '' : ` <small>(${item.w})</small>`}</span>`).join('') || '<span class="rp-empty">∅</span>';
    return `<div class="${classes('rp-row', marks.list === v && 'on', picked === v && 'picked')}"><b>${v}</b><i>→</i>${items}</div>`;
  }).join('')}</div>`;
}

/** Lista de arestas: um registro por posição, com "–" no que ainda não foi preenchido. */
function recordList({
  records, size, directed, marks = {}, picked = null, seen = [], found = false,
}) {
  const cells = Array.from({ length: size }, (_, i) => {
    const record = records[i];
    if (!record) return `<span class="rp-record empty"><small>${i}</small>–</span>`;
    const [u, v, w] = record;
    const text = w === undefined ? pairText(record, directed) : (directed ? `(${u}, ${v}, ${w})` : `{${u}, ${v}, ${w}}`);
    return `<span class="${classes('rp-record', seen.includes(i) && 'seen', (marks.record === i || marks.at === i) && 'on', found && marks.at === i && 'added', (u === picked || v === picked) && 'picked')}"><small>${i}</small>${text}</span>`;
  }).join('');
  return `<div class="rp-records">${cells || `<span class="rp-record empty">∅</span>`}</div>`;
}

const block = (title, body) => `<div class="rp-block"><h3>${title}</h3>${body}</div>`;
const chips = (title, list) => `<div class="gf-set"><strong>${title}</strong>${list.map((item) => `<span class="gf-chip on">${item}</span>`).join('') || '<span class="gf-chip">∅</span>'}</div>`;
const NAMES_OF = {
  matriz: () => tr('Matriz M (linha = origem, coluna = destino)', 'Matrix M (row = source, column = target)'),
  lista: () => tr('Listas de adjacência adj', 'Adjacency lists adj'),
  arestas: () => tr('Lista de arestas L', 'Edge list L'),
};

function stage(heading, graph, structure, footer = '') {
  return `<div class="sort-stage gf-stage rp-stage"><p class="gf-kind">${heading}</p><div class="rp-split"><div class="rp-draw">${graph}</div>${structure}</div>${footer}</div>`;
}

/** As quatro construções: o desenho ao lado da estrutura que vai sendo preenchida. */
function buildView(id, entry, scene, picked, escapeText) {
  const { vertices, directed } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const { marks } = scene;
  const graph = drawing(
    { ...entry, edges: id === 'incidencia' ? edges.map(([u, v]) => [u, v]) : edges },
    directed,
    escapeText,
    (i) => classes(marks.edge === i ? 'on' : (scene.done.includes(i) ? 'walked' : ''), picked && edges[i].includes(picked) && marks.edge !== i && 'picked'),
    (v) => classes((marks.allVertices || marks.vertex === v || (marks.edge !== undefined && edges[marks.edge].slice(0, 2).includes(v))) && 'on', picked === v && 'picked'),
  );
  let structure;
  if (id === 'matriz') {
    const absent = isWeighted(edges) ? '–' : 0;
    structure = block(NAMES_OF.matriz(), scene.created ? matrixTable({
      vertices, cells: scene.cells, absent, marks, picked, degrees: scene.degrees, directed,
    }) : `<p class="rp-empty">${tr('ainda não criada', 'not created yet')}</p>`);
  } else if (id === 'lista') {
    structure = block(NAMES_OF.lista(), listRows({
      vertices, lists: scene.lists, marks, picked,
    }));
  } else if (id === 'arestas') {
    structure = block(NAMES_OF.arestas(), recordList({
      records: scene.records, size: edges.length, directed, marks, picked,
    }));
  } else {
    const total = (v) => edges.reduce((sum, _, j) => sum + (scene.cells[`${v}:${j}`] ?? 0), 0);
    const signed = (value) => (value > 0 && directed ? `+${value}` : String(value).replace('-', '−'));
    const legendText = `<div class="gf-set">${edges.map((edge, j) => `<span class="${classes('gf-chip', marks.column === j && 'on')}"><small>e${j + 1}</small> ${pairText(edge, directed)}</span>`).join('')}</div>`;
    structure = block(tr('Matriz de incidência B', 'Incidence matrix B'), scene.created ? `${table({
      rows: named(vertices),
      cols: edges.map((_, j) => ({ key: j, label: `e${j + 1}` })),
      rowClass: (v) => classes(marks.cell?.[0] === v && 'on', picked === v && 'picked'),
      colClass: (j) => (marks.column === j ? 'on' : ''),
      cell: (v, j) => {
        const value = scene.cells[`${v}:${j}`];
        return {
          text: value === undefined ? 0 : signed(value),
          className: classes(value !== undefined && 'filled', picked === v && 'picked', marks.cell?.[0] === v && marks.cell?.[1] === j && 'on'),
        };
      },
      extra: scene.sums ? [{ label: tr('soma', 'sum'), value: (v) => signed(total(v)) }] : [],
    })}${legendText}` : `<p class="rp-empty">${tr('ainda não criada', 'not created yet')}</p>`);
  }
  return stage(kindText(entry, edges), graph, structure, legend([['current', tr('em uso neste passo', 'in use in this step')], ['result', tr('aresta já registrada', 'edge already recorded')], ['gf-violet', tr('vértice clicado', 'clicked vertex')]]));
}

/** Consultas: a estrutura já pronta, com as posições examinadas marcadas. */
function queryView(id, entry, scene, escapeText) {
  const {
    vertices, directed, structure, u, v,
  } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const { marks } = scene;
  const exists = id === 'consultar';
  const targets = exists ? [v] : (scene.result ?? []);
  const touches = ([a, b], x, y) => (a === x && b === y) || (!directed && a === y && b === x);
  const graph = drawing(
    { ...entry, edges },
    directed,
    escapeText,
    (i) => (targets.some((t) => touches(edges[i], u, t)) && (!exists || scene.found) ? 'walked' : ''),
    (x) => classes(x === u && 'on', exists ? x === v && 'picked' : targets.includes(x) && 'done'),
  );
  let body;
  if (structure === 'matriz') {
    body = matrixTable({
      vertices, cells: matrixCells(entry, directed), absent: isWeighted(edges) ? '–' : 0, marks: exists ? { cell: [u, v] } : marks, seen: scene.seen, directed,
    });
  } else if (structure === 'lista') {
    body = listRows({
      vertices,
      lists: adjacency(entry, directed),
      marks: { list: u, item: marks.at },
      seenOf: u,
      seen: scene.seen,
    });
  } else {
    body = recordList({
      records: edges, size: edges.length, directed, marks, seen: scene.seen, found: scene.found === true || marks.found !== undefined,
    });
  }
  let footer = exists
    ? (scene.found === null ? '' : `<p class="rp-answer ${scene.found ? 'yes' : 'no'}">${scene.found ? tr('verdadeiro', 'true') : tr('falso', 'false')}</p>`)
    : (scene.result ? chips('R', scene.result) : '');
  footer += legend([['current', tr('em uso neste passo', 'in use in this step')], ['gf-violet', tr('posição já examinada', 'position already examined')]]);
  return stage(kindText(entry, edges), graph, block(NAMES_OF[structure](), body), footer);
}

/** Inserção e remoção: o desenho acompanha o que já mudou nas listas. */
function updateView(entry, scene, escapeText) {
  const {
    vertices, directed, u, v,
  } = entry;
  const edges = uniqueEdges(entry.edges, directed).map(([a, b]) => [a, b]);
  const stored = (a, b) => scene.lists[a]?.some((item) => item.to === b);
  const added = scene.added.filter(([a, b]) => !edges.some(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a)));
  const all = [...edges, ...added];
  const pos = entry.pos;
  const graph = drawing(
    { vertices, edges: all, pos },
    directed,
    escapeText,
    (i) => {
      const [a, b] = all[i];
      const target = (a === u && b === v) || (!directed && a === v && b === u);
      if (scene.removed.length && !stored(a, b) && (directed || !stored(b, a))) return 'down';
      if (i >= edges.length) return 'walked';
      return target ? 'on' : '';
    },
    (x) => classes(x === u && 'on', x === v && 'picked'),
  );
  const list = block(NAMES_OF.lista(), listRows({
    vertices, lists: scene.lists, marks: scene.marks, added: scene.added,
  }));
  return stage(kindText(entry, edges), graph, list, legend([['current', tr('em uso neste passo', 'in use in this step')], ['result', tr('registro novo', 'new record')], ['warn', tr('aresta removida', 'removed edge')]]));
}

/** Memória e densidade: as três contagens lado a lado, preenchidas passo a passo. */
function costsView(entry, scene) {
  const { V, E, directed } = entry;
  const value = (key, text) => `<td class="${scene.marks.key === key ? 'on' : ''}">${scene[key] === null ? '—' : text(scene[key])}</td>`;
  const degree = tr('grau(u)', 'degree(u)');
  const rows = `
    <tr><th>${tr('Matriz de adjacência', 'Adjacency matrix')}</th><td>O(V²)</td>${value('matrix', (x) => tr(`${num(x)} células`, `${num(x)} cells`))}<td>O(1)</td><td>O(V)</td></tr>
    <tr><th>${tr('Lista de adjacência', 'Adjacency list')}</th><td>O(V + E)</td>${value('list', () => tr(`${num(V)} listas + ${num(scene.entries)} destinos`, `${num(V)} lists + ${num(scene.entries)} entries`))}<td>O(${degree})</td><td>O(${degree})</td></tr>
    <tr><th>${tr('Lista de arestas', 'Edge list')}</th><td>O(E)</td>${value('edges', (x) => tr(`${num(x)} pares`, `${num(x)} pairs`))}<td>O(E)</td><td>O(E)</td></tr>`;
  const share = scene.density ?? 0;
  return `<div class="sort-stage gf-stage rp-stage">
    <p class="gf-kind">${directed ? tr('grafo simples dirigido', 'simple directed graph') : tr('grafo simples não dirigido', 'simple undirected graph')} · |V| = ${num(V)} · |E| = ${num(E)}</p>
    <div class="rp-density"><span>${tr('Densidade', 'Density')}: <b>${scene.density === null ? '—' : `${num(E)} / ${num(scene.maximum)} = ${percent(share)}`}</b></span><div class="rp-bar"><i style="width:${Math.min(100, share * 100)}%"></i></div><small>${tr(`máximo de arestas com ${num(V)} vértices: ${num(maxEdges(V, directed))}`, `maximum edges with ${num(V)} vertices: ${num(maxEdges(V, directed))}`)}</small></div>
    <div class="gf-scroll"><table class="gf-table rp-costs"><thead><tr><th>${tr('Estrutura', 'Structure')}</th><th>${tr('Memória', 'Memory')}</th><th>${tr('Neste grafo', 'In this graph')}</th><th>${tr('Existe (u,v)?', 'Is (u,v) there?')}</th><th>${tr('Vizinhos de u', 'Neighbors of u')}</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${scene.average === null ? '' : `<p class="gf-kind">${tr(`média de ${num(scene.average)} destino(s) por vértice`, `average of ${num(scene.average)} entries per vertex`)}</p>`}
  </div>`;
}

export function renderView(id, entry, scene, picked, escapeText) {
  if (id === 'memoria') return costsView(entry, scene);
  if (id === 'consultar' || id === 'vizinhos') return queryView(id, entry, scene, escapeText);
  if (id === 'inserir' || id === 'remover') return updateView(entry, scene, escapeText);
  return buildView(id, entry, scene, picked, escapeText);
}
