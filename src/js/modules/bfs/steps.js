import { tr } from '../../core/i18n.js';
import {
  adjacency, bfs, edgeIndex, pathTo,
} from './model.js';
import {
  BFS, LATE_MARK, METRICS, PATH, TIME,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive as voltas dos laços e o teste que os encerra.

export const brackets = (list) => `[${list.join(', ')}]`;
export const show = (distance) => (distance === null ? '∞' : distance);
const arrows = (path) => path.join(' → ');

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

/** Busca em largura; com `late`, a versão que só marca o vértice quando ele sai da fila. */
function searchSteps(entry, late) {
  const {
    vertices, edges, directed, s,
  } = entry;
  const { L } = late ? LATE_MARK : BFS;
  const adj = adjacency(entry, directed);
  const state = {
    visited: Object.fromEntries(vertices.map((v) => [v, null])),
    dist: Object.fromEntries(vertices.map((v) => [v, undefined])),
    parent: Object.fromEntries(vertices.map((v) => [v, undefined])),
    queue: null,
    current: null,
    done: [],
    discovered: [],
    ignored: [],
    processed: 0,
    examined: 0,
    enqueued: 0,
  };
  const vars = { s };
  const { steps, output, add } = recorder(() => {
    if (state.queue) vars.Q = brackets(state.queue);
    return { scene: state, variables: vars };
  });

  for (const v of vertices) {
    vars.v = v;
    add(L.forAll, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Antes da busca, cada vértice recebe os valores iniciais.', 'Before the search, every vertex gets its initial values.'), 'reading', { vertex: v });
    state.visited[v] = false;
    add(L.initV, tr(`visitado[${v}] = falso`, `visited[${v}] = false`), tr(`${v} ainda não foi descoberto.`, `${v} has not been discovered yet.`), 'update', { vertex: v, cell: `visited:${v}` });
    state.dist[v] = null;
    add(L.initD, `dist[${v}] = ∞`, tr('Por enquanto, nenhum caminho conhecido até ele.', 'No known path to it for now.'), 'update', { vertex: v, cell: `dist:${v}` });
    state.parent[v] = null;
    add(L.initP, tr(`pai[${v}] = nulo`, `parent[${v}] = null`), tr('Ninguém o descobriu ainda.', 'Nobody has discovered it yet.'), 'update', { vertex: v, cell: `parent:${v}` });
  }
  delete vars.v;
  add(L.forAll, tr('Fim dos vértices', 'No more vertices'), tr('Vetores prontos.', 'The arrays are ready.'), 'reading');

  if (!late) {
    state.visited[s] = true;
    add(L.vs, tr(`visitado[${s}] = verdadeiro`, `visited[${s}] = true`), tr(`A origem ${s} é descoberta antes do primeiro processamento.`, `The source ${s} is discovered before anything is processed.`), 'update', { vertex: s, cell: `visited:${s}` });
  }
  state.dist[s] = 0;
  add(L.ds, `dist[${s}] = 0`, tr('A distância da origem até ela mesma é zero: nível 0.', 'The distance from the source to itself is zero: level 0.'), 'update', { vertex: s, cell: `dist:${s}` });
  state.queue = [];
  add(L.q, tr('Fila vazia', 'Empty queue'), tr('A fila é FIFO: quem entra primeiro é processado primeiro.', 'The queue is FIFO: first in, first out.'), 'update');
  state.queue.push(s);
  state.enqueued += 1;
  add(L.enqs, tr(`Enfileira ${s}`, `Enqueue ${s}`), tr('A busca começa pela origem.', 'The search starts at the source.'), 'update', { vertex: s, queued: state.queue.length - 1 });

  const order = [];
  while (state.queue.length) {
    add(L.while, tr('Há vértices na fila', 'The queue is not empty'), tr(`Q = ${brackets(state.queue)}. Próximo a ser processado: ${state.queue[0]}.`, `Q = ${brackets(state.queue)}. Next to be processed: ${state.queue[0]}.`), 'comparison');
    const u = state.queue.shift();
    const again = state.done.includes(u);
    order.push(u);
    state.current = u;
    state.discovered = [];
    state.ignored = [];
    delete vars.v;
    vars.u = u;
    add(L.deq, `u = ${u}`, again
      ? tr(`${u} sai da fila pela segunda vez: havia uma cópia dele lá dentro.`, `${u} leaves the queue again: there was a copy of it in there.`)
      : tr(`${u} sai da frente da fila, no nível ${state.dist[u]}.`, `${u} leaves the front of the queue, at level ${state.dist[u]}.`), again ? 'warning' : 'update', { vertex: u });
    if (late) {
      state.visited[u] = true;
      add(L.vu, tr(`visitado[${u}] = verdadeiro`, `visited[${u}] = true`), tr(`Só agora ${u} é marcado. Enquanto esteve na fila, outro vértice podia enfileirá-lo de novo.`, `Only now is ${u} marked. While it was in the queue, another vertex could enqueue it again.`), 'warning', { vertex: u, cell: `visited:${u}` });
    }
    for (const v of adj[u]) {
      const edge = edgeIndex(edges, directed, u, v);
      vars.v = v;
      state.examined += 1;
      add(L.forAdj, tr(`Vizinho ${v} de ${u}`, `Neighbor ${v} of ${u}`), tr(`Adj[${u}] = ${brackets(adj[u])}, em ordem alfabética.`, `Adj[${u}] = ${brackets(adj[u])}, in alphabetical order.`), 'reading', { edge, look: v });
      const fresh = state.visited[v] === false;
      const waiting = state.queue.includes(v);
      let why;
      if (!fresh) why = tr(`${v} já foi descoberto: é ignorado, e dist e pai não mudam.`, `${v} was already discovered: it is ignored, and dist and parent do not change.`);
      else if (waiting) why = tr(`${v} já está na fila, mas ainda consta como não visitado: vai entrar de novo.`, `${v} is already in the queue but still counts as unvisited: it will go in again.`);
      else why = tr(`${v} ainda não foi descoberto.`, `${v} has not been discovered yet.`);
      if (!fresh) state.ignored.push(v);
      add(L.if, fresh ? tr(`${v} não foi visitado`, `${v} is unvisited`) : tr(`${v} já visitado`, `${v} already visited`), why, waiting && fresh ? 'warning' : 'comparison', { edge, look: v, cell: `visited:${v}` });
      if (!fresh) continue;
      state.discovered.push(v);
      if (!late) {
        state.visited[v] = true;
        add(L.vv, tr(`visitado[${v}] = verdadeiro`, `visited[${v}] = true`), tr(`${v} é marcado antes de entrar na fila, para não entrar duas vezes.`, `${v} is marked before entering the queue, so it cannot enter twice.`), 'update', { edge, look: v, cell: `visited:${v}` });
      }
      const before = state.dist[v];
      state.dist[v] = state.dist[u] + 1;
      const longer = before !== null && state.dist[v] > before;
      add(L.dv, `dist[${v}] = ${state.dist[v]}`, longer
        ? tr(`Sobrescreve ${before}: a distância deixa de ser a mínima.`, `It overwrites ${before}: the distance is no longer the minimum.`)
        : tr(`Um nível abaixo de ${u}: dist[${u}] + 1.`, `One level below ${u}: dist[${u}] + 1.`), longer ? 'warning' : 'update', { edge, look: v, cell: `dist:${v}` });
      const earlier = state.parent[v];
      state.parent[v] = u;
      add(L.pv, tr(`pai[${v}] = ${u}`, `parent[${v}] = ${u}`), earlier !== null && earlier !== u
        ? tr(`O predecessor era ${earlier} e foi trocado: a primeira descoberta se perdeu.`, `The predecessor was ${earlier} and got replaced: the first discovery is lost.`)
        : tr(`${v} foi descoberto a partir de ${u}: a aresta entra na árvore de busca.`, `${v} was discovered from ${u}: the edge joins the search tree.`), earlier !== null && earlier !== u ? 'warning' : 'update', { edge, look: v, cell: `parent:${v}` });
      state.queue.push(v);
      state.enqueued += 1;
      const copies = state.queue.filter((x) => x === v).length;
      add(L.enq, tr(`Enfileira ${v}`, `Enqueue ${v}`), copies > 1
        ? tr(`${v} está ${copies} vezes na fila.`, `${v} is in the queue ${copies} times.`)
        : tr(`${v} entra no fim da fila.`, `${v} goes to the back of the queue.`), copies > 1 ? 'warning' : 'update', { edge, look: v, queued: state.queue.length - 1 });
    }
    delete vars.v;
    add(L.forAdj, tr(`Fim dos vizinhos de ${u}`, `No more neighbors of ${u}`), adj[u].length
      ? tr(`${u} foi processado.`, `${u} has been processed.`)
      : tr(`${u} não tem vizinhos de saída.`, `${u} has no outgoing neighbors.`), 'reading');
    if (!again) state.done.push(u);
    state.processed += 1;
  }

  state.current = null;
  state.discovered = [];
  state.ignored = [];
  delete vars.u;
  const missed = vertices.filter((v) => state.dist[v] === null);
  output.push(tr(`Ordem: ${order.join(', ')}`, `Order: ${order.join(', ')}`));
  if (missed.length) output.push(tr(`Não alcançados: ${missed.join(', ')}`, `Not reached: ${missed.join(', ')}`));
  if (late) output.push(tr(`Entradas na fila: ${state.enqueued} (com a marca no lugar certo: ${bfs(entry, s, directed).order.length})`, `Queue entries: ${state.enqueued} (marking in the right place: ${bfs(entry, s, directed).order.length})`));
  let summary;
  if (late) {
    const repeated = order.length - new Set(order).size;
    summary = repeated
      ? tr(`A busca termina, mas com ${repeated} processamento(s) repetido(s). Compare dist e pai com a busca correta.`, `The search ends, but with ${repeated} repeated processing(s). Compare dist and parent with the correct search.`)
      : tr('Neste grafo nenhum vértice se repetiu. Experimente um grafo com ciclo.', 'No vertex was repeated in this graph. Try a graph with a cycle.');
  } else {
    summary = missed.length
      ? tr(`A busca termina. ${missed.join(', ')} continuam com dist = ∞: não há caminho a partir de ${s}.`, `The search ends. ${missed.join(', ')} keep dist = ∞: there is no path from ${s}.`)
      : tr('A busca termina. Cada vértice entrou na fila uma única vez, e as arestas de descoberta formam a árvore de busca em largura.', 'The search ends. Each vertex entered the queue exactly once, and the discovery edges form the breadth-first tree.');
  }
  add(L.while, tr('Fila vazia: fim', 'Empty queue: done'), summary, late ? 'warning' : 'success');
  return steps;
}

/** Reconstrução do caminho: parte de t e segue os predecessores até s. */
function pathSteps(entry) {
  const {
    edges, directed, s, t,
  } = entry;
  const { L } = PATH;
  const found = bfs(entry, s, directed);
  const state = { dist: found.dist, parent: found.parent, path: null, walked: [] };
  const vars = { s, t };
  const { steps, output, add } = recorder(() => {
    if (state.path) vars.caminho = brackets(state.path);
    return { scene: state, variables: vars };
  });
  const unreachable = found.dist[t] === null;

  add(L.check, unreachable ? `dist[${t}] = ∞` : `dist[${t}] = ${found.dist[t]}`, unreachable
    ? tr(`A busca a partir de ${s} não chegou a ${t}: a resposta é a lista vazia.`, `The search from ${s} never reached ${t}: the answer is the empty list.`)
    : tr(`A busca a partir de ${s} já rodou e ${t} foi alcançado. A condição é falsa.`, `The search from ${s} has already run and ${t} was reached. The condition is false.`), unreachable ? 'warning' : 'comparison', { cell: `dist:${t}`, vertex: t });
  if (unreachable) {
    steps.at(-1).output = [tr('caminho: [] (inalcançável)', 'path: [] (unreachable)')];
    return steps;
  }
  state.path = [];
  add(L.init, tr('Caminho vazio', 'Empty path'), tr('Os vértices serão anotados do destino para a origem.', 'The vertices are written down from the target back to the source.'), 'update');
  let v = t;
  vars.v = v;
  add(L.v, `v = ${t}`, tr('Começamos pelo destino.', 'We start at the target.'), 'update', { vertex: v });
  for (;;) {
    add(L.while, tr(`v = ${v} não é nulo`, `v = ${v} is not null`), tr('Continuamos seguindo os predecessores.', 'We keep following the predecessors.'), 'comparison', { vertex: v });
    state.path.push(v);
    add(L.add, tr(`Anota ${v}`, `Append ${v}`), tr(`caminho = ${brackets(state.path)}`, `path = ${brackets(state.path)}`), 'update', { vertex: v, position: state.path.length - 1 });
    add(L.if, v === s ? tr(`${v} é a origem`, `${v} is the source`) : tr(`${v} não é a origem`, `${v} is not the source`), v === s
      ? tr('Chegamos à origem.', 'We reached the source.')
      : tr('Ainda falta chegar à origem.', 'The source has not been reached yet.'), 'comparison', { vertex: v });
    if (v === s) break;
    const p = found.parent[v];
    state.walked.push(edgeIndex(edges, directed, p, v));
    v = p;
    vars.v = v;
    add(L.next, `v = pai[...] = ${v}`, tr(`Voltamos uma aresta: ${v} é o predecessor.`, `One edge back: ${v} is the predecessor.`), 'update', { vertex: v, edge: state.walked.at(-1) });
  }
  state.path.reverse();
  add(L.reverse, tr('Inverte a lista', 'Reverse the list'), tr(`Agora o caminho vai de ${s} para ${t}: ${arrows(state.path)}.`, `Now the path goes from ${s} to ${t}: ${arrows(state.path)}.`), 'update');
  const hops = state.path.length - 1;
  output.push(tr(`${arrows(state.path)} (${hops} ${hops === 1 ? 'conexão' : 'conexões'})`, `${arrows(state.path)} (${hops} ${hops === 1 ? 'connection' : 'connections'})`));
  add(L.ret, tr('Caminho pronto', 'Path ready'), s === t
    ? tr('Origem igual ao destino: o caminho é só [s], com distância 0.', 'Source equals target: the path is just [s], at distance 0.')
    : tr(`Nenhum caminho de ${s} a ${t} usa menos de ${hops} ${hops === 1 ? 'aresta' : 'arestas'}: a BFS alcança cada vértice pela primeira vez no menor nível possível.`, `No path from ${s} to ${t} uses fewer than ${hops} ${hops === 1 ? 'edge' : 'edges'}: BFS reaches each vertex for the first time at the lowest possible level.`), 'success');
  return steps;
}

/** Alcance e maior distância, lendo o vetor dist que a busca deixou. */
function metricsSteps(entry) {
  const {
    vertices, directed, s,
  } = entry;
  const { L } = METRICS;
  const found = bfs(entry, s, directed);
  const state = { dist: found.dist, parent: found.parent, counted: [] };
  const vars = { s };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  vars.alcance = 0;
  add(L.reach, tr('alcance = 0', 'reach = 0'), tr(`A busca a partir de ${s} já preencheu dist. Vamos contar quem ela alcançou.`, `The search from ${s} has already filled dist. Let us count what it reached.`), 'update');
  vars.maior = 0;
  add(L.max, tr('maior = 0', 'largest = 0'), tr('Maior distância vista até agora.', 'Largest distance seen so far.'), 'update');
  for (const v of vertices) {
    const d = found.dist[v];
    vars.v = v;
    add(L.for, tr(`Vértice ${v}`, `Vertex ${v}`), `dist[${v}] = ${show(d)}`, 'reading', { vertex: v, cell: `dist:${v}` });
    add(L.if, d === null ? tr(`${v} não é alcançável`, `${v} is not reachable`) : tr(`${v} é alcançável`, `${v} is reachable`), d === null
      ? tr('Fica fora da contagem.', 'It is left out of the count.')
      : tr('Entra na contagem.', 'It is counted.'), 'comparison', { vertex: v, cell: `dist:${v}` });
    if (d === null) continue;
    vars.alcance += 1;
    state.counted.push(v);
    add(L.count, tr(`alcance = ${vars.alcance}`, `reach = ${vars.alcance}`), tr(`Mais um vértice alcançado: ${v}.`, `One more vertex reached: ${v}.`), 'update', { vertex: v });
    add(L.ifMax, `${d} ${d > vars.maior ? '>' : '≤'} ${vars.maior}`, d > vars.maior
      ? tr(`${v} está mais longe que todos os anteriores.`, `${v} is farther than all the previous ones.`)
      : tr('A maior distância não muda.', 'The largest distance does not change.'), 'comparison', { vertex: v, cell: `dist:${v}` });
    if (d > vars.maior) {
      vars.maior = d;
      add(L.set, tr(`maior = ${d}`, `largest = ${d}`), tr('Novo recorde de distância.', 'New distance record.'), 'update', { vertex: v });
    }
  }
  delete vars.v;
  add(L.for, tr('Fim dos vértices', 'No more vertices'), tr('Todos foram examinados.', 'All of them have been examined.'), 'reading');
  output.push(tr(`alcance = ${vars.alcance} de ${vertices.length} · maior distância = ${vars.maior}`, `reach = ${vars.alcance} of ${vertices.length} · largest distance = ${vars.maior}`));
  add(L.ret, tr('Métricas prontas', 'Metrics ready'), tr('São medidas da estrutura da rede, contadas em conexões: não são tempos reais.', 'These are structural measures, counted in connections: they are not real times.'), 'success');
  return steps;
}

/** O tempo da rota que a BFS escolhe contra o da rota comparada. */
function timeSteps(entry) {
  const {
    edges, s, t, route,
  } = entry;
  const { L } = TIME;
  const best = pathTo(bfs(entry, s, false), t);
  const other = route ? route.split('>') : [];
  const state = { totals: [null, null], routes: [best, other], active: 0, walked: [] };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  if (!best.length) {
    add(L.call, tr('Sem rota', 'No route'), tr(`Não há caminho de ${s} até ${t}: não há o que comparar.`, `There is no path from ${s} to ${t}: nothing to compare.`), 'warning');
    return steps;
  }
  const names = [tr('Rota da BFS', 'BFS route'), tr('Rota comparada', 'Compared route')];
  state.routes.forEach((path, which) => {
    state.active = which;
    state.walked = [];
    vars.caminho = brackets(path);
    delete vars.i;
    delete vars.total;
    add(L.call, names[which], which
      ? tr(`Agora a rota ${arrows(path)}.`, `Now the route ${arrows(path)}.`)
      : tr(`A BFS escolhe ${arrows(path)}: é a que usa menos conexões. Ela nunca olhou os tempos.`, `BFS picks ${arrows(path)}: it uses the fewest connections. It never looked at the times.`), 'reading');
    vars.total = 0;
    add(L.init, 'total = 0', tr('Vamos somar o tempo de cada trecho.', 'Let us add up the time of each leg.'), 'update');
    for (let i = 1; i < path.length; i += 1) {
      const [a, b] = [path[i - 1], path[i]];
      const edge = edgeIndex(edges, false, a, b);
      const time = edges[edge][2] ?? 1;
      vars.i = i;
      add(L.for, tr(`Trecho {${a}, ${b}}`, `Leg {${a}, ${b}}`), tr(`${time} min.`, `${time} min.`), 'reading', { edge });
      vars.total += time;
      state.walked.push(edge);
      add(L.add, `total = ${vars.total}`, `+ ${time} min`, 'update', { edge });
    }
    delete vars.i;
    add(L.for, tr('Fim dos trechos', 'No more legs'), tr('Todos os trechos foram somados.', 'Every leg has been added.'), 'reading');
    state.totals[which] = vars.total;
    const hops = path.length - 1;
    output.push(tr(`${names[which]}: ${arrows(path)} · ${hops} ${hops === 1 ? 'conexão' : 'conexões'} · ${vars.total} min`, `${names[which]}: ${arrows(path)} · ${hops} ${hops === 1 ? 'connection' : 'connections'} · ${vars.total} min`));
    let summary = tr(`A rota da BFS leva ${vars.total} min.`, `The BFS route takes ${vars.total} min.`);
    if (which) {
      const [first, second] = state.totals;
      if (second < first) summary = tr(`${second} min contra ${first} min: a rota da BFS tem menos conexões (ou igual), mas não é a mais rápida. Para pesos diferentes é preciso outro método.`, `${second} min against ${first} min: the BFS route has fewer (or as many) connections but is not the fastest. Different weights call for another method.`);
      else if (second === first) summary = tr(`As duas levam ${first} min.`, `Both take ${first} min.`);
      else summary = tr(`${second} min contra ${first} min: desta vez a rota da BFS também é a mais rápida das duas, por coincidência dos tempos.`, `${second} min against ${first} min: this time the BFS route is also the faster of the two, which depends on the times.`);
    }
    add(L.ret, `total = ${vars.total} min`, summary, which && state.totals[1] < state.totals[0] ? 'warning' : 'success');
  });
  return steps;
}

export const BUILDERS = {
  bfs: (entry) => searchSteps(entry, false),
  caminho: pathSteps,
  metricas: metricsSteps,
  marcar: (entry) => searchSteps(entry, true),
  custo: timeSteps,
};
