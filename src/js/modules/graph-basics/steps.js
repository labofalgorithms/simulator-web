import { tr } from '../../core/i18n.js';
import { components, findRoute } from './graph.js';

// Os passos de cada simulador, como num depurador: cada passo é uma linha do pseudocódigo, inclusive cada volta
// dos laços e o teste que os encerra.

const set = (list) => `{${list.join(', ')}}`;
const yes = (value) => (value ? tr('verdadeiro', 'true') : tr('falso', 'false'));
export const arcText = ([u, v], directed) => (directed ? `(${u}, ${v})` : `{${u}, ${v}}`);

/** Guarda o estado e registra um passo por chamada. `snapshot()` devolve a cena e as variáveis daquele momento. */
function recorder(snapshot) {
  const steps = [];
  const output = [];
  const add = (line, title, description, tone = 'neutral', marks = {}) => {
    const { scene, variables, stats } = snapshot();
    steps.push({
      line, title, description, tone, variables, stats, output: [...output], scene: structuredClone({ ...scene, marks }),
    });
  };
  return { steps, output, add };
}

// ---------------------------------------------------------------------------
// Graus (não dirigido e dirigido)
// ---------------------------------------------------------------------------

function degreeSteps(graph, directed) {
  const { vertices, edges } = graph;
  const n = vertices.length;
  const m = edges.length;
  const blank = () => Object.fromEntries(vertices.map((v) => [v, null]));
  const state = {
    degree: blank(), out: blank(), into: blank(), sum: null, sumIn: null, n: null, m: null, v: null, edge: null,
  };
  const { steps, add } = recorder(() => {
    const variables = {};
    if (state.n !== null) variables.n = state.n;
    if (state.m !== null) variables.m = state.m;
    if (state.v !== null) variables.v = state.v;
    if (state.edge !== null) {
      const [u, w] = edges[state.edge];
      variables.u = u;
      variables.w = w;
    }
    if (state.sum !== null) variables[directed ? tr('totalSaida', 'totalOut') : tr('soma', 'sum')] = state.sum;
    if (state.sumIn !== null) variables[tr('totalEntrada', 'totalIn')] = state.sumIn;
    return { variables, scene: { ...state } };
  });
  const L = directed
    ? {
      n: 1, m: 2, init: 3, set0: [4, 5], edges: 7, inc: [8, 9], zero: [11, 12], sum: 13, add: [14, 15], ret: 17,
    }
    : {
      n: 1, m: 2, init: 3, set0: [4], edges: 6, inc: [7, 8], zero: [10], sum: 11, add: [12], ret: 14,
    };
  const edgeWord = directed ? tr('arco', 'arc') : tr('aresta', 'edge');

  add(0, tr('Chamada', 'Call'), directed
    ? tr(`Vamos contar quantos arcos saem de cada vértice e quantos chegam. V = ${set(vertices)}.`, `We will count how many arcs leave each vertex and how many arrive. V = ${set(vertices)}.`)
    : tr(`Vamos contar o grau de cada vértice: quantas pontas de aresta chegam nele. V = ${set(vertices)}.`, `We will count the degree of each vertex: how many edge ends touch it. V = ${set(vertices)}.`), 'reading');
  state.n = n;
  add(L.n, tr(`Ordem: n = ${n}`, `Order: n = ${n}`), tr('A ordem do grafo é a quantidade de vértices.', 'The order of a graph is its number of vertices.'), 'update', { allVertices: true });
  state.m = m;
  add(L.m, tr(`Tamanho: m = ${m}`, `Size: m = ${m}`), directed
    ? tr('O tamanho é a quantidade de arcos.', 'The size is the number of arcs.')
    : tr('O tamanho do grafo é a quantidade de arestas.', 'The size of a graph is its number of edges.'), 'update', { allEdges: true });

  for (const v of vertices) {
    state.v = v;
    add(L.init, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Cada volta zera o contador de um vértice.', 'Each turn resets the counter of one vertex.'), 'reading', { vertex: v });
    if (directed) {
      state.out[v] = 0;
      add(L.set0[0], `${tr('saida', 'out')}[${v}] ← 0`, tr(`${v} ainda não tem arcos de saída contados.`, `No outgoing arc of ${v} has been counted yet.`), 'update', { vertex: v, cell: `out:${v}` });
      state.into[v] = 0;
      add(L.set0[1], `${tr('entrada', 'in')}[${v}] ← 0`, tr(`${v} ainda não tem arcos de entrada contados.`, `No incoming arc of ${v} has been counted yet.`), 'update', { vertex: v, cell: `into:${v}` });
    } else {
      state.degree[v] = 0;
      add(L.set0[0], `${tr('grau', 'deg')}[${v}] ← 0`, tr(`O grau de ${v} começa em zero.`, `The degree of ${v} starts at zero.`), 'update', { vertex: v, cell: `degree:${v}` });
    }
  }
  state.v = null;
  add(L.init, tr('Fim dos vértices', 'No more vertices'), tr('Todos os contadores começam em zero.', 'Every counter starts at zero.'), 'reading');

  edges.forEach((edge, index) => {
    const [u, w] = edge;
    const text = arcText(edge, directed);
    state.edge = index;
    add(L.edges, `${edgeWord} ${text}`, directed
      ? tr(`O arco ${text} sai de ${u} (origem) e chega em ${w} (destino).`, `Arc ${text} leaves ${u} (tail) and arrives at ${w} (head).`)
      : (u === w
        ? tr(`${text} é um laço: as duas pontas estão em ${u}.`, `${text} is a loop: both ends are at ${u}.`)
        : tr(`A aresta ${text} incide em ${u} e em ${w}: ${u} e ${w} são adjacentes.`, `Edge ${text} is incident to ${u} and ${w}: ${u} and ${w} are adjacent.`)), 'reading', { edge: index });
    if (directed) {
      state.out[u] += 1;
      add(L.inc[0], `${tr('saida', 'out')}[${u}] = ${state.out[u]}`, tr(`Mais um arco sai de ${u}.`, `One more arc leaves ${u}.`), 'update', { edge: index, vertex: u, cell: `out:${u}` });
      state.into[w] += 1;
      add(L.inc[1], `${tr('entrada', 'in')}[${w}] = ${state.into[w]}`, tr(`Mais um arco chega em ${w}.`, `One more arc arrives at ${w}.`), 'update', { edge: index, vertex: w, cell: `into:${w}` });
    } else {
      state.degree[u] += 1;
      add(L.inc[0], `${tr('grau', 'deg')}[${u}] = ${state.degree[u]}`, tr(`Uma ponta da aresta está em ${u}.`, `One end of the edge is at ${u}.`), 'update', { edge: index, vertex: u, cell: `degree:${u}` });
      state.degree[w] += 1;
      add(L.inc[1], `${tr('grau', 'deg')}[${w}] = ${state.degree[w]}`, u === w
        ? tr(`A outra ponta do laço também está em ${w}: um laço soma 2 ao grau.`, `The other end of the loop is at ${w} too: a loop adds 2 to the degree.`)
        : tr(`A outra ponta está em ${w}. Cada aresta soma 1 em cada extremo.`, `The other end is at ${w}. Each edge adds 1 at each end.`), 'update', { edge: index, vertex: w, cell: `degree:${w}` });
    }
  });
  state.edge = null;
  add(L.edges, directed ? tr('Fim dos arcos', 'No more arcs') : tr('Fim das arestas', 'No more edges'), directed
    ? tr('Cada arco foi contado uma vez na saída e uma vez na entrada.', 'Each arc was counted once as outgoing and once as incoming.')
    : tr('Cada aresta foi contada duas vezes, uma em cada ponta.', 'Each edge was counted twice, once at each end.'), 'reading');

  state.sum = 0;
  add(L.zero[0], `${directed ? tr('totalSaida', 'totalOut') : tr('soma', 'sum')} ← 0`, tr('Agora somamos os contadores.', 'Now we add up the counters.'), 'update');
  if (directed) {
    state.sumIn = 0;
    add(L.zero[1], `${tr('totalEntrada', 'totalIn')} ← 0`, tr('Um total para as saídas e outro para as entradas.', 'One total for the outgoing arcs and another for the incoming ones.'), 'update');
  }
  for (const v of vertices) {
    state.v = v;
    add(L.sum, tr(`Vértice ${v}`, `Vertex ${v}`), tr(`Somamos o que foi contado em ${v}.`, `We add what was counted at ${v}.`), 'reading', { vertex: v });
    if (directed) {
      state.sum += state.out[v];
      add(L.add[0], `${tr('totalSaida', 'totalOut')} = ${state.sum}`, tr(`Somou a saída de ${v}: ${state.out[v]}.`, `Added the out-degree of ${v}: ${state.out[v]}.`), 'update', { vertex: v, cell: `out:${v}` });
      state.sumIn += state.into[v];
      add(L.add[1], `${tr('totalEntrada', 'totalIn')} = ${state.sumIn}`, tr(`Somou a entrada de ${v}: ${state.into[v]}.`, `Added the in-degree of ${v}: ${state.into[v]}.`), 'update', { vertex: v, cell: `into:${v}` });
    } else {
      state.sum += state.degree[v];
      add(L.add[0], `${tr('soma', 'sum')} = ${state.sum}`, tr(`Somou o grau de ${v}: ${state.degree[v]}.`, `Added the degree of ${v}: ${state.degree[v]}.`), 'update', { vertex: v, cell: `degree:${v}` });
    }
  }
  state.v = null;
  add(L.sum, tr('Fim dos vértices', 'No more vertices'), tr('A soma está completa.', 'The sum is complete.'), 'reading');
  add(L.ret, directed
    ? tr(`${state.sum} = ${m} e ${state.sumIn} = ${m}`, `${state.sum} = ${m} and ${state.sumIn} = ${m}`)
    : tr(`${state.sum} = 2 × ${m}`, `${state.sum} = 2 × ${m}`), directed
    ? tr('A soma das saídas e a soma das entradas são iguais ao número de arcos.', 'The sum of the out-degrees and the sum of the in-degrees both equal the number of arcs.')
    : tr('Lema do aperto de mãos: a soma dos graus é o dobro do número de arestas.', 'Handshaking lemma: the sum of the degrees is twice the number of edges.'), 'success', { check: true });
  return steps;
}

// ---------------------------------------------------------------------------
// Passeio, trilha, caminho e ciclo
// ---------------------------------------------------------------------------

export const CLASSES = {
  walk: tr('passeio', 'walk'), trail: tr('trilha', 'trail'), path: tr('caminho', 'path'), cycle: tr('ciclo', 'cycle'),
};

function walkSteps(graph, seq) {
  const state = {
    used: null, visited: null, repeatsEdge: null, repeatsVertex: null, closed: null, i: null, classes: [], decided: [], invalid: false,
  };
  const { steps, output, add } = recorder(() => {
    const variables = { S: seq.length ? seq.join(' - ') : '—' };
    if (state.i !== null) variables.i = state.i;
    if (state.visited) variables[tr('visitados', 'visited')] = set(state.visited);
    if (state.used) variables[tr('usadas', 'used')] = set(state.used.map((index) => graph.edges[index].slice(0, 2).join('')));
    if (state.repeatsEdge !== null) variables[tr('repeteAresta', 'repeatsEdge')] = yes(state.repeatsEdge);
    if (state.repeatsVertex !== null) variables[tr('repeteVertice', 'repeatsVertex')] = yes(state.repeatsVertex);
    if (state.closed !== null) variables[tr('fechado', 'closed')] = yes(state.closed);
    return { variables, scene: { ...state, seq } };
  });

  if (!seq.length) {
    add(0, tr('Monte uma sequência', 'Build a sequence'), tr('Clique nos vértices do grafo, ou digite a sequência, para o pseudocódigo classificá-la.', 'Click the vertices of the graph, or type the sequence, so that the pseudocode can classify it.'), 'reading');
    return steps;
  }
  const text = seq.join(' – ');
  add(0, tr('Chamada', 'Call'), tr(`Vamos classificar a sequência S = ${text}.`, `We will classify the sequence S = ${text}.`), 'reading');
  state.used = [];
  add(1, tr('usadas ← {}', 'used ← {}'), tr('Nenhuma aresta foi percorrida ainda.', 'No edge has been walked yet.'), 'update');
  state.visited = [seq[0]];
  add(2, `${tr('visitados', 'visited')} ← {${seq[0]}}`, tr(`A sequência começa em ${seq[0]}.`, `The sequence starts at ${seq[0]}.`), 'update', { position: 0 });
  state.repeatsEdge = false;
  add(3, tr('repeteAresta ← falso', 'repeatsEdge ← false'), tr('Até aqui, nenhuma aresta repetida.', 'No repeated edge so far.'), 'update');
  state.repeatsVertex = false;
  add(4, tr('repeteVertice ← falso', 'repeatsVertex ← false'), tr('Até aqui, nenhum vértice repetido.', 'No repeated vertex so far.'), 'update');
  state.closed = seq.length > 1 && seq[0] === seq.at(-1);
  add(5, `${tr('fechado', 'closed')} ← ${yes(state.closed)}`, state.closed
    ? tr(`Começa e termina em ${seq[0]}: a sequência é fechada.`, `It starts and ends at ${seq[0]}: the sequence is closed.`)
    : tr('A sequência não volta ao ponto de partida (ou tem um só vértice).', 'The sequence does not return to its start (or has a single vertex).'), 'update', { position: 0 });

  for (let i = 1; i < seq.length; i += 1) {
    const a = seq[i - 1];
    const b = seq[i];
    state.i = i;
    add(6, `i = ${i}: ${a} → ${b}`, tr(`Próximo trecho da sequência: de ${a} para ${b}.`, `Next leg of the sequence: from ${a} to ${b}.`), 'reading', { position: i });
    const options = graph.edges.flatMap(([u, v], index) => ((u === a && v === b) || (u === b && v === a) ? [index] : []));
    add(7, options.length ? tr(`Há aresta entre ${a} e ${b}`, `There is an edge between ${a} and ${b}`) : tr(`Não há aresta entre ${a} e ${b}`, `No edge between ${a} and ${b}`), options.length
      ? tr('A condição é falsa: o trecho existe no grafo.', 'The condition is false: this leg exists in the graph.')
      : tr(`${a} e ${b} não são adjacentes.`, `${a} and ${b} are not adjacent.`), options.length ? 'comparison' : 'error', { position: i, edge: options[0], missing: options.length ? null : [a, b] });
    if (!options.length) {
      state.invalid = true;
      output.push(tr(`${text}: inválida`, `${text}: invalid`));
      add(8, tr('Sequência inválida', 'Invalid sequence'), tr(`Sem a aresta {${a}, ${b}}, a sequência não é nem um passeio.`, `Without edge {${a}, ${b}}, the sequence is not even a walk.`), 'error', { position: i, missing: [a, b] });
      return steps;
    }
    const free = options.find((index) => !state.used.includes(index));
    add(10, free !== undefined ? tr('Aresta ainda não usada', 'Edge not used yet') : tr('Aresta já usada', 'Edge already used'), free !== undefined
      ? tr(`A aresta {${a}, ${b}} ainda não foi percorrida.`, `Edge {${a}, ${b}} has not been walked yet.`)
      : tr(`Toda aresta entre ${a} e ${b} já foi percorrida.`, `Every edge between ${a} and ${b} has already been walked.`), 'comparison', { position: i, edge: free ?? options[0] });
    if (free !== undefined) {
      state.used.push(free);
      add(11, tr(`usa {${a}, ${b}}`, `use {${a}, ${b}}`), tr('A aresta entra no conjunto das usadas.', 'The edge joins the set of used ones.'), 'update', { position: i, edge: free });
    } else {
      state.repeatsEdge = true;
      add(13, tr('repeteAresta ← verdadeiro', 'repeatsEdge ← true'), tr('Uma aresta repetida: não é trilha nem ciclo.', 'A repeated edge: it is neither a trail nor a cycle.'), 'warning', { position: i, edge: options[0] });
    }
    const closing = state.closed && i === seq.length - 1 && b === seq[0];
    const repeated = state.visited.includes(b) && !closing;
    add(15, repeated ? tr(`${b} já foi visitado`, `${b} was already visited`) : (closing ? tr(`${b} fecha a sequência`, `${b} closes the sequence`) : tr(`${b} é novo`, `${b} is new`)), closing
      ? tr(`Voltar ao início no último passo não conta como vértice repetido.`, `Returning to the start on the last step does not count as a repeated vertex.`)
      : (repeated ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa.', 'The condition is false.')), 'comparison', { position: i, vertex: b });
    if (repeated) {
      state.repeatsVertex = true;
      add(16, tr('repeteVertice ← verdadeiro', 'repeatsVertex ← true'), tr('Um vértice repetido: não é caminho nem ciclo.', 'A repeated vertex: it is neither a path nor a cycle.'), 'warning', { position: i, vertex: b });
    }
    if (!state.visited.includes(b)) state.visited.push(b);
    add(18, `${tr('visitados', 'visited')} ← ${set(state.visited)}`, tr(`${b} está marcado como visitado.`, `${b} is marked as visited.`), 'update', { position: i, vertex: b });
  }
  state.i = null;
  add(6, tr('Fim da sequência', 'End of the sequence'), seq.length > 1
    ? tr('Todos os trechos existem no grafo.', 'Every leg exists in the graph.')
    : tr('Com um só vértice não há trechos para conferir.', 'With a single vertex there are no legs to check.'), 'reading');

  state.classes = ['walk'];
  state.decided = ['walk'];
  add(20, tr('É um passeio', 'It is a walk'), tr('Cada par consecutivo é ligado por uma aresta.', 'Each consecutive pair is joined by an edge.'), 'success');
  const test = (line, ok, name, why) => {
    state.decided.push(name);
    add(line, ok ? tr('Condição verdadeira', 'Condition true') : tr('Condição falsa', 'Condition false'), why, 'comparison');
    if (!ok) return;
    state.classes.push(name);
    add(line + 1, tr(`Também é ${CLASSES[name]}`, `It is also a ${CLASSES[name]}`), why, 'success');
  };
  test(21, !state.repeatsEdge, 'trail', state.repeatsEdge
    ? tr('Há aresta repetida, então não é trilha.', 'There is a repeated edge, so it is not a trail.')
    : tr('Nenhuma aresta se repete: é uma trilha.', 'No edge repeats: it is a trail.'));
  test(24, !state.repeatsVertex && !state.closed, 'path', state.repeatsVertex
    ? tr('Há vértice repetido, então não é caminho.', 'There is a repeated vertex, so it is not a path.')
    : (state.closed
      ? tr('A sequência é fechada: o primeiro vértice aparece duas vezes, então não é caminho.', 'The sequence is closed: the first vertex appears twice, so it is not a path.')
      : tr('Nenhum vértice se repete: é um caminho.', 'No vertex repeats: it is a path.')));
  test(27, state.closed && !state.repeatsEdge && !state.repeatsVertex, 'cycle', !state.closed
    ? tr('A sequência não é fechada, então não é ciclo.', 'The sequence is not closed, so it is not a cycle.')
    : (!state.repeatsEdge && !state.repeatsVertex
      ? tr('Fechada, sem repetir arestas nem outros vértices: é um ciclo.', 'Closed, with no repeated edge or other vertex: it is a cycle.')
      : tr('É fechada, mas repete aresta ou vértice no meio: não é ciclo.', 'It is closed, but repeats an edge or a vertex in the middle: it is not a cycle.')));
  const list = state.classes.map((name) => CLASSES[name]).join(', ');
  output.push(`${text}: ${list}`);
  add(30, tr(`Classes: ${list}`, `Classes: ${list}`), tr(`Comprimento (número de arestas percorridas): ${seq.length - 1}.`, `Length (number of edges walked): ${seq.length - 1}.`), 'success');
  return steps;
}

// ---------------------------------------------------------------------------
// Falha de enlaces
// ---------------------------------------------------------------------------

function failureSteps(graph, { down, from, to }) {
  const state = {
    removed: [], parts: components(graph), current: null, from, to,
  };
  const partsText = () => state.parts.map(set).join(' ');
  const linkName = (index) => graph.edges[index].slice(0, 2).join('');
  const { steps, output, add } = recorder(() => {
    const variables = {
      [tr('origem', 'source')]: from,
      [tr('destino', 'target')]: to,
      [tr('falhas', 'failures')]: set(down.map(linkName)),
      comp: partsText(),
    };
    if (state.current !== null) variables.e = linkName(state.current);
    return { variables, scene: { ...state, route: findRoute(graph, from, to, state.removed)?.edges ?? [] } };
  });
  const connected = () => state.parts.some((part) => part.includes(from) && part.includes(to));

  add(0, tr('Chamada', 'Call'), tr(`Os enlaces ${set(down.map(linkName))} vão falhar. ${from} continua se comunicando com ${to}?`, `Links ${set(down.map(linkName))} are going to fail. Can ${from} still reach ${to}?`), 'reading');
  for (const index of down) {
    const name = linkName(index);
    state.current = index;
    add(1, tr(`Enlace ${name}`, `Link ${name}`), tr('Uma falha de cada vez.', 'One failure at a time.'), 'reading', { edge: index });
    state.removed.push(index);
    add(2, tr(`remove ${name}`, `remove ${name}`), tr(`O enlace ${name} fica indisponível.`, `Link ${name} becomes unavailable.`), 'warning', { edge: index });
    state.parts = components(graph, state.removed);
    add(3, tr(`${state.parts.length} componente(s)`, `${state.parts.length} component(s)`), tr(`Componentes conexas: ${partsText()}. Como calculá-las é assunto das buscas em largura e em profundidade.`, `Connected components: ${partsText()}. How to compute them is the job of breadth-first and depth-first search.`), 'update', { edge: index });
    const lost = !connected();
    add(4, lost ? tr(`${from} e ${to} separados`, `${from} and ${to} separated`) : tr(`${from} ainda alcança ${to}`, `${from} still reaches ${to}`), lost
      ? tr('Não há mais caminho entre a origem e o destino.', 'There is no path left between source and target.')
      : tr(`Ainda existe um caminho: ${findRoute(graph, from, to, state.removed).vertices.join(' – ')}.`, `There is still a path: ${findRoute(graph, from, to, state.removed).vertices.join(' – ')}.`), lost ? 'error' : 'comparison', { edge: index });
    if (lost) {
      output.push(tr('comunicação interrompida', 'communication lost'));
      add(5, tr('Comunicação interrompida', 'Communication lost'), tr(`Sem caminho de ${from} até ${to}.`, `No path from ${from} to ${to}.`), 'error', { edge: index });
    }
  }
  state.current = null;
  add(1, tr('Fim das falhas', 'No more failures'), down.length
    ? tr('Todas as falhas foram aplicadas.', 'Every failure has been applied.')
    : tr('Nenhum enlace falhou: desligue algum para testar.', 'No link failed: switch one off to test.'), 'reading');
  state.parts = components(graph, state.removed);
  add(8, tr('Componentes finais', 'Final components'), tr(`Componentes conexas: ${partsText()}.`, `Connected components: ${partsText()}.`), 'update');
  const one = state.parts.length === 1;
  add(9, one ? tr('Uma só componente', 'A single component') : tr(`${state.parts.length} componentes`, `${state.parts.length} components`), one
    ? tr('A condição é verdadeira.', 'The condition is true.') : tr('A condição é falsa.', 'The condition is false.'), 'comparison');
  output.push(one ? tr('conexo', 'connected') : tr('desconexo', 'disconnected'));
  add(one ? 10 : 12, one ? tr('Grafo conexo', 'Connected graph') : tr('Grafo desconexo', 'Disconnected graph'), one
    ? tr('Existe um caminho entre qualquer par de vértices.', 'There is a path between every pair of vertices.')
    : tr(`Há pares de vértices sem caminho entre eles: ${partsText()}.`, `Some pairs of vertices have no path between them: ${partsText()}.`), one ? 'success' : 'error');
  return steps;
}

export const BUILDERS = {
  graus: (entry) => degreeSteps(entry, false),
  dirigido: (entry) => degreeSteps(entry, true),
  percurso: (entry) => walkSteps(entry, entry.seq),
  falha: (entry) => failureSteps(entry, entry),
};
