import { tr } from '../../core/i18n.js';

// Pseudocódigos de Grafos Bipartidos e Ciclos. `COLORING` e `CYCLE` têm a numeração dos slides (01 a 20 e
// 01 a 16). Cada linha tem uma etiqueta, para que os passos não dependam de números de linha. Os nomes usam
// "_" (e não "-") para o motor linha a linha reconhecer os cabeçalhos das funções.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

export const PARTITION = program([
  ['head', tr('CONFERIR_PARTIÇÃO(G, U, W)', 'CHECK_PARTITION(G, U, W)')],
  ['for', tr('  para cada {u, v} em E:', '  for each {u, v} in E:')],
  ['if', tr('    se u e v estão do mesmo lado:', '    if u and v are on the same side:')],
  ['no', tr('      retorne falso', '      return false')],
  ['yes', tr('  retorne verdadeiro', '  return true')],
]);

export const ALTERNATE = program([
  ['head', tr('ALTERNAR_NO_CICLO(c, k)', 'ALTERNATE_ON_CYCLE(c, k)')],
  ['first', tr('  lado[c[0]] ← 0', '  side[c[0]] ← 0')],
  ['for', tr('  para i de 1 até k − 1:', '  for i from 1 to k − 1:')],
  ['set', tr('    lado[c[i]] ← 1 − lado[c[i − 1]]', '    side[c[i]] ← 1 − side[c[i − 1]]')],
  ['if', tr('  se lado[c[k − 1]] = lado[c[0]]:', '  if side[c[k − 1]] = side[c[0]]:')],
  ['no', tr('    retorne falso          // ciclo ímpar', '    return false          // odd cycle')],
  ['yes', tr('  retorne verdadeiro       // ciclo par', '  return true           // even cycle')],
]);

export const COLORING = program([
  ['head', tr('BIPARTIDO(G)', 'BIPARTITE(G)')],
  ['init', tr('  cor[v] ← −1 para todo v', '  color[v] ← −1 for every v')],
  ['for', tr('  para cada s em V:', '  for each s in V:')],
  ['if', tr('    se cor[s] = −1:', '    if color[s] = −1:')],
  ['zero', tr('      cor[s] ← 0', '      color[s] ← 0')],
  ['queue', tr('      crie uma fila vazia', '      create an empty queue')],
  ['push', tr('      insira s na fila', '      insert s into the queue')],
  ['call', tr('      se BFS_COR(G, fila, cor) = falso:', '      if BFS_COLOR(G, queue, color) = false:')],
  ['no', tr('        retorne falso', '        return false')],
  ['yes', tr('  retorne verdadeiro', '  return true')],
  ['bfsHead', tr('BFS_COR(G, fila, cor)', 'BFS_COLOR(G, queue, color)')],
  ['while', tr('  enquanto fila não vazia:', '  while queue is not empty:')],
  ['pop', tr('    u ← retire o início da fila', '    u ← remove the front of the queue')],
  ['forAdj', tr('    para cada v vizinho de u:', '    for each neighbor v of u:')],
  ['ifNew', tr('      se cor[v] = −1:', '      if color[v] = −1:')],
  ['paint', tr('        cor[v] ← 1 − cor[u]', '        color[v] ← 1 − color[u]')],
  ['pushV', tr('        insira v na fila', '        insert v into the queue')],
  ['ifSame', tr('      senão se cor[v] = cor[u]:', '      else if color[v] = color[u]:')],
  ['bfsNo', tr('        retorne falso', '        return false')],
  ['bfsYes', tr('  retorne verdadeiro', '  return true')],
]);

export const CYCLE = program([
  ['head', tr('TEM_CICLO(G)', 'HAS_CYCLE(G)')],
  ['init', tr('  visitado[v] ← falso para todo v', '  visited[v] ← false for every v')],
  ['for', tr('  para cada s em V:', '  for each s in V:')],
  ['if', tr('    se visitado[s] = falso:', '    if visited[s] = false:')],
  ['call', tr('      se VISITA(s, −1) = verdadeiro:', '      if VISIT(s, −1) = true:')],
  ['found', tr('        retorne verdadeiro', '        return true')],
  ['none', tr('  retorne falso', '  return false')],
  ['visitHead', tr('VISITA(u, pai)', 'VISIT(u, parent)')],
  ['mark', tr('  visitado[u] ← verdadeiro', '  visited[u] ← true')],
  ['forAdj', tr('  para cada v vizinho de u:', '  for each neighbor v of u:')],
  ['ifNew', tr('    se visitado[v] = falso:', '    if visited[v] = false:')],
  ['recurse', tr('      se VISITA(v, u) = verdadeiro:', '      if VISIT(v, u) = true:')],
  ['up', tr('        retorne verdadeiro', '        return true')],
  ['ifOther', tr('    senão se v ≠ pai:', '    else if v ≠ parent:')],
  ['cycle', tr('      retorne verdadeiro', '      return true')],
  ['done', tr('  retorne falso', '  return false')],
]);

export const SHIFTS = program([
  ['head', tr('PLANEJAR_TURNOS(G, novos)', 'PLAN_SHIFTS(G, new_conflicts)')],
  ['solve', tr('  x ← DUAS_CORES(G)', '  x ← TWO_COLORS(G)')],
  ['ifNone', tr('  se x = inviável:', '  if x = infeasible:')],
  ['none', tr('    retorne inviável', '    return infeasible')],
  ['for', tr('  para cada {u, v} em novos:', '  for each {u, v} in new_conflicts:')],
  ['add', tr('    acrescente {u, v} às arestas de G', '    add {u, v} to the edges of G')],
  ['if', tr('    se x[u] = x[v]:', '    if x[u] = x[v]:')],
  ['again', tr('      x ← DUAS_CORES(G)', '      x ← TWO_COLORS(G)')],
  ['ifFail', tr('      se x = inviável:', '      if x = infeasible:')],
  ['fail', tr('        retorne inviável', '        return infeasible')],
  ['ret', tr('  retorne x', '  return x')],
]);

export const QUESTIONS = [
  tr('ANALISAR(G)', 'ANALYZE(G)'),
  tr('  bipartido ← BIPARTIDO(G)   // cores 0 e 1', '  bipartite ← BIPARTITE(G)   // colors 0 and 1'),
  tr('  ciclo ← TEM_CICLO(G)       // visitado + pai', '  cycle ← HAS_CYCLE(G)       // visited + parent'),
  tr('  retorne bipartido, ciclo', '  return bipartite, cycle'),
];

export const MISTAKES = [
  tr('CONFERIR_ERROS(G)', 'CHECK_MISTAKES(G)'),
  tr('  certo:  toda componente; a aresta para o pai não conta', '  right:  every component; the parent edge does not count'),
  tr('  erro 1: testar só a primeira componente', '  bug 1:  test only the first component'),
  tr('  erro 2: qualquer ciclo ⇒ não é bipartido', '  bug 2:  any cycle ⇒ not bipartite'),
  tr('  erro 3: atribuir a cor só ao retirar da fila', '  bug 3:  assign the color only on dequeue'),
  tr('  erro 4: contar a aresta para o pai como ciclo', '  bug 4:  count the parent edge as a cycle'),
  tr('  comparar as respostas', '  compare the answers'),
];
