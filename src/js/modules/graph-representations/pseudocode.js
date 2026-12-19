import { tr } from '../../core/i18n.js';

// Pseudocódigos de Representações de Grafos (aula 02 de TGPO1). Cada linha tem uma etiqueta, para que os
// passos não dependam de números de linha nas variantes (ponderado, não dirigido, estrutura consultada).

/** Monta `{ code, L }` a partir de pares [etiqueta, texto]; linhas `false` ficam de fora. */
function program(rows) {
  const kept = rows.filter(Boolean);
  const L = {};
  kept.forEach(([tag], index) => { if (tag) L[tag] = index; });
  return { code: kept.map(([, text]) => text), L };
}

const END = () => ['', tr('FIM FUNÇÃO', 'END FUNCTION')];
const END_IF = (indent) => ['', `${indent}${tr('FIM SE', 'END IF')}`];
const END_FOR = (indent) => ['', `${indent}${tr('FIM PARA', 'END FOR')}`];

export const matrixProgram = (weighted) => {
  const empty = weighted ? '"–"' : '0';
  const value = weighted ? tr('peso(u, v)', 'weight(u, v)') : '1';
  return program([
    ['call', tr('FUNÇÃO matrizAdjacencia(V, E, dirigido)', 'FUNCTION adjacencyMatrix(V, E, directed)')],
    ['n', tr('    n ← |V|', '    n ← |V|')],
    ['init', tr(`    M ← matriz n × n preenchida com ${empty}`, `    M ← n × n matrix filled with ${empty}`)],
    ['for', tr('    PARA CADA aresta (u, v) EM E FAÇA', '    FOR EACH edge (u, v) IN E DO')],
    ['set', `        M[u][v] ← ${value}`],
    ['if', tr('        SE NÃO dirigido ENTÃO', '        IF NOT directed THEN')],
    ['back', `            M[v][u] ← ${value}`],
    END_IF('        '),
    END_FOR('    '),
    ['ret', tr('    RETORNE M', '    RETURN M')],
    END(),
  ]);
};

export const listProgram = (weighted) => {
  const item = (name) => (weighted ? tr(`(${name}, peso)`, `(${name}, weight)`) : name);
  return program([
    ['call', tr('FUNÇÃO listaAdjacencia(V, E, dirigido)', 'FUNCTION adjacencyList(V, E, directed)')],
    ['forV', tr('    PARA CADA x EM V FAÇA', '    FOR EACH x IN V DO')],
    ['init', tr('        adj[x] ← lista vazia', '        adj[x] ← empty list')],
    END_FOR('    '),
    ['for', tr('    PARA CADA aresta (u, v) EM E FAÇA', '    FOR EACH edge (u, v) IN E DO')],
    ['set', tr(`        insira ${item('v')} no fim de adj[u]`, `        append ${item('v')} to adj[u]`)],
    ['if', tr('        SE NÃO dirigido ENTÃO', '        IF NOT directed THEN')],
    ['back', tr(`            insira ${item('u')} no fim de adj[v]`, `            append ${item('u')} to adj[v]`)],
    END_IF('        '),
    END_FOR('    '),
    ['ret', tr('    RETORNE adj', '    RETURN adj')],
    END(),
  ]);
};

export const edgeListProgram = (weighted) => program([
  ['call', tr('FUNÇÃO listaArestas(E)', 'FUNCTION edgeList(E)')],
  ['init', tr('    L ← lista vazia', '    L ← empty list')],
  ['for', tr('    PARA CADA aresta (u, v) EM E FAÇA', '    FOR EACH edge (u, v) IN E DO')],
  ['set', weighted ? tr('        insira (u, v, peso) no fim de L', '        append (u, v, weight) to L') : tr('        insira (u, v) no fim de L', '        append (u, v) to L')],
  END_FOR('    '),
  ['ret', tr('    RETORNE L', '    RETURN L')],
  END(),
]);

export const INCIDENCE = program([
  ['call', tr('FUNÇÃO matrizIncidencia(V, E, dirigido)', 'FUNCTION incidenceMatrix(V, E, directed)')],
  ['init', tr('    B ← matriz |V| × |E| preenchida com 0', '    B ← |V| × |E| matrix filled with 0')],
  ['for', tr('    PARA j ← 1 ATÉ |E| FAÇA', '    FOR j ← 1 TO |E| DO')],
  ['get', '        (u, v) ← E[j]'],
  ['if', tr('        SE dirigido ENTÃO', '        IF directed THEN')],
  ['out', '            B[u][j] ← −1'],
  ['in', '            B[v][j] ← +1'],
  ['else', tr('        SENÃO', '        ELSE')],
  ['one', '            B[u][j] ← 1'],
  ['two', '            B[v][j] ← 1'],
  END_IF('        '),
  END_FOR('    '),
  ['ret', tr('    RETORNE B', '    RETURN B')],
  END(),
]);

const EXISTS_HEAD = () => ['call', tr('FUNÇÃO existeAresta(u, v)', 'FUNCTION hasEdge(u, v)')];
const NEIGHBORS_HEAD = () => ['call', tr('FUNÇÃO vizinhos(u)', 'FUNCTION neighbors(u)')];
const RESULT_INIT = () => ['init', tr('    R ← lista vazia', '    R ← empty list')];
const RESULT_RET = () => ['ret', tr('    RETORNE R', '    RETURN R')];
const FOUND = () => ['yes', tr('            RETORNE verdadeiro', '            RETURN true')];
const NOT_FOUND = () => ['no', tr('    RETORNE falso', '    RETURN false')];

export const existsProgram = (structure, directed, weighted) => {
  if (structure === 'matriz') {
    return program([EXISTS_HEAD(), ['ret', tr(`    RETORNE M[u][v] ≠ ${weighted ? '"–"' : '0'}`, `    RETURN M[u][v] ≠ ${weighted ? '"–"' : '0'}`)], END()]);
  }
  if (structure === 'lista') {
    return program([
      EXISTS_HEAD(),
      ['for', tr('    PARA CADA w EM adj[u] FAÇA', '    FOR EACH w IN adj[u] DO')],
      ['if', tr('        SE w = v ENTÃO', '        IF w = v THEN')],
      FOUND(), END_IF('        '), END_FOR('    '), NOT_FOUND(), END(),
    ]);
  }
  return program([
    EXISTS_HEAD(),
    ['for', tr('    PARA CADA (a, b) EM L FAÇA', '    FOR EACH (a, b) IN L DO')],
    ['if', directed
      ? tr('        SE a = u E b = v ENTÃO', '        IF a = u AND b = v THEN')
      : tr('        SE (a = u E b = v) OU (a = v E b = u) ENTÃO', '        IF (a = u AND b = v) OR (a = v AND b = u) THEN')],
    FOUND(), END_IF('        '), END_FOR('    '), NOT_FOUND(), END(),
  ]);
};

export const neighborsProgram = (structure, directed, weighted) => {
  if (structure === 'matriz') {
    return program([
      NEIGHBORS_HEAD(), RESULT_INIT(),
      ['for', tr('    PARA CADA v EM V FAÇA', '    FOR EACH v IN V DO')],
      ['if', tr(`        SE M[u][v] ≠ ${weighted ? '"–"' : '0'} ENTÃO`, `        IF M[u][v] ≠ ${weighted ? '"–"' : '0'} THEN`)],
      ['add', tr('            adicione v a R', '            add v to R')],
      END_IF('        '), END_FOR('    '), RESULT_RET(), END(),
    ]);
  }
  if (structure === 'lista') {
    return program([
      NEIGHBORS_HEAD(), RESULT_INIT(),
      ['for', tr('    PARA CADA w EM adj[u] FAÇA', '    FOR EACH w IN adj[u] DO')],
      ['add', tr('        adicione w a R', '        add w to R')],
      END_FOR('    '), RESULT_RET(), END(),
    ]);
  }
  return program([
    NEIGHBORS_HEAD(), RESULT_INIT(),
    ['for', tr('    PARA CADA (a, b) EM L FAÇA', '    FOR EACH (a, b) IN L DO')],
    ['if', tr('        SE a = u ENTÃO', '        IF a = u THEN')],
    ['add', tr('            adicione b a R', '            add b to R')],
    !directed && ['elif', tr('        SENÃO SE b = u ENTÃO', '        ELSE IF b = u THEN')],
    !directed && ['addA', tr('            adicione a a R', '            add a to R')],
    END_IF('        '), END_FOR('    '), RESULT_RET(), END(),
  ]);
};

const VALIDATE = () => [
  ['valid', tr('    SE u ∉ V OU v ∉ V ENTÃO', '    IF u ∉ V OR v ∉ V THEN')],
  ['invalid', tr('        LANCE erro "vértice inválido"', '        THROW error "invalid vertex"')],
  END_IF('    '),
];

export const INSERT = program([
  ['call', tr('FUNÇÃO adicionarAresta(u, v)', 'FUNCTION addEdge(u, v)')],
  ...VALIDATE(),
  ['loop', tr('    SE u = v ENTÃO', '    IF u = v THEN')],
  ['loopThrow', tr('        LANCE erro "laço não permitido"', '        THROW error "self-loop not allowed"')],
  END_IF('    '),
  ['dup', tr('    SE v ESTÁ EM adj[u] ENTÃO', '    IF v IS IN adj[u] THEN')],
  ['dupRet', tr('        RETORNE', '        RETURN')],
  END_IF('    '),
  ['set', tr('    insira v no fim de adj[u]', '    append v to adj[u]')],
  ['if', tr('    SE NÃO dirigido ENTÃO', '    IF NOT directed THEN')],
  ['back', tr('        insira u no fim de adj[v]', '        append u to adj[v]')],
  END_IF('    '),
  ['end', tr('FIM FUNÇÃO', 'END FUNCTION')],
]);

export const REMOVE = program([
  ['call', tr('FUNÇÃO removerAresta(u, v)', 'FUNCTION removeEdge(u, v)')],
  ...VALIDATE(),
  ['set', tr('    remover(adj[u], v)', '    remove(adj[u], v)')],
  ['if', tr('    SE NÃO dirigido ENTÃO', '    IF NOT directed THEN')],
  ['back', tr('        remover(adj[v], u)', '        remove(adj[v], u)')],
  END_IF('    '),
  ['end', tr('FIM FUNÇÃO', 'END FUNCTION')],
  ['', ''],
  ['fn', tr('FUNÇÃO remover(lista, x)', 'FUNCTION remove(list, x)')],
  ['for', tr('    PARA i ← 0 ATÉ tamanho(lista) - 1 FAÇA', '    FOR i ← 0 TO size(list) - 1 DO')],
  ['eq', tr('        SE lista[i] = x ENTÃO', '        IF list[i] = x THEN')],
  ['del', tr('            apague a posição i', '            delete position i')],
  ['out', tr('            RETORNE', '            RETURN')],
  END_IF('        '),
  END_FOR('    '),
  END(),
]);

export const COSTS = program([
  ['call', tr('FUNÇÃO comparar(V, E, dirigido)', 'FUNCTION compare(V, E, directed)')],
  ['if1', tr('    SE dirigido ENTÃO', '    IF directed THEN')],
  ['maxD', tr('        maximo ← V × (V − 1)', '        maximum ← V × (V − 1)')],
  ['else1', tr('    SENÃO', '    ELSE')],
  ['maxU', tr('        maximo ← V × (V − 1) / 2', '        maximum ← V × (V − 1) / 2')],
  END_IF('    '),
  ['dens', tr('    densidade ← E / maximo', '    density ← E / maximum')],
  ['matrix', tr('    celulasMatriz ← V × V', '    matrixCells ← V × V')],
  ['if2', tr('    SE dirigido ENTÃO', '    IF directed THEN')],
  ['entD', tr('        destinos ← E', '        entries ← E')],
  ['else2', tr('    SENÃO', '    ELSE')],
  ['entU', tr('        destinos ← 2 × E', '        entries ← 2 × E')],
  END_IF('    '),
  ['list', tr('    posicoesLista ← V + destinos', '    listSlots ← V + entries')],
  ['edges', tr('    registrosArestas ← E', '    edgeRecords ← E')],
  ['avg', tr('    mediaVizinhos ← destinos / V', '    averageNeighbors ← entries / V')],
  ['ret', tr('    RETORNE densidade, celulasMatriz, posicoesLista, registrosArestas', '    RETURN density, matrixCells, listSlots, edgeRecords')],
  END(),
]);
