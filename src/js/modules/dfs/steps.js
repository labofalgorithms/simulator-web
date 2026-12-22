import { edgeText } from '../graph-basics/graph.js';
import { bfs, edgeIndex, pathTo } from '../bfs/model.js';
import { tr } from '../../core/i18n.js';
import { dfs, neighbors, treePath } from './model.js';
import {
  COMPARE, FOREST, ITERATIVE, LATE_MARK, ORDER, PATH, RECURSIVE,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços, o teste que os encerra, a entrada
// em cada chamada e o retorno para a linha que chamou. As telas de comparação (`summary`) são a exceção.

/** Chamadas empilhadas a partir das quais a versão com o erro é interrompida. */
export const STACK_LIMIT = 8;

const brackets = (list) => `[${list.join(', ')}]`;
const arrows = (path) => path.join(' → ');
const colorName = {
  white: tr('BRANCO', 'WHITE'), gray: tr('CINZA', 'GRAY'), black: tr('PRETO', 'BLACK'),
};
const fill = (vertices, value) => Object.fromEntries(vertices.map((v) => [v, value]));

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

/** O estado comum das buscas: cores, pais, tempos, pilha e as ordens de descoberta e de retorno. */
function newState(entry) {
  const { vertices } = entry;
  return {
    color: fill(vertices, null), parent: fill(vertices, undefined), d: fill(vertices, undefined), f: fill(vertices, undefined),
    stack: [], order: [], returns: [], ignored: [], current: null,
  };
}

const orderText = (state) => [
  tr(`Descoberta: ${state.order.join(' ')}`, `Discovery: ${state.order.join(' ')}`),
  tr(`Retorno: ${state.returns.join(' ')}`, `Return: ${state.returns.join(' ')}`),
];

/** Os passos de VISITAR(v), comuns à DFS recursiva e à varredura completa. */
function visitor(entry, { L, state, vars, add }) {
  const { edges, directed } = entry;
  const adj = neighbors(entry, directed);
  const visit = (v) => {
    state.stack.push(v);
    state.current = v;
    state.ignored = [];
    vars.v = v;
    delete vars.u;
    add(L.visit, tr(`VISITAR(${v})`, `VISIT(${v})`), tr(`A chamada de ${v} vai para o topo da pilha.`, `The call for ${v} goes to the top of the stack.`), 'reading', { vertex: v });
    state.color[v] = 'gray';
    state.order.push(v);
    add(L.gray, tr(`cor[${v}] = CINZA`, `color[${v}] = GRAY`), tr(`${v} foi descoberto e está em exploração.`, `${v} is discovered and being explored.`), 'update', { vertex: v, cell: `color:${v}` });
    vars.tempo += 1;
    add(L.tickD, tr(`tempo = ${vars.tempo}`, `time = ${vars.tempo}`), tr('O relógio avança a cada descoberta e a cada término.', 'The clock ticks at every discovery and every finish.'), 'update', { vertex: v });
    state.d[v] = vars.tempo;
    add(L.setD, `d[${v}] = ${vars.tempo}`, tr(`Instante de descoberta de ${v}.`, `Discovery time of ${v}.`), 'update', { vertex: v, cell: `d:${v}` });
    for (const u of adj[v]) {
      const edge = edgeIndex(edges, directed, v, u);
      vars.u = u;
      add(L.forAdj, tr(`Vizinho ${u} de ${v}`, `Neighbor ${u} of ${v}`), tr(`Adj[${v}] = ${brackets(adj[v])}, em ordem alfabética.`, `Adj[${v}] = ${brackets(adj[v])}, in alphabetical order.`), 'reading', { edge, look: u });
      const white = state.color[u] === 'white';
      if (!white) state.ignored.push(edgeText([v, u], directed));
      add(L.ifWhite, white ? tr(`${u} é branco`, `${u} is white`) : tr(`${u} já visitado`, `${u} already visited`), white
        ? tr(`${u} ainda não foi descoberto: a busca vai descer por ele.`, `${u} has not been discovered yet: the search goes down through it.`)
        : tr(`${u} é ${colorName[state.color[u]].toLowerCase()}: já foi descoberto e é ignorado.`, `${u} is ${colorName[state.color[u]].toLowerCase()}: already discovered, so it is ignored.`), 'comparison', { edge, look: u, cell: `color:${u}` });
      if (!white) continue;
      state.parent[u] = v;
      add(L.setParent, tr(`pai[${u}] = ${v}`, `parent[${u}] = ${v}`), tr(`A aresta ${edgeText([v, u], directed)} entra na árvore de busca.`, `The edge ${edgeText([v, u], directed)} joins the search tree.`), 'update', { edge, look: u, cell: `parent:${u}` });
      add(L.recurse, tr(`Chama VISITAR(${u})`, `Call VISIT(${u})`), tr(`A chamada de ${v} fica suspensa até a de ${u} terminar.`, `The call for ${v} is suspended until the one for ${u} finishes.`), 'update', { edge, look: u });
      visit(u);
      state.stack.pop();
      state.current = v;
      state.ignored = [];
      vars.v = v;
      vars.u = u;
      add(L.recurse, tr(`Volta para VISITAR(${v})`, `Back to VISIT(${v})`), tr(`VISITAR(${u}) terminou. ${v} continua do próximo vizinho, sem recomeçar a lista.`, `VISIT(${u}) is over. ${v} goes on from the next neighbor, without restarting the list.`), 'update', { vertex: v, edge });
    }
    delete vars.u;
    add(L.forAdj, tr(`Fim dos vizinhos de ${v}`, `No more neighbors of ${v}`), adj[v].length
      ? tr(`Todos os vizinhos de ${v} foram examinados.`, `Every neighbor of ${v} has been examined.`)
      : tr(`${v} não tem vizinhos de saída.`, `${v} has no outgoing neighbors.`), 'reading', { vertex: v });
    state.color[v] = 'black';
    state.returns.push(v);
    add(L.black, tr(`cor[${v}] = PRETO`, `color[${v}] = BLACK`), tr(`A exploração de ${v} acabou.`, `The exploration of ${v} is over.`), 'update', { vertex: v, cell: `color:${v}` });
    vars.tempo += 1;
    add(L.tickF, tr(`tempo = ${vars.tempo}`, `time = ${vars.tempo}`), tr('Mais um instante: o de término.', 'One more instant: the finishing one.'), 'update', { vertex: v });
    state.f[v] = vars.tempo;
    add(L.setF, `f[${v}] = ${vars.tempo}`, tr(`Instante de término de ${v}.`, `Finishing time of ${v}.`), 'update', { vertex: v, cell: `f:${v}` });
  };
  return visit;
}

/** cor e pai de cada vértice, uma linha por vez (e d, f na versão recursiva). */
function initSteps(entry, { L, state, vars, add }) {
  for (const v of entry.vertices) {
    vars.v = v;
    add(L.forAll, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Antes da busca, cada vértice recebe os valores iniciais.', 'Before the search, every vertex gets its initial values.'), 'reading', { vertex: v });
    state.color[v] = 'white';
    add(L.white, tr(`cor[${v}] = BRANCO`, `color[${v}] = WHITE`), tr(`${v} ainda não foi descoberto.`, `${v} has not been discovered yet.`), 'update', { vertex: v, cell: `color:${v}` });
    state.parent[v] = null;
    add(L.noParent, tr(`pai[${v}] = NULO`, `parent[${v}] = NULL`), tr('Ninguém o descobriu ainda.', 'Nobody has discovered it yet.'), 'update', { vertex: v, cell: `parent:${v}` });
    if (L.noTimes !== undefined) {
      state.d[v] = 0;
      state.f[v] = 0;
      add(L.noTimes, `d[${v}] = 0, f[${v}] = 0`, tr('Zero quer dizer "sem instante definido".', 'Zero means "no time assigned".'), 'update', { vertex: v });
    }
  }
  delete vars.v;
  add(L.forAll, tr('Fim dos vértices', 'No more vertices'), tr('Todos estão brancos.', 'All of them are white.'), 'reading');
}

function recursiveSteps(entry) {
  const { vertices, s } = entry;
  const { L } = RECURSIVE;
  const state = newState(entry);
  const vars = { origem: s };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const context = { L, state, vars, add };
  add(L.head, tr(`DFS a partir de ${s}`, `DFS starting at ${s}`), tr('A busca começa por uma única origem.', 'The search starts from a single source.'), 'reading', { vertex: s });
  initSteps(entry, context);
  vars.tempo = 0;
  add(L.time, tr('tempo = 0', 'time = 0'), tr('Um só contador para a execução inteira.', 'A single counter for the whole run.'), 'update');
  add(L.call, tr(`Chama VISITAR(${s})`, `Call VISIT(${s})`), tr('A pilha de chamadas ainda está vazia.', 'The call stack is still empty.'), 'update', { vertex: s });
  visitor(entry, context)(s);
  state.stack.pop();
  state.current = null;
  state.ignored = [];
  delete vars.v;
  add(L.call, tr(`VISITAR(${s}) terminou`, `VISIT(${s}) is over`), tr('A pilha de chamadas voltou a ficar vazia.', 'The call stack is empty again.'), 'update', { vertex: s });
  const missed = vertices.filter((v) => state.color[v] === 'white');
  output.push(...orderText(state));
  if (missed.length) output.push(tr(`Não alcançados: ${missed.join(', ')}`, `Not reached: ${missed.join(', ')}`));
  add(L.ret, tr('Busca concluída', 'Search complete'), missed.length
    ? tr(`${missed.join(', ')} continuam brancos: não há caminho a partir de ${s}.`, `${missed.join(', ')} are still white: there is no path from ${s}.`)
    : tr(`Todos os ${vertices.length} vértices foram visitados; o tempo final é 2 · ${vertices.length} = ${2 * vertices.length}. Os pais formam a árvore de busca.`, `All ${vertices.length} vertices were visited; the final time is 2 · ${vertices.length} = ${2 * vertices.length}. The parents form the search tree.`), 'success');
  return steps;
}

function forestSteps(entry) {
  const { vertices, edges, down } = entry;
  const graph = { ...entry, edges: edges.filter((_, i) => !down.includes(i)) };
  const { L } = FOREST;
  const state = { ...newState(entry), trees: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  // A busca roda só sobre os enlaces que estão no ar; o desenho continua mostrando todos.
  const indexIn = graph.edges.map((edge) => edges.indexOf(edge));
  const record = (line, title, description, tone, marks = {}) => add(line, title, description, tone, marks.edge === undefined ? marks : { ...marks, edge: indexIn[marks.edge] });
  const context = {
    L, state, vars, add: record,
  };
  add(L.head, tr('Varredura completa', 'Full scan'), down.length
    ? tr(`${down.length} enlace(s) fora do ar. A busca recomeça em cada vértice que sobrar branco.`, `${down.length} link(s) down. The search restarts at every vertex left white.`)
    : tr('A busca recomeça em cada vértice que sobrar branco.', 'The search restarts at every vertex left white.'), 'reading');
  initSteps(graph, context);
  vars.tempo = 0;
  add(L.time, tr('tempo = 0', 'time = 0'), tr('O contador continua de uma árvore para a outra.', 'The counter carries over from one tree to the next.'), 'update');
  vars['árvores'] = 0;
  add(L.trees, tr('árvores = 0', 'trees = 0'), tr('Nenhuma árvore ainda.', 'No tree yet.'), 'update');
  const visit = visitor(graph, context);
  for (const root of vertices) {
    delete vars.u;
    vars.v = root;
    add(L.roots, tr(`Vértice ${root}`, `Vertex ${root}`), tr('Os vértices são testados em ordem alfabética.', 'The vertices are tested in alphabetical order.'), 'reading', { vertex: root });
    const white = state.color[root] === 'white';
    add(L.ifRoot, white ? tr(`${root} é branco`, `${root} is white`) : tr(`${root} já visitado`, `${root} already visited`), white
      ? tr(`${root} não foi alcançado por nenhuma árvore anterior: é uma nova raiz.`, `${root} was not reached by any earlier tree: it is a new root.`)
      : tr('Já pertence a uma árvore.', 'It already belongs to a tree.'), 'comparison', { vertex: root, cell: `color:${root}` });
    if (!white) continue;
    vars['árvores'] += 1;
    const count = vars['árvores'];
    state.trees.push({ root, members: [] });
    add(L.count, tr(`árvores = ${count}`, `trees = ${count}`), tr(`Começa a árvore de raiz ${root}.`, `The tree rooted at ${root} begins.`), 'update', { vertex: root });
    add(L.call, tr(`Chama VISITAR(${root})`, `Call VISIT(${root})`), tr('A pilha de chamadas está vazia.', 'The call stack is empty.'), 'update', { vertex: root });
    const before = state.order.length;
    visit(root);
    state.stack.pop();
    state.current = null;
    state.ignored = [];
    state.trees.at(-1).members = state.order.slice(before);
    vars.v = root;
    delete vars.u;
    const { members } = state.trees.at(-1);
    add(L.call, tr(`Árvore de ${root} pronta`, `Tree of ${root} complete`), tr(`Ela reúne ${members.join(', ')}.`, `It gathers ${members.join(', ')}.`), 'success', { vertex: root });
  }
  delete vars.v;
  add(L.roots, tr('Fim dos vértices', 'No more vertices'), tr('Não sobrou vértice branco.', 'No white vertex is left.'), 'reading');
  const count = state.trees.length;
  state.trees.forEach(({ members }, i) => output.push(tr(`Árvore ${i + 1}: ${members.join(' ')}`, `Tree ${i + 1}: ${members.join(' ')}`)));
  let summary;
  if (entry.directed) summary = tr(`${count} árvore(s) na floresta. Em um grafo dirigido, as árvores dependem da ordem das raízes e não são componentes.`, `${count} tree(s) in the forest. In a directed graph the trees depend on the order of the roots and are not components.`);
  else if (count === 1) summary = tr('Uma única árvore: o grafo é conexo.', 'A single tree: the graph is connected.');
  else summary = tr(`${count} árvores: o grafo tem ${count} componentes conexas. Uma só origem não alcançaria todos os vértices.`, `${count} trees: the graph has ${count} connected components. A single source would not reach every vertex.`);
  add(L.ret, tr(`devolve ${count}`, `returns ${count}`), summary, 'success');
  return steps;
}

/** A DFS com pilha explícita e o índice do próximo vizinho de cada vértice. */
function iterativeSteps(entry) {
  const {
    vertices, edges, directed, s,
  } = entry;
  const { L } = ITERATIVE;
  const adj = neighbors(entry, directed);
  const state = { ...newState(entry), next: fill(vertices, undefined), pushes: 0, pops: 0 };
  const vars = { s };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const top = () => state.stack.at(-1);

  /** DESCOBRIR(u), chamada da linha `at`. */
  const discover = (u, at, caller) => {
    add(at, tr(`Chama DESCOBRIR(${u})`, `Call DISCOVER(${u})`), tr('As mesmas três linhas que abrem VISITAR na versão recursiva.', 'The same three lines that open VISIT in the recursive version.'), 'update', { vertex: u });
    add(L.discoverHead, tr(`DESCOBRIR(${u})`, `DISCOVER(${u})`), tr('Marca e registra a descoberta.', 'Marks it and records the discovery.'), 'reading', { vertex: u });
    state.color[u] = 'gray';
    state.order.push(u);
    add(L.gray, tr(`cor[${u}] = CINZA`, `color[${u}] = GRAY`), tr(`${u} é marcado antes de entrar na pilha.`, `${u} is marked before entering the stack.`), 'update', { vertex: u, cell: `color:${u}` });
    vars.tempo += 1;
    add(L.tickD, tr(`tempo = ${vars.tempo}`, `time = ${vars.tempo}`), tr('Mais um instante.', 'One more instant.'), 'update', { vertex: u });
    state.d[u] = vars.tempo;
    add(L.setD, `d[${u}] = ${vars.tempo}`, tr(`Instante de descoberta de ${u}.`, `Discovery time of ${u}.`), 'update', { vertex: u, cell: `d:${u}` });
    add(at, tr('Volta de DESCOBRIR', 'Back from DISCOVER'), caller, 'update', { vertex: u });
  };

  add(L.head, tr(`DFS iterativa a partir de ${s}`, `Iterative DFS starting at ${s}`), tr('A mesma busca, com a pilha escrita no próprio algoritmo.', 'The same search, with the stack written into the algorithm.'), 'reading', { vertex: s });
  for (const v of vertices) {
    state.color[v] = 'white';
    state.parent[v] = null;
    state.d[v] = 0;
    state.f[v] = 0;
  }
  add(L.init, tr('Vetores iniciais', 'Initial arrays'), tr('Todos brancos, sem pai e sem instantes.', 'All white, with no parent and no times.'), 'update');
  vertices.forEach((v) => { state.next[v] = 0; });
  add(L.next, tr('proximo = 0', 'next = 0'), tr('proximo[v] conta quantos vizinhos de v já foram lidos.', 'next[v] counts how many neighbors of v have been read.'), 'update');
  vars.tempo = 0;
  add(L.time, tr('tempo = 0', 'time = 0'), tr('Um só contador.', 'A single counter.'), 'update');
  add(L.stack, tr('Pilha vazia', 'Empty stack'), tr('LIFO: o último a entrar é o primeiro a sair.', 'LIFO: last in, first out.'), 'update');
  discover(s, L.first, tr(`${s} está descoberto; falta empilhar.`, `${s} is discovered; now push it.`));
  state.stack.push(s);
  state.pushes += 1;
  add(L.pushS, tr(`Empilha ${s}`, `Push ${s}`), tr('A origem é a base da pilha.', 'The source is the bottom of the stack.'), 'update', { vertex: s, pushed: true });

  while (state.stack.length) {
    delete vars.u;
    add(L.while, tr('A pilha não está vazia', 'The stack is not empty'), tr(`Pilha, da base ao topo: ${state.stack.join(' ')}.`, `Stack, bottom to top: ${state.stack.join(' ')}.`), 'comparison');
    const v = top();
    state.current = v;
    vars.v = v;
    add(L.top, `v = ${v}`, tr(`${v} está no topo: é a "chamada atual". Ele não sai da pilha agora.`, `${v} is on top: it is the "current call". It does not leave the stack yet.`), 'reading', { vertex: v });
    const i = state.next[v];
    const has = i < adj[v].length;
    add(L.ifNext, `${i} < ${adj[v].length} ? ${has ? tr('sim', 'yes') : tr('não', 'no')}`, has
      ? tr(`Ainda há vizinho de ${v} para ler. Adj[${v}] = ${brackets(adj[v])}.`, `${v} still has a neighbor to read. Adj[${v}] = ${brackets(adj[v])}.`)
      : tr(`Todos os vizinhos de ${v} já foram lidos.`, `Every neighbor of ${v} has been read.`), 'comparison', { vertex: v, cell: `next:${v}` });
    if (has) {
      const u = adj[v][i];
      const edge = edgeIndex(edges, directed, v, u);
      vars.u = u;
      add(L.u, `u = ${u}`, tr(`O vizinho de índice ${i} de ${v}.`, `The neighbor of ${v} at index ${i}.`), 'reading', { edge, look: u });
      state.next[v] += 1;
      add(L.advance, tr(`proximo[${v}] = ${state.next[v]}`, `next[${v}] = ${state.next[v]}`), tr(`Quando ${v} voltar ao topo, continuará daqui.`, `When ${v} is back on top, it will carry on from here.`), 'update', { edge, look: u, cell: `next:${v}` });
      const white = state.color[u] === 'white';
      if (!white) state.ignored.push(edgeText([v, u], directed));
      add(L.ifWhite, white ? tr(`${u} é branco`, `${u} is white`) : tr(`${u} já visitado`, `${u} already visited`), white
        ? tr(`${u} ainda não foi descoberto.`, `${u} has not been discovered yet.`)
        : tr(`${u} é ${colorName[state.color[u]].toLowerCase()}: é ignorado.`, `${u} is ${colorName[state.color[u]].toLowerCase()}: it is ignored.`), 'comparison', { edge, look: u, cell: `color:${u}` });
      if (!white) continue;
      state.parent[u] = v;
      add(L.setParent, tr(`pai[${u}] = ${v}`, `parent[${u}] = ${v}`), tr(`A aresta ${edgeText([v, u], directed)} entra na árvore de busca.`, `The edge ${edgeText([v, u], directed)} joins the search tree.`), 'update', { edge, look: u, cell: `parent:${u}` });
      discover(u, L.discover, tr(`${u} está descoberto; falta empilhar.`, `${u} is discovered; now push it.`));
      state.stack.push(u);
      state.pushes += 1;
      state.ignored = [];
      add(L.push, tr(`Empilha ${u}`, `Push ${u}`), tr(`Pilha: ${state.stack.join(' ')}. É o mesmo que chamar VISITAR(${u}).`, `Stack: ${state.stack.join(' ')}. It is the same as calling VISIT(${u}).`), 'update', { edge, look: u, pushed: true });
    } else {
      add(L.finishCall, tr(`Chama FINALIZAR(${v})`, `Call FINISH(${v})`), tr('Equivale às três linhas que fecham VISITAR.', 'It matches the three lines that close VISIT.'), 'update', { vertex: v });
      add(L.finishHead, tr(`FINALIZAR(${v})`, `FINISH(${v})`), tr('Encerra a exploração.', 'Closes the exploration.'), 'reading', { vertex: v });
      state.color[v] = 'black';
      state.returns.push(v);
      add(L.black, tr(`cor[${v}] = PRETO`, `color[${v}] = BLACK`), tr(`A exploração de ${v} acabou.`, `The exploration of ${v} is over.`), 'update', { vertex: v, cell: `color:${v}` });
      vars.tempo += 1;
      add(L.tickF, tr(`tempo = ${vars.tempo}`, `time = ${vars.tempo}`), tr('Mais um instante.', 'One more instant.'), 'update', { vertex: v });
      state.f[v] = vars.tempo;
      add(L.setF, `f[${v}] = ${vars.tempo}`, tr(`Instante de término de ${v}.`, `Finishing time of ${v}.`), 'update', { vertex: v, cell: `f:${v}` });
      add(L.finishCall, tr('Volta de FINALIZAR', 'Back from FINISH'), tr(`${v} está preto; falta desempilhar.`, `${v} is black; now pop it.`), 'update', { vertex: v });
      state.stack.pop();
      state.pops += 1;
      state.current = top() ?? null;
      state.ignored = [];
      add(L.pop, tr(`Desempilha ${v}`, `Pop ${v}`), state.stack.length
        ? tr(`Pilha: ${state.stack.join(' ')}. É o retorno para a chamada de ${top()}.`, `Stack: ${state.stack.join(' ')}. It is the return to the call for ${top()}.`)
        : tr('A pilha ficou vazia.', 'The stack is now empty.'), 'update', { vertex: v });
    }
  }
  delete vars.u;
  delete vars.v;
  state.current = null;
  output.push(...orderText(state));
  const same = dfs(entry, [s], directed);
  add(L.while, tr('Pilha vazia: fim', 'Empty stack: done'), tr(`${state.pushes} empilhamentos e ${state.pops} desempilhamentos. Pais, d e f são os mesmos da versão recursiva: ${same.order.join(' ')}.`, `${state.pushes} pushes and ${state.pops} pops. Parents, d and f are the same as in the recursive version: ${same.order.join(' ')}.`), 'success');
  return steps;
}

/** O caminho de s até t pelos pais deixados pela busca. */
function pathSteps(entry) {
  const {
    edges, directed, s, t,
  } = entry;
  const { L } = PATH;
  const found = dfs(entry, [s], directed);
  const reached = Boolean(found.d[t]);
  const state = {
    color: Object.fromEntries(entry.vertices.map((v) => [v, found.d[v] ? 'black' : 'white'])),
    parent: found.parent, path: null, walked: [],
  };
  const vars = { s, t };
  const { steps, output, add } = recorder(() => {
    if (state.path) vars.caminho = brackets(state.path);
    return { scene: state, variables: vars };
  });
  add(L.head, tr(`Caminho de ${s} até ${t}`, `Path from ${s} to ${t}`), tr(`A DFS a partir de ${s} já rodou e deixou os vetores cor e pai.`, `DFS from ${s} has already run and left the color and parent arrays.`), 'reading', { vertex: t });
  add(L.check, reached ? tr(`${t} não é branco`, `${t} is not white`) : tr(`${t} é branco`, `${t} is white`), reached
    ? tr(`${t} foi visitado: existe um caminho a partir de ${s}.`, `${t} was visited: there is a path from ${s}.`)
    : tr(`A busca a partir de ${s} não chegou a ${t}.`, `The search from ${s} never reached ${t}.`), reached ? 'comparison' : 'warning', { vertex: t, cell: `color:${t}` });
  if (!reached) {
    output.push(tr(`Caminho: [] (${t} é inalcançável)`, `Path: [] (${t} is unreachable)`));
    add(L.empty, tr('Lista vazia', 'Empty list'), tr(`Não há rota de ${s} até ${t}.`, `There is no route from ${s} to ${t}.`), 'warning', { vertex: t });
    return steps;
  }
  state.path = [];
  add(L.init, tr('Caminho vazio', 'Empty path'), tr('Os vértices serão anotados do destino para a origem.', 'The vertices are written down from the target back to the source.'), 'update');
  let v = t;
  vars.v = v;
  add(L.v, `v = ${t}`, tr('Começamos pelo destino.', 'We start at the target.'), 'update', { vertex: v });
  for (;;) {
    add(L.while, tr(`v = ${v} não é nulo`, `v = ${v} is not null`), tr('Continuamos subindo pela árvore.', 'We keep climbing the tree.'), 'comparison', { vertex: v });
    state.path.push(v);
    add(L.add, tr(`Anota ${v}`, `Append ${v}`), tr(`caminho = ${brackets(state.path)}`, `path = ${brackets(state.path)}`), 'update', { vertex: v, position: state.path.length - 1 });
    add(L.if, v === s ? tr(`${v} é a origem`, `${v} is the source`) : tr(`${v} não é a origem`, `${v} is not the source`), v === s
      ? tr('Chegamos à raiz.', 'We reached the root.')
      : tr('Ainda falta chegar à origem.', 'The source has not been reached yet.'), 'comparison', { vertex: v });
    if (v === s) break;
    const p = found.parent[v];
    state.walked.push(edgeIndex(edges, directed, p, v));
    v = p;
    vars.v = v;
    add(L.step, `v = ${tr('pai', 'parent')}[...] = ${v}`, tr(`Subimos uma aresta: ${v} é o pai.`, `One edge up: ${v} is the parent.`), 'update', { vertex: v, edge: state.walked.at(-1) });
  }
  add(L.break, tr('Sai do laço', 'Leave the loop'), tr('Não é preciso olhar pai[s].', 'There is no need to look at parent[s].'), 'update', { vertex: v });
  state.path.reverse();
  add(L.reverse, tr('Inverte a lista', 'Reverse the list'), tr(`Agora o caminho vai de ${s} para ${t}: ${arrows(state.path)}.`, `Now the path goes from ${s} to ${t}: ${arrows(state.path)}.`), 'update');
  const hops = state.path.length - 1;
  output.push(tr(`${arrows(state.path)} (${hops} ${hops === 1 ? 'aresta' : 'arestas'})`, `${arrows(state.path)} (${hops} ${hops === 1 ? 'edge' : 'edges'})`));
  const shortest = bfs(entry, s, directed).dist[t];
  add(L.ret, tr('Caminho pronto', 'Path ready'), hops > shortest
    ? tr(`É uma rota válida, mas não a mais curta: existe outra com ${shortest} ${shortest === 1 ? 'aresta' : 'arestas'}. A DFS não garante o menor caminho.`, `It is a valid route but not the shortest: there is one with ${shortest} ${shortest === 1 ? 'edge' : 'edges'}. DFS does not guarantee the shortest path.`)
    : tr('É uma rota válida. Aqui ela também é a mais curta, mas a DFS não garante isso.', 'It is a valid route. Here it is also the shortest, but DFS does not guarantee that.'), hops > shortest ? 'warning' : 'success');
  return steps;
}

/** O erro comum: sem a marca na descoberta, a busca volta para quem a chamou. */
function lateSteps(entry) {
  const {
    vertices, edges, directed, s,
  } = entry;
  const { L } = LATE_MARK;
  const adj = neighbors(entry, directed);
  const state = {
    color: fill(vertices, null), stack: [], calls: fill(vertices, 0), current: null,
  };
  const vars = { origem: s };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(L.head, tr(`DFS a partir de ${s}`, `DFS starting at ${s}`), tr('Versão com o erro: não há cinza.', 'The buggy version: there is no gray.'), 'reading', { vertex: s });
  for (const v of vertices) {
    vars.v = v;
    add(L.forAll, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Inicialização.', 'Initialization.'), 'reading', { vertex: v });
    state.color[v] = 'white';
    add(L.white, tr(`cor[${v}] = BRANCO`, `color[${v}] = WHITE`), tr(`${v} ainda não foi visitado.`, `${v} has not been visited yet.`), 'update', { vertex: v, cell: `color:${v}` });
  }
  delete vars.v;
  add(L.forAll, tr('Fim dos vértices', 'No more vertices'), tr('Todos estão brancos.', 'All of them are white.'), 'reading');

  let overflow = false;
  const visit = (v) => {
    state.stack.push(v);
    state.current = v;
    state.calls[v] += 1;
    vars.v = v;
    delete vars.u;
    add(L.visit, tr(`VISITAR(${v})`, `VISIT(${v})`), state.calls[v] > 1
      ? tr(`É a ${state.calls[v]}ª chamada para ${v}: ele continuava branco.`, `This is call number ${state.calls[v]} for ${v}: it was still white.`)
      : tr(`${v} entra na pilha, mas continua branco.`, `${v} goes on the stack but stays white.`), state.calls[v] > 1 ? 'warning' : 'reading', { vertex: v });
    for (const u of adj[v]) {
      const edge = edgeIndex(edges, directed, v, u);
      vars.u = u;
      add(L.forAdj, tr(`Vizinho ${u} de ${v}`, `Neighbor ${u} of ${v}`), `Adj[${v}] = ${brackets(adj[v])}`, 'reading', { edge, look: u });
      const white = state.color[u] === 'white';
      const waiting = white && state.stack.includes(u);
      let why = tr(`${u} é branco.`, `${u} is white.`);
      if (!white) why = tr(`${u} é preto: já terminou e é ignorado.`, `${u} is black: it has finished and is ignored.`);
      else if (waiting) why = tr(`${u} já está na pilha, mas ainda consta como branco: a busca vai voltar para ele.`, `${u} is already on the stack but still counts as white: the search will go back to it.`);
      add(L.ifWhite, white ? tr(`${u} é branco`, `${u} is white`) : tr(`${u} já visitado`, `${u} already visited`), why, waiting ? 'warning' : 'comparison', { edge, look: u, cell: `color:${u}` });
      if (!white) continue;
      if (state.stack.length >= STACK_LIMIT) {
        overflow = true;
        output.push(tr('StackOverflowError', 'StackOverflowError'));
        add(L.recurse, tr('Estouro de pilha', 'Stack overflow'), tr(`Já são ${state.stack.length} chamadas abertas e nenhuma termina: ${state.stack.join(' ')}. Numa execução real a pilha cresce até a memória acabar.`, `There are already ${state.stack.length} open calls and none finishes: ${state.stack.join(' ')}. In a real run the stack grows until memory runs out.`), 'warning', { edge, look: u });
        return;
      }
      add(L.recurse, tr(`Chama VISITAR(${u})`, `Call VISIT(${u})`), tr(`A chamada de ${v} fica suspensa.`, `The call for ${v} is suspended.`), waiting ? 'warning' : 'update', { edge, look: u });
      visit(u);
      if (overflow) return;
      state.stack.pop();
      state.current = v;
      vars.v = v;
      vars.u = u;
      add(L.recurse, tr(`Volta para VISITAR(${v})`, `Back to VISIT(${v})`), tr(`VISITAR(${u}) terminou.`, `VISIT(${u}) is over.`), 'update', { vertex: v, edge });
    }
    delete vars.u;
    add(L.forAdj, tr(`Fim dos vizinhos de ${v}`, `No more neighbors of ${v}`), tr(`Todos os vizinhos de ${v} foram examinados.`, `Every neighbor of ${v} has been examined.`), 'reading', { vertex: v });
    state.color[v] = 'black';
    add(L.black, tr(`cor[${v}] = PRETO`, `color[${v}] = BLACK`), tr('Só agora o vértice é marcado.', 'Only now is the vertex marked.'), 'warning', { vertex: v, cell: `color:${v}` });
  };
  add(L.call, tr(`Chama VISITAR(${s})`, `Call VISIT(${s})`), tr('A pilha de chamadas está vazia.', 'The call stack is empty.'), 'update', { vertex: s });
  visit(s);
  if (overflow) return steps;
  state.stack.pop();
  state.current = null;
  delete vars.v;
  const repeated = vertices.filter((v) => state.calls[v] > 1);
  output.push(repeated.length
    ? tr(`Visitados mais de uma vez: ${repeated.join(', ')}`, `Visited more than once: ${repeated.join(', ')}`)
    : tr('Nenhum vértice repetido', 'No repeated vertex'));
  add(L.call, tr(`VISITAR(${s}) terminou`, `VISIT(${s}) is over`), repeated.length
    ? tr(`Sem ciclo, a busca termina, mas repete trabalho: ${repeated.join(', ')}.`, `With no cycle the search ends, but it repeats work: ${repeated.join(', ')}.`)
    : tr('Neste grafo o erro não aparece. Experimente um grafo com ciclo.', 'The bug does not show in this graph. Try a graph with a cycle.'), repeated.length ? 'warning' : 'success', { vertex: s });
  return steps;
}

/** Duas árvores lado a lado, um vértice descoberto por vez em cada uma. */
function sideBySide(entry, sides, lines) {
  const state = {
    sides: sides.map((side) => ({
      discovered: [], parent: fill(entry.vertices, null), path: null,
    })),
  };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: lines.vars }));
  const reveal = (which, index) => {
    const { order, parent } = sides[which];
    const v = order[index];
    state.sides[which].discovered.push(v);
    state.sides[which].parent[v] = parent[v];
    return { v, p: parent[v] };
  };
  return {
    state, steps, output, add, reveal,
  };
}

function compareSteps(entry) {
  const {
    directed, s, t,
  } = entry;
  const deep = dfs(entry, [s], directed);
  const wide = bfs(entry, s, directed);
  const sides = [{ order: deep.order, parent: deep.parent }, { order: wide.order, parent: wide.parent }];
  const vars = { s, t };
  const {
    state, steps, output, add, reveal,
  } = sideBySide(entry, sides, { vars });
  add(0, tr(`Comparar de ${s} até ${t}`, `Compare from ${s} to ${t}`), tr('O mesmo grafo e a mesma ordem de vizinhos nas duas buscas.', 'The same graph and the same neighbor order for both searches.'), 'reading');
  const names = ['DFS', 'BFS'];
  [0, 1].forEach((which) => {
    sides[which].order.forEach((_, i) => {
      const { v, p } = reveal(which, i);
      const level = which ? tr(` A distância até ${s} é ${wide.dist[v]}.`, ` The distance to ${s} is ${wide.dist[v]}.`) : '';
      add(1 + which, tr(`${names[which]} descobre ${v}`, `${names[which]} discovers ${v}`), (p
        ? tr(`Descoberto a partir de ${p}.`, `Discovered from ${p}.`)
        : tr('É a origem.', 'It is the source.')) + level, 'update', { side: which, vertex: v });
    });
  });
  const routes = [treePath(deep, t), pathTo(wide, t)];
  routes.forEach((path, which) => {
    state.sides[which].path = path;
    output.push(path.length
      ? tr(`${names[which]}: ${arrows(path)} (${path.length - 1})`, `${names[which]}: ${arrows(path)} (${path.length - 1})`)
      : tr(`${names[which]}: ${t} inalcançável`, `${names[which]}: ${t} unreachable`));
    add(3 + which, tr(`Rota da ${names[which]}`, `${names[which]} route`), path.length
      ? tr(`${arrows(path)}: ${path.length - 1} ${path.length === 2 ? 'aresta' : 'arestas'}.`, `${arrows(path)}: ${path.length - 1} ${path.length === 2 ? 'edge' : 'edges'}.`)
      : tr(`${t} não foi alcançado.`, `${t} was not reached.`), path.length ? 'update' : 'warning', { side: which });
  });
  let summary;
  if (!routes[0].length) summary = tr(`As duas buscas concordam: ${t} não é alcançável a partir de ${s}.`, `Both searches agree: ${t} is not reachable from ${s}.`);
  else if (routes[0].length > routes[1].length) summary = tr(`As duas rotas existem, mas só a BFS garante o mínimo de arestas: ${routes[1].length - 1} contra ${routes[0].length - 1}.`, `Both routes exist, but only BFS guarantees the fewest edges: ${routes[1].length - 1} against ${routes[0].length - 1}.`);
  else summary = tr('Desta vez as duas rotas têm o mesmo tamanho. A DFS não garante isso; a BFS garante.', 'This time both routes have the same length. DFS does not guarantee that; BFS does.');
  add(5, routes[0].length ? tr(`${routes[0].length - 1} e ${routes[1].length - 1}`, `${routes[0].length - 1} and ${routes[1].length - 1}`) : tr('Sem rota', 'No route'), summary, 'success');
  return steps;
}

function orderSteps(entry) {
  const { directed, s, vertices } = entry;
  const runs = [false, true].map((descending) => dfs(entry, [s], directed, descending));
  const vars = { s };
  const {
    state, steps, output, add, reveal,
  } = sideBySide(entry, runs, { vars });
  const names = [tr('Ordem crescente', 'Ascending order'), tr('Ordem decrescente', 'Descending order')];
  add(0, tr('Duas ordens de vizinhos', 'Two neighbor orders'), tr(`A mesma DFS a partir de ${s}: à esquerda os vizinhos são lidos de A a Z, à direita de Z a A.`, `The same DFS from ${s}: on the left neighbors are read from A to Z, on the right from Z to A.`), 'reading');
  for (let i = 0; i < runs[0].order.length; i += 1) {
    const found = [reveal(0, i), reveal(1, i)];
    add(found[0].p ? 5 : 1, tr(`${i + 1}ª descoberta: ${found[0].v} e ${found[1].v}`, `Discovery ${i + 1}: ${found[0].v} and ${found[1].v}`), found[0].p
      ? tr(`Crescente: ${found[0].v} a partir de ${found[0].p}. Decrescente: ${found[1].v} a partir de ${found[1].p}.`, `Ascending: ${found[0].v} from ${found[0].p}. Descending: ${found[1].v} from ${found[1].p}.`)
      : tr('As duas começam pela origem.', 'Both start at the source.'), 'update', { vertex: found[0].v, other: found[1].v });
  }
  names.forEach((name, i) => output.push(`${name}: ${runs[i].order.join(' ')}`));
  const changed = vertices.filter((v) => runs[0].parent[v] !== runs[1].parent[v]);
  add(6, tr('Compare as árvores', 'Compare the trees'), changed.length
    ? tr(`O conjunto alcançado é o mesmo, mas mudaram de pai: ${changed.join(', ')}.`, `The reached set is the same, but these changed parent: ${changed.join(', ')}.`)
    : tr('A ordem das descobertas pode mudar, mas os pais são os mesmos: entre a origem e cada vértice há um só caminho.', 'The discovery order may change, but the parents are the same: there is only one path from the source to each vertex.'), 'success');
  return steps;
}

export const BUILDERS = {
  dfs: recursiveSteps,
  iterativa: iterativeSteps,
  caminho: pathSteps,
  comparar: compareSteps,
  ordem: orderSteps,
  floresta: forestSteps,
  marcar: lateSteps,
};

export const SUMMARY_CODE = { comparar: COMPARE, ordem: ORDER };
