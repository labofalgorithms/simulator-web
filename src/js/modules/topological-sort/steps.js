import { edgeText } from '../graph-basics/graph.js';
import { adjacency, edgeIndex } from '../bfs/model.js';
import { cycleArcs, directedCycle } from '../digraphs/model.js';
import { tr } from '../../core/i18n.js';
import {
  dfsOrder, indegrees, kahn, reversed, violated,
} from './model.js';
import {
  CHECK, COMPARE, DFS, KAHN, MISTAKES, PLAN,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços, o teste que os encerra, a entrada
// em cada chamada e o retorno para a linha que chamou. As telas de análise (`summary`) são a exceção.

const arc = (u, v) => edgeText([u, v], true);
const brackets = (list) => `[${list.join(', ')}]`;
const pathText = (path) => path.join(' → ');
const loopText = (cycle) => pathText([...cycle, cycle[0]]);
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

function reset(vars, next = {}) {
  Object.keys(vars).forEach((key) => { delete vars[key]; });
  Object.assign(vars, next);
}

/** Kahn linha a linha: graus, fontes, fila FIFO e a contagem no final. */
function kahnSteps(entry) {
  const { vertices, edges, reverse } = entry;
  const { L } = KAHN;
  const adj = adjacency(entry, true);
  const roots = reverse ? [...vertices].reverse() : vertices;
  const state = {
    degree: fill(vertices, undefined), queue: undefined, order: undefined, used: [], cycle: [], current: undefined, result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const queueText = () => `${tr('fila', 'queue')} = ${brackets(state.queue)}`;

  add(L.head, tr('Ordenar o dígrafo', 'Order the digraph'), tr(`G = (V, E), com |V| = ${vertices.length} e |E| = ${edges.length}. A aresta (u, v) diz que u vem antes de v.`, `G = (V, E), with |V| = ${vertices.length} and |E| = ${edges.length}. The edge (u, v) says u comes before v.`), 'reading');
  vertices.forEach((v) => {
    reset(vars, { v });
    add(L.forInit, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Preparar o contador de cada vértice.', 'Prepare a counter for each vertex.'), 'reading', { vertex: v });
    state.degree[v] = 0;
    add(L.zero, `${tr('grau', 'degree')}[${v}] = 0`, tr('Ainda nenhuma aresta foi contada.', 'No edge has been counted yet.'), 'update', { vertex: v });
  });
  reset(vars);
  add(L.forInit, tr('Todos zerados', 'All zeroed'), tr('Os contadores estão prontos.', 'The counters are ready.'), 'reading');

  for (const u of vertices) {
    reset(vars, { u });
    add(L.forU, tr(`Origem ${u}`, `Tail ${u}`), tr(`Percorrer as arestas que saem de ${u}.`, `Walk the edges leaving ${u}.`), 'reading', { vertex: u });
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, true, u, v);
      reset(vars, { u, v });
      add(L.forCount, tr(`Sucessor ${v} de ${u}`, `Successor ${v} of ${u}`), `Adj[${u}] = ${brackets(adj[u])}`, 'reading', { vertex: u, edge });
      state.degree[v] += 1;
      add(L.count, `${tr('grau', 'degree')}[${v}] = ${state.degree[v]}`, tr(`A aresta ${arc(u, v)} chega em ${v}.`, `The edge ${arc(u, v)} arrives at ${v}.`), 'update', { edge, cell: `degree:${v}` });
    }
    reset(vars, { u });
    add(L.forCount, tr(`Fim de Adj[${u}]`, `End of Adj[${u}]`), adj[u].length
      ? tr(`Todas as arestas que saem de ${u} foram contadas.`, `Every edge leaving ${u} has been counted.`)
      : tr(`Nenhuma aresta sai de ${u}.`, `No edge leaves ${u}.`), 'reading', { vertex: u });
  }
  reset(vars);
  add(L.forU, tr('Graus calculados', 'Degrees computed'), tr('grau[v] é o número de predecessores ainda não processados.', 'degree[v] is the number of predecessors not processed yet.'), 'reading');

  state.queue = [];
  add(L.queue, tr('Fila vazia', 'Empty queue'), tr('A fila guarda as atividades sem dependências pendentes.', 'The queue holds the activities with no pending dependencies.'), 'update');
  for (const v of roots) {
    reset(vars, { v });
    add(L.forSources, tr(`Vértice ${v}`, `Vertex ${v}`), reverse
      ? tr('O laço percorre os vértices de trás para frente.', 'The loop visits the vertices from last to first.')
      : tr('O laço percorre os vértices em ordem alfabética.', 'The loop visits the vertices in alphabetical order.'), 'reading', { vertex: v });
    const source = state.degree[v] === 0;
    add(L.ifSource, `${tr('grau', 'degree')}[${v}] = ${state.degree[v]}`, source
      ? tr(`${v} é uma fonte: não tem predecessores.`, `${v} is a source: it has no predecessors.`)
      : tr(`${v} ainda tem predecessor.`, `${v} still has a predecessor.`), 'comparison', { vertex: v });
    if (source) {
      state.queue.push(v);
      add(L.addSource, tr(`Enfileira ${v}`, `Enqueue ${v}`), queueText(), 'update', { vertex: v });
    }
  }
  reset(vars);
  add(L.forSources, tr('Fontes enfileiradas', 'Sources queued'), queueText(), 'reading');
  state.order = [];
  add(L.order, tr('Ordem vazia', 'Empty order'), tr('A ordem cresce um vértice por retirada.', 'The order grows one vertex per removal.'), 'update');
  output.push(`${tr('Início', 'Start')}: ${queueText()}`);

  for (;;) {
    reset(vars);
    state.current = undefined;
    add(L.while, state.queue.length ? tr('A fila não está vazia', 'The queue is not empty') : tr('A fila está vazia', 'The queue is empty'), state.queue.length ? queueText() : tr('Não há mais atividade disponível.', 'No activity is available any more.'), 'comparison');
    if (!state.queue.length) break;
    const u = state.queue.shift();
    state.current = u;
    reset(vars, { u });
    add(L.pop, `u = ${u}`, tr(`FIFO: sai o primeiro. ${queueText()}`, `FIFO: the first one leaves. ${queueText()}`), 'update');
    state.order.push(u);
    add(L.append, tr(`${u} entra na ordem`, `${u} joins the order`), tr(`Todos os predecessores de ${u} já estão na ordem, então nenhuma precedência é violada.`, `Every predecessor of ${u} is already in the order, so no precedence is violated.`), 'update');
    const changes = [];
    const entered = [];
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, true, u, v);
      reset(vars, { u, v });
      add(L.forAdj, tr(`Sucessor ${v} de ${u}`, `Successor ${v} of ${u}`), `Adj[${u}] = ${brackets(adj[u])}`, 'reading', { edge, vertex: v });
      const before = state.degree[v];
      state.degree[v] -= 1;
      state.used.push(edge);
      changes.push(`${v}: ${before}→${state.degree[v]}`);
      add(L.dec, `${tr('grau', 'degree')}[${v}]: ${before} → ${state.degree[v]}`, tr(`${u} já foi processado: a precedência ${arc(u, v)} está cumprida.`, `${u} has been processed: the precedence ${arc(u, v)} is met.`), 'update', { edge, vertex: v, cell: `degree:${v}` });
      const ready = state.degree[v] === 0;
      add(L.if, ready ? tr(`${v} chegou a zero`, `${v} reached zero`) : tr(`${v} ainda espera`, `${v} is still waiting`), ready
        ? tr('Nenhum predecessor pendente.', 'No pending predecessor.')
        : tr(`Faltam ${state.degree[v]} predecessor(es).`, `${state.degree[v]} predecessor(s) still missing.`), 'comparison', { edge, vertex: v });
      if (ready) {
        state.queue.push(v);
        entered.push(v);
        add(L.push, tr(`Enfileira ${v}`, `Enqueue ${v}`), queueText(), 'update', { edge, vertex: v });
      }
    }
    reset(vars, { u });
    output.push(`${tr('Retira', 'Remove')} ${u} · ${changes.join(', ') || tr('sem sucessores', 'no successors')}${entered.length ? ` · ${tr('entra', 'enters')} ${entered.join(', ')}` : ''} · ${queueText()} · ${tr('ordem', 'order')} = ${brackets(state.order)}`);
    add(L.forAdj, tr(`Fim de Adj[${u}]`, `End of Adj[${u}]`), adj[u].length
      ? tr(`Todos os sucessores de ${u} foram atualizados.`, `Every successor of ${u} has been updated.`)
      : tr(`${u} não tem sucessores.`, `${u} has no successors.`), 'reading');
  }

  reset(vars);
  const incomplete = state.order.length !== vertices.length;
  add(L.check, `${state.order.length} ${incomplete ? '≠' : '='} ${vertices.length}`, incomplete
    ? tr('Sobraram vértices que nunca chegaram a grau zero.', 'Some vertices never reached degree zero.')
    : tr('Todos os vértices foram processados.', 'Every vertex has been processed.'), incomplete ? 'warning' : 'comparison');
  if (incomplete) {
    const cycle = directedCycle(entry);
    const stuck = vertices.filter((v) => !state.order.includes(v));
    state.cycle = cycleArcs(entry, cycle);
    state.result = false;
    output.push(tr(`Ciclo dirigido: ${state.order.length} de ${vertices.length} vértices processados`, `Directed cycle: ${state.order.length} of ${vertices.length} vertices processed`));
    add(L.fail, tr('Ciclo dirigido', 'Directed cycle'), tr(`Restam ${stuck.join(', ')}, e cada um tem um predecessor que também restou. Voltando pelos predecessores em um grafo finito, um vértice se repete: ${loopText(cycle)}. A ordem parcial ${brackets(state.order)} não é uma resposta.`, `${stuck.join(', ')} are left, and each has a predecessor that is also left. Walking back through predecessors in a finite graph repeats a vertex: ${loopText(cycle)}. The partial order ${brackets(state.order)} is not an answer.`), 'warning');
    return steps;
  }
  state.result = true;
  output.push(`${tr('Ordem topológica', 'Topological order')}: ${brackets(state.order)}`);
  add(L.ret, tr('devolve a ordem', 'returns the order'), tr(`${brackets(state.order)} contém os ${vertices.length} vértices e respeita as ${edges.length} arestas. Cada vértice e cada aresta foram tratados um número fixo de vezes: O(V + E).`, `${brackets(state.order)} contains all ${vertices.length} vertices and respects all ${edges.length} edges. Each vertex and edge was handled a fixed number of times: O(V + E).`), 'success');
  return steps;
}

/** A DFS em pós-ordem, com a numeração usada em aula. */
function dfsSteps(entry) {
  const { vertices, edges } = entry;
  const { L } = DFS;
  const adj = adjacency(entry, true);
  const state = {
    color: fill(vertices, undefined), stack: [], tree: [], cycle: [], post: undefined, order: undefined, current: undefined, result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const colorName = [tr('BRANCO', 'WHITE'), tr('CINZA', 'GRAY'), tr('PRETO', 'BLACK')];
  let found = null;

  const visit = (u, from) => {
    state.stack.push(u);
    state.current = u;
    reset(vars, { u });
    add(L.head, `DFS(${u})`, from
      ? tr(`Chamada feita a partir de ${from}: ${u} vai para o topo da pilha de recursão.`, `Called from ${from}: ${u} goes to the top of the recursion stack.`)
      : tr(`${u} é a raiz desta busca.`, `${u} is the root of this search.`), 'reading', { vertex: u });
    state.color[u] = 1;
    add(L.gray, `${tr('estado', 'state')}[${u}] = ${colorName[1]}`, tr(`${u} está em processamento.`, `${u} is in progress.`), 'update');
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, true, u, v);
      reset(vars, { u, v });
      add(L.forAdj, tr(`Sucessor ${v} de ${u}`, `Successor ${v} of ${u}`), tr(`Adj[${u}] = ${brackets(adj[u])}, em ordem alfabética.`, `Adj[${u}] = ${brackets(adj[u])}, in alphabetical order.`), 'reading', { edge, look: v });
      const gray = state.color[v] === 1;
      if (gray) {
        found = state.stack.slice(state.stack.indexOf(v));
        state.cycle = cycleArcs(entry, found);
      }
      add(L.ifGray, `${tr('estado', 'state')}[${v}] = ${colorName[state.color[v]]}`, gray
        ? tr(`${v} ainda está na pilha: a aresta ${arc(u, v)} fecha o ciclo ${loopText(found)}. A chamada devolve FALSO.`, `${v} is still on the stack: the edge ${arc(u, v)} closes the cycle ${loopText(found)}. The call returns FALSE.`)
        : tr('Não é CINZA: a condição é falsa.', 'Not GRAY: the condition is false.'), gray ? 'warning' : 'comparison', { edge, look: v });
      if (gray) {
        state.stack.pop();
        return false;
      }
      const white = state.color[v] === 0;
      add(L.ifWhite, white ? tr(`${v} é BRANCO`, `${v} is WHITE`) : tr(`${v} não é branco`, `${v} is not white`), white
        ? tr(`${v} ainda não foi visitado.`, `${v} has not been visited yet.`)
        : tr(`${v} é PRETO: já foi finalizado, e a aresta ${arc(u, v)} não indica ciclo.`, `${v} is BLACK: already finished, and the edge ${arc(u, v)} does not reveal a cycle.`), 'comparison', { edge, look: v });
      if (!white) continue;
      state.tree.push(edge);
      add(L.call, tr(`Chama DFS(${v})`, `Call DFS(${v})`), tr(`A chamada de ${u} espera a resposta.`, `The call for ${u} waits for the answer.`), 'update', { edge, look: v });
      const ok = visit(v, u);
      state.current = u;
      reset(vars, { u, v });
      add(L.call, tr(`DFS(${v}) devolveu ${ok ? 'VERDADEIRO' : 'FALSO'}`, `DFS(${v}) returned ${ok ? 'TRUE' : 'FALSE'}`), ok
        ? tr(`Nenhum ciclo por ${v}: ${u} continua.`, `No cycle through ${v}: ${u} carries on.`)
        : tr(`O FALSO é propagado: ${u} também devolve FALSO.`, `The FALSE is propagated: ${u} returns FALSE too.`), ok ? 'comparison' : 'warning', { edge, look: v });
      if (!ok) {
        state.stack.pop();
        return false;
      }
    }
    reset(vars, { u });
    add(L.forAdj, tr(`Fim de Adj[${u}]`, `End of Adj[${u}]`), adj[u].length
      ? tr(`Todos os sucessores de ${u} foram processados.`, `Every successor of ${u} has been processed.`)
      : tr(`${u} não tem sucessores.`, `${u} has no successors.`), 'reading');
    state.color[u] = 2;
    add(L.black, `${tr('estado', 'state')}[${u}] = ${colorName[2]}`, tr('Todos os que dependem dele, direta ou indiretamente, já terminaram.', 'Everything that depends on it, directly or indirectly, has already finished.'), 'success');
    state.post.push(u);
    add(L.post, tr(`${u} entra na pós-ordem`, `${u} joins the postorder`), `${tr('pós-ordem', 'postorder')} = ${brackets(state.post)}`, 'update');
    state.stack.pop();
    add(L.ret, tr('devolve VERDADEIRO', 'returns TRUE'), tr(`A chamada de ${u} termina sem encontrar ciclo.`, `The call for ${u} ends without finding a cycle.`), 'update');
    return true;
  };

  state.color = fill(vertices, 0);
  add(L.init, tr('Todos brancos', 'All white'), tr('A execução começa pelo programa principal; DFS(u) é chamada por ele.', 'Execution starts at the main program, which calls DFS(u).'), 'update');
  state.post = [];
  add(L.list, tr('Pós-ordem vazia', 'Empty postorder'), tr('Cada vértice entra nela quando sua visita termina.', 'Each vertex joins it when its visit ends.'), 'update');
  let ok = true;
  for (const s of vertices) {
    if (state.color[s] !== 0) continue;
    state.current = undefined;
    reset(vars, { u: s });
    add(L.for, tr(`Próximo branco: ${s}`, `Next white vertex: ${s}`), tr(`Chamar DFS(${s}).`, `Call DFS(${s}).`), 'reading', { vertex: s });
    ok = visit(s, null);
    state.current = undefined;
    if (!ok) break;
  }
  reset(vars);
  if (ok) add(L.for, tr('Nenhum vértice branco', 'No white vertex left'), tr('Todas as visitas terminaram.', 'Every visit has ended.'), 'reading');
  if (!ok) {
    state.result = false;
    output.push(tr(`Ciclo dirigido: ${loopText(found)}`, `Directed cycle: ${loopText(found)}`));
  }
  add(L.fail, ok ? tr('Nenhuma chamada falhou', 'No call failed') : tr('Uma chamada falhou', 'A call failed'), ok
    ? tr('O grafo é um DAG.', 'The graph is a DAG.')
    : tr(`Há o ciclo dirigido ${loopText(found)}: não existe ordenação topológica.`, `There is the directed cycle ${loopText(found)}: no topological order exists.`), ok ? 'comparison' : 'warning');
  if (!ok) return steps;
  state.order = [...state.post].reverse();
  state.result = true;
  output.push(`${tr('Pós-ordem', 'Postorder')}: ${brackets(state.post)}`, `${tr('Invertida', 'Reversed')}: ${brackets(state.order)}`);
  add(L.invert, tr('Inverte a pós-ordem', 'Reverse the postorder'), tr(`${brackets(state.order)}: cada vértice aparece antes de todos os seus sucessores.`, `${brackets(state.order)}: each vertex appears before all of its successors.`), 'success');
  return steps;
}

/** Confere uma ordem proposta: tamanho, vértices sem repetição e todas as arestas. */
function checkSteps(entry) {
  const { vertices, edges, order } = entry;
  const { L } = CHECK;
  const state = {
    position: {}, checked: fill(edges.map((_, i) => i), undefined), result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const invalid = (line, title, description, why, marks = {}) => {
    state.result = false;
    output.push(`${tr('Inválida', 'Invalid')}: ${why}`);
    add(line, title, description, 'warning', marks);
    return steps;
  };

  add(L.head, tr('A ordem proposta', 'The proposed order'), tr(`${brackets(order)}. Para toda aresta (u, v), u precisa aparecer antes de v.`, `${brackets(order)}. For every edge (u, v), u must appear before v.`), 'reading');
  const short = order.length !== vertices.length;
  add(L.size, `${order.length} ${short ? '≠' : '='} ${vertices.length}`, short
    ? tr('A ordem não tem um elemento para cada vértice.', 'The order does not have one element per vertex.')
    : tr('O tamanho confere.', 'The size matches.'), short ? 'warning' : 'comparison');
  if (short) {
    return invalid(L.noSize, tr('devolve FALSO', 'returns FALSE'), tr('Ordem incompleta (ou com elementos a mais): nem é preciso olhar as arestas.', 'Incomplete order (or with extra elements): no need to look at the edges.'), tr(`${order.length} elementos para ${vertices.length} vértices`, `${order.length} elements for ${vertices.length} vertices`));
  }
  add(L.map, tr('Nenhuma posição ainda', 'No position yet'), tr('pos[v] será a posição de v na ordem.', 'pos[v] will be the position of v in the order.'), 'update');
  for (let i = 1; i <= order.length; i += 1) {
    const v = order[i - 1];
    reset(vars, { i });
    add(L.for, `i = ${i}`, tr(`Posição ${i} de ${order.length}.`, `Position ${i} of ${order.length}.`), 'reading', { position: i - 1 });
    reset(vars, { i, v });
    add(L.get, `v = ${v}`, `${tr('ordem', 'order')}[${i}] = ${v}`, 'reading', { position: i - 1, vertex: v });
    const outside = !vertices.includes(v);
    const twice = state.position[v] !== undefined;
    const bad = outside || twice;
    add(L.ifBad, bad ? tr(`${v} não serve`, `${v} is not acceptable`) : tr(`${v} é novo`, `${v} is new`), outside
      ? tr(`${v} não é um vértice do grafo.`, `${v} is not a vertex of the graph.`)
      : (twice ? tr(`${v} já está na posição ${state.position[v]}.`, `${v} is already at position ${state.position[v]}.`) : tr('Pertence a V e ainda não apareceu.', 'It belongs to V and has not appeared yet.')), bad ? 'warning' : 'comparison', { position: i - 1, vertex: v });
    if (bad) {
      return invalid(L.noBad, tr('devolve FALSO', 'returns FALSE'), twice
        ? tr('Uma duplicata significa que outro vértice ficou de fora.', 'A duplicate means another vertex was left out.')
        : tr('A ordem cita um vértice que não existe.', 'The order names a vertex that does not exist.'), twice ? tr(`${v} repetido`, `${v} repeated`) : tr(`${v} não está em V`, `${v} is not in V`), { position: i - 1 });
    }
    state.position[v] = i;
    add(L.set, `pos[${v}] = ${i}`, tr(`${v} é o ${i}º da ordem.`, `${v} is number ${i} in the order.`), 'update', { position: i - 1, vertex: v });
  }
  reset(vars);
  add(L.for, tr('Posições anotadas', 'Positions recorded'), tr(`Os ${vertices.length} vértices aparecem exatamente uma vez.`, `All ${vertices.length} vertices appear exactly once.`), 'reading');
  for (let i = 0; i < edges.length; i += 1) {
    const [u, v] = edges[i];
    reset(vars, { u, v });
    add(L.arcs, tr(`Aresta ${arc(u, v)}`, `Edge ${arc(u, v)}`), tr(`Exige ${u} antes de ${v}.`, `It requires ${u} before ${v}.`), 'reading', { edge: i });
    const bad = state.position[u] > state.position[v];
    state.checked[i] = bad ? 'bad' : 'good';
    add(L.if, `pos[${u}] = ${state.position[u]}, pos[${v}] = ${state.position[v]}`, bad
      ? tr(`${v} aparece antes de ${u}: a aresta volta.`, `${v} comes before ${u}: the edge points backwards.`)
      : tr(`${u} vem antes de ${v}, como a aresta exige.`, `${u} comes before ${v}, as the edge requires.`), bad ? 'warning' : 'comparison', { edge: i });
    if (bad) {
      return invalid(L.no, tr('devolve FALSO', 'returns FALSE'), directedCycle(entry)
        ? tr(`Nenhuma ordem serve: o grafo tem o ciclo ${loopText(directedCycle(entry))}.`, `No order works: the graph has the cycle ${loopText(directedCycle(entry))}.`)
        : tr(`A precedência ${arc(u, v)} foi violada. O grafo é um DAG, então existe outra ordem que serve.`, `The precedence ${arc(u, v)} was violated. The graph is a DAG, so some other order works.`), tr(`${arc(u, v)} violada`, `${arc(u, v)} violated`), { edge: i });
    }
  }
  reset(vars);
  add(L.arcs, tr('Fim das arestas', 'No more edges'), tr('Nenhuma aresta volta.', 'No edge points backwards.'), 'reading');
  state.result = true;
  output.push(`${tr('Ordem válida', 'Valid order')}: ${brackets(order)}`);
  add(L.yes, tr('devolve VERDADEIRO', 'returns TRUE'), tr('Todas as arestas vão da esquerda para a direita. Não é preciso haver aresta entre vizinhos da ordem: uma ordenação topológica não é um caminho.', 'Every edge goes from left to right. Neighbors in the order need not be joined by an edge: a topological order is not a path.'), 'success');
  return steps;
}

/** O modelo de implantação: restrições de precedência, Kahn e a posição de cada atividade. */
function planSteps(entry) {
  const { vertices, edges, off } = entry;
  const { L } = PLAN;
  const active = edges.map((_, i) => i).filter((i) => !off.includes(i));
  const graph = { vertices, edges: active.map((i) => edges[i]) };
  const state = {
    built: false, order: undefined, position: {}, cycle: [], loop: [], result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));

  add(L.head, tr('Existe uma sequência de execução?', 'Is there an execution sequence?'), tr(`${vertices.length} atividades e ${active.length} restrições de precedência, sem pesos nem durações.`, `${vertices.length} activities and ${active.length} precedence constraints, with no weights or durations.`), 'reading');
  state.built = true;
  add(L.graph, tr('Atividades são vértices', 'Activities are vertices'), tr('Cada aresta (u, v) é a restrição p[u] < p[v]. Inverter a seta muda o problema.', 'Each edge (u, v) is the constraint p[u] < p[v]. Reversing the arrow changes the problem.'), 'update');
  const sequence = kahn(graph);
  state.order = sequence;
  add(L.kahn, tr('Executa o algoritmo de Kahn', 'Run Kahn\'s algorithm'), tr(`ordem = ${brackets(sequence)}`, `order = ${brackets(sequence)}`), 'update');
  const incomplete = sequence.length !== vertices.length;
  add(L.if, `${sequence.length} ${incomplete ? '≠' : '='} ${vertices.length}`, incomplete
    ? tr('Há atividades que nunca ficam disponíveis.', 'Some activities never become available.')
    : tr('Todas as atividades entraram na ordem.', 'Every activity made it into the order.'), incomplete ? 'warning' : 'comparison');
  if (incomplete) {
    const cycle = directedCycle(graph);
    state.cycle = cycleArcs({ edges }, cycle);
    state.loop = cycle;
    state.result = false;
    const chain = [...cycle, cycle[0]].map((v) => `p[${v}]`).join(' < ');
    output.push(tr('Inviável', 'Infeasible'), chain);
    add(L.no, tr('devolve inviável', 'returns infeasible'), tr(`${chain}: uma atividade teria de vir antes de si mesma. Revise a restrição que fecha o ciclo, ${arc(cycle.at(-1), cycle[0])}; se estiver errada, retire-a no × e teste de novo.`, `${chain}: an activity would have to come before itself. Review the constraint that closes the cycle, ${arc(cycle.at(-1), cycle[0])}; if it is wrong, remove it with × and test again.`), 'warning');
    return steps;
  }
  sequence.forEach((v, index) => {
    const i = index + 1;
    reset(vars, { i });
    add(L.forPos, `i = ${i}`, `${tr('ordem', 'order')}[${i}] = ${v}`, 'reading', { vertex: v });
    state.position[v] = i;
    add(L.pos, `p[${v}] = ${i}`, entry.names?.[v]
      ? tr(`${entry.names[v]} é a ${i}ª atividade da sequência.`, `${entry.names[v]} is activity number ${i} in the sequence.`)
      : tr(`${v} é a ${i}ª atividade da sequência.`, `${v} is activity number ${i} in the sequence.`), 'update', { vertex: v });
  });
  reset(vars);
  add(L.forPos, tr('Posições atribuídas', 'Positions assigned'), tr('Cada atividade tem uma posição distinta.', 'Each activity has a distinct position.'), 'reading');
  active.forEach((index) => {
    const [u, v] = edges[index];
    reset(vars, { u, v });
    add(L.forArc, tr(`Restrição ${arc(u, v)}`, `Constraint ${arc(u, v)}`), tr(`${u} deve terminar antes de ${v}.`, `${u} must end before ${v}.`), 'reading', { edge: index });
    add(L.check, `p[${u}] = ${state.position[u]} < p[${v}] = ${state.position[v]}`, tr('A restrição é respeitada.', 'The constraint is satisfied.'), 'success', { edge: index });
  });
  reset(vars);
  add(L.forArc, tr('Todas conferidas', 'All checked'), tr('Nenhuma restrição foi violada.', 'No constraint is violated.'), 'reading');
  state.result = true;
  const into = indegrees(graph);
  const start = vertices.filter((v) => !into[v]);
  output.push(`${tr('Viável', 'Feasible')}: ${brackets(sequence)}`, `${tr('Podem começar sem esperar', 'Can start without waiting')}: ${start.join(', ')}`);
  add(L.yes, tr('devolve viável, p', 'returns feasible, p'), start.length > 1
    ? tr(`${start.join(' e ')} não dependem de ninguém e podem começar em paralelo, se houver recursos. A sequência respeita as precedências, mas não garante a menor duração: não há função objetivo.`, `${start.join(' and ')} depend on nothing and may start in parallel, if there are resources. The sequence respects the precedences but does not guarantee the shortest duration: there is no objective function.`)
    : tr('A sequência respeita as precedências, mas não garante a menor duração: não há função objetivo.', 'The sequence respects the precedences but does not guarantee the shortest duration: there is no objective function.'), 'success');
  return steps;
}

/** Três ordens do mesmo DAG: Kahn com as fontes em uma ordem, na outra, e a DFS. */
function compareSteps(entry) {
  const state = { results: [], order: undefined, cycle: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const cycle = directedCycle(entry);
  const n = entry.vertices.length;
  const results = [
    [1, tr('Kahn, fontes A→Z', 'Kahn, sources A→Z'), kahn(entry)],
    [2, tr('Kahn, fontes Z→A', 'Kahn, sources Z→A'), kahn(entry, { reverse: true })],
    [3, tr('DFS invertida', 'Reversed DFS'), dfsOrder(entry).order],
  ];
  add(0, tr('Um DAG pode ter várias ordens', 'A DAG may have several orders'), tr('Dois vértices que nenhum caminho liga podem aparecer em qualquer ordem relativa.', 'Two vertices joined by no path may appear in either relative order.'), 'reading');
  for (const [line, name, order] of results) {
    const complete = Boolean(order) && order.length === n;
    const answer = complete ? order.join(', ') : (order ? tr(`parou: ${order.length} de ${n}`, `stopped: ${order.length} of ${n}`) : tr('aresta para CINZA', 'edge into GRAY'));
    state.results.push({ name, answer, wrong: !complete });
    state.order = complete ? order : undefined;
    state.cycle = complete ? [] : cycleArcs(entry, cycle);
    output.push(`${name}: ${answer}`);
    add(line, name, complete
      ? tr('Os números sob os vértices são as posições nesta ordem.', 'The numbers under the vertices are the positions in this order.')
      : tr(`O ciclo ${loopText(cycle)} impede qualquer ordem.`, `The cycle ${loopText(cycle)} rules out any order.`), complete ? 'update' : 'warning');
  }
  const orders = results.map(([, , order]) => order).filter((order) => order?.length === n);
  const distinct = new Set(orders.map((order) => order.join())).size;
  add(4, orders.length ? tr(`${distinct} ordem(ns) diferente(s)`, `${distinct} different order(s)`) : tr('Nada a conferir', 'Nothing to check'), orders.length
    ? tr('Todas passam na conferência: cada uma contém todos os vértices e nenhuma aresta volta.', 'All pass the check: each contains every vertex and no edge points backwards.')
    : tr('Nenhum dos métodos produziu uma ordem, e é isso que deve acontecer.', 'Neither method produced an order, which is what should happen.'), orders.length ? 'success' : 'warning');
  add(5, tr('Kahn ou DFS', 'Kahn or DFS'), tr('As duas custam O(V + E) com listas de adjacência e O(V) de memória extra. Kahn mostra as tarefas já disponíveis; a DFS reaproveita a busca em profundidade.', 'Both cost O(V + E) with adjacency lists and O(V) extra memory. Kahn shows the tasks already available; DFS reuses the depth-first search.'), 'success');
  return steps;
}

/** O que cada erro frequente responde no mesmo dígrafo. */
function mistakeSteps(entry) {
  const n = entry.vertices.length;
  const state = { results: [], order: undefined, cycle: [], extra: false };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const cycle = directedCycle(entry);
  const right = kahn(entry);
  const result = (line, name, answer, wrong, text, extra = false) => {
    state.results.push({ name, answer, wrong });
    state.extra = extra;
    state.cycle = line === 1 ? cycleArcs(entry, cycle) : [];
    output.push(`${name}: ${answer}`);
    add(line, name, text, wrong ? 'warning' : 'success');
  };
  const list = (order) => brackets(order);
  const cycleAnswer = (order) => tr(`ciclo (${order.length} de ${n})`, `cycle (${order.length} of ${n})`);
  const answerOf = (order) => (order.length === n ? list(order) : cycleAnswer(order));
  /** O que há de errado em uma ordem apresentada como resposta, ou `null`. */
  const problem = (order) => {
    if (cycle) return tr(`o grafo tem o ciclo ${loopText(cycle)}`, `the graph has the cycle ${loopText(cycle)}`);
    const index = violated(entry, order);
    return index < 0 ? null : tr(`a precedência ${arc(...entry.edges[index])} é violada`, `the precedence ${arc(...entry.edges[index])} is violated`);
  };

  add(0, tr('Quatro erros frequentes', 'Four common mistakes'), tr('O mesmo dígrafo, respondido certo e de quatro jeitos errados.', 'The same digraph, answered correctly and in four wrong ways.'), 'reading');
  result(1, tr('Correto', 'Correct'), answerOf(right), false, cycle
    ? tr(`Kahn para antes do fim por causa do ciclo ${loopText(cycle)}.`, `Kahn stops early because of the cycle ${loopText(cycle)}.`)
    : tr('Contém todos os vértices e respeita todas as arestas.', 'It contains every vertex and respects every edge.'));

  const back = kahn(reversed(entry));
  const backWrong = back.length === n && Boolean(problem(back));
  result(2, tr('Aresta invertida', 'Reversed edge'), answerOf(back), backWrong, backWrong
    ? tr(`Sintoma: no grafo real, ${problem(back)}. Correção: conferir a dependência e inserir (u, v), com u antes de v, antes de montar a adjacência.`, `Symptom: in the real graph, ${problem(back)}. Fix: check the dependency and insert (u, v), with u before v, before building the adjacency.`)
    : tr('Inverter as arestas não cria nem desfaz ciclos, por isso a resposta "ciclo" coincide.', 'Reversing the edges neither creates nor breaks cycles, so the "cycle" answer matches.'), true);

  const full = cycle ? right : right.slice(0, -1);
  const fake = full.length ? [...full, ...(n - full.length > 1 ? [full[0]] : [])] : [];
  result(3, tr('Só as arestas', 'Edges only'), tr(`aceita ${list(fake)}`, `accepts ${list(fake)}`), true, tr(`Sintoma: nenhuma aresta aparece invertida, mas ${new Set(fake).size} vértices distintos não são os ${n}. Correção: antes das arestas, conferir tamanho, domínio e duplicatas.`, `Symptom: no edge appears backwards, but ${new Set(fake).size} distinct vertices are not all ${n}. Fix: before the edges, check size, domain and duplicates.`));

  const early = kahn(entry, { early: true });
  const earlyWrong = early.length === n && Boolean(problem(early));
  result(4, tr('Enfileira cedo', 'Queues early'), answerOf(early), earlyWrong, earlyWrong
    ? tr(`Sintoma: um vértice entra na fila com predecessor pendente, e ${problem(early)}. Correção: enfileirar somente quando o grau chega a zero.`, `Symptom: a vertex is queued with a predecessor still pending, and ${problem(early)}. Fix: queue only when the degree reaches zero.`)
    : tr('Neste grafo o erro passa despercebido, por sorte da ordem de chegada. Experimente outro exemplo.', 'On this graph the mistake goes unnoticed, by luck of the arrival order. Try another example.'));

  const partial = right.length < n;
  result(5, tr('Sem contar', 'No count'), list(right), partial, partial
    ? tr(`Sintoma: a fila esvazia com ${right.length} < ${n} e a lista parcial é entregue como se fosse a ordem. Correção: se |ordem| ≠ |V|, informar o ciclo.`, `Symptom: the queue empties with ${right.length} < ${n} and the partial list is returned as if it were the order. Fix: if |order| ≠ |V|, report the cycle.`)
    : tr('Sem ciclo, a fila processa todos os vértices e o erro não aparece.', 'Without a cycle the queue processes every vertex and the mistake does not show.'));
  state.extra = false;
  add(6, tr('Compare as respostas', 'Compare the answers'), tr('Um bom conjunto de testes tem um DAG com duas fontes, um grafo com ciclo e uma ordem com vértice faltando ou repetido.', 'A good test set has a DAG with two sources, a graph with a cycle and an order with a missing or repeated vertex.'), 'success');
  return steps;
}

export const BUILDERS = {
  validar: checkSteps,
  kahn: kahnSteps,
  dfs: dfsSteps,
  ordens: compareSteps,
  modelo: planSteps,
  erros: mistakeSteps,
};

export const SUMMARY_CODE = { ordens: COMPARE, erros: MISTAKES };
export const LINE_CODE = {
  validar: CHECK.code, kahn: KAHN.code, dfs: DFS.code, modelo: PLAN.code,
};
