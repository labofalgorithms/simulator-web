import { tr } from '../../core/i18n.js';

// Pseudocódigos da Busca em Profundidade, com a numeração dos slides nas linhas que vêm deles. Cada linha
// tem uma etiqueta, para que os passos não dependam de números de linha.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

const INIT = [
  ['forAll', tr('  para cada v em V:', '  for each v in V:')],
  ['white', tr('    cor[v] ← BRANCO', '    color[v] ← WHITE')],
  ['noParent', tr('    pai[v] ← NULO', '    parent[v] ← NULL')],
];
const VISIT_HEAD = ['visit', tr('VISITAR(v)', 'VISIT(v)')];
const GRAY = ['gray', tr('  cor[v] ← CINZA', '  color[v] ← GRAY')];
const BLACK = ['black', tr('  cor[v] ← PRETO', '  color[v] ← BLACK')];
const FOR_ADJ = ['forAdj', tr('  para cada u em Adj[v]:', '  for each u in Adj[v]:')];
const IF_WHITE = ['ifWhite', tr('    se cor[u] = BRANCO:', '    if color[u] = WHITE:')];
const SET_PARENT = ['setParent', tr('      pai[u] ← v', '      parent[u] ← v')];
const RECURSE = ['recurse', tr('      VISITAR(u)', '      VISIT(u)')];
const VISIT_BODY = [
  GRAY,
  ['tickD', tr('  tempo ← tempo + 1', '  time ← time + 1')],
  ['setD', '  d[v] ← ' + tr('tempo', 'time')],
  FOR_ADJ,
  IF_WHITE,
  SET_PARENT,
  RECURSE,
  BLACK,
  ['tickF', tr('  tempo ← tempo + 1', '  time ← time + 1')],
  ['setF', '  f[v] ← ' + tr('tempo', 'time')],
];

export const RECURSIVE = program([
  ['head', tr('DFS(G, origem)', 'DFS(G, source)')],
  ...INIT,
  ['noTimes', '    d[v], f[v] ← 0'],
  ['time', tr('  tempo ← 0', '  time ← 0')],
  ['call', tr('  VISITAR(origem)', '  VISIT(source)')],
  ['ret', tr('  devolver cor, pai, d, f', '  return color, parent, d, f')],
  VISIT_HEAD,
  ...VISIT_BODY,
]);

export const ITERATIVE = program([
  ['head', tr('DFS_ITERATIVA(G, s)', 'ITERATIVE_DFS(G, s)')],
  ['init', tr('  inicializar cor, pai, d, f', '  initialize color, parent, d, f')],
  ['next', tr('  proximo[v] ← 0 para todo v', '  next[v] ← 0 for every v')],
  ['time', tr('  tempo ← 0', '  time ← 0')],
  ['stack', tr('  pilha ← vazia', '  stack ← empty')],
  ['first', tr('  DESCOBRIR(s)', '  DISCOVER(s)')],
  ['pushS', tr('  empilhar(s)', '  push(s)')],
  ['while', tr('  enquanto pilha não vazia:', '  while stack is not empty:')],
  ['top', tr('    v ← topo(pilha)', '    v ← top(stack)')],
  ['ifNext', tr('    se proximo[v] < |Adj[v]|:', '    if next[v] < |Adj[v]|:')],
  ['u', tr('      u ← Adj[v][proximo[v]]', '      u ← Adj[v][next[v]]')],
  ['advance', tr('      proximo[v] ← proximo[v]+1', '      next[v] ← next[v]+1')],
  ['ifWhite', tr('      se cor[u] = BRANCO:', '      if color[u] = WHITE:')],
  ['setParent', tr('        pai[u] ← v', '        parent[u] ← v')],
  ['discover', tr('        DESCOBRIR(u)', '        DISCOVER(u)')],
  ['push', tr('        empilhar(u)', '        push(u)')],
  ['else', tr('    senão:', '    else:')],
  ['finishCall', tr('      FINALIZAR(v)', '      FINISH(v)')],
  ['pop', tr('      desempilhar()', '      pop()')],
  ['endWhile', tr('  fim enquanto', '  end while')],
  ['discoverHead', tr('DESCOBRIR(v)', 'DISCOVER(v)')],
  GRAY,
  ['tickD', tr('  tempo ← tempo + 1', '  time ← time + 1')],
  ['setD', '  d[v] ← ' + tr('tempo', 'time')],
  ['finishHead', tr('FINALIZAR(v)', 'FINISH(v)')],
  BLACK,
  ['tickF', tr('  tempo ← tempo + 1', '  time ← time + 1')],
  ['setF', '  f[v] ← ' + tr('tempo', 'time')],
]);

export const PATH = program([
  ['head', tr('CAMINHO(s, t)', 'PATH(s, t)')],
  ['check', tr('  se cor[t] = BRANCO:', '  if color[t] = WHITE:')],
  ['empty', tr('    devolver lista vazia', '    return empty list')],
  ['init', tr('  caminho ← lista vazia', '  path ← empty list')],
  ['v', '  v ← t'],
  ['while', tr('  enquanto v ≠ NULO:', '  while v ≠ NULL:')],
  ['add', tr('    acrescente v ao fim de caminho', '    append v to the end of path')],
  ['if', tr('    se v = s:', '    if v = s:')],
  ['break', tr('      interromper', '      break')],
  ['step', tr('    v ← pai[v]', '    v ← parent[v]')],
  ['reverse', tr('  inverter(caminho)', '  reverse(path)')],
  ['ret', tr('  devolver caminho', '  return path')],
]);

export const FOREST = program([
  ['head', tr('DFS_COMPLETA(G)', 'FULL_DFS(G)')],
  ...INIT,
  ['time', tr('  tempo ← 0', '  time ← 0')],
  ['trees', tr('  árvores ← 0', '  trees ← 0')],
  ['roots', tr('  para cada v em V:', '  for each v in V:')],
  ['ifRoot', tr('    se cor[v] = BRANCO:', '    if color[v] = WHITE:')],
  ['count', tr('      árvores ← árvores + 1', '      trees ← trees + 1')],
  ['call', tr('      VISITAR(v)', '      VISIT(v)')],
  ['ret', tr('  devolver árvores', '  return trees')],
  VISIT_HEAD,
  ...VISIT_BODY,
]);

/** A versão com o erro comum: o vértice só muda de cor depois de explorar os vizinhos. */
export const LATE_MARK = program([
  ['head', tr('DFS(G, origem)', 'DFS(G, source)')],
  ['forAll', tr('  para cada v em V:', '  for each v in V:')],
  ['white', tr('    cor[v] ← BRANCO', '    color[v] ← WHITE')],
  ['call', tr('  VISITAR(origem)', '  VISIT(source)')],
  VISIT_HEAD,
  FOR_ADJ,
  IF_WHITE,
  RECURSE,
  ['black', tr('  cor[v] ← PRETO   // erro: a marca só vem no fim', '  color[v] ← BLACK   // bug: the mark comes too late')],
]);

export const COMPARE = [
  tr('COMPARAR(G, s, t)', 'COMPARE(G, s, t)'),
  tr('  árvore_DFS ← DFS(G, s)        // pilha', '  DFS_tree ← DFS(G, s)        // stack'),
  tr('  árvore_BFS ← BFS(G, s)        // fila', '  BFS_tree ← BFS(G, s)        // queue'),
  tr('  rota_DFS ← CAMINHO(árvore_DFS, s, t)', '  DFS_route ← PATH(DFS_tree, s, t)'),
  tr('  rota_BFS ← CAMINHO(árvore_BFS, s, t)', '  BFS_route ← PATH(BFS_tree, s, t)'),
  tr('  devolver |rota_DFS| − 1, |rota_BFS| − 1', '  return |DFS_route| − 1, |BFS_route| − 1'),
];

export const ORDER = [
  tr('VISITAR(v)', 'VISIT(v)'),
  tr('  cor[v] ← CINZA', '  color[v] ← GRAY'),
  tr('  para cada u em Adj[v], na ordem escolhida:', '  for each u in Adj[v], in the chosen order:'),
  tr('    se cor[u] = BRANCO:', '    if color[u] = WHITE:'),
  tr('      pai[u] ← v', '      parent[u] ← v'),
  tr('      VISITAR(u)', '      VISIT(u)'),
  tr('  cor[v] ← PRETO', '  color[v] ← BLACK'),
];
