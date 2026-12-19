// Grafos pequenos dos simuladores de Fundamentos: vértices de A a H e uma lista de arestas (ou arcos).
// Sem DOM: os passos, a tela e os scripts de conferência usam as mesmas funções.

export const NAMES = 'ABCDEFGH';
export const MAX_EDGES = 14;

/** Lê "AB AC B-C AB:7 F" (arestas, peso depois de ":" e vértices isolados). Devolve o grafo ou `null`. */
export function parseGraph(text) {
  const tokens = String(text).toUpperCase().split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) return null;
  const vertices = new Set();
  const edges = [];
  for (const token of tokens) {
    const match = token.match(/^([A-H])(?:-?>?([A-H])(?::(\d{1,3}))?)?$/);
    if (!match) return null;
    const [, u, v, w] = match;
    vertices.add(u);
    if (!v) continue;
    vertices.add(v);
    edges.push(w === undefined ? [u, v] : [u, v, Number(w)]);
  }
  return { vertices: [...vertices].sort(), edges };
}

export function formatGraph({ vertices, edges }) {
  const used = new Set(edges.flatMap(([u, v]) => [u, v]));
  return [...edges.map(([u, v, w]) => `${u}${v}${w === undefined ? '' : `:${w}`}`), ...vertices.filter((v) => !used.has(v))].join(' ');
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
