import { edgeText } from '../graph-basics/graph.js';
import { adjacency, edgeIndex } from '../bfs/model.js';
import { tr } from '../../core/i18n.js';
import {
  closedCycle, cycleEdges, findCycle, mistakes, twoColor,
} from './model.js';
import {
  ALTERNATE, COLORING, CYCLE, MISTAKES, PARTITION, QUESTIONS, SHIFTS,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços, o teste que os encerra, a entrada
// em cada chamada e o retorno para a linha que chamou. As telas de análise (`summary`) são a exceção.

const brackets = (list) => `[${list.join(', ')}]`;
const braces = (list) => (list.length ? `{${list.join(', ')}}` : '∅');
const loopText = (cycle) => [...cycle, cycle[0]].join(' → ');
const fill = (vertices, value) => Object.fromEntries(vertices.map((v) => [v, value]));
const bool = (value) => (value ? tr('verdadeiro', 'true') : tr('falso', 'false'));
const yesNo = (value) => (value ? tr('sim', 'yes') : tr('não', 'no'));
const number = (value) => (value < 0 ? '−1' : String(value));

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

const sidesText = (entry, color) => {
  const of = (c) => braces(entry.vertices.filter((v) => color[v] === c));
  return { U: `U = ${of(0)}`, W: `W = ${of(1)}` };
};

/** Confere uma partição dada: toda aresta precisa ligar os dois lados. */
function partitionSteps(entry) {
  const { vertices, edges, side } = entry;
  const { L } = PARTITION;
  const state = { color: { ...side }, checked: fill(edges.map((_, i) => i), undefined) };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const { U, W } = sidesText(entry, side);
  add(L.head, tr('A partição proposta', 'The proposed partition'), tr(`${U}, ${W}. Os conjuntos não se sobrepõem e juntos formam V; falta conferir as arestas.`, `${U}, ${W}. The sets do not overlap and together they form V; what is left is to check the edges.`), 'reading');
  for (let i = 0; i < edges.length; i += 1) {
    const [u, v] = edges[i];
    Object.assign(vars, { u, v });
    add(L.for, tr(`Aresta ${edgeText([u, v])}`, `Edge ${edgeText([u, v])}`), tr(`Conferir os extremos ${u} e ${v}.`, `Check the endpoints ${u} and ${v}.`), 'reading', { edge: i, vertex: u, other: v });
    const same = side[u] === side[v];
    const name = side[u] === 0 ? 'U' : 'W';
    state.checked[i] = same ? 'bad' : 'good';
    add(L.if, same ? tr(`${u} e ${v} em ${name}`, `${u} and ${v} in ${name}`) : tr('Lados opostos', 'Opposite sides'), same
      ? tr(`A aresta liga dois vértices de ${name}: esta partição não serve.`, `The edge joins two vertices of ${name}: this partition does not work.`)
      : tr('Um extremo está em U e o outro em W, como tem de ser.', 'One endpoint is in U and the other in W, as required.'), 'comparison', { edge: i, vertex: u, other: v });
    if (same) {
      output.push(tr(`${edgeText([u, v])}: os dois em ${name}`, `${edgeText([u, v])}: both in ${name}`));
      const bipartite = twoColor(entry).ok;
      add(L.no, tr('devolve falso', 'returns false'), bipartite
        ? tr('Esta divisão falhou, mas o grafo é bipartido: existe outra. Clique em um vértice para trocá-lo de lado.', 'This split failed, but the graph is bipartite: there is another one. Click a vertex to move it to the other side.')
        : tr('Aqui nenhuma divisão funciona: o grafo tem um ciclo ímpar e não é bipartido.', 'No split works here: the graph has an odd cycle and is not bipartite.'), 'warning', { edge: i });
      return steps;
    }
    output.push(tr(`${edgeText([u, v])}: atravessa`, `${edgeText([u, v])}: crosses`));
  }
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim das arestas', 'No more edges'), edges.length ? tr('Todas foram conferidas.', 'All of them have been checked.') : tr('Não há arestas: qualquer divisão serve.', 'There are no edges: any split works.'), 'reading');
  add(L.yes, tr('devolve verdadeiro', 'returns true'), tr('Toda aresta liga U a W: a partição é válida e o grafo é bipartido. Não é preciso que existam todas as arestas entre os lados.', 'Every edge joins U and W: the partition is valid and the graph is bipartite. Not every edge between the sides has to exist.'), 'success');
  return steps;
}

/** Alterna os dois lados ao longo de um ciclo de k vértices: só fecha quando k é par. */
function alternateSteps({ vertices }) {
  const { L } = ALTERNATE;
  const k = vertices.length;
  const state = { color: fill(vertices, -1), walked: [], closing: undefined };
  const vars = { k };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const name = (c) => (c === 0 ? 'U' : 'W');
  add(L.head, tr(`Um ciclo de comprimento ${k}`, `A cycle of length ${k}`), tr(`${loopText(vertices)}: ${k} arestas. Vamos alternar os lados a cada aresta.`, `${loopText(vertices)}: ${k} edges. We alternate sides at each edge.`), 'reading');
  state.color[vertices[0]] = 0;
  output.push(`${vertices[0]} → ${name(0)}`);
  add(L.first, tr(`lado[${vertices[0]}] = 0`, `side[${vertices[0]}] = 0`), tr('O ponto de partida pode ficar em qualquer um dos lados.', 'The starting point can go on either side.'), 'update', { vertex: vertices[0] });
  for (let i = 1; i < k; i += 1) {
    vars.i = i;
    const u = vertices[i - 1];
    const v = vertices[i];
    add(L.for, `i = ${i}`, tr(`Próxima aresta: ${edgeText([u, v])}.`, `Next edge: ${edgeText([u, v])}.`), 'reading', { edge: i - 1 });
    state.color[v] = 1 - state.color[u];
    state.walked.push(i - 1);
    output.push(`${v} → ${name(state.color[v])}`);
    add(L.set, tr(`lado[${v}] = ${state.color[v]}`, `side[${v}] = ${state.color[v]}`), tr(`${v} vai para o lado oposto ao de ${u}.`, `${v} goes to the side opposite to ${u}.`), 'update', { edge: i - 1, vertex: v });
  }
  delete vars.i;
  add(L.for, tr('Fim do percurso', 'End of the walk'), tr(`Falta a aresta que fecha o ciclo, ${edgeText([vertices[k - 1], vertices[0]])}.`, `Only the closing edge is left, ${edgeText([vertices[k - 1], vertices[0]])}.`), 'reading', { edge: k - 1 });
  const odd = state.color[vertices[k - 1]] === state.color[vertices[0]];
  state.closing = odd ? 'bad' : 'good';
  add(L.if, odd ? tr('Mesmo lado', 'Same side') : tr('Lados opostos', 'Opposite sides'), tr(`${vertices[k - 1]} está em ${name(state.color[vertices[k - 1]])} e ${vertices[0]} em ${name(state.color[vertices[0]])}.`, `${vertices[k - 1]} is in ${name(state.color[vertices[k - 1]])} and ${vertices[0]} is in ${name(state.color[vertices[0]])}.`), 'comparison', { edge: k - 1 });
  output.push(odd ? tr(`k = ${k} é ímpar: conflito`, `k = ${k} is odd: conflict`) : tr(`k = ${k} é par: sem conflito`, `k = ${k} is even: no conflict`));
  add(odd ? L.no : L.yes, odd ? tr('devolve falso', 'returns false') : tr('devolve verdadeiro', 'returns true'), odd
    ? tr(`Para voltar ao lado inicial seriam necessárias trocas em número par; o ciclo tem ${k} arestas. Um grafo com ciclo ímpar não é bipartido.`, `Getting back to the starting side takes an even number of switches; the cycle has ${k} edges. A graph with an odd cycle is not bipartite.`)
    : tr(`O ciclo tem ${k} arestas, um número par: os lados alternam até o fim. Um ciclo par não impede a bipartição (mas um ciclo par isolado também não a garante para o grafo inteiro).`, `The cycle has ${k} edges, an even number: the sides alternate all the way. An even cycle does not prevent bipartiteness (but one even cycle does not guarantee it for the whole graph either).`), odd ? 'warning' : 'success');
  return steps;
}

/** A 2-coloração por BFS, com a numeração dos slides. */
function coloringSteps(entry) {
  const { vertices, edges } = entry;
  const { L } = COLORING;
  const adj = adjacency(entry, false);
  const state = {
    color: fill(vertices, undefined), queue: [], tree: [], conflict: undefined, cycle: [], current: undefined, result: undefined,
  };
  const parent = fill(vertices, null);
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const queueText = () => `${tr('fila', 'queue')} = ${brackets(state.queue)}`;
  const clear = () => Object.keys(vars).forEach((key) => { delete vars[key]; });

  /** BFS_COR a partir da raiz já colorida e enfileirada; devolve falso no primeiro conflito. */
  const bfs = (s) => {
    clear();
    add(L.bfsHead, tr(`BFS_COR a partir de ${s}`, `BFS_COLOR from ${s}`), tr(`A busca vai colorir a componente de ${s}.`, `The search will color the component of ${s}.`), 'reading', { vertex: s });
    for (;;) {
      clear();
      add(L.while, state.queue.length ? tr('A fila não está vazia', 'The queue is not empty') : tr('A fila está vazia', 'The queue is empty'), state.queue.length
        ? queueText()
        : tr(`Toda a componente de ${s} foi examinada.`, `The whole component of ${s} has been examined.`), 'comparison');
      if (!state.queue.length) break;
      const u = state.queue.shift();
      vars.u = u;
      state.current = u;
      add(L.pop, `u = ${u}`, tr(`${u} (cor ${state.color[u]}) sai da frente da fila. ${queueText()}`, `${u} (color ${state.color[u]}) leaves the front of the queue. ${queueText()}`), 'update');
      for (const v of adj[u]) {
        const edge = edgeIndex(edges, false, u, v);
        vars.v = v;
        add(L.forAdj, tr(`Vizinho ${v} de ${u}`, `Neighbor ${v} of ${u}`), tr(`Vizinhos de ${u}: ${brackets(adj[u])}, em ordem crescente.`, `Neighbors of ${u}: ${brackets(adj[u])}, in ascending order.`), 'reading', { edge, look: v });
        const fresh = state.color[v] === -1;
        add(L.ifNew, fresh ? tr(`${v} está sem cor`, `${v} has no color`) : tr(`${v} já tem cor`, `${v} already has a color`), fresh
          ? tr(`cor[${v}] = −1: ${v} é um vizinho novo.`, `color[${v}] = −1: ${v} is a new neighbor.`)
          : tr(`cor[${v}] = ${state.color[v]}. Resta comparar com a cor de ${u}.`, `color[${v}] = ${state.color[v]}. What is left is to compare it with the color of ${u}.`), 'comparison', { edge, look: v, cell: v });
        if (fresh) {
          state.color[v] = 1 - state.color[u];
          parent[v] = u;
          state.tree.push(edge);
          add(L.paint, tr(`cor[${v}] = ${state.color[v]}`, `color[${v}] = ${state.color[v]}`), tr(`A cor oposta à de ${u}, atribuída já na descoberta.`, `The color opposite to that of ${u}, assigned right at discovery.`), 'update', { edge, look: v, cell: v });
          state.queue.push(v);
          add(L.pushV, tr(`Insere ${v} na fila`, `Insert ${v} into the queue`), queueText(), 'update', { edge, look: v, pushed: true });
          continue;
        }
        const same = state.color[v] === state.color[u];
        if (same) {
          state.conflict = edge;
          state.cycle = cycleEdges(entry, closedCycle(parent, u, v));
        }
        add(L.ifSame, same ? tr('Mesma cor: conflito', 'Same color: conflict') : tr('Cores diferentes', 'Different colors'), same
          ? tr(`A aresta ${edgeText([u, v])} liga dois vértices de cor ${state.color[u]}.`, `The edge ${edgeText([u, v])} joins two vertices of color ${state.color[u]}.`)
          : tr(`${edgeText([u, v])} liga cores ${state.color[u]} e ${state.color[v]}: nada a fazer.`, `${edgeText([u, v])} joins colors ${state.color[u]} and ${state.color[v]}: nothing to do.`), same ? 'warning' : 'comparison', { edge, look: v });
        if (same) {
          add(L.bfsNo, tr('BFS_COR devolve falso', 'BFS_COLOR returns false'), tr('A busca para aqui; o que não foi alcançado continua sem cor.', 'The search stops here; whatever was not reached stays uncolored.'), 'warning', { edge });
          return { u, v };
        }
      }
      delete vars.v;
      add(L.forAdj, tr(`Fim dos vizinhos de ${u}`, `No more neighbors of ${u}`), adj[u].length
        ? tr(`Todos os vizinhos de ${u} foram examinados.`, `Every neighbor of ${u} has been examined.`)
        : tr(`${u} não tem vizinhos: é um vértice isolado.`, `${u} has no neighbors: it is an isolated vertex.`), 'reading');
      state.current = undefined;
    }
    add(L.bfsYes, tr('BFS_COR devolve verdadeiro', 'BFS_COLOR returns true'), tr('Nenhuma aresta desta componente liga cores iguais.', 'No edge of this component joins equal colors.'), 'success');
    return null;
  };

  add(L.head, tr('O grafo é bipartido?', 'Is the graph bipartite?'), tr('Tentar pintar os vértices com as cores 0 e 1 sem repetir cor nas pontas de uma aresta.', 'Try to paint the vertices with colors 0 and 1 without repeating a color across an edge.'), 'reading');
  for (const v of vertices) {
    state.color[v] = -1;
    add(L.init, tr(`cor[${v}] = −1`, `color[${v}] = −1`), tr('−1 quer dizer "sem cor".', '−1 means "no color".'), 'update', { vertex: v, cell: v });
  }
  for (const s of vertices) {
    clear();
    vars.s = s;
    add(L.for, tr(`Vértice ${s}`, `Vertex ${s}`), tr('O laço externo garante que nenhuma componente fique de fora.', 'The outer loop makes sure no component is left out.'), 'reading', { vertex: s });
    const fresh = state.color[s] === -1;
    add(L.if, fresh ? tr(`${s} está sem cor`, `${s} has no color`) : tr(`${s} já tem cor`, `${s} already has a color`), fresh
      ? tr(`Nenhuma busca anterior chegou a ${s}: começa uma componente.`, `No earlier search reached ${s}: a component begins.`)
      : tr(`${s} já foi colorido por uma busca anterior.`, `${s} was already colored by an earlier search.`), 'comparison', { vertex: s, cell: s });
    if (!fresh) continue;
    state.color[s] = 0;
    add(L.zero, tr(`cor[${s}] = 0`, `color[${s}] = 0`), tr('A primeira cor de cada componente é escolha nossa.', 'The first color of each component is our choice.'), 'update', { vertex: s, cell: s });
    state.queue = [];
    add(L.queue, tr('Fila vazia', 'Empty queue'), tr('Uma fila nova para cada componente.', 'A new queue for each component.'), 'update', { vertex: s });
    state.queue.push(s);
    add(L.push, tr(`Insere ${s} na fila`, `Insert ${s} into the queue`), queueText(), 'update', { vertex: s, pushed: true });
    add(L.call, tr('Chama BFS_COR', 'Call BFS_COLOR'), tr('O laço externo espera a resposta da busca.', 'The outer loop waits for the answer of the search.'), 'update', { vertex: s });
    const conflict = bfs(s);
    clear();
    vars.s = s;
    state.current = undefined;
    if (conflict) {
      const { u, v } = conflict;
      const odd = closedCycle(parent, u, v);
      add(L.call, tr('BFS_COR devolveu falso', 'BFS_COLOR returned false'), tr(`O conflito é a aresta ${edgeText([u, v])}.`, `The conflict is the edge ${edgeText([u, v])}.`), 'warning', { showCycle: true });
      state.result = false;
      output.push(tr(`Conflito: ${edgeText([u, v])}`, `Conflict: ${edgeText([u, v])}`), tr(`Ciclo ímpar: ${loopText(odd)}`, `Odd cycle: ${loopText(odd)}`), tr('BIPARTIDO = falso', 'BIPARTITE = false'));
      add(L.no, tr('devolve falso', 'returns false'), tr(`Os caminhos da árvore da BFS até ${u} e ${v}, mais a aresta ${edgeText([u, v])}, formam o ciclo ${loopText(odd)}, de comprimento ${odd.length}, ímpar. O grafo não é bipartido.`, `The BFS tree paths to ${u} and ${v}, plus the edge ${edgeText([u, v])}, form the cycle ${loopText(odd)}, of length ${odd.length}, which is odd. The graph is not bipartite.`), 'warning', { showCycle: true });
      return steps;
    }
    add(L.call, tr('BFS_COR devolveu verdadeiro', 'BFS_COLOR returned true'), tr('A componente está colorida sem conflito.', 'The component is colored with no conflict.'), 'success', { vertex: s });
  }
  clear();
  add(L.for, tr('Fim dos vértices', 'No more vertices'), tr('Todas as componentes foram testadas.', 'Every component has been tested.'), 'reading');
  state.result = true;
  const { U, W } = sidesText(entry, state.color);
  output.push(U, W, tr('BIPARTIDO = verdadeiro', 'BIPARTITE = true'));
  add(L.yes, tr('devolve verdadeiro', 'returns true'), tr(`Bipartido: ${U} e ${W}. Cada vértice entrou uma vez na fila e cada aresta foi examinada duas vezes: O(V + E).`, `Bipartite: ${U} and ${W}. Each vertex entered the queue once and each edge was examined twice: O(V + E).`), 'success');
  return steps;
}

/** A detecção de ciclos com DFS e vértice pai, com a numeração dos slides. */
function cycleSteps(entry) {
  const { vertices, edges } = entry;
  const { L } = CYCLE;
  const adj = adjacency(entry, false);
  const state = {
    visited: fill(vertices, undefined), parent: fill(vertices, undefined), stack: [], tree: [], skipped: [], cycle: [], current: undefined, result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const pai = tr('pai', 'parent');
  const setVars = (next) => {
    Object.keys(vars).forEach((key) => { delete vars[key]; });
    Object.assign(vars, next);
  };
  let found = null;

  const visit = (u, parentName) => {
    const shown = parentName ?? '−1';
    state.stack.push(u);
    state.current = u;
    setVars({ u, pai: shown });
    add(L.visitHead, tr(`VISITA(${u}, ${shown})`, `VISIT(${u}, ${shown})`), parentName
      ? tr(`A chamada de ${u} vai para o topo da pilha; quem a descobriu foi ${parentName}.`, `The call for ${u} goes to the top of the stack; ${parentName} discovered it.`)
      : tr(`${u} é a raiz desta componente: não tem pai, e usamos −1.`, `${u} is the root of this component: it has no parent, so we use −1.`), 'reading', { vertex: u });
    state.visited[u] = true;
    state.parent[u] = shown;
    add(L.mark, tr(`visitado[${u}] = verdadeiro`, `visited[${u}] = true`), `${pai}[${u}] = ${shown}`, 'update', { vertex: u, cell: `visited:${u}` });
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, false, u, v);
      setVars({ u, pai: shown, v });
      add(L.forAdj, tr(`Vizinho ${v} de ${u}`, `Neighbor ${v} of ${u}`), tr(`Vizinhos de ${u}: ${brackets(adj[u])}, em ordem alfabética.`, `Neighbors of ${u}: ${brackets(adj[u])}, in alphabetical order.`), 'reading', { edge, look: v });
      const fresh = !state.visited[v];
      add(L.ifNew, fresh ? tr(`${v} não foi visitado`, `${v} is not visited`) : tr(`${v} já foi visitado`, `${v} is already visited`), fresh
        ? tr(`A busca vai descer por ${v}.`, `The search goes down through ${v}.`)
        : tr(`Falta saber se ${v} é o pai de ${u}.`, `It remains to find out whether ${v} is the parent of ${u}.`), 'comparison', { edge, look: v, cell: `visited:${v}` });
      if (fresh) {
        state.tree.push(edge);
        add(L.recurse, tr(`Chama VISITA(${v}, ${u})`, `Call VISIT(${v}, ${u})`), tr(`A chamada de ${u} fica suspensa.`, `The call for ${u} is suspended.`), 'update', { edge, look: v });
        const result = visit(v, u);
        state.current = u;
        setVars({ u, pai: shown, v });
        add(L.recurse, tr(`VISITA(${v}, ${u}) devolveu ${bool(result)}`, `VISIT(${v}, ${u}) returned ${bool(result)}`), result
          ? tr('O ciclo encontrado lá embaixo é propagado para cima.', 'The cycle found below is propagated upwards.')
          : tr(`Nada de ciclo por ${v}: ${u} segue para o próximo vizinho.`, `No cycle through ${v}: ${u} moves on to the next neighbor.`), result ? 'warning' : 'update', { edge, look: v });
        if (result) {
          add(L.up, tr('devolve verdadeiro', 'returns true'), tr(`A chamada de ${u} também termina, com a resposta verdadeira.`, `The call for ${u} ends too, answering true.`), 'warning', { vertex: u });
          state.stack.pop();
          return true;
        }
        continue;
      }
      const other = v !== parentName;
      if (other) {
        found = state.stack.slice(state.stack.indexOf(v));
        state.cycle = cycleEdges(entry, found);
      } else state.skipped.push(edgeText([u, v]));
      add(L.ifOther, other ? `${v} ≠ ${shown}` : tr(`${v} é o pai`, `${v} is the parent`), other
        ? tr(`${v} já foi visitado e não é o pai de ${u}: a aresta ${edgeText([u, v])} fecha um ciclo.`, `${v} is already visited and is not the parent of ${u}: the edge ${edgeText([u, v])} closes a cycle.`)
        : tr(`É a mesma aresta ${edgeText([u, v])} por onde a busca chegou, vista do outro lado: ignorar.`, `It is the same edge ${edgeText([u, v])} the search came through, seen from the other side: ignore it.`), other ? 'warning' : 'comparison', { edge, look: v });
      if (other) {
        add(L.cycle, tr('devolve verdadeiro', 'returns true'), tr(`Ciclo ${loopText(found)}: o caminho da árvore de ${v} até ${u} mais a aresta ${edgeText([u, v])}.`, `Cycle ${loopText(found)}: the tree path from ${v} to ${u} plus the edge ${edgeText([u, v])}.`), 'warning', { edge });
        state.stack.pop();
        return true;
      }
    }
    setVars({ u, pai: shown });
    add(L.forAdj, tr(`Fim dos vizinhos de ${u}`, `No more neighbors of ${u}`), adj[u].length
      ? tr(`Todos os vizinhos de ${u} foram examinados.`, `Every neighbor of ${u} has been examined.`)
      : tr(`${u} não tem vizinhos: é um vértice isolado.`, `${u} has no neighbors: it is an isolated vertex.`), 'reading', { vertex: u });
    add(L.done, tr('devolve falso', 'returns false'), tr(`Nenhum ciclo foi encontrado a partir de ${u}.`, `No cycle was found from ${u}.`), 'update', { vertex: u });
    state.stack.pop();
    return false;
  };

  add(L.head, tr('Há algum ciclo?', 'Is there any cycle?'), tr('Uma DFS que lembra de onde veio: um vizinho já visitado, diferente do pai, denuncia um ciclo.', 'A DFS that remembers where it came from: a visited neighbor other than the parent gives a cycle away.'), 'reading');
  for (const v of vertices) {
    state.visited[v] = false;
    add(L.init, tr(`visitado[${v}] = falso`, `visited[${v}] = false`), tr('Ninguém foi visitado ainda.', 'Nobody has been visited yet.'), 'update', { vertex: v, cell: `visited:${v}` });
  }
  for (const s of vertices) {
    setVars({ s });
    add(L.for, tr(`Vértice ${s}`, `Vertex ${s}`), tr('O laço externo reinicia a busca em cada componente.', 'The outer loop restarts the search in each component.'), 'reading', { vertex: s });
    const fresh = !state.visited[s];
    add(L.if, fresh ? tr(`${s} não foi visitado`, `${s} is not visited`) : tr(`${s} já foi visitado`, `${s} is already visited`), fresh
      ? tr(`Começa uma busca em ${s}.`, `A search starts at ${s}.`)
      : tr('Pertence a uma componente já examinada.', 'It belongs to a component already examined.'), 'comparison', { vertex: s, cell: `visited:${s}` });
    if (!fresh) continue;
    add(L.call, tr(`Chama VISITA(${s}, −1)`, `Call VISIT(${s}, −1)`), tr('A raiz não tem pai.', 'The root has no parent.'), 'update', { vertex: s });
    const result = visit(s, null);
    state.current = undefined;
    setVars({ s });
    add(L.call, tr(`VISITA(${s}, −1) devolveu ${bool(result)}`, `VISIT(${s}, −1) returned ${bool(result)}`), result
      ? tr('Há um ciclo nesta componente.', 'There is a cycle in this component.')
      : tr(`A componente de ${s} é uma árvore.`, `The component of ${s} is a tree.`), result ? 'warning' : 'success', { vertex: s });
    if (result) {
      state.result = true;
      const left = vertices.filter((v) => !state.visited[v]);
      output.push(tr(`Ciclo: ${loopText(found)}`, `Cycle: ${loopText(found)}`), tr('TEM_CICLO = verdadeiro', 'HAS_CYCLE = true'));
      add(L.found, tr('devolve verdadeiro', 'returns true'), left.length
        ? tr(`O grafo tem o ciclo ${loopText(found)}, de comprimento ${found.length}. Sem visita: ${left.join(', ')}. Basta um ciclo para responder.`, `The graph has the cycle ${loopText(found)}, of length ${found.length}. Not visited: ${left.join(', ')}. One cycle is enough to answer.`)
        : tr(`O grafo tem o ciclo ${loopText(found)}, de comprimento ${found.length}.`, `The graph has the cycle ${loopText(found)}, of length ${found.length}.`), 'warning');
      return steps;
    }
  }
  setVars({});
  add(L.for, tr('Fim dos vértices', 'No more vertices'), tr('Todas as componentes foram examinadas.', 'Every component has been examined.'), 'reading');
  state.result = false;
  output.push(tr('TEM_CICLO = falso', 'HAS_CYCLE = false'));
  add(L.none, tr('devolve falso', 'returns false'), tr('Não há ciclo: o grafo é uma floresta. Cada vizinho já visitado que apareceu era o pai.', 'There is no cycle: the graph is a forest. Every visited neighbor that showed up was the parent.'), 'success');
  return steps;
}

/** As duas perguntas estruturais sobre o mesmo grafo. */
function questionSteps(entry) {
  const { vertices } = entry;
  const colored = twoColor(entry);
  const cycle = findCycle(entry);
  const state = { color: fill(vertices, undefined), conflict: undefined, cycle: [], answers: {} };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(0, tr('Duas perguntas, dois testes', 'Two questions, two tests'), tr('Ser bipartido e ter ciclo são propriedades diferentes.', 'Being bipartite and having a cycle are different properties.'), 'reading');
  state.color = { ...colored.color };
  state.conflict = colored.conflict ? edgeIndex(entry.edges, false, ...colored.conflict) : undefined;
  state.answers.bipartite = colored.ok;
  vars.bipartido = yesNo(colored.ok);
  output.push(`${tr('Bipartido', 'Bipartite')}: ${yesNo(colored.ok)}`);
  add(1, `${tr('bipartido', 'bipartite')} = ${bool(colored.ok)}`, colored.ok
    ? tr('A 2-coloração termina sem nenhuma aresta de mesma cor.', 'The 2-coloring ends with no edge joining equal colors.')
    : tr(`A aresta ${edgeText(colored.conflict)} liga dois vértices da mesma cor.`, `The edge ${edgeText(colored.conflict)} joins two vertices of the same color.`), colored.ok ? 'success' : 'warning');
  state.cycle = cycleEdges(entry, cycle);
  state.answers.cycle = Boolean(cycle);
  vars.ciclo = yesNo(Boolean(cycle));
  output.push(`${tr('Tem ciclo', 'Has a cycle')}: ${yesNo(Boolean(cycle))}`);
  add(2, `${tr('ciclo', 'cycle')} = ${bool(Boolean(cycle))}`, cycle
    ? tr(`A DFS encontra ${loopText(cycle)}, de comprimento ${cycle.length}.`, `The DFS finds ${loopText(cycle)}, of length ${cycle.length}.`)
    : tr('Nenhum vizinho visitado além do pai: não há ciclo.', 'No visited neighbor other than the parent: there is no cycle.'), cycle ? 'update' : 'success');
  let verdict;
  if (colored.ok && !cycle) verdict = tr('Sem ciclos, o grafo é uma floresta, e toda floresta é bipartida.', 'With no cycles the graph is a forest, and every forest is bipartite.');
  else if (colored.ok) verdict = tr('Há ciclo e o grafo é bipartido: todos os ciclos dele são pares.', 'There is a cycle and the graph is bipartite: all of its cycles are even.');
  else verdict = tr('Não é bipartido: existe um ciclo ímpar, mesmo que o ciclo achado pela DFS seja outro.', 'It is not bipartite: there is an odd cycle, even if the cycle found by the DFS is a different one.');
  add(3, tr(`devolve (${bool(colored.ok)}, ${bool(Boolean(cycle))})`, `returns (${bool(colored.ok)}, ${bool(Boolean(cycle))})`), verdict, 'success');
  return steps;
}

/** Os conflitos entram um por vez; a divisão só é refeita quando um deles cai no mesmo turno. */
function shiftSteps(entry) {
  const { vertices, novos } = entry;
  const { L } = SHIFTS;
  let edges = [...entry.edges];
  const state = {
    color: fill(vertices, undefined), links: novos.map(() => 'waiting'), conflict: undefined, cycle: [], result: undefined,
  };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const shifts = () => [0, 1].map((c) => tr(`Turno ${c}: ${braces(vertices.filter((v) => state.color[v] === c))}`, `Shift ${c}: ${braces(vertices.filter((v) => state.color[v] === c))}`));
  const solve = () => twoColor({ vertices, edges });
  // Índices no desenho: as arestas originais e, depois delas, os conflitos novos.
  const drawn = { vertices, edges: [...entry.edges, ...novos] };
  const oddText = (colored) => closedCycle(colored.parent, ...colored.conflict);
  const showOdd = (colored) => {
    const cycle = oddText(colored);
    state.conflict = edgeIndex(drawn.edges, false, ...colored.conflict);
    state.cycle = cycleEdges(drawn, cycle);
    state.result = false;
    return cycle;
  };

  add(L.head, tr('Manutenção em dois turnos', 'Maintenance in two shifts'), tr('Cada vértice é um serviço; cada aresta proíbe os dois no mesmo turno. A variável x[v] vale 0 ou 1.', 'Each vertex is a service; each edge forbids the two in the same shift. The variable x[v] is 0 or 1.'), 'reading');
  let current = solve();
  state.color = current.ok ? { ...current.color } : fill(vertices, undefined);
  add(L.solve, tr('x = DUAS_CORES(G)', 'x = TWO_COLORS(G)'), tr('É a 2-coloração por BFS: turno 0 e turno 1 são as duas cores.', 'This is the BFS 2-coloring: shift 0 and shift 1 are the two colors.'), 'update');
  add(L.ifNone, current.ok ? tr('Há solução', 'There is a solution') : tr('Sem solução', 'No solution'), current.ok
    ? tr('Nenhum conflito ficou dentro de um turno.', 'No conflict ended up inside one shift.')
    : tr('Os conflitos já formam um ciclo ímpar.', 'The conflicts already form an odd cycle.'), current.ok ? 'comparison' : 'warning');
  if (!current.ok) {
    state.color = { ...current.color };
    const cycle = showOdd(current);
    output.push(tr(`Inviável: ciclo ${loopText(cycle)}`, `Infeasible: cycle ${loopText(cycle)}`));
    add(L.none, tr('devolve inviável', 'returns infeasible'), tr(`O ciclo ${loopText(cycle)} tem comprimento ímpar: dois turnos não bastam.`, `The cycle ${loopText(cycle)} has odd length: two shifts are not enough.`), 'warning');
    return steps;
  }
  output.push(...shifts());
  for (let i = 0; i < novos.length; i += 1) {
    const [u, v] = novos[i];
    const name = edgeText([u, v]);
    Object.assign(vars, { u, v });
    state.links[i] = 'current';
    add(L.for, tr(`Novo conflito ${name}`, `New conflict ${name}`), tr(`${u} e ${v} não podem mais ficar no mesmo turno.`, `${u} and ${v} can no longer be in the same shift.`), 'reading', { vertex: u, other: v });
    edges = [...edges, [u, v]];
    state.links[i] = 'added';
    add(L.add, tr(`Acrescenta ${name}`, `Add ${name}`), tr('A restrição x[u] ≠ x[v] entra no modelo.', 'The constraint x[u] ≠ x[v] joins the model.'), 'update', { vertex: u, other: v });
    const same = state.color[u] === state.color[v];
    add(L.if, `x[${u}] = ${number(state.color[u])}, x[${v}] = ${number(state.color[v])}`, same
      ? tr('Os dois estão no mesmo turno: a divisão atual viola a restrição. Talvez exista outra.', 'Both are in the same shift: the current split violates the constraint. There may be another one.')
      : tr('Turnos diferentes: a divisão atual continua valendo.', 'Different shifts: the current split still holds.'), 'comparison', { vertex: u, other: v });
    if (!same) {
      output.push(tr(`${name}: já atendido`, `${name}: already satisfied`));
      continue;
    }
    current = solve();
    if (current.ok) state.color = { ...current.color };
    add(L.again, tr('x = DUAS_CORES(G)', 'x = TWO_COLORS(G)'), tr('Refazer a 2-coloração com a restrição nova.', 'Redo the 2-coloring with the new constraint.'), 'update', { vertex: u, other: v });
    add(L.ifFail, current.ok ? tr('Ainda há solução', 'There is still a solution') : tr('Sem solução', 'No solution'), current.ok
      ? tr('Bastou trocar os turnos de uma parte do grafo.', 'Swapping the shifts of one part of the graph was enough.')
      : tr(`Com ${name} aparece um ciclo ímpar.`, `With ${name} an odd cycle appears.`), current.ok ? 'success' : 'warning', { vertex: u, other: v });
    if (!current.ok) {
      const cycle = showOdd(current);
      output.push(tr(`${name}: inviável, ciclo ${loopText(cycle)}`, `${name}: infeasible, cycle ${loopText(cycle)}`));
      add(L.fail, tr('devolve inviável', 'returns infeasible'), tr(`O ciclo ${loopText(cycle)} tem comprimento ${cycle.length}: não existe divisão em dois turnos.`, `The cycle ${loopText(cycle)} has length ${cycle.length}: there is no split into two shifts.`), 'warning');
      return steps;
    }
    output.push(tr(`${name}: turnos refeitos`, `${name}: shifts redone`), ...shifts());
  }
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim dos conflitos novos', 'No more new conflicts'), novos.length ? tr('Todos foram incluídos.', 'All of them have been added.') : tr('Não há conflito novo: clique em dois serviços para propor um.', 'There is no new conflict: click two services to propose one.'), 'reading');
  state.result = true;
  add(L.ret, tr('devolve x', 'returns x'), tr(`Solução viável com ${edges.length} conflito(s), todos entre turnos diferentes. É um problema de viabilidade: não há função objetivo, e capacidade ou duração pediriam restrições a mais.`, `A feasible solution with ${edges.length} conflict(s), all between different shifts. This is a feasibility problem: there is no objective function, and capacity or duration would need extra constraints.`), 'success');
  return steps;
}

/** O que cada erro frequente responde no mesmo grafo. */
function mistakeSteps(entry) {
  const { vertices } = entry;
  const found = mistakes(entry);
  const colored = twoColor(entry);
  const hasCycle = Boolean(found.cycle);
  const state = { color: fill(vertices, undefined), conflict: undefined, cycle: [], results: [], dim: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const paint = () => {
    state.color = { ...colored.color };
    state.conflict = colored.conflict ? edgeIndex(entry.edges, false, ...colored.conflict) : undefined;
    state.cycle = [];
    state.dim = [];
  };
  const result = (line, name, answer, wrong, description) => {
    state.results.push({ name, answer, wrong });
    output.push(`${name}: ${answer}`);
    add(line, answer, description, wrong ? 'warning' : 'success');
  };
  const bip = (value) => (value ? tr('bipartido', 'bipartite') : tr('não é bipartido', 'not bipartite'));
  const cyc = (value) => (value ? tr('tem ciclo', 'has a cycle') : tr('sem ciclo', 'no cycle'));

  add(0, tr('Quatro erros frequentes', 'Four common mistakes'), tr('O mesmo grafo, respondido certo e de quatro jeitos errados.', 'The same graph, answered correctly and in four wrong ways.'), 'reading');
  paint();
  result(1, tr('Correto', 'Correct'), `${bip(found.bipartite)}, ${cyc(hasCycle)}`, false, tr('Todas as componentes são testadas, e o vizinho que é o pai não conta como ciclo.', 'Every component is tested, and the neighbor that is the parent does not count as a cycle.'));
  const inFirst = new Set(found.first.vertices);
  state.color = Object.fromEntries(vertices.map((v) => [v, inFirst.has(v) ? colored.color[v] : undefined]));
  state.conflict = undefined;
  state.dim = vertices.filter((v) => !inFirst.has(v));
  const firstWrong = found.first.bipartite !== found.bipartite;
  result(2, tr('Só a primeira componente', 'First component only'), bip(found.first.bipartite), firstWrong, firstWrong
    ? tr('Sintoma: um ciclo ímpar em outra componente passa despercebido. Correção: reiniciar em todo vértice sem cor.', 'Symptom: an odd cycle in another component goes unnoticed. Fix: restart at every uncolored vertex.')
    : tr('Aqui o erro não muda a resposta, mas a busca deixou de olhar parte do grafo ou ele é conexo.', 'The mistake does not change the answer here: either the graph is connected or the skipped part has no odd cycle.'));
  paint();
  state.conflict = undefined;
  state.cycle = cycleEdges(entry, found.cycle);
  const anyWrong = found.anyCycle !== found.bipartite;
  result(3, tr('Qualquer ciclo', 'Any cycle'), bip(found.anyCycle), anyWrong, anyWrong
    ? tr('Sintoma: um ciclo par é rejeitado. Correção: o que impede a bipartição é o ciclo ímpar, detectado pelo conflito de cores.', 'Symptom: an even cycle is rejected. Fix: what prevents bipartiteness is an odd cycle, detected by the color conflict.')
    : tr('Aqui o erro não aparece: ou não há ciclo, ou há de fato um ciclo ímpar.', 'The mistake does not show here: either there is no cycle, or there really is an odd one.'));
  paint();
  const repeated = found.late > vertices.length;
  result(4, tr('Cor na retirada', 'Color on dequeue'), tr(`${found.late} inserções para ${vertices.length} vértices`, `${found.late} insertions for ${vertices.length} vertices`), repeated, repeated
    ? tr('Sintoma: o mesmo vértice entra várias vezes na fila, porque ainda parece sem cor. Correção: atribuir a cor ao descobrir, antes de enfileirar.', 'Symptom: the same vertex enters the queue several times, because it still looks uncolored. Fix: assign the color at discovery, before enqueueing.')
    : tr('Neste grafo nenhum vértice chega a entrar duas vezes na fila.', 'In this graph no vertex enters the queue twice.'));
  state.conflict = undefined;
  const parentWrong = found.parentEdge !== hasCycle;
  result(5, tr('Pai conta como ciclo', 'Parent counts as a cycle'), cyc(found.parentEdge), parentWrong, parentWrong
    ? tr('Sintoma: qualquer aresta vira "ciclo", pois u–v aparece na lista de u e na de v. Correção: ignorar o pai e examinar os demais vizinhos.', 'Symptom: any edge becomes a "cycle", since u–v appears both in the list of u and in that of v. Fix: ignore the parent and examine the other neighbors.')
    : tr('Aqui o erro não muda a resposta: o grafo tem ciclo de verdade, ou não tem arestas.', 'The mistake does not change the answer here: the graph really has a cycle, or it has no edges.'));
  paint();
  add(6, tr('Compare as respostas', 'Compare the answers'), tr('Um bom conjunto de testes inclui uma árvore, um ciclo par, um triângulo e um grafo desconexo com o triângulo no fim.', 'A good test set includes a tree, an even cycle, a triangle and a disconnected graph with the triangle at the end.'), 'success');
  return steps;
}

export const BUILDERS = {
  definicao: partitionSteps,
  ciclos: alternateSteps,
  bfs: coloringSteps,
  dfs: cycleSteps,
  comparar: questionSteps,
  turnos: shiftSteps,
  erros: mistakeSteps,
};

export const SUMMARY_CODE = { comparar: QUESTIONS, erros: MISTAKES };
export const LINE_CODE = {
  definicao: PARTITION.code, ciclos: ALTERNATE.code, bfs: COLORING.code, dfs: CYCLE.code, turnos: SHIFTS.code,
};
