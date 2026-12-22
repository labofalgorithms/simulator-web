import { tr } from '../../core/i18n.js';

// Pseudocódigos de Grafos Dirigidos e DAGs. `CYCLE` tem a numeração dos slides (01 a 16). Cada linha tem
// uma etiqueta, para que os passos não dependam de números de linha. Os nomes usam "_" (e não "-") para o
// motor linha a linha reconhecer os cabeçalhos das funções.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

export const DEGREES = program([
  ['head', tr('CALCULAR_GRAUS(G)', 'COUNT_DEGREES(G)')],
  ['init', tr('  para cada v em V: d⁻[v] ← 0, d⁺[v] ← 0', '  for each v in V: d⁻[v] ← 0, d⁺[v] ← 0')],
  ['for', tr('  para cada arco (u, v) em A:', '  for each arc (u, v) in A:')],
  ['out', tr('    d⁺[u] ← d⁺[u] + 1        // sai de u', '    d⁺[u] ← d⁺[u] + 1        // leaves u')],
  ['into', tr('    d⁻[v] ← d⁻[v] + 1        // chega em v', '    d⁻[v] ← d⁻[v] + 1        // enters v')],
  ['ret', tr('  retorne d⁻, d⁺', '  return d⁻, d⁺')],
]);

export const BUILD = program([
  ['head', tr('MONTAR(V, A)', 'BUILD(V, A)')],
  ['lists', tr('  para cada u em V: Adj[u] ← [ ]', '  for each u in V: Adj[u] ← [ ]')],
  ['matrix', tr('  M ← matriz |V| × |V| de zeros', '  M ← |V| × |V| matrix of zeros')],
  ['for', tr('  para cada arco (u, v) em A:', '  for each arc (u, v) in A:')],
  ['add', tr('    acrescente v a Adj[u]    // só de u para v', '    append v to Adj[u]       // from u to v only')],
  ['set', tr('    M[u][v] ← 1              // M[v][u] não muda', '    M[u][v] ← 1              // M[v][u] is unchanged')],
  ['ret', tr('  retorne Adj, M', '  return Adj, M')],
]);

export const REACH = program([
  ['head', tr('ALCANÇA(G, s, t)', 'REACHES(G, s, t)')],
  ['init', tr('  marcado[v] ← falso para todo v', '  marked[v] ← false for every v')],
  ['source', tr('  marcado[s] ← verdadeiro', '  marked[s] ← true')],
  ['first', tr('  empilhe s', '  push s')],
  ['while', tr('  enquanto pilha não vazia:', '  while stack is not empty:')],
  ['pop', tr('    u ← desempilhe', '    u ← pop')],
  ['forAdj', tr('    para cada v em Adj[u]:', '    for each v in Adj[u]:')],
  ['ifNew', tr('      se marcado[v] = falso:', '      if marked[v] = false:')],
  ['mark', tr('        marcado[v] ← verdadeiro', '        marked[v] ← true')],
  ['parent', tr('        pai[v] ← u', '        parent[v] ← u')],
  ['push', tr('        empilhe v', '        push v')],
  ['ret', tr('  retorne marcado[t]', '  return marked[t]')],
]);

export const CYCLE = program([
  ['head', tr('TEM_CICLO(G)', 'HAS_CYCLE(G)')],
  ['init', tr('  para cada vértice u ∈ V: cor[u] ← BRANCO', '  for each vertex u ∈ V: color[u] ← WHITE')],
  ['for', tr('  para cada vértice u ∈ V:', '  for each vertex u ∈ V:')],
  ['if', tr('    se cor[u] = BRANCO:', '    if color[u] = WHITE:')],
  ['call', tr('      se DFS_CICLO(u, cor) = verdadeiro:', '      if DFS_CYCLE(u, color) = true:')],
  ['found', tr('        retorne verdadeiro', '        return true')],
  ['none', tr('  retorne falso', '  return false')],
  ['visitHead', tr('DFS_CICLO(u, cor)', 'DFS_CYCLE(u, color)')],
  ['gray', tr('  cor[u] ← CINZA', '  color[u] ← GRAY')],
  ['forAdj', tr('  para cada v em Adj[u]:', '  for each v in Adj[u]:')],
  ['ifGray', tr('    se cor[v] = CINZA:', '    if color[v] = GRAY:')],
  ['cycle', tr('      retorne verdadeiro', '      return true')],
  ['ifWhite', tr('    se cor[v] = BRANCO e DFS_CICLO(v, cor):', '    if color[v] = WHITE and DFS_CYCLE(v, color):')],
  ['up', tr('      retorne verdadeiro', '      return true')],
  ['black', tr('  cor[u] ← PRETO', '  color[u] ← BLACK')],
  ['done', tr('  retorne falso', '  return false')],
]);

export const ORDER = program([
  ['head', tr('ORDEM_VÁLIDA(G, ordem)', 'VALID_ORDER(G, order)')],
  ['for', tr('  para i de 0 até |V| − 1:', '  for i from 0 to |V| − 1:')],
  ['set', tr('    p[ordem[i]] ← i          // posição de cada vértice', '    p[order[i]] ← i          // position of each vertex')],
  ['arcs', tr('  para cada arco (u, v) em A:', '  for each arc (u, v) in A:')],
  ['if', tr('    se p[u] > p[v]:          // destino antes da origem', '    if p[u] > p[v]:          // head before tail')],
  ['no', tr('      retorne falso', '      return false')],
  ['yes', tr('  retorne verdadeiro', '  return true')],
]);

export const PLAN = program([
  ['head', tr('VERIFICAR_VIABILIDADE(V, precedências)', 'CHECK_FEASIBILITY(V, precedences)')],
  ['empty', tr('  G ← dígrafo com os vértices V e sem arcos', '  G ← digraph with vertices V and no arcs')],
  ['for', tr('  para cada (u, v) em precedências:    // u antes de v', '  for each (u, v) in precedences:    // u before v')],
  ['add', tr('    acrescente o arco (u, v) a G', '    add the arc (u, v) to G')],
  ['search', tr('  ciclo ← CICLO_DIRIGIDO(G)           // DFS com três estados', '  cycle ← DIRECTED_CYCLE(G)          // three-state DFS')],
  ['if', tr('  se ciclo = ∅:', '  if cycle = ∅:')],
  ['yes', tr('    retorne viável', '    return feasible')],
  ['no', tr('  retorne inviável, ciclo', '  return infeasible, cycle')],
]);

export const MISTAKES = [
  tr('CONFERIR_ERROS(G)', 'CHECK_MISTAKES(G)'),
  tr('  certo:  toda raiz branca; só destino cinza; preto no fim', '  right:  every white root; gray head only; black at the end'),
  tr('  erro 1: inserir também o arco inverso (v, u)', '  bug 1:  also insert the reverse arc (v, u)'),
  tr('  erro 2: todo vértice já visitado é ciclo', '  bug 2:  every visited vertex is a cycle'),
  tr('  erro 3: sem laço externo: uma única DFS', '  bug 3:  no outer loop: a single DFS'),
  tr('  erro 4: teste do pai, como no grafo não dirigido', '  bug 4:  parent test, as in an undirected graph'),
  tr('  erro 5: marcar preto antes dos sucessores', '  bug 5:  paint black before the successors'),
  tr('  comparar as respostas', '  compare the answers'),
];
