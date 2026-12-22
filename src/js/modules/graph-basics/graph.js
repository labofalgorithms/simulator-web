// Grafos pequenos dos simuladores de Fundamentos: vértices de A a H e uma lista de arestas (ou arcos).
// Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

export const NAMES = 'ABCDEFGH';
export const MAX_EDGES = 14;

/** A notação da disciplina: aresta não dirigida {u, v}, arco (u, v); o peso é o terceiro valor. */
export function edgeText([u, v, w], directed = false) {
  const body = [u, v, ...(w === undefined ? [] : [w])].join(', ');
  return directed ? `(${body})` : `{${body}}`;
}

/**
 * Lê arestas "{A, B}" (grafo não dirigido) ou arcos "(A, B)" (dirigido), com os vértices soltos fora deles.
 * `label` é a expressão que valida o nome de um vértice. Devolve `{ vertices, edges }` ou `{ error }`:
 * 'brackets' quando o par usa o sinal do outro tipo de grafo, 'format' nos demais casos.
 */
export function readNotation(text, directed, label) {
  const source = String(text).toUpperCase();
  const pattern = directed ? /\(([^(){}]*)\)/g : /\{([^(){}]*)\}/g;
  const other = directed ? /\{[^(){}]*\}/ : /\([^(){}]*\)/;
  if (other.test(source)) return { error: 'brackets' };
  const pairs = [...source.matchAll(pattern)].map((match) => match[1]);
  const loose = source.replace(pattern, ' ').split(/[\s,;]+/).filter(Boolean);
  if ((!pairs.length && !loose.length) || !loose.every((name) => label.test(name))) return { error: 'format' };
  const name = label.source.slice(1, -1);
  const pair = new RegExp(`^\\s*(${name})\\s*,\\s*(${name})\\s*(?:,\\s*(\\d{1,3})\\s*)?$`);
  const vertices = new Set(loose);
  const edges = [];
  for (const inside of pairs) {
    const match = inside.match(pair);
    if (!match) return { error: 'format' };
    const [, u, v, w] = match;
    vertices.add(u);
    vertices.add(v);
    edges.push(w === undefined ? [u, v] : [u, v, Number(w)]);
  }
  return { vertices, edges };
}

/** Lê o texto do editor. Devolve `{ graph }` ou `{ error }`. */
export function parseGraph(text, directed = false) {
  const { vertices, edges, error } = readNotation(text, directed, /^[A-H]$/);
  return error ? { error } : { graph: { vertices: [...vertices].sort(), edges } };
}

/** Forma curta para escrever os grafos de exemplo no código: "AB AC AB:7 D". Não é o que o aluno digita. */
export function compactGraph(text) {
  const vertices = new Set();
  const edges = [];
  for (const token of text.split(' ')) {
    const [pair, w] = token.split(':');
    const [u, v] = pair;
    vertices.add(u);
    if (!v) continue;
    vertices.add(v);
    edges.push(w === undefined ? [u, v] : [u, v, Number(w)]);
  }
  return { vertices: [...vertices].sort(), edges };
}

export function formatGraph({ vertices, edges }, directed = false) {
  const used = new Set(edges.flatMap(([u, v]) => [u, v]));
  return [...edges.map((edge) => edgeText(edge, directed)), ...vertices.filter((v) => !used.has(v))].join(' ');
}

export const copyGraph = (graph) => ({
  vertices: [...graph.vertices],
  edges: graph.edges.map((edge) => [...edge]),
  ...(graph.pos ? { pos: { ...graph.pos } } : {}),
});

/** Laços e arestas paralelas. Em um grafo dirigido, (A, B) e (B, A) são arcos diferentes, não paralelos. */
export function graphKind({ edges }, directed = false) {
  const keys = edges.map(([u, v]) => (directed || u <= v ? `${u}${v}` : `${v}${u}`));
  return {
    loops: edges.some(([u, v]) => u === v),
    parallel: new Set(keys).size < keys.length,
    weighted: edges.some((edge) => edge.length > 2),
  };
}

export function degrees({ vertices, edges }) {
  const degree = Object.fromEntries(vertices.map((v) => [v, 0]));
  const out = { ...degree };
  const into = { ...degree };
  for (const [u, v] of edges) {
    degree[u] += 1;
    degree[v] += 1;
    out[u] += 1;
    into[v] += 1;
  }
  return { degree, out, into };
}

/** Componentes conexas sem as arestas de índice em `down`. */
export function components({ vertices, edges }, down = []) {
  const group = Object.fromEntries(vertices.map((v) => [v, v]));
  const find = (v) => (group[v] === v ? v : find(group[v]));
  edges.forEach(([u, v], index) => { if (!down.includes(index)) group[find(u)] = find(v); });
  const parts = new Map();
  vertices.forEach((v) => parts.set(find(v), [...(parts.get(find(v)) ?? []), v]));
  return [...parts.values()];
}

/** Um caminho (índices das arestas e vértices) entre `from` e `to`, sem as arestas em `down`; `null` se não há. */
export function findRoute({ edges }, from, to, down = []) {
  const queue = [{ at: from, vertices: [from], edges: [] }];
  const seen = new Set([from]);
  while (queue.length) {
    const path = queue.shift();
    if (path.at === to) return path;
    edges.forEach(([u, v], index) => {
      if (down.includes(index)) return;
      const next = u === path.at ? v : (v === path.at ? u : null);
      if (next === null || seen.has(next)) return;
      seen.add(next);
      queue.push({ at: next, vertices: [...path.vertices, next], edges: [...path.edges, index] });
    });
  }
  return null;
}
