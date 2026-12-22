import { tr } from '../../core/i18n.js';
import { CLASSES, arcText } from './steps.js';
import { degrees, graphKind } from './graph.js';

const R = 19;

/** Posições dos vértices em 400 × 260: as do exemplo, ou em círculo. */
export function positions({ vertices, pos }) {
  if (pos && vertices.every((v) => pos[v])) return pos;
  return Object.fromEntries(vertices.map((v, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / vertices.length;
    return [v, vertices.length === 1 ? [200, 130] : [200 + 150 * Math.cos(angle), 130 + 95 * Math.sin(angle)]];
  }));
}

const n2 = (value) => Math.round(value * 10) / 10;
const toward = ([x1, y1], [x2, y2], distance) => {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  return [x1 + ((x2 - x1) * distance) / length, y1 + ((y2 - y1) * distance) / length];
};
const arrowHead = (from, tip) => {
  const [bx, by] = toward(tip, from, 11);
  const length = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const nx = (-(tip[1] - from[1]) / length) * 5.5;
  const ny = ((tip[0] - from[0]) / length) * 5.5;
  return `<polygon points="${n2(tip[0])},${n2(tip[1])} ${n2(bx + nx)},${n2(by + ny)} ${n2(bx - nx)},${n2(by - ny)}"/>`;
};

/** Traçado, ponto do meio e ponta de seta de cada aresta; paralelas se curvam e laços saem para fora. */
export function edgeShapes(graph, directed) {
  const at = positions(graph);
  const pair = ([u, v]) => (u < v ? u + v : v + u);
  const total = {};
  graph.edges.forEach((edge) => { total[pair(edge)] = (total[pair(edge)] ?? 0) + 1; });
  const seen = {};
  return graph.edges.map((edge) => {
    const [u, v] = edge;
    const key = pair(edge);
    const order = seen[key] ?? 0;
    seen[key] = order + 1;
    const [x, y] = at[u];
    if (u === v) {
      const out = Math.atan2(y - 130, x - 200) || -Math.PI / 2;
      const size = 52 + order * 22;
      const point = (angle, radius) => [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
      const [a, b] = [point(out - 0.55, R), point(out + 0.55, R)];
      const [c, d] = [point(out - 0.6, size + 10), point(out + 0.6, size + 10)];
      return {
        d: `M${a.map(n2)} C${c.map(n2)} ${d.map(n2)} ${b.map(n2)}`, mid: point(out, size - 4), head: directed ? arrowHead(d, b) : '',
      };
    }
    // O lado da curva não depende do sentido do arco: a normal é sempre a do par em ordem alfabética.
    const [p, q] = u < v ? [at[u], at[v]] : [at[v], at[u]];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    // `graph.bend[par]` curva um arco que, reto, passaria por cima do desenho.
    const bend = (graph.bend?.[key] ?? 0) + (order - (total[key] - 1) / 2) * 34;
    const control = [(p[0] + q[0]) / 2 - ((q[1] - p[1]) / length) * bend * 2, (p[1] + q[1]) / 2 + ((q[0] - p[0]) / length) * bend * 2];
    const start = toward(at[u], control, R);
    const end = toward(at[v], control, R + 1);
    const mid = [(at[u][0] + 2 * control[0] + at[v][0]) / 4, (at[u][1] + 2 * control[1] + at[v][1]) / 4];
    return { d: `M${start.map(n2)} Q${control.map(n2)} ${end.map(n2)}`, mid, head: directed ? arrowHead(control, end) : '' };
  });
}

const percent = ([x, y]) => `left:${n2(x / 4)}%;top:${n2(y / 2.6)}%`;

/**
 * O desenho: arestas em SVG e vértices como botões por cima. `edgeClass(i)` e `nodeClass(v)` dão o realce,
 * `badge(v)` o texto sob o vértice, `toggle(i)` um botão no meio da aresta e `ghost` um trecho que não existe.
 */
export function renderGraph(graph, {
  directed = false, edgeClass = () => '', nodeClass = () => '', badge = () => '', toggle = null, ghost = null, escapeText,
}) {
  const at = positions(graph);
  const shapes = edgeShapes(graph, directed);
  const lines = shapes.map((shape, i) => {
    const weight = graph.edges[i][2];
    return `<g class="gf-edge ${edgeClass(i)}"><path d="${shape.d}"/>${shape.head}${weight === undefined ? '' : `<text x="${n2(shape.mid[0])}" y="${n2(shape.mid[1] - 5)}">${weight}</text>`}</g>`;
  }).join('');
  const missing = ghost && ghost[0] !== ghost[1]
    ? `<path class="gf-ghost" d="M${toward(at[ghost[0]], at[ghost[1]], R).map(n2)} L${toward(at[ghost[1]], at[ghost[0]], R).map(n2)}"/>` : '';
  const nodes = graph.vertices.map((v) => {
    const text = badge(v);
    return `<button type="button" class="gf-node ${nodeClass(v)}" style="${percent(at[v])}" data-module-action="vertex" data-vertex="${v}" aria-label="${tr('Vértice', 'Vertex')} ${v}">${v}${text ? `<small>${escapeText(text)}</small>` : ''}</button>`;
  }).join('');
  const toggles = toggle ? shapes.map((shape, i) => {
    const { off, label } = toggle(i);
    return `<button type="button" class="gf-cut ${off ? 'off' : ''}" style="${percent(shape.mid)}" data-module-action="link" data-index="${i}" title="${escapeText(label)}" aria-label="${escapeText(label)}" aria-pressed="${off}">${off ? '+' : '×'}</button>`;
  }).join('') : '';
  return `<div class="gf-board"><svg viewBox="0 0 400 260" aria-hidden="true">${lines}${missing}</svg>${nodes}${toggles}</div>`;
}

/** "grafo simples · não dirigido · ordem 5 · tamanho 7" */
export function kindText(graph, directed) {
  const { loops, parallel, weighted } = graphKind(graph, directed);
  const base = loops ? tr('pseudografo', 'pseudograph') : (parallel ? tr('multigrafo', 'multigraph') : tr('grafo simples', 'simple graph'));
  return [base, directed ? tr('dirigido', 'directed') : tr('não dirigido', 'undirected'), ...(weighted ? [tr('ponderado', 'weighted')] : []),
    tr(`ordem ${graph.vertices.length}`, `order ${graph.vertices.length}`), tr(`tamanho ${graph.edges.length}`, `size ${graph.edges.length}`)].join(' · ');
}

/** O conjunto E (ou A), com a aresta do passo em destaque. */
export function renderEdgeSet(graph, directed, current, all) {
  const items = graph.edges.map((edge, i) => `<span class="gf-chip ${all || i === current ? 'on' : ''}">${arcText(edge, directed)}</span>`).join('');
  return `<div class="gf-set"><strong>${directed ? 'A' : 'E'}</strong>${items || `<span class="gf-chip">∅</span>`}</div>`;
}

/** Os contadores por vértice, como o vetor do pseudocódigo. */
export function renderCounters(graph, rows, marks) {
  const head = graph.vertices.map((v) => `<th class="${marks.vertex === v ? 'on' : ''}">${v}</th>`).join('');
  const body = rows.map(({ key, label, values }) => `<tr><th>${label}</th>${graph.vertices.map((v) => `<td class="${marks.cell === `${key}:${v}` ? 'on' : ''}">${values[v] ?? '—'}</td>`).join('')}</tr>`).join('');
  return `<div class="gf-scroll"><table class="gf-table"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Adjacência e incidência do vértice clicado. */
export function renderVertex(graph, vertex, directed, escapeText) {
  if (!graph.vertices.includes(vertex)) return '';
  const { degree, out, into } = degrees(graph);
  const list = (items) => escapeText([...new Set(items)].sort().join(', ') || tr('nenhum', 'none'));
  const info = directed
    ? [
      [tr('Vai para', 'Goes to'), list(graph.edges.filter(([u]) => u === vertex).map(([, w]) => w))],
      [tr('Chega de', 'Comes from'), list(graph.edges.filter(([, w]) => w === vertex).map(([u]) => u))],
      [tr('Saída e entrada', 'Out and in'), `${out[vertex]} · ${into[vertex]}`],
    ]
    : [
      [tr('Adjacentes', 'Neighbors'), list(graph.edges.flatMap(([u, w]) => (u === vertex ? [w] : (w === vertex ? [u] : []))))],
      [tr('Arestas incidentes', 'Incident edges'), escapeText(graph.edges.filter((edge) => edge[0] === vertex || edge[1] === vertex).map((edge) => arcText(edge)).join(' ') || tr('nenhuma', 'none'))],
      [tr('Grau', 'Degree'), degree[vertex]],
    ];
  return `<div class="gf-info"><b>${tr('Vértice', 'Vertex')} ${vertex}</b>${info.map(([name, value]) => `<span><small>${name}</small>${value}</span>`).join('')}</div>`;
}

export function renderSequence(seq, marks) {
  if (!seq.length) return `<div class="gf-set"><strong>S</strong><span class="gf-chip">${tr('vazia: clique nos vértices', 'empty: click the vertices')}</span></div>`;
  return `<div class="gf-set gf-seq"><strong>S</strong>${seq.map((v, i) => `<span class="gf-chip ${marks.position === i ? 'on' : ''}"><small>${i}</small>${v}</span>`).join('')}</div>`;
}

export function renderClasses({ classes, decided, invalid }) {
  return `<div class="gf-classes">${Object.entries(CLASSES).map(([key, name]) => {
    const state = classes.includes(key) ? 'yes' : (invalid || decided.includes(key) ? 'no' : 'open');
    return `<span class="${state}"><b>${{ yes: '✓', no: '✕', open: '?' }[state]}</b>${name}</span>`;
  }).join('')}</div>`;
}

export function renderParts(parts) {
  return `<div class="gf-set"><strong>${tr('Componentes', 'Components')}</strong>${parts.map((part, i) => `<span class="gf-chip part-${i % 4}">{${part.join(', ')}}</span>`).join('')}</div>`;
}
