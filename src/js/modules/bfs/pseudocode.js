import { tr } from '../../core/i18n.js';

// Pseudocódigos da Busca em Largura, com a mesma numeração da aula. Cada linha tem uma etiqueta, para que
// os passos não dependam de números de linha.

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]. */
function program(rows) {
  const L = {};
  rows.forEach(([tag], index) => { L[tag] = index; });
  return { code: rows.map(([, text]) => text), L };
}

const INIT = [
  ['forAll', tr('Para cada v em V:', 'For each v in V:')],
  ['initV', tr('    visitado[v] ← falso', '    visited[v] ← false')],
  ['initD', '    dist[v] ← ∞'],
  ['initP', tr('    pai[v] ← nulo', '    parent[v] ← null')],
];
const WHILE = ['while', tr('Enquanto Q não estiver vazia:', 'While Q is not empty:')];
const DEQUEUE = ['deq', tr('    u ← desenfileire(Q)', '    u ← dequeue(Q)')];
const FOR_ADJ = ['forAdj', tr('    Para cada v em Adj[u]:', '    For each v in Adj[u]:')];
const IF_NEW = ['if', tr('        Se visitado[v] = falso:', '        If visited[v] = false:')];
const SET_DIST = ['dv', '            dist[v] ← dist[u] + 1'];
const SET_PARENT = ['pv', tr('            pai[v] ← u', '            parent[v] ← u')];
const ENQUEUE = ['enq', tr('            enfileire(Q, v)', '            enqueue(Q, v)')];

export const BFS = program([
  ...INIT,
  ['vs', tr('visitado[s] ← verdadeiro', 'visited[s] ← true')],
  ['ds', 'dist[s] ← 0'],
  ['q', tr('Q ← fila vazia', 'Q ← empty queue')],
  ['enqs', tr('enfileire(Q, s)', 'enqueue(Q, s)')],
  WHILE,
  DEQUEUE,
  FOR_ADJ,
  IF_NEW,
  ['vv', tr('            visitado[v] ← verdadeiro', '            visited[v] ← true')],
  SET_DIST,
  SET_PARENT,
  ENQUEUE,
]);

/** A versão com o erro comum: o vértice só é marcado quando sai da fila. */
export const LATE_MARK = program([
  ...INIT,
  ['ds', 'dist[s] ← 0'],
  ['q', tr('Q ← fila vazia', 'Q ← empty queue')],
  ['enqs', tr('enfileire(Q, s)', 'enqueue(Q, s)')],
  WHILE,
  DEQUEUE,
  ['vu', tr('    visitado[u] ← verdadeiro   // erro: tarde demais', '    visited[u] ← true   // bug: too late')],
  FOR_ADJ,
  IF_NEW,
  SET_DIST,
  SET_PARENT,
  ENQUEUE,
]);

export const PATH = program([
  ['check', tr('Se dist[t] = ∞: devolva lista vazia', 'If dist[t] = ∞: return empty list')],
  ['init', tr('caminho ← lista vazia', 'path ← empty list')],
  ['v', 'v ← t'],
  ['while', tr('Enquanto v ≠ nulo:', 'While v ≠ null:')],
  ['add', tr('    acrescente v ao fim de caminho', '    append v to the end of path')],
  ['if', tr('    Se v = s:', '    If v = s:')],
  ['reverse', tr('        inverta(caminho)', '        reverse(path)')],
  ['ret', tr('        devolva caminho', '        return path')],
  ['next', tr('    v ← pai[v]', '    v ← parent[v]')],
  ['empty', tr('devolva lista vazia', 'return empty list')],
]);

export const METRICS = program([
  ['reach', tr('alcance ← 0', 'reach ← 0')],
  ['max', tr('maior ← 0', 'largest ← 0')],
  ['for', tr('Para cada v em V:', 'For each v in V:')],
  ['if', tr('    Se dist[v] ≠ ∞:', '    If dist[v] ≠ ∞:')],
  ['count', tr('        alcance ← alcance + 1', '        reach ← reach + 1')],
  ['ifMax', tr('        Se dist[v] > maior:', '        If dist[v] > largest:')],
  ['set', tr('            maior ← dist[v]', '            largest ← dist[v]')],
  ['ret', tr('devolva alcance, maior', 'return reach, largest')],
]);

export const TIME = program([
  ['call', tr('FUNÇÃO tempoDaRota(caminho)', 'FUNCTION routeTime(path)')],
  ['init', '    total ← 0'],
  ['for', tr('    PARA i ← 1 ATÉ tamanho(caminho) − 1 FAÇA', '    FOR i ← 1 TO size(path) − 1 DO')],
  ['add', tr('        total ← total + tempo(caminho[i − 1], caminho[i])', '        total ← total + time(path[i − 1], path[i])')],
  ['endFor', tr('    FIM PARA', '    END FOR')],
  ['ret', tr('    RETORNE total', '    RETURN total')],
  ['end', tr('FIM FUNÇÃO', 'END FUNCTION')],
]);
