import { edgeText } from '../graph-basics/graph.js';
import { adjacency, edgeIndex } from '../bfs/model.js';
import { tr } from '../../core/i18n.js';
import {
  BLACK, GRAY, WHITE, cycleArcs, directedCycle, mistakes, validOrder,
} from './model.js';
import {
  BUILD, CYCLE, DEGREES, MISTAKES, ORDER, PLAN, REACH,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços, o teste que os encerra, a entrada
// em cada chamada e o retorno para a linha que chamou. A tela de análise (`summary`) é a exceção.

const arc = (u, v) => edgeText([u, v], true);
const brackets = (list) => `[${list.join(', ')}]`;
const braces = (list) => (list.length ? `{${list.join(', ')}}` : '∅');
const pathText = (path) => path.join(' → ');
const loopText = (cycle) => pathText([...cycle, cycle[0]]);
const fill = (vertices, value) => Object.fromEntries(vertices.map((v) => [v, value]));
const bool = (value) => (value ? tr('verdadeiro', 'true') : tr('falso', 'false'));
/** A pilha escrita como nos slides (ABDE); com rótulos longos, separada por espaços. */
const stackText = (stack) => (stack.length ? stack.join(stack.every((v) => v.length === 1) ? '' : ' ') : '∅');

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

function reset(vars, next = {}) {
  Object.keys(vars).forEach((key) => { delete vars[key]; });
  Object.assign(vars, next);
}

function degreeSteps(entry) {
  const { vertices, edges } = entry;
  const { L } = DEGREES;
  const state = { into: {}, out: {}, seen: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(L.head, tr('Contar os arcos de cada vértice', 'Count the arcs of each vertex'), tr(`G = (V, A), com |V| = ${vertices.length} e |A| = ${edges.length}.`, `G = (V, A), with |V| = ${vertices.length} and |A| = ${edges.length}.`), 'reading');
  state.into = fill(vertices, 0);
  state.out = fill(vertices, 0);
  add(L.init, tr('Tudo zerado', 'All zeros'), tr('Cada vértice tem um contador de entrada e um de saída.', 'Each vertex has an in counter and an out counter.'), 'update');
  edges.forEach(([u, v], i) => {
    reset(vars, { u, v });
    add(L.for, tr(`Arco ${arc(u, v)}`, `Arc ${arc(u, v)}`), tr(`Sai de ${u} e chega em ${v}.`, `It leaves ${u} and arrives at ${v}.`), 'reading', { edge: i });
    state.out[u] += 1;
    add(L.out, `d⁺[${u}] = ${state.out[u]}`, tr(`${u} é a origem do arco.`, `${u} is the tail of the arc.`), 'update', { edge: i, vertex: u, cell: `out:${u}` });
    state.into[v] += 1;
    state.seen.push(i);
    add(L.into, `d⁻[${v}] = ${state.into[v]}`, tr(`${v} é o destino do arco.`, `${v} is the head of the arc.`), 'update', { edge: i, vertex: v, cell: `into:${v}` });
  });
  reset(vars);
  add(L.for, tr('Fim dos arcos', 'No more arcs'), edges.length ? tr('Todos foram contados.', 'All of them have been counted.') : tr('Não há arcos.', 'There are no arcs.'), 'reading');
  const sum = (map) => vertices.reduce((total, v) => total + map[v], 0);
  output.push(`Σ d⁻(v) = ${sum(state.into)}`, `Σ d⁺(v) = ${sum(state.out)}`, `|A| = ${edges.length}`);
  add(L.ret, tr('devolve os graus', 'returns the degrees'), tr(`Σ d⁻(v) = |A| = Σ d⁺(v) = ${edges.length}: cada arco contribui uma unidade em cada soma.`, `Σ d⁻(v) = |A| = Σ d⁺(v) = ${edges.length}: each arc adds one unit to each sum.`), 'success');
  return steps;
}

function buildStepsList(entry) {
  const { vertices, edges } = entry;
  const { L } = BUILD;
  const state = { lists: undefined, matrix: false, arcs: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(L.head, tr('Guardar o dígrafo', 'Store the digraph'), tr(`Duas representações para ${vertices.length} vértices e ${edges.length} arcos.`, `Two representations for ${vertices.length} vertices and ${edges.length} arcs.`), 'reading');
  state.lists = Object.fromEntries(vertices.map((v) => [v, []]));
  add(L.lists, tr('Listas vazias', 'Empty lists'), tr('Uma lista de sucessores por vértice.', 'One list of successors per vertex.'), 'update');
  state.matrix = true;
  add(L.matrix, tr('Matriz de zeros', 'Matrix of zeros'), tr('A linha é a origem e a coluna é o destino.', 'The row is the tail and the column is the head.'), 'update');
  edges.forEach(([u, v], i) => {
    reset(vars, { u, v });
    add(L.for, tr(`Arco ${arc(u, v)}`, `Arc ${arc(u, v)}`), tr(`De ${u} para ${v}.`, `From ${u} to ${v}.`), 'reading', { edge: i });
    state.lists[u] = [...state.lists[u], v];
    add(L.add, tr(`${v} entra em Adj[${u}]`, `${v} joins Adj[${u}]`), tr(`Adj[${v}] não muda: o arco não vale no sentido contrário.`, `Adj[${v}] is unchanged: the arc does not work the other way round.`), 'update', { edge: i, vertex: u, other: v });
    state.arcs.push(i);
    const back = edgeIndex(edges, true, v, u) >= 0;
    add(L.set, `M[${u}][${v}] = 1`, back
      ? tr(`M[${v}][${u}] também vale 1, mas por causa do arco ${arc(v, u)}.`, `M[${v}][${u}] is 1 too, but because of the arc ${arc(v, u)}.`)
      : tr(`M[${v}][${u}] continua 0.`, `M[${v}][${u}] stays 0.`), 'update', { edge: i, vertex: u, other: v });
  });
  reset(vars);
  add(L.for, tr('Fim dos arcos', 'No more arcs'), edges.length ? tr('Todos foram guardados.', 'All of them have been stored.') : tr('Não há arcos.', 'There are no arcs.'), 'reading');
  vertices.forEach((v) => output.push(`${v}: ${brackets(state.lists[v])}`));
  add(L.ret, tr('devolve Adj e M', 'returns Adj and M'), tr('A lista gasta O(V + A) e a matriz O(V²). Os dois guardam a direção.', 'The list takes O(V + A) and the matrix O(V²). Both keep the direction.'), 'success');
  return steps;
}

/** O alcance de s a t por uma busca com pilha explícita. */
function reachSteps(entry) {
  const { vertices, edges, s, t } = entry;
  const { L } = REACH;
  const adj = adjacency(entry, true);
  const state = {
    marked: fill(vertices, undefined), parent: {}, stack: [], tree: [], done: [], current: undefined, path: undefined, result: undefined,
  };
  const vars = { s, t };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const set = (next = {}) => reset(vars, { s, t, ...next });
  const stackLine = () => `${tr('pilha', 'stack')} = ${brackets(state.stack)}`;
  add(L.head, tr(`${s} alcança ${t}?`, `Does ${s} reach ${t}?`), tr('Só vale andar no sentido dos arcos.', 'We may only walk along the direction of the arcs.'), 'reading');
  state.marked = fill(vertices, false);
  add(L.init, tr('Ninguém marcado', 'Nobody marked'), tr('Um vértice marcado já se sabe que é alcançável.', 'A marked vertex is already known to be reachable.'), 'update');
  state.marked[s] = true;
  add(L.source, tr(`marcado[${s}] = verdadeiro`, `marked[${s}] = true`), tr(`${s} alcança a si mesmo, com um caminho de comprimento 0.`, `${s} reaches itself, with a path of length 0.`), 'update', { vertex: s });
  state.stack.push(s);
  add(L.first, tr(`Empilha ${s}`, `Push ${s}`), stackLine(), 'update', { vertex: s, pushed: true });
  for (;;) {
    set();
    state.current = undefined;
    add(L.while, state.stack.length ? tr('A pilha não está vazia', 'The stack is not empty') : tr('A pilha está vazia', 'The stack is empty'), state.stack.length ? stackLine() : tr('Não há mais por onde seguir.', 'There is nowhere else to go.'), 'comparison');
    if (!state.stack.length) break;
    const u = state.stack.pop();
    state.current = u;
    set({ u });
    add(L.pop, `u = ${u}`, tr(`Explorar os arcos que saem de ${u}. ${stackLine()}`, `Explore the arcs leaving ${u}. ${stackLine()}`), 'update');
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, true, u, v);
      set({ u, v });
      add(L.forAdj, tr(`Sucessor ${v} de ${u}`, `Successor ${v} of ${u}`), `Adj[${u}] = ${brackets(adj[u])}`, 'reading', { edge, look: v });
      const fresh = !state.marked[v];
      add(L.ifNew, fresh ? tr(`${v} não está marcado`, `${v} is not marked`) : tr(`${v} já está marcado`, `${v} is already marked`), fresh
        ? tr(`O arco ${arc(u, v)} leva a um vértice novo.`, `The arc ${arc(u, v)} leads to a new vertex.`)
        : tr('Já se sabe como chegar lá.', 'We already know how to get there.'), 'comparison', { edge, look: v });
      if (!fresh) continue;
      state.marked[v] = true;
      add(L.mark, tr(`marcado[${v}] = verdadeiro`, `marked[${v}] = true`), tr(`${s} alcança ${v}.`, `${s} reaches ${v}.`), 'update', { edge, look: v });
      state.parent[v] = u;
      state.tree.push(edge);
      add(L.parent, tr(`pai[${v}] = ${u}`, `parent[${v}] = ${u}`), tr('Os pais permitem refazer o caminho de volta até a origem.', 'The parents let us walk the path back to the source.'), 'update', { edge, look: v });
      state.stack.push(v);
      add(L.push, tr(`Empilha ${v}`, `Push ${v}`), stackLine(), 'update', { edge, look: v, pushed: true });
    }
    set({ u });
    add(L.forAdj, tr(`Fim dos sucessores de ${u}`, `No more successors of ${u}`), adj[u].length
      ? tr(`Todos os arcos que saem de ${u} foram examinados.`, `Every arc leaving ${u} has been examined.`)
      : tr(`Nenhum arco sai de ${u}.`, `No arc leaves ${u}.`), 'reading');
    state.done.push(u);
  }
  set();
  const found = state.marked[t];
  state.result = found;
  if (found) {
    const path = [t];
    while (path[0] !== s) path.unshift(state.parent[path[0]]);
    state.path = path;
  }
  const reached = vertices.filter((v) => state.marked[v] && v !== s);
  output.push(tr(`${s} alcança: ${braces(reached)}`, `${s} reaches: ${braces(reached)}`), found
    ? tr(`Caminho: ${pathText(state.path)} (comprimento ${state.path.length - 1})`, `Path: ${pathText(state.path)} (length ${state.path.length - 1})`)
    : tr(`Não há caminho de ${s} até ${t}`, `There is no path from ${s} to ${t}`));
  add(L.ret, tr(`devolve ${bool(found)}`, `returns ${bool(found)}`), found
    ? tr(`${s} alcança ${t} por ${pathText(state.path)}. Isso não diz nada sobre o caminho de volta: inverta s e t para conferir.`, `${s} reaches ${t} through ${pathText(state.path)}. That says nothing about the way back: swap s and t to check.`)
    : tr(`Nenhum caminho dirigido leva de ${s} até ${t}, mesmo que os arcos liguem os dois no desenho.`, `No directed path goes from ${s} to ${t}, even if arcs connect the two in the drawing.`), found ? 'success' : 'warning');
  return steps;
}

/** A detecção de ciclos com três estados, com a numeração dos slides e a tabela de ações. */
function cycleSteps(entry) {
  const { vertices, edges } = entry;
  const { L } = CYCLE;
  const adj = adjacency(entry, true);
  const state = {
    color: fill(vertices, undefined), stack: [], tree: [], black: [], cycle: [], rows: [], current: undefined, result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const colorName = [tr('BRANCO', 'WHITE'), tr('CINZA', 'GRAY'), tr('PRETO', 'BLACK')];
  let found = null;
  /** Uma linha da tabela da execução manual: ação, cores e pilha. */
  const row = (action) => {
    const n = state.rows.length;
    state.rows.push({ n, action, color: { ...state.color }, stack: stackText(state.stack) });
    output.push(`${n} · ${action} · ${tr('pilha', 'stack')} ${stackText(state.stack)}`);
  };

  const visit = (u, from) => {
    state.stack.push(u);
    state.current = u;
    reset(vars, { u });
    add(L.visitHead, tr(`DFS_CICLO(${u})`, `DFS_CYCLE(${u})`), from
      ? tr(`A chamada de ${u} vai para o topo da pilha de recursão; veio de ${from}.`, `The call for ${u} goes to the top of the recursion stack; it came from ${from}.`)
      : tr(`${u} é a raiz desta busca.`, `${u} is the root of this search.`), 'reading', { vertex: u });
    state.color[u] = GRAY;
    row(from ? arc(from, u) : tr(`Entra ${u}`, `Enter ${u}`));
    add(L.gray, tr(`cor[${u}] = CINZA`, `color[${u}] = GRAY`), tr(`${u} está em processamento: fica cinza enquanto estiver na pilha.`, `${u} is in progress: it stays gray while on the stack.`), 'update', { vertex: u });
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, true, u, v);
      reset(vars, { u, v });
      add(L.forAdj, tr(`Sucessor ${v} de ${u}`, `Successor ${v} of ${u}`), tr(`Adj[${u}] = ${brackets(adj[u])}, em ordem alfabética.`, `Adj[${u}] = ${brackets(adj[u])}, in alphabetical order.`), 'reading', { edge, look: v });
      const gray = state.color[v] === GRAY;
      if (gray) {
        found = state.stack.slice(state.stack.indexOf(v));
        state.cycle = cycleArcs(entry, found);
        row(tr(`${arc(u, v)} cinza`, `${arc(u, v)} gray`));
      }
      add(L.ifGray, gray ? tr(`${v} é CINZA`, `${v} is GRAY`) : tr(`${v} não é cinza`, `${v} is not gray`), gray
        ? tr(`${v} é um ancestral ainda ativo: o arco ${arc(u, v)} é uma aresta de retorno.`, `${v} is an ancestor that is still active: the arc ${arc(u, v)} is a back edge.`)
        : tr(`cor[${v}] = ${colorName[state.color[v]]}.`, `color[${v}] = ${colorName[state.color[v]]}.`), gray ? 'warning' : 'comparison', { edge, look: v });
      if (gray) {
        add(L.cycle, tr('devolve verdadeiro', 'returns true'), tr(`Ciclo ${loopText(found)}: o caminho da DFS de ${v} até ${u} mais o arco ${arc(u, v)}.`, `Cycle ${loopText(found)}: the DFS path from ${v} to ${u} plus the arc ${arc(u, v)}.`), 'warning', { edge });
        state.stack.pop();
        return true;
      }
      if (state.color[v] === WHITE) {
        state.tree.push(edge);
        add(L.ifWhite, tr(`${v} é BRANCO`, `${v} is WHITE`), tr(`A primeira parte é verdadeira: chama DFS_CICLO(${v}) e a chamada de ${u} espera a resposta.`, `The first part is true: call DFS_CYCLE(${v}) while the call for ${u} waits.`), 'update', { edge, look: v });
        const result = visit(v, u);
        state.current = u;
        reset(vars, { u, v });
        add(L.ifWhite, tr(`DFS_CICLO(${v}) devolveu ${bool(result)}`, `DFS_CYCLE(${v}) returned ${bool(result)}`), result
          ? tr('O ciclo achado mais abaixo é propagado para cima.', 'The cycle found further down is propagated upwards.')
          : tr(`Nenhum ciclo por ${v}: ${u} segue para o próximo sucessor.`, `No cycle through ${v}: ${u} moves on to the next successor.`), result ? 'warning' : 'comparison', { edge, look: v });
        if (result) {
          add(L.up, tr('devolve verdadeiro', 'returns true'), tr(`A chamada de ${u} também termina com a resposta verdadeira.`, `The call for ${u} ends too, answering true.`), 'warning', { vertex: u });
          state.stack.pop();
          return true;
        }
        continue;
      }
      state.black.push(edge);
      row(tr(`${arc(u, v)} preto`, `${arc(u, v)} black`));
      add(L.ifWhite, tr(`${v} é PRETO`, `${v} is BLACK`), tr(`${v} já foi finalizado. O arco ${arc(u, v)} não prova ciclo, e a DFS continua sem nova chamada.`, `${v} is already finished. The arc ${arc(u, v)} proves no cycle, and the DFS carries on without a new call.`), 'comparison', { edge, look: v });
    }
    reset(vars, { u });
    add(L.forAdj, tr(`Fim dos sucessores de ${u}`, `No more successors of ${u}`), adj[u].length
      ? tr(`Todos os sucessores de ${u} foram processados.`, `Every successor of ${u} has been processed.`)
      : tr(`${u} não tem sucessores.`, `${u} has no successors.`), 'reading', { vertex: u });
    state.color[u] = BLACK;
    state.stack.pop();
    row(tr(`Finaliza ${u}`, `Finish ${u}`));
    add(L.black, tr(`cor[${u}] = PRETO`, `color[${u}] = BLACK`), tr('Só fica preto depois de todos os sucessores.', 'It only turns black after all its successors.'), 'success', { vertex: u });
    add(L.done, tr('devolve falso', 'returns false'), tr(`Nenhum ciclo foi encontrado a partir de ${u}.`, `No cycle was found from ${u}.`), 'update', { vertex: u });
    return false;
  };

  add(L.head, tr('O grafo tem ciclo dirigido?', 'Does the graph have a directed cycle?'), tr('Se nenhuma busca encontrar ciclo, o grafo é um DAG.', 'If no search finds a cycle, the graph is a DAG.'), 'reading');
  state.color = fill(vertices, WHITE);
  row(tr('Inicial', 'Initial'));
  add(L.init, tr('Todos brancos', 'All white'), tr('Nenhum vértice foi descoberto.', 'No vertex has been discovered.'), 'update');
  for (const s of vertices) {
    reset(vars, { u: s });
    state.current = undefined;
    add(L.for, tr(`Vértice ${s}`, `Vertex ${s}`), tr('O laço externo inicia uma DFS em cada vértice ainda branco.', 'The outer loop starts a DFS at every vertex that is still white.'), 'reading', { vertex: s });
    const fresh = state.color[s] === WHITE;
    add(L.if, fresh ? tr(`${s} é BRANCO`, `${s} is WHITE`) : tr(`${s} não é branco`, `${s} is not white`), fresh
      ? tr(`Começa uma busca em ${s}.`, `A search starts at ${s}.`)
      : tr(`${s} já foi processado por uma busca anterior.`, `${s} was already processed by an earlier search.`), 'comparison', { vertex: s });
    if (!fresh) continue;
    add(L.call, tr(`Chama DFS_CICLO(${s})`, `Call DFS_CYCLE(${s})`), tr('O laço externo espera a resposta.', 'The outer loop waits for the answer.'), 'update', { vertex: s });
    const result = visit(s, null);
    state.current = undefined;
    reset(vars, { u: s });
    add(L.call, tr(`DFS_CICLO(${s}) devolveu ${bool(result)}`, `DFS_CYCLE(${s}) returned ${bool(result)}`), result
      ? tr('Há um ciclo na região alcançada.', 'There is a cycle in the region reached.')
      : tr(`Nenhum ciclo na região alcançada a partir de ${s}.`, `No cycle in the region reached from ${s}.`), result ? 'warning' : 'success', { vertex: s });
    if (result) {
      state.result = true;
      output.push(tr(`Ciclo: ${loopText(found)}`, `Cycle: ${loopText(found)}`), tr('TEM_CICLO = verdadeiro', 'HAS_CYCLE = true'));
      add(L.found, tr('devolve verdadeiro', 'returns true'), tr(`O grafo não é um DAG: tem o ciclo ${loopText(found)}, de comprimento ${found.length}.`, `The graph is not a DAG: it has the cycle ${loopText(found)}, of length ${found.length}.`), 'warning');
      return steps;
    }
  }
  reset(vars);
  add(L.for, tr('Fim dos vértices', 'No more vertices'), tr('Todos os vértices foram examinados.', 'Every vertex has been examined.'), 'reading');
  state.result = false;
  output.push(tr('TEM_CICLO = falso', 'HAS_CYCLE = false'));
  add(L.none, tr('devolve falso', 'returns false'), tr('Não foi encontrada aresta de retorno: o grafo é um DAG.', 'No back edge was found: the graph is a DAG.'), 'success');
  return steps;
}

/** Confere uma ordem proposta: nenhum arco pode voltar. */
function orderSteps(entry) {
  const { vertices, edges, order } = entry;
  const { L } = ORDER;
  const state = { position: {}, checked: fill(edges.map((_, i) => i), undefined), result: undefined };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(L.head, tr('A ordem proposta', 'The proposed order'), tr(`${brackets(order)}. Para valer, cada origem precisa aparecer antes do destino.`, `${brackets(order)}. To be valid, every tail must come before its head.`), 'reading');
  order.forEach((v, i) => {
    reset(vars, { i });
    add(L.for, `i = ${i}`, `${tr('ordem', 'order')}[${i}] = ${v}`, 'reading', { vertex: v, position: i });
    state.position[v] = i;
    add(L.set, `p[${v}] = ${i}`, tr(`${v} é o ${i + 1}º da ordem.`, `${v} is number ${i + 1} in the order.`), 'update', { vertex: v, position: i });
  });
  reset(vars);
  add(L.for, tr('Posições anotadas', 'Positions recorded'), tr(`Os ${vertices.length} vértices têm posição.`, `All ${vertices.length} vertices have a position.`), 'reading');
  for (let i = 0; i < edges.length; i += 1) {
    const [u, v] = edges[i];
    reset(vars, { u, v });
    add(L.arcs, tr(`Arco ${arc(u, v)}`, `Arc ${arc(u, v)}`), tr(`Exige ${u} antes de ${v}.`, `It requires ${u} before ${v}.`), 'reading', { edge: i });
    const bad = state.position[u] > state.position[v];
    state.checked[i] = bad ? 'bad' : 'good';
    add(L.if, `p(${u}) = ${state.position[u]}, p(${v}) = ${state.position[v]}`, bad
      ? tr(`${v} aparece antes de ${u}: o arco volta.`, `${v} comes before ${u}: the arc points backwards.`)
      : tr(`${u} vem antes de ${v}, como o arco exige.`, `${u} comes before ${v}, as the arc requires.`), bad ? 'warning' : 'comparison', { edge: i });
    if (bad) {
      state.result = false;
      output.push(tr(`Inválida: ${arc(u, v)} é violado`, `Invalid: ${arc(u, v)} is violated`));
      const other = validOrder(entry);
      add(L.no, tr('devolve falso', 'returns false'), other
        ? tr('Esta ordem não serve, mas o grafo é um DAG e tem outra. Clique em um vértice para mandá-lo para o fim.', 'This order does not work, but the graph is a DAG and has another one. Click a vertex to send it to the end.')
        : tr(`Nenhuma ordem serve: o grafo tem o ciclo ${loopText(directedCycle(entry))}.`, `No order works: the graph has the cycle ${loopText(directedCycle(entry))}.`), 'warning', { edge: i });
      return steps;
    }
  }
  reset(vars);
  add(L.arcs, tr('Fim dos arcos', 'No more arcs'), tr('Nenhum arco volta.', 'No arc points backwards.'), 'reading');
  state.result = true;
  output.push(tr(`Ordem válida: ${brackets(order)}`, `Valid order: ${brackets(order)}`));
  add(L.yes, tr('devolve verdadeiro', 'returns true'), tr('Todos os arcos vão da esquerda para a direita: a ordem é válida e o grafo é um DAG. Pode haver outras ordens válidas.', 'Every arc goes from left to right: the order is valid and the graph is a DAG. There may be other valid orders.'), 'success');
  return steps;
}

/** O pipeline como dígrafo: as restrições entram uma a uma e depois vem o teste de ciclo. */
function planSteps(entry) {
  const { vertices, edges, off } = entry;
  const { L } = PLAN;
  const active = edges.map((_, i) => i).filter((i) => !off.includes(i));
  const graph = { vertices, edges: active.map((i) => edges[i]) };
  const state = { added: [], cycle: [], loop: [], order: undefined, result: undefined };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(L.head, tr('Existe uma ordem de execução?', 'Is there an execution order?'), tr(`${vertices.length} atividades e ${active.length} restrições de precedência.`, `${vertices.length} activities and ${active.length} precedence constraints.`), 'reading');
  add(L.empty, tr('Só os vértices', 'Vertices only'), tr('Cada atividade vira um vértice.', 'Each activity becomes a vertex.'), 'update');
  active.forEach((index) => {
    const [u, v] = edges[index];
    reset(vars, { u, v });
    add(L.for, tr(`${u} antes de ${v}`, `${u} before ${v}`), tr(`A restrição p(${u}) < p(${v}).`, `The constraint p(${u}) < p(${v}).`), 'reading', { edge: index });
    state.added.push(index);
    add(L.add, tr(`Acrescenta ${arc(u, v)}`, `Add ${arc(u, v)}`), tr('O arco vai da atividade que vem antes para a que vem depois.', 'The arc goes from the earlier activity to the later one.'), 'update', { edge: index });
  });
  reset(vars);
  add(L.for, tr('Fim das restrições', 'No more constraints'), tr('O modelo está pronto.', 'The model is ready.'), 'reading');
  const cycle = directedCycle(graph);
  vars.ciclo = cycle ? loopText(cycle) : '∅';
  state.cycle = cycleArcs({ edges }, cycle);
  state.loop = cycle ?? [];
  add(L.search, cycle ? tr('Ciclo encontrado', 'Cycle found') : tr('Nenhum ciclo', 'No cycle'), cycle
    ? tr(`A DFS acha um arco para um vértice cinza: ${loopText(cycle)}.`, `The DFS finds an arc into a gray vertex: ${loopText(cycle)}.`)
    : tr('A DFS termina sem nenhum arco para vértice cinza.', 'The DFS ends with no arc into a gray vertex.'), cycle ? 'warning' : 'success');
  add(L.if, cycle ? tr('Há um ciclo', 'There is a cycle') : 'ciclo = ∅', cycle
    ? tr('A condição é falsa.', 'The condition is false.')
    : tr('A condição é verdadeira.', 'The condition is true.'), 'comparison');
  if (!cycle) {
    state.result = true;
    state.order = validOrder(graph);
    output.push(tr('Viável', 'Feasible'), tr(`Uma ordem: ${brackets(state.order)}`, `One order: ${brackets(state.order)}`));
    add(L.yes, tr('devolve viável', 'returns feasible'), tr(`As precedências são viáveis: ${brackets(state.order)} respeita todas.`, `The precedences are feasible: ${brackets(state.order)} respects all of them.`), 'success');
    return steps;
  }
  state.result = false;
  const chain = [...cycle, cycle[0]].map((v) => `p(${v})`).join(' < ');
  const closing = arc(cycle.at(-1), cycle[0]);
  output.push(tr('Inviável', 'Infeasible'), chain);
  add(L.no, tr('devolve inviável', 'returns infeasible'), tr(`${chain}: uma atividade teria de vir antes de si mesma. Investigue a restrição que fecha o ciclo, ${closing}; se estiver errada, retire-a no × e teste de novo.`, `${chain}: an activity would have to come before itself. Investigate the constraint that closes the cycle, ${closing}; if it is wrong, remove it with × and test again.`), 'warning');
  return steps;
}

/** O que cada erro frequente responde no mesmo dígrafo. */
function mistakeSteps(entry) {
  const found = mistakes(entry);
  const state = { results: [], cycle: [], extra: false };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const answer = (cycle) => (cycle ? tr('tem ciclo', 'has a cycle') : tr('é um DAG', 'is a DAG'));
  const right = Boolean(found.right);
  const result = (line, name, cycle, wrongText, sameText) => {
    const wrong = line > 1 && Boolean(cycle) !== right;
    state.results.push({ name, answer: answer(cycle), wrong });
    state.cycle = line === 2 ? [] : cycleArcs(entry, cycle);
    state.extra = line === 2;
    output.push(`${name}: ${answer(cycle)}`);
    add(line, answer(cycle), wrong ? wrongText : sameText, wrong ? 'warning' : 'success');
  };

  add(0, tr('Cinco erros frequentes', 'Five common mistakes'), tr('O mesmo dígrafo, respondido certo e de cinco jeitos errados.', 'The same digraph, answered correctly and in five wrong ways.'), 'reading');
  result(1, tr('Correto', 'Correct'), found.right, '', found.right
    ? tr(`Há o ciclo ${loopText(found.right)}.`, `There is the cycle ${loopText(found.right)}.`)
    : tr('Nenhum arco chega a um vértice cinza.', 'No arc reaches a gray vertex.'));
  result(2, tr('Arco inverso', 'Reverse arc'), found.reversed,
    tr('Sintoma: com (v, u) inserido junto com (u, v), qualquer arco vira um ciclo de dois. Correção: inserir apenas u → v.', 'Symptom: with (v, u) inserted along with (u, v), any arc becomes a two-cycle. Fix: insert u → v only.'),
    tr('A resposta coincide neste grafo, mas ele já não é o que foi descrito: os arcos tracejados não existem.', 'The answer matches on this graph, but it is no longer the graph described: the dashed arcs do not exist.'));
  result(3, tr('Todo visitado', 'Any visited'), found.visited,
    tr('Sintoma: ramos que convergem em um vértice preto são tomados por ciclo. Correção: testar apenas destino cinza.', 'Symptom: branches that meet at a black vertex are taken for a cycle. Fix: test for a gray head only.'),
    tr('Aqui o erro não aparece: nenhum ramo chega a um vértice já finalizado, ou há ciclo de qualquer forma.', 'The mistake does not show here: no branch reaches a finished vertex, or there is a cycle anyway.'));
  result(4, tr('Sem laço externo', 'No outer loop'), found.single,
    tr(`Sintoma: o ciclo fora da região alcançada por ${entry.vertices[0]} passa despercebido. Correção: iniciar uma DFS em cada vértice branco.`, `Symptom: a cycle outside the region reached from ${entry.vertices[0]} goes unnoticed. Fix: start a DFS at every white vertex.`),
    tr('Aqui o erro não muda a resposta.', 'The mistake does not change the answer here.'));
  result(5, tr('Teste do pai', 'Parent test'), found.parent,
    tr('Sintoma: a regra do grafo não dirigido rejeita um arco para preto e não vê o ciclo (u, v), (v, u). Correção: usar os três estados.', 'Symptom: the undirected rule rejects an arc into black and misses the cycle (u, v), (v, u). Fix: use the three states.'),
    tr('A resposta coincide neste grafo, por sorte: o teste continua errado para dígrafos.', 'The answer matches on this graph by luck: the test is still wrong for digraphs.'));
  result(6, tr('Preto cedo', 'Black too early'), found.early,
    tr('Sintoma: nenhum vértice continua cinza, e nenhum ciclo é visto. Correção: pintar de preto depois dos sucessores.', 'Symptom: no vertex stays gray, so no cycle is ever seen. Fix: paint black after the successors.'),
    tr('A resposta coincide porque o grafo é um DAG: este erro nunca acusa ciclo.', 'The answer matches because the graph is a DAG: this mistake never reports a cycle.'));
  state.cycle = cycleArcs(entry, found.right);
  state.extra = false;
  add(7, tr('Compare as respostas', 'Compare the answers'), tr('Um bom conjunto de testes inclui um DAG com ramos que convergem, um ciclo de dois vértices e um ciclo fora da primeira região visitada.', 'A good test set includes a DAG with branches that meet, a two-vertex cycle and a cycle outside the first region visited.'), 'success');
  return steps;
}

export const BUILDERS = {
  graus: degreeSteps,
  representacao: buildStepsList,
  alcance: reachSteps,
  dfs: cycleSteps,
  ordem: orderSteps,
  viabilidade: planSteps,
  erros: mistakeSteps,
};

export const SUMMARY_CODE = { erros: MISTAKES };
export const LINE_CODE = {
  graus: DEGREES.code, representacao: BUILD.code, alcance: REACH.code, dfs: CYCLE.code, ordem: ORDER.code, viabilidade: PLAN.code,
};

