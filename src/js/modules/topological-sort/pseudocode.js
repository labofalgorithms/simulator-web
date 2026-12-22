import { tr } from '../../core/i18n.js';

// Pseudocódigos de Ordenação Topológica. `KAHN` (01 a 22) e `DFS` (01 a 14) têm a numeração usada em aula.
// Cada linha tem uma etiqueta, para que os passos não dependam de números de linha.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

export const KAHN = program([
  ['head', 'KAHN(G)'],
  ['forInit', tr('  para cada v de V:', '  for each v in V:')],
  ['zero', tr('    grau[v] ← 0', '    degree[v] ← 0')],
  ['forU', tr('  para cada u de V:', '  for each u in V:')],
  ['forCount', tr('    para cada v de Adj[u]:', '    for each v in Adj[u]:')],
  ['count', tr('      grau[v] ← grau[v] + 1', '      degree[v] ← degree[v] + 1')],
  ['queue', tr('  fila ← fila vazia', '  queue ← empty queue')],
  ['forSources', tr('  para cada v de V:', '  for each v in V:')],
  ['ifSource', tr('    se grau[v] = 0:', '    if degree[v] = 0:')],
  ['addSource', tr('      inserir v na fila', '      insert v into the queue')],
  ['order', tr('  ordem ← lista vazia', '  order ← empty list')],
  ['while', tr('  enquanto fila não estiver vazia:', '  while the queue is not empty:')],
  ['pop', tr('    u ← retirar primeiro da fila', '    u ← remove the first from the queue')],
  ['append', tr('    acrescentar u a ordem', '    append u to order')],
  ['forAdj', tr('    para cada v de Adj[u]:', '    for each v in Adj[u]:')],
  ['dec', tr('      grau[v] ← grau[v] - 1', '      degree[v] ← degree[v] - 1')],
  ['if', tr('      se grau[v] = 0:', '      if degree[v] = 0:')],
  ['push', tr('        inserir v na fila', '        insert v into the queue')],
  ['check', tr('  se tamanho(ordem) ≠ |V|:', '  if size(order) ≠ |V|:')],
  ['fail', tr('    informar ciclo dirigido', '    report a directed cycle')],
  ['else', tr('  senão:', '  else:')],
  ['ret', tr('    devolver ordem', '    return order')],
]);

export const DFS = program([
  ['head', 'DFS(u):'],
  ['gray', tr('    estado[u] ← CINZA', '    state[u] ← GRAY')],
  ['forAdj', tr('    para cada v de Adj[u]:', '    for each v in Adj[u]:')],
  ['ifGray', tr('        se estado[v] = CINZA: devolver FALSO', '        if state[v] = GRAY: return FALSE')],
  ['ifWhite', tr('        se estado[v] = BRANCO:', '        if state[v] = WHITE:')],
  ['call', tr('            se DFS(v) = FALSO: devolver FALSO', '            if DFS(v) = FALSE: return FALSE')],
  ['black', tr('    estado[u] ← PRETO', '    state[u] ← BLACK')],
  ['post', tr('    acrescentar u à pós-ordem', '    append u to the postorder')],
  ['ret', tr('    devolver VERDADEIRO', '    return TRUE')],
  ['init', tr('Inicializar todos os estados como BRANCO.', 'Initialize every state as WHITE.')],
  ['list', tr('pós-ordem ← lista vazia', 'postorder ← empty list')],
  ['for', tr('Para cada vértice branco, chamar DFS.', 'For each white vertex, call DFS.')],
  ['fail', tr('Se alguma chamada falhar, informar ciclo.', 'If any call fails, report a cycle.')],
  ['invert', tr('Caso contrário, inverter a pós-ordem.', 'Otherwise, reverse the postorder.')],
]);

export const CHECK = program([
  ['head', tr('VALIDAR_ORDEM(G, ordem)', 'VALIDATE_ORDER(G, order)')],
  ['size', tr('  se tamanho(ordem) ≠ |V|:', '  if size(order) ≠ |V|:')],
  ['noSize', tr('    devolver FALSO', '    return FALSE')],
  ['map', tr('  pos ← mapa vazio', '  pos ← empty map')],
  ['for', tr('  para i de 1 até |V|:', '  for i from 1 to |V|:')],
  ['get', tr('    v ← ordem[i]', '    v ← order[i]')],
  ['ifBad', tr('    se v ∉ V ou pos[v] já definido:', '    if v ∉ V or pos[v] already set:')],
  ['noBad', tr('      devolver FALSO', '      return FALSE')],
  ['set', tr('    pos[v] ← i', '    pos[v] ← i')],
  ['arcs', tr('  para cada aresta (u, v) de E:', '  for each edge (u, v) of E:')],
  ['if', tr('    se pos[u] > pos[v]:', '    if pos[u] > pos[v]:')],
  ['no', tr('      devolver FALSO', '      return FALSE')],
  ['yes', tr('  devolver VERDADEIRO', '  return TRUE')],
]);

export const PLAN = program([
  ['head', tr('MODELAR_IMPLANTAÇÃO(V, precedências)', 'MODEL_DEPLOYMENT(V, precedences)')],
  ['graph', tr('  G ← dígrafo (V, precedências)    // (u, v): u termina antes de v', '  G ← digraph (V, precedences)     // (u, v): u ends before v')],
  ['kahn', tr('  ordem ← KAHN(G)', '  order ← KAHN(G)')],
  ['if', tr('  se tamanho(ordem) ≠ |V|:', '  if size(order) ≠ |V|:')],
  ['no', tr('    devolver inviável', '    return infeasible')],
  ['forPos', tr('  para i de 1 até |V|:', '  for i from 1 to |V|:')],
  ['pos', tr('    p[ordem[i]] ← i                // decisão: posição da atividade', '    p[order[i]] ← i                // decision: position of the activity')],
  ['forArc', tr('  para cada (u, v) em E:', '  for each (u, v) in E:')],
  ['check', tr('    conferir p[u] < p[v]           // restrição', '    check p[u] < p[v]              // constraint')],
  ['yes', tr('  devolver viável, p', '  return feasible, p')],
]);

export const COMPARE = [
  tr('COMPARAR_ORDENS(G)', 'COMPARE_ORDERS(G)'),
  tr('  Kahn, fontes enfileiradas em ordem alfabética', '  Kahn, sources queued in alphabetical order'),
  tr('  Kahn, fontes enfileiradas em ordem inversa', '  Kahn, sources queued in reverse order'),
  tr('  DFS em pós-ordem, invertida', '  DFS postorder, reversed'),
  tr('  conferir cada ordem em todas as arestas', '  check every order against all edges'),
  tr('  ciclo: Kahn processa menos de |V|; DFS acha aresta para CINZA', '  cycle: Kahn processes fewer than |V|; DFS finds an edge into GRAY'),
];

export const MISTAKES = [
  tr('CONFERIR_ERROS(G)', 'CHECK_MISTAKES(G)'),
  tr('  certo:  enfileirar só no grau zero; conferir |ordem| = |V|', '  right:  queue only at degree zero; check |order| = |V|'),
  tr('  erro 1: inverter a direção das arestas', '  bug 1:  reverse the direction of the edges'),
  tr('  erro 2: aceitar ordem incompleta ou com duplicatas', '  bug 2:  accept an incomplete order or one with duplicates'),
  tr('  erro 3: enfileirar antes de o grau chegar a zero', '  bug 3:  queue before the degree reaches zero'),
  tr('  erro 4: ignorar a contagem ao finalizar', '  bug 4:  ignore the count at the end'),
  tr('  comparar as respostas', '  compare the answers'),
];
