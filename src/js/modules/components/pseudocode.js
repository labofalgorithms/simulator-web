import { tr } from '../../core/i18n.js';

// Pseudocódigos de Componentes Conexas, com a numeração dos slides nas linhas que vêm deles. Cada linha tem
// uma etiqueta, para que os passos não dependam de números de linha. Os nomes usam "_" (e não "-") para o
// motor linha a linha reconhecer os cabeçalhos das funções.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

/** O corpo da BFS; `test` e `mark(v)` mudam entre a versão que marca e a que rotula. */
const bfsRows = (head, test, mark) => [
  ['bfsHead', head],
  ['queue', tr('  criar fila Q vazia', '  create empty queue Q')],
  ['mark', `  ${mark('s')}`],
  ['push', tr('  inserir s em Q', '  insert s into Q')],
  ['while', tr('  enquanto Q não estiver vazia:', '  while Q is not empty:')],
  ['pop', tr('    u ← retirar primeiro de Q', '    u ← remove first from Q')],
  ['forAdj', tr('    para cada v em Adj[u]:', '    for each v in Adj[u]:')],
  ['ifNew', `      ${test}`],
  ['markV', `        ${mark('v')}`],
  ['pushV', tr('        inserir v em Q', '        insert v into Q')],
];

const VISITED_BFS = bfsRows(
  tr('BFS_MARCAR(G, s, visitado)', 'BFS_MARK(G, s, visited)'),
  tr('se visitado[v] = falso:', 'if visited[v] = false:'),
  (x) => tr(`visitado[${x}] ← verdadeiro`, `visited[${x}] ← true`),
);
const CLEAR_VISITED = ['init', tr('  para cada v em V: visitado[v] ← falso', '  for each v in V: visited[v] ← false')];

export const SINGLE = program([
  ['head', tr('UMA_BUSCA(G, s)', 'SINGLE_SEARCH(G, s)')],
  CLEAR_VISITED,
  ['call', tr('  BFS_MARCAR(G, s, visitado)', '  BFS_MARK(G, s, visited)')],
  ['ret', tr('  retornar visitado', '  return visited')],
  ...VISITED_BFS,
]);

export const COUNT = program([
  ['head', tr('CONTAR_COMPONENTES(G)', 'COUNT_COMPONENTS(G)')],
  CLEAR_VISITED,
  ['zero', '  k ← 0'],
  ['for', tr('  para cada v em V:', '  for each v in V:')],
  ['if', tr('    se visitado[v] = falso:', '    if visited[v] = false:')],
  ['call', tr('      BFS_MARCAR(G, v, visitado)', '      BFS_MARK(G, v, visited)')],
  ['inc', '      k ← k + 1'],
  ['ret', tr('  retornar k', '  return k')],
  ...VISITED_BFS,
]);

export const LABELING = program([
  ['head', tr('ROTULAR_COMPONENTES(G)', 'LABEL_COMPONENTS(G)')],
  ['init', tr('  para cada v em V: rotulo[v] ← −1', '  for each v in V: label[v] ← −1')],
  ['zero', '  id ← 0'],
  ['for', tr('  para cada v em V:', '  for each v in V:')],
  ['if', tr('    se rotulo[v] = −1:', '    if label[v] = −1:')],
  ['call', tr('      BFS_ROTULAR(G, v, id, rotulo)', '      BFS_LABEL(G, v, id, label)')],
  ['inc', '      id ← id + 1'],
  ['ret', tr('  retornar rotulo', '  return label')],
  ...bfsRows(
    tr('BFS_ROTULAR(G, s, id, rotulo)', 'BFS_LABEL(G, s, id, label)'),
    tr('se rotulo[v] = −1:', 'if label[v] = −1:'),
    (x) => tr(`rotulo[${x}] ← id`, `label[${x}] ← id`),
  ),
]);

export const LINKS = program([
  ['head', tr('INTEGRAR_REDE(G, novos)', 'JOIN_NETWORK(G, new_links)')],
  ['labels', tr('  rotulo ← ROTULAR_COMPONENTES(G)', '  label ← LABEL_COMPONENTS(G)')],
  ['k', tr('  k ← maior rótulo + 1', '  k ← largest label + 1')],
  ['for', tr('  para cada {u, v} em novos:', '  for each {u, v} in new_links:')],
  ['if', tr('    se rotulo[u] ≠ rotulo[v]:', '    if label[u] ≠ label[v]:')],
  ['keep', tr('      fica ← menor(rotulo[u], rotulo[v])', '      keep ← min(label[u], label[v])')],
  ['drop', tr('      sai ← maior(rotulo[u], rotulo[v])', '      drop ← max(label[u], label[v])')],
  ['forX', tr('      para cada x em V:', '      for each x in V:')],
  ['ifX', tr('        se rotulo[x] = sai:', '        if label[x] = drop:')],
  ['set', tr('          rotulo[x] ← fica', '          label[x] ← keep')],
  ['dec', '      k ← k − 1'],
  ['ret', tr('  retornar k', '  return k')],
]);

export const RELATION = [
  tr('RELAÇÃO(G, u, v, w)        // x ~ y: há caminho de x até y', 'RELATION(G, u, v, w)        // x ~ y: there is a path from x to y'),
  tr('  reflexiva:  u ~ u        // caminho de comprimento 0', '  reflexive:  u ~ u        // path of length 0'),
  tr('  P ← CAMINHO(G, u, v)     // u ~ v ?', '  P ← PATH(G, u, v)        // u ~ v ?'),
  tr('  simétrica:  v ~ u        // inverter(P)', '  symmetric:  v ~ u        // reverse(P)'),
  tr('  R ← CAMINHO(G, v, w)     // v ~ w ?', '  R ← PATH(G, v, w)        // v ~ w ?'),
  tr('  transitiva: u ~ w        // concatenar P e R', '  transitive: u ~ w        // concatenate P and R'),
  tr('  classe(u) ← {x em V : u ~ x}', '  class(u) ← {x in V : u ~ x}'),
];

export const COMPARE = [
  tr('COMPARAR_BUSCAS(G)', 'COMPARE_SEARCHES(G)'),
  tr('  para cada v em V ainda sem rótulo:', '  for each v in V with no label yet:'),
  tr('    BFS_ROTULAR(G, v, id, rotulo_BFS)   // fila', '    BFS_LABEL(G, v, id, label_BFS)   // queue'),
  tr('    DFS_ROTULAR(G, v, id, rotulo_DFS)   // pilha', '    DFS_LABEL(G, v, id, label_DFS)   // stack'),
  '    id ← id + 1',
  tr('  retornar rotulo_BFS = rotulo_DFS', '  return label_BFS = label_DFS'),
];

export const MISTAKES = [
  tr('CONFERIR_CONTAGEM(G)', 'CHECK_COUNT(G)'),
  tr('  certo:  k ← k + 1 a cada busca nova, percorrendo todo V', '  right:  k ← k + 1 for each new search, scanning all of V'),
  tr('  erro 1: uma única busca, sem o laço externo', '  bug 1:  a single search, with no outer loop'),
  tr('  erro 2: k ← k + 1 a cada vértice visitado', '  bug 2:  k ← k + 1 for each vertex visited'),
  tr('  erro 3: laço só sobre os vértices das arestas', '  bug 3:  loop only over the endpoints of edges'),
  tr('  comparar os quatro valores de k', '  compare the four values of k'),
];
