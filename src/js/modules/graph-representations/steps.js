import { locale, tr } from '../../core/i18n.js';
import {
  adjacency, isWeighted, matrixCells, maxEdges, uniqueEdges,
} from './model.js';
import {
  COSTS, INCIDENCE, INSERT, REMOVE, edgeListProgram, existsProgram, listProgram, matrixProgram, neighborsProgram,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços e o teste que os encerra.

export const pairText = ([u, v], directed) => (directed ? `(${u}, ${v})` : `{${u}, ${v}}`);
const set = (list) => `{${list.join(', ')}}`;
const brackets = (list) => `[${list.join(', ')}]`;
const bool = (value) => (value ? tr('verdadeiro', 'true') : tr('falso', 'false'));
export const num = (value) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
export const percent = (value) => `${(value * 100).toLocaleString(locale, { maximumFractionDigits: value < 0.001 ? 4 : 1 })}%`;

/** `snapshot()` devolve a cena e as variáveis do momento; cada `add` guarda uma cópia. */
function recorder(snapshot) {
  const steps = [];
  const output = [];
  const add = (line, title, description, tone = 'neutral', marks = {}) => {
    const { scene, variables } = snapshot();
    steps.push({
      line, title, description, tone, variables: structuredClone(variables), output: [...output], scene: structuredClone({ ...scene, marks }),
    });
  };
  return { steps, output, add };
}

// ---------------------------------------------------------------------------
// Construção das representações, aresta por aresta
// ---------------------------------------------------------------------------

function matrixSteps(entry) {
  const { vertices, directed } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const weighted = isWeighted(edges);
  const { L } = matrixProgram(weighted);
  const n = vertices.length;
  const state = { created: false, cells: {}, done: [], degrees: false };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));

  add(L.call, tr('Chamada', 'Call'), tr(`Vamos montar a matriz de adjacência do grafo ${directed ? 'dirigido' : 'não dirigido'} com V = ${set(vertices)}.`, `We will build the adjacency matrix of the ${directed ? 'directed' : 'undirected'} graph with V = ${set(vertices)}.`), 'reading');
  vars.n = n;
  add(L.n, `n = ${n}`, tr('A matriz tem uma linha e uma coluna para cada vértice.', 'The matrix has one row and one column per vertex.'), 'update', { allVertices: true });
  state.created = true;
  add(L.init, tr(`Matriz ${n} × ${n}`, `${n} × ${n} matrix`), weighted
    ? tr(`São ${n * n} células. O marcador "–" indica ausência de aresta, porque zero pode ser um peso válido.`, `There are ${n * n} cells. The "–" marker means there is no edge, because zero can be a valid weight.`)
    : tr(`São ${n * n} células, todas com zero: nenhuma conexão registrada ainda.`, `There are ${n * n} cells, all zero: no connection recorded yet.`), 'update');

  edges.forEach((edge, index) => {
    const [u, v, w] = edge;
    const value = weighted ? w ?? 1 : 1;
    vars.u = u;
    vars.v = v;
    add(L.for, `${directed ? tr('Arco', 'Arc') : tr('Aresta', 'Edge')} ${pairText(edge, directed)}`, tr(`Aresta ${index + 1} de ${edges.length}. Linha = origem, coluna = destino.`, `Edge ${index + 1} of ${edges.length}. Row = tail, column = head.`), 'reading', { edge: index });
    state.cells[`${u}:${v}`] = value;
    add(L.set, `M[${u}][${v}] = ${value}`, tr(`Registramos a ligação de ${u} para ${v}.`, `We record the connection from ${u} to ${v}.`), 'update', { edge: index, cell: [u, v] });
    add(L.if, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
      ? tr(`A condição é falsa: o arco não garante a volta, então M[${v}][${u}] não muda.`, `The condition is false: the arc does not guarantee the way back, so M[${v}][${u}] does not change.`)
      : tr('A condição é verdadeira: a aresta vale nos dois sentidos.', 'The condition is true: the edge works both ways.'), 'comparison', { edge: index, cell: [u, v] });
    if (!directed) {
      state.cells[`${v}:${u}`] = value;
      add(L.back, `M[${v}][${u}] = ${value}`, tr('A célula simétrica recebe o mesmo valor.', 'The mirrored cell gets the same value.'), 'update', { edge: index, cell: [v, u] });
    }
    state.done.push(index);
  });
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim das arestas', 'No more edges'), tr('Todas as arestas foram registradas.', 'Every edge has been recorded.'), 'reading');
  state.degrees = true;
  output.push(tr(`matriz ${n} × ${n} com ${Object.keys(state.cells).length} células preenchidas`, `${n} × ${n} matrix with ${Object.keys(state.cells).length} filled cells`));
  add(L.ret, tr('Matriz pronta', 'Matrix ready'), directed
    ? tr('Somar a linha dá o grau de saída; somar a coluna, o de entrada. A matriz não precisa ser simétrica.', 'Adding a row gives the out-degree; adding a column gives the in-degree. The matrix does not have to be symmetric.')
    : tr(`A matriz é simétrica (M[u][v] = M[v][u]) e somar a linha dá o grau. Cada uma das ${edges.length} arestas ocupa duas células.`, `The matrix is symmetric (M[u][v] = M[v][u]) and adding a row gives the degree. Each of the ${edges.length} edges takes two cells.`), 'success');
  return steps;
}

function listSteps(entry) {
  const { vertices, directed } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const weighted = isWeighted(edges);
  const { L } = listProgram(weighted);
  const state = { lists: {}, done: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const listText = (v) => brackets(state.lists[v].map((item) => item.to));

  add(L.call, tr('Chamada', 'Call'), tr(`Vamos montar as listas de adjacência do grafo ${directed ? 'dirigido' : 'não dirigido'} com V = ${set(vertices)}.`, `We will build the adjacency lists of the ${directed ? 'directed' : 'undirected'} graph with V = ${set(vertices)}.`), 'reading');
  for (const x of vertices) {
    vars.x = x;
    add(L.forV, tr(`Vértice ${x}`, `Vertex ${x}`), tr('Cada vértice ganha a sua própria lista.', 'Each vertex gets its own list.'), 'reading', { vertex: x });
    state.lists[x] = [];
    add(L.init, `adj[${x}] = []`, tr(`A lista de ${x} começa vazia. Vértices sem vizinhos continuam assim.`, `The list of ${x} starts empty. Vertices with no neighbors stay that way.`), 'update', { vertex: x, list: x });
  }
  delete vars.x;
  add(L.forV, tr('Fim dos vértices', 'No more vertices'), tr('Uma lista vazia para cada vértice.', 'One empty list per vertex.'), 'reading');

  edges.forEach((edge, index) => {
    const [u, v, w] = edge;
    vars.u = u;
    vars.v = v;
    add(L.for, `${directed ? tr('Arco', 'Arc') : tr('Aresta', 'Edge')} ${pairText(edge, directed)}`, tr(`Aresta ${index + 1} de ${edges.length}.`, `Edge ${index + 1} of ${edges.length}.`), 'reading', { edge: index });
    state.lists[u].push({ to: v, w });
    add(L.set, `adj[${u}] = ${listText(u)}`, tr(`${v} entra no fim da lista de ${u}.`, `${v} is appended to the list of ${u}.`), 'update', { edge: index, list: u, item: state.lists[u].length - 1 });
    add(L.if, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
      ? tr('A condição é falsa: guardamos apenas o destino de saída.', 'The condition is false: we only store the outgoing destination.')
      : tr('A condição é verdadeira: cada extremo entra na lista do outro.', 'The condition is true: each end goes into the list of the other.'), 'comparison', { edge: index, list: u, item: state.lists[u].length - 1 });
    if (!directed) {
      state.lists[v].push({ to: u, w });
      add(L.back, `adj[${v}] = ${listText(v)}`, tr(`${u} entra no fim da lista de ${v}.`, `${u} is appended to the list of ${v}.`), 'update', { edge: index, list: v, item: state.lists[v].length - 1 });
    }
    state.done.push(index);
  });
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim das arestas', 'No more edges'), tr('Todas as arestas foram registradas.', 'Every edge has been recorded.'), 'reading');
  const entries = Object.values(state.lists).reduce((total, list) => total + list.length, 0);
  output.push(tr(`${vertices.length} listas e ${entries} destinos`, `${vertices.length} lists and ${entries} entries`));
  add(L.ret, tr('Listas prontas', 'Lists ready'), directed
    ? tr(`${vertices.length} listas e ${entries} destinos, um por arco: memória O(V + E).`, `${vertices.length} lists and ${entries} entries, one per arc: O(V + E) memory.`)
    : tr(`${vertices.length} listas e ${entries} destinos, dois por aresta. A memória continua O(V + E).`, `${vertices.length} lists and ${entries} entries, two per edge. Memory is still O(V + E).`), 'success');
  return steps;
}

function edgeListSteps(entry) {
  const { directed } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const weighted = isWeighted(edges);
  const { L } = edgeListProgram(weighted);
  const state = { records: [], done: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));

  add(L.call, tr('Chamada', 'Call'), tr('Vamos guardar diretamente os pares de vértices conectados.', 'We will store the connected vertex pairs directly.'), 'reading');
  add(L.init, 'L = []', tr('A lista de arestas começa vazia.', 'The edge list starts empty.'), 'update');
  edges.forEach((edge, index) => {
    const [u, v, w] = edge;
    vars.u = u;
    vars.v = v;
    add(L.for, `${directed ? tr('Arco', 'Arc') : tr('Aresta', 'Edge')} ${pairText(edge, directed)}`, tr(`Aresta ${index + 1} de ${edges.length}.`, `Edge ${index + 1} of ${edges.length}.`), 'reading', { edge: index });
    state.records.push([u, v, w]);
    state.done.push(index);
    add(L.set, tr(`Registro ${index + 1}`, `Record ${index + 1}`), directed
      ? tr(`Um registro por arco: a ordem diz que ${u} é a origem e ${v} o destino.`, `One record per arc: the order says ${u} is the tail and ${v} the head.`)
      : tr(`Um registro por aresta, mesmo sem direção: {${u}, ${v}} e {${v}, ${u}} são a mesma aresta, sem duplicar.`, `One record per edge, even without direction: {${u}, ${v}} and {${v}, ${u}} are the same edge, not duplicated.`), 'update', { edge: index, record: index });
  });
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim das arestas', 'No more edges'), tr('Todas as arestas foram registradas.', 'Every edge has been recorded.'), 'reading');
  output.push(tr(`${state.records.length} registros`, `${state.records.length} records`));
  add(L.ret, tr('Lista pronta', 'List ready'), tr(`${state.records.length} registros, memória O(E). Um vértice isolado não aparece em nenhum registro: V precisa ser guardado à parte.`, `${state.records.length} records, O(E) memory. An isolated vertex appears in no record: V has to be stored separately.`), 'success');
  return steps;
}

function incidenceSteps(entry) {
  const { vertices, directed } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const { L } = INCIDENCE;
  const state = { created: false, cells: {}, done: [], sums: false };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const n = vertices.length;
  const m = edges.length;

  add(L.call, tr('Chamada', 'Call'), tr('Na matriz de incidência, as linhas são vértices e as colunas são arestas.', 'In the incidence matrix, rows are vertices and columns are edges.'), 'reading');
  state.created = true;
  add(L.init, tr(`Matriz ${n} × ${m}`, `${n} × ${m} matrix`), tr(`São ${n * m} células: memória O(V × E).`, `There are ${n * m} cells: O(V × E) memory.`), 'update');
  edges.forEach((edge, index) => {
    const [u, v] = edge;
    const j = index + 1;
    delete vars.u;
    delete vars.v;
    vars.j = j;
    add(L.for, tr(`Coluna e${j}`, `Column e${j}`), tr('Cada coluna descreve uma aresta.', 'Each column describes one edge.'), 'reading', { edge: index, column: index });
    vars.u = u;
    vars.v = v;
    add(L.get, `e${j} = ${pairText(edge, directed)}`, directed
      ? tr(`O arco sai de ${u} e chega em ${v}.`, `The arc leaves ${u} and arrives at ${v}.`)
      : tr(`A aresta liga ${u} e ${v}.`, `The edge joins ${u} and ${v}.`), 'reading', { edge: index, column: index });
    add(L.if, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
      ? tr('A condição é verdadeira: usamos −1 na origem e +1 no destino.', 'The condition is true: we use −1 at the tail and +1 at the head.')
      : tr('A condição é falsa: marcamos 1 nos dois extremos.', 'The condition is false: we mark 1 at both ends.'), 'comparison', { edge: index, column: index });
    const writes = directed ? [[u, -1, L.out], [v, 1, L.in]] : [[u, 1, L.one], [v, 1, L.two]];
    for (const [x, value, line] of writes) {
      state.cells[`${x}:${index}`] = value;
      const shown = directed ? (value > 0 ? '+1' : '−1') : '1';
      add(line, `B[${x}][e${j}] = ${shown}`, directed
        ? (value < 0 ? tr(`${x} é a origem do arco.`, `${x} is the tail of the arc.`) : tr(`${x} é o destino: a coluna agora soma zero.`, `${x} is the head: the column now adds up to zero.`))
        : tr(`${x} é um dos extremos.`, `${x} is one of the ends.`), 'update', { edge: index, column: index, cell: [x, index] });
    }
    state.done.push(index);
  });
  delete vars.j;
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim das colunas', 'No more columns'), tr('Todas as arestas têm a sua coluna.', 'Every edge has its column.'), 'reading');
  state.sums = true;
  output.push(tr(`matriz ${n} × ${m}`, `${n} × ${m} matrix`));
  add(L.ret, tr('Matriz de incidência pronta', 'Incidence matrix ready'), directed
    ? tr('A soma de cada linha é o grau de entrada menos o grau de saída. Isso descreve graus, não o saldo de um fluxo.', 'The sum of each row is the in-degree minus the out-degree. That describes degrees, not the balance of a flow.')
    : tr('A soma de cada linha é o grau do vértice, e cada coluna soma 2.', 'The sum of each row is the degree of the vertex, and each column adds up to 2.'), 'success');
  return steps;
}

// ---------------------------------------------------------------------------
// Consultas nas três estruturas
// ---------------------------------------------------------------------------

/** O custo da mesma consulta nas três estruturas, para o passo final. */
function compareCost(entry, kind) {
  const { vertices, directed, u } = entry;
  const m = uniqueEdges(entry.edges, directed).length;
  const d = adjacency(entry, directed)[u].length;
  return kind === 'exists'
    ? tr(`Neste grafo: a matriz olha 1 célula, a lista até ${d} vizinho(s) e a lista de arestas até ${m} registros.`, `In this graph: the matrix looks at 1 cell, the list at up to ${d} neighbor(s) and the edge list at up to ${m} records.`)
    : tr(`Neste grafo: a matriz percorre ${vertices.length} células, a lista ${d} vizinho(s) e a lista de arestas ${m} registros.`, `In this graph: the matrix goes through ${vertices.length} cells, the list ${d} neighbor(s) and the edge list ${m} records.`);
}

function existsSteps(entry) {
  const {
    directed, structure, u, v,
  } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const weighted = isWeighted(edges);
  const { L } = existsProgram(structure, directed, weighted);
  const state = { seen: [], found: null };
  const vars = { u, v };
  const examined = () => tr('examinadas', 'examined');
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const finish = (line, value, description) => {
    state.found = value;
    output.push(`${tr('existeAresta', 'hasEdge')}(${u}, ${v}) = ${bool(value)}`);
    add(line, value ? tr('A aresta existe', 'The edge exists') : tr('A aresta não existe', 'The edge does not exist'), `${description} ${compareCost(entry, 'exists')}`, value ? 'success' : 'error', {});
  };

  add(L.call, tr(`existeAresta(${u}, ${v})`, `hasEdge(${u}, ${v})`), tr(`Há ligação de ${u} para ${v}?`, `Is there a connection from ${u} to ${v}?`), 'reading', { pair: [u, v] });

  if (structure === 'matriz') {
    const value = matrixCells(entry, directed)[`${u}:${v}`];
    state.seen.push(`${u}:${v}`);
    vars[examined()] = 1;
    finish(L.ret, value !== undefined, tr(`Uma única célula responde: M[${u}][${v}] = ${value ?? (weighted ? '"–"' : 0)}. Custo O(1).`, `A single cell answers it: M[${u}][${v}] = ${value ?? (weighted ? '"–"' : 0)}. Cost O(1).`));
    return steps;
  }

  const list = structure === 'lista' ? adjacency(entry, directed)[u] : edges;
  vars[examined()] = 0;
  for (let i = 0; i < list.length; i += 1) {
    let match;
    let text;
    if (structure === 'lista') {
      vars.w = list[i].to;
      match = list[i].to === v;
      text = `w = ${list[i].to}`;
    } else {
      const [a, b] = list[i];
      vars.a = a;
      vars.b = b;
      match = (a === u && b === v) || (!directed && a === v && b === u);
      text = pairText(list[i], directed);
    }
    vars[examined()] = i + 1;
    state.seen.push(i);
    add(L.for, text, structure === 'lista'
      ? tr(`Próximo vizinho na lista de ${u}.`, `Next neighbor in the list of ${u}.`)
      : tr(`Registro ${i + 1} de ${list.length}.`, `Record ${i + 1} of ${list.length}.`), 'reading', { at: i });
    add(L.if, match ? tr('Encontrou', 'Found it') : tr('Não é este', 'Not this one'), match
      ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa: seguimos para o próximo.', 'The condition is false: we move to the next one.'), 'comparison', { at: i });
    if (match) {
      finish(L.yes, true, structure === 'lista'
        ? tr(`Bastou examinar ${i + 1} da(s) ${list.length} posição(ões) da lista de ${u}: custo O(grau de saída de ${u}).`, `Examining ${i + 1} of the ${list.length} position(s) in the list of ${u} was enough: cost O(out-degree of ${u}).`)
        : tr(`Foram examinados ${i + 1} de ${list.length} registros: custo O(E).`, `${i + 1} of ${list.length} records were examined: cost O(E).`));
      return steps;
    }
  }
  delete vars.w;
  delete vars.a;
  delete vars.b;
  add(L.for, tr('Fim da busca', 'End of the search'), structure === 'lista'
    ? tr(`A lista de ${u} acabou.`, `The list of ${u} is over.`) : tr('Os registros acabaram.', 'There are no more records.'), 'reading');
  finish(L.no, false, structure === 'lista'
    ? tr(`Percorremos os ${list.length} vizinho(s) de ${u} sem achar ${v}.`, `We went through the ${list.length} neighbor(s) of ${u} without finding ${v}.`)
    : tr(`Foi preciso examinar todos os ${list.length} registros.`, `All ${list.length} records had to be examined.`));
  return steps;
}

function neighborsSteps(entry) {
  const {
    vertices, directed, structure, u,
  } = entry;
  const edges = uniqueEdges(entry.edges, directed);
  const weighted = isWeighted(edges);
  const { L } = neighborsProgram(structure, directed, weighted);
  const state = { seen: [], result: null };
  const vars = { u };
  const examined = () => tr('examinadas', 'examined');
  const { steps, output, add } = recorder(() => ({ scene: state, variables: { ...vars, ...(state.result ? { R: brackets(state.result) } : {}) } }));

  add(L.call, tr(`vizinhos(${u})`, `neighbors(${u})`), directed
    ? tr(`Para quais vértices há um arco saindo de ${u}?`, `To which vertices is there an arc leaving ${u}?`)
    : tr(`Quais vértices são adjacentes a ${u}?`, `Which vertices are adjacent to ${u}?`), 'reading', { vertex: u });
  state.result = [];
  vars[examined()] = 0;
  add(L.init, 'R = []', tr('A resposta começa vazia.', 'The answer starts empty.'), 'update', { vertex: u });

  const keep = (line, x, marks) => {
    state.result.push(x);
    add(line, `R = ${brackets(state.result)}`, tr(`${x} é vizinho de ${u}.`, `${x} is a neighbor of ${u}.`), 'update', { ...marks, found: x });
  };

  if (structure === 'matriz') {
    const cells = matrixCells(entry, directed);
    vertices.forEach((x, i) => {
      vars.v = x;
      vars[examined()] = i + 1;
      state.seen.push(`${u}:${x}`);
      const yes = cells[`${u}:${x}`] !== undefined;
      add(L.for, `v = ${x}`, tr(`Coluna ${x} da linha ${u}.`, `Column ${x} of row ${u}.`), 'reading', { cell: [u, x] });
      add(L.if, yes ? tr(`${u} liga em ${x}`, `${u} connects to ${x}`) : tr(`${u} não liga em ${x}`, `${u} does not connect to ${x}`), yes
        ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa.', 'The condition is false.'), 'comparison', { cell: [u, x] });
      if (yes) keep(L.add, x, { cell: [u, x] });
    });
    delete vars.v;
    add(L.for, tr('Fim da linha', 'End of the row'), tr('A linha inteira foi percorrida.', 'The whole row has been scanned.'), 'reading');
  } else if (structure === 'lista') {
    adjacency(entry, directed)[u].forEach(({ to }, i) => {
      vars.w = to;
      vars[examined()] = i + 1;
      state.seen.push(i);
      add(L.for, `w = ${to}`, tr(`Próximo vizinho na lista de ${u}.`, `Next neighbor in the list of ${u}.`), 'reading', { at: i });
      keep(L.add, to, { at: i });
    });
    delete vars.w;
    add(L.for, tr('Fim da lista', 'End of the list'), tr(`A lista de ${u} acabou.`, `The list of ${u} is over.`), 'reading');
  } else {
    edges.forEach((edge, i) => {
      const [a, b] = edge;
      vars.a = a;
      vars.b = b;
      vars[examined()] = i + 1;
      state.seen.push(i);
      add(L.for, pairText(edge, directed), tr(`Registro ${i + 1} de ${edges.length}.`, `Record ${i + 1} of ${edges.length}.`), 'reading', { at: i });
      add(L.if, a === u ? `a = ${u}` : `a ≠ ${u}`, a === u ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa.', 'The condition is false.'), 'comparison', { at: i });
      if (a === u) keep(L.add, b, { at: i });
      else if (!directed) {
        add(L.elif, b === u ? `b = ${u}` : `b ≠ ${u}`, b === u ? tr('A condição é verdadeira: sem direção, o outro extremo também vale.', 'The condition is true: without direction, the other end counts too.') : tr('A condição é falsa.', 'The condition is false.'), 'comparison', { at: i });
        if (b === u) keep(L.addA, a, { at: i });
      }
    });
    delete vars.a;
    delete vars.b;
    add(L.for, tr('Fim dos registros', 'No more records'), tr('Todos os registros foram examinados.', 'Every record has been examined.'), 'reading');
  }

  output.push(`${tr('vizinhos', 'neighbors')}(${u}) = ${brackets(state.result)}`);
  add(L.ret, brackets(state.result), compareCost(entry, 'neighbors'), 'success', { done: true });
  return steps;
}

// ---------------------------------------------------------------------------
// Inserção e remoção na lista de adjacência
// ---------------------------------------------------------------------------

function start(entry, program) {
  const { directed, u, v } = entry;
  const lists = Object.fromEntries(Object.entries(adjacency(entry, directed)).map(([x, list]) => [x, list.map((item) => ({ to: item.to }))]));
  const state = { lists, added: [], removed: [] };
  const vars = { u, v };
  const recorded = recorder(() => ({ scene: state, variables: vars }));
  return {
    ...recorded, state, vars, L: program.L, listText: (x) => brackets(state.lists[x].map((item) => item.to)),
  };
}

/** A validação é igual nas duas operações; devolve `false` quando a execução para nela. */
function validate({ vertices, u, v }, { add, output, L }) {
  const bad = [u, v].find((x) => !vertices.includes(x));
  add(L.valid, tr('Validar u e v', 'Validate u and v'), bad
    ? tr(`A condição é verdadeira: ${bad} não está em V = ${set(vertices)}.`, `The condition is true: ${bad} is not in V = ${set(vertices)}.`)
    : tr('A condição é falsa: os dois vértices existem.', 'The condition is false: both vertices exist.'), bad ? 'error' : 'comparison', { pair: [u, v] });
  if (!bad) return true;
  output.push(tr(`erro: vértice inválido ${bad}`, `error: invalid vertex ${bad}`));
  add(L.invalid, tr('Vértice inválido', 'Invalid vertex'), tr('O método lança a exceção e a estrutura não muda.', 'The method throws and the structure does not change.'), 'error');
  return false;
}

function insertSteps(entry) {
  const { directed, u, v } = entry;
  const run = start(entry, INSERT);
  const {
    steps, output, add, state, vars, L, listText,
  } = run;

  add(L.call, tr(`adicionarAresta(${u}, ${v})`, `addEdge(${u}, ${v})`), tr(`Vamos inserir ${pairText([u, v], directed)} no grafo ${directed ? 'dirigido' : 'não dirigido'}.`, `We will insert ${pairText([u, v], directed)} into the ${directed ? 'directed' : 'undirected'} graph.`), 'reading', { pair: [u, v] });
  if (!validate(entry, run)) return steps;
  add(L.loop, u === v ? tr('É um laço', 'It is a self-loop') : tr('Não é laço', 'Not a self-loop'), u === v
    ? tr('A condição é verdadeira: o grafo simples não aceita laços.', 'The condition is true: a simple graph does not accept self-loops.')
    : tr('A condição é falsa.', 'The condition is false.'), u === v ? 'error' : 'comparison', { vertex: u });
  if (u === v) {
    output.push(tr('erro: laço não permitido', 'error: self-loop not allowed'));
    add(L.loopThrow, tr('Laço não permitido', 'Self-loop not allowed'), tr('O método lança a exceção e a estrutura não muda.', 'The method throws and the structure does not change.'), 'error', { vertex: u });
    return steps;
  }
  const at = state.lists[u].findIndex((item) => item.to === v);
  const degree = state.lists[u].length;
  add(L.dup, at >= 0 ? tr('A aresta já existe', 'The edge already exists') : tr('Ainda não existe', 'Not there yet'), at >= 0
    ? tr(`A condição é verdadeira: ${v} já está em adj[${u}] = ${listText(u)}.`, `The condition is true: ${v} is already in adj[${u}] = ${listText(u)}.`)
    : tr(`A condição é falsa: ${v} não está em adj[${u}] = ${listText(u)}. A verificação percorre a lista: O(${degree}) comparações.`, `The condition is false: ${v} is not in adj[${u}] = ${listText(u)}. The check scans the list: O(${degree}) comparisons.`), 'comparison', { list: u, item: at >= 0 ? at : undefined, pair: [u, v] });
  if (at >= 0) {
    output.push(tr('aresta duplicada ignorada', 'duplicate edge ignored'));
    add(L.dupRet, tr('Duplicata ignorada', 'Duplicate ignored'), tr('Nada é inserido: o grafo continua simples.', 'Nothing is inserted: the graph stays simple.'), 'warning', { list: u, item: at });
    return steps;
  }
  state.lists[u].push({ to: v });
  state.added.push([u, v]);
  add(L.set, `adj[${u}] = ${listText(u)}`, tr('A inserção no fim da lista custa O(1) amortizado.', 'Appending to the list costs O(1) amortized.'), 'update', { list: u, item: state.lists[u].length - 1 });
  add(L.if, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
    ? tr('A condição é falsa: só o arco de ida é guardado.', 'The condition is false: only the forward arc is stored.')
    : tr('A condição é verdadeira: falta o sentido inverso.', 'The condition is true: the reverse direction is still missing.'), 'comparison', { list: u, item: state.lists[u].length - 1 });
  if (!directed) {
    state.lists[v].push({ to: u });
    add(L.back, `adj[${v}] = ${listText(v)}`, tr(`Agora ${u} também aparece na lista de ${v}.`, `Now ${u} also appears in the list of ${v}.`), 'update', { list: v, item: state.lists[v].length - 1 });
  }
  output.push(tr(`aresta ${pairText([u, v], directed)} inserida`, `edge ${pairText([u, v], directed)} inserted`));
  add(L.end, tr('Aresta inserida', 'Edge inserted'), tr(`adj[${u}] = ${listText(u)}${directed ? '' : ` e adj[${v}] = ${listText(v)}`}.`, `adj[${u}] = ${listText(u)}${directed ? '' : ` and adj[${v}] = ${listText(v)}`}.`), 'success');
  return steps;
}

function removeSteps(entry) {
  const { directed, u, v } = entry;
  const run = start(entry, REMOVE);
  const {
    steps, output, add, state, vars, L, listText,
  } = run;
  const exists = () => Boolean(state.lists[u]?.some((item) => item.to === v));

  add(L.call, tr(`removerAresta(${u}, ${v})`, `removeEdge(${u}, ${v})`), tr(`Vamos remover ${pairText([u, v], directed)} do grafo ${directed ? 'dirigido' : 'não dirigido'}. Antes: existeAresta(${u}, ${v}) = ${bool(exists())}.`, `We will remove ${pairText([u, v], directed)} from the ${directed ? 'directed' : 'undirected'} graph. Before: hasEdge(${u}, ${v}) = ${bool(exists())}.`), 'reading', { pair: [u, v] });
  if (!validate(entry, run)) return steps;

  let removed = false;
  const scan = (from, x, line) => {
    add(line, `${tr('remover', 'remove')}(adj[${from}], ${x})`, tr(`Procurar ${x} na lista de ${from}.`, `Look for ${x} in the list of ${from}.`), 'reading', { list: from });
    vars.x = x;
    add(L.fn, `${tr('lista', 'list')} = adj[${from}]`, tr(`lista é adj[${from}] = ${listText(from)} e x = ${x}.`, `list is adj[${from}] = ${listText(from)} and x = ${x}.`), 'reading', { list: from });
    for (let i = 0; i < state.lists[from].length; i += 1) {
      const { to } = state.lists[from][i];
      vars.i = i;
      add(L.for, `i = ${i}`, tr(`Posição ${i} de adj[${from}].`, `Position ${i} of adj[${from}].`), 'reading', { list: from, item: i });
      add(L.eq, to === x ? tr('Encontrou', 'Found it') : tr('Não é este', 'Not this one'), to === x
        ? tr(`A condição é verdadeira: ${to} = ${x}.`, `The condition is true: ${to} = ${x}.`)
        : tr(`A condição é falsa: ${to} ≠ ${x}.`, `The condition is false: ${to} ≠ ${x}.`), 'comparison', { list: from, item: i });
      if (to !== x) continue;
      state.lists[from].splice(i, 1);
      state.removed.push([from, x]);
      removed = true;
      add(L.del, `adj[${from}] = ${listText(from)}`, tr(`${x} é retirado pelo valor, não pela posição de número ${x}. Os elementos seguintes andam uma casa.`, `${x} is removed by value, not as the position numbered ${x}. The following elements shift by one.`), 'warning', { list: from });
      add(L.out, tr('Fim de remover', 'Done removing'), tr('Voltamos para quem chamou.', 'We go back to the caller.'), 'reading', { list: from });
      delete vars.i;
      delete vars.x;
      return;
    }
    delete vars.i;
    add(L.for, tr('Fim da lista', 'End of the list'), tr(`${x} não está em adj[${from}]: nada a remover.`, `${x} is not in adj[${from}]: nothing to remove.`), 'reading', { list: from });
    delete vars.x;
  };

  scan(u, v, L.set);
  add(L.if, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
    ? tr('A condição é falsa: não há registro inverso a apagar.', 'The condition is false: there is no reverse record to delete.')
    : tr('A condição é verdadeira: é preciso apagar também o registro inverso.', 'The condition is true: the reverse record has to be deleted too.'), 'comparison', { pair: [u, v] });
  if (!directed) scan(v, u, L.back);
  output.push(removed
    ? tr(`aresta ${pairText([u, v], directed)} removida`, `edge ${pairText([u, v], directed)} removed`)
    : tr('nada foi removido', 'nothing was removed'));
  add(L.end, removed ? tr('Aresta removida', 'Edge removed') : tr('Nada a remover', 'Nothing to remove'), tr(`Depois: existeAresta(${u}, ${v}) = ${bool(exists())}. O custo é O(grau(${u})${directed ? '' : ` + grau(${v})`}).`, `After: hasEdge(${u}, ${v}) = ${bool(exists())}. The cost is O(degree(${u})${directed ? '' : ` + degree(${v})`}).`), removed ? 'success' : 'warning');
  return steps;
}

// ---------------------------------------------------------------------------
// Memória e densidade
// ---------------------------------------------------------------------------

function costsSteps({ V, E, directed }) {
  const { L } = COSTS;
  const state = {
    maximum: null, density: null, matrix: null, entries: null, list: null, edges: null, average: null,
  };
  const vars = { V, E };
  const names = {
    maximum: () => tr('maximo', 'maximum'),
    density: () => tr('densidade', 'density'),
    matrix: () => tr('celulasMatriz', 'matrixCells'),
    entries: () => tr('destinos', 'entries'),
    list: () => tr('posicoesLista', 'listSlots'),
    edges: () => tr('registrosArestas', 'edgeRecords'),
    average: () => tr('mediaVizinhos', 'averageNeighbors'),
  };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const put = (line, key, value, description) => {
    state[key] = value;
    const shown = key === 'density' ? percent(value) : num(value);
    vars[names[key]()] = shown;
    add(line, `${names[key]()} = ${shown}`, description, 'update', { key });
  };
  const test = (line) => add(line, directed ? tr('O grafo é dirigido', 'The graph is directed') : tr('O grafo não é dirigido', 'The graph is undirected'), directed
    ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa.', 'The condition is false.'), 'comparison');

  add(L.call, tr('Chamada', 'Call'), tr(`Um grafo ${directed ? 'dirigido' : 'não dirigido'} com ${num(V)} vértices e ${num(E)} arestas.`, `A ${directed ? 'directed' : 'undirected'} graph with ${num(V)} vertices and ${num(E)} edges.`), 'reading');
  test(L.if1);
  put(directed ? L.maxD : L.maxU, 'maximum', maxEdges(V, directed), directed
    ? tr('Sem laços, cada vértice pode apontar para os outros V − 1.', 'Without self-loops, each vertex can point to the other V − 1.')
    : tr('Sem direção, cada par de vértices conta uma vez só.', 'Without direction, each pair of vertices counts only once.'));
  put(L.dens, 'density', E / state.maximum, tr('Densidade é a fração das arestas possíveis que existem. Não há um limite universal entre esparso e denso.', 'Density is the fraction of possible edges that exist. There is no universal threshold between sparse and dense.'));
  put(L.matrix, 'matrix', V * V, tr('A matriz reserva uma célula para cada par, exista a aresta ou não: O(V²).', 'The matrix reserves a cell for every pair, whether the edge exists or not: O(V²).'));
  test(L.if2);
  put(directed ? L.entD : L.entU, 'entries', directed ? E : 2 * E, directed
    ? tr('Cada arco aparece uma vez, na lista da origem.', 'Each arc appears once, in the list of its tail.')
    : tr('Cada aresta aparece nas listas dos dois extremos.', 'Each edge appears in the lists of both ends.'));
  put(L.list, 'list', V + state.entries, tr('Uma lista por vértice mais os destinos guardados: O(V + E).', 'One list per vertex plus the stored entries: O(V + E).'));
  put(L.edges, 'edges', E, tr('Um registro por aresta: O(E), supondo V conhecido.', 'One record per edge: O(E), assuming V is known.'));
  put(L.avg, 'average', state.entries / V, tr('Média de destinos por vértice. Não significa que todo vértice tenha exatamente essa quantidade.', 'Average number of entries per vertex. It does not mean every vertex has exactly that many.'));
  output.push(tr(`matriz ${num(state.matrix)} · lista ${num(state.list)} · arestas ${num(state.edges)}`, `matrix ${num(state.matrix)} · list ${num(state.list)} · edges ${num(state.edges)}`));
  add(L.ret, tr('Comparação pronta', 'Comparison ready'), tr('São contagens de posições, não de bytes. Para consultar vizinhos em um grafo esparso, a lista de adjacência é a escolha natural; para testar pares em um grafo denso, a matriz pode compensar.', 'These are counts of slots, not bytes. To query neighbors in a sparse graph, the adjacency list is the natural choice; to test pairs in a dense graph, the matrix can pay off.'), 'success');
  return steps;
}

export const BUILDERS = {
  matriz: matrixSteps,
  lista: listSteps,
  arestas: edgeListSteps,
  incidencia: incidenceSteps,
  consultar: existsSteps,
  vizinhos: neighborsSteps,
  inserir: insertSteps,
  remover: removeSteps,
  memoria: costsSteps,
};
