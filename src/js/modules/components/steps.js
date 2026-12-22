import { edgeText } from '../graph-basics/graph.js';
import { adjacency, edgeIndex } from '../bfs/model.js';
import { dfs } from '../dfs/model.js';
import { tr } from '../../core/i18n.js';
import {
  labelComponents, pathBetween, pathEdges, toPath,
} from './model.js';
import {
  COMPARE, COUNT, LABELING, LINKS, MISTAKES, RELATION, SINGLE,
} from './pseudocode.js';

// Cada passo é uma linha do pseudocódigo, inclusive cada volta dos laços e o teste que os encerra.
// As telas de análise (`summary`) são a exceção.

const brackets = (list) => `[${list.join(', ')}]`;
const braces = (list) => (list.length ? `{${list.join(', ')}}` : '∅');
const arrows = (path) => path.join(' → ');
const fill = (vertices, value) => Object.fromEntries(vertices.map((v) => [v, value]));
const bool = (value) => (value ? tr('verdadeiro', 'true') : tr('falso', 'false'));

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

/** `group[v]` é a componente do vértice (define a cor no desenho); indefinido enquanto ele não é descoberto. */
const emptyScene = (vertices) => ({
  group: fill(vertices, undefined), value: fill(vertices, undefined), parts: [], tree: [], queue: [], k: undefined,
});

/** As três execuções da BFS: uma busca só, a contagem e a rotulação. */
function searchSteps(mode, entry) {
  const { vertices, edges, s } = entry;
  const labeling = mode === 'rotular';
  const single = mode === 'busca';
  const { L } = { busca: SINGLE, contar: COUNT, rotular: LABELING }[mode];
  const adj = adjacency(entry, false);
  const state = emptyScene(vertices);
  const vars = single ? { s } : {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const marked = (v) => state.group[v] !== undefined;
  const array = labeling ? tr('rotulo', 'label') : tr('visitado', 'visited');
  const counter = labeling ? 'id' : 'k';
  const queueText = () => `Q = ${brackets(state.queue)}`;

  /** Marca `x` como descoberto pela busca da componente atual. */
  const mark = (x) => {
    const id = state.parts.length - 1;
    state.group[x] = id;
    state.value[x] = labeling ? id : true;
    state.parts[id].push(x);
  };
  const markText = (x) => (labeling ? `${array}[${x}] = ${state.value[x]}` : `${array}[${x}] = ${bool(true)}`);

  const search = (source) => {
    const outer = { ...vars };
    Object.keys(vars).forEach((key) => { if (key !== 'k' && key !== 'id') delete vars[key]; });
    vars.s = source;
    add(L.bfsHead, tr(`Busca a partir de ${source}`, `Search from ${source}`), tr(`A BFS vai alcançar toda a região de ${source}, e só ela.`, `BFS will reach the whole region of ${source}, and nothing else.`), 'reading', { vertex: source });
    state.queue = [];
    add(L.queue, tr('Fila vazia', 'Empty queue'), tr('FIFO: o primeiro a entrar é o primeiro a sair.', 'FIFO: first in, first out.'), 'update', { vertex: source });
    state.parts.push([]);
    mark(source);
    add(L.mark, markText(source), tr(`${source} é marcado na descoberta, antes de entrar na fila.`, `${source} is marked on discovery, before entering the queue.`), 'update', { vertex: source, cell: source });
    state.queue.push(source);
    add(L.push, tr(`Insere ${source} em Q`, `Insert ${source} into Q`), queueText(), 'update', { vertex: source, pushed: true });
    for (;;) {
      delete vars.u;
      delete vars.v;
      add(L.while, state.queue.length ? tr('Q não está vazia', 'Q is not empty') : tr('Q está vazia', 'Q is empty'), state.queue.length
        ? queueText()
        : tr(`A busca de ${source} terminou: ${state.parts.at(-1).join(', ')}.`, `The search from ${source} is over: ${state.parts.at(-1).join(', ')}.`), 'comparison');
      if (!state.queue.length) break;
      const u = state.queue.shift();
      vars.u = u;
      state.current = u;
      add(L.pop, `u = ${u}`, tr(`${u} sai da frente da fila. ${queueText()}`, `${u} leaves the front of the queue. ${queueText()}`), 'update', { current: u });
      for (const v of adj[u]) {
        const edge = edgeIndex(edges, false, u, v);
        vars.v = v;
        add(L.forAdj, tr(`Vizinho ${v} de ${u}`, `Neighbor ${v} of ${u}`), `Adj[${u}] = ${brackets(adj[u])}`, 'reading', { current: u, look: v, edge });
        const fresh = !marked(v);
        add(L.ifNew, fresh ? tr(`${v} é novo`, `${v} is new`) : tr(`${v} já foi descoberto`, `${v} is already discovered`), fresh
          ? tr(`${v} ainda não tem marca: entra nesta componente.`, `${v} has no mark yet: it joins this component.`)
          : tr(`${v} já está marcado: não entra na fila de novo.`, `${v} is already marked: it does not enter the queue again.`), 'comparison', { current: u, look: v, edge, cell: v });
        if (!fresh) continue;
        mark(v);
        state.tree.push(edge);
        add(L.markV, markText(v), tr(`A aresta ${edgeText([u, v])} entra na floresta de busca.`, `The edge ${edgeText([u, v])} joins the search forest.`), 'update', { current: u, look: v, edge, cell: v });
        state.queue.push(v);
        add(L.pushV, tr(`Insere ${v} em Q`, `Insert ${v} into Q`), queueText(), 'update', { current: u, look: v, edge, pushed: true });
      }
      delete vars.v;
      add(L.forAdj, tr(`Fim dos vizinhos de ${u}`, `No more neighbors of ${u}`), adj[u].length
        ? tr(`Todos os vizinhos de ${u} foram examinados.`, `Every neighbor of ${u} has been examined.`)
        : tr(`${u} não tem vizinhos: é um vértice isolado.`, `${u} has no neighbors: it is an isolated vertex.`), 'reading', { current: u });
      state.current = undefined;
    }
    Object.keys(vars).forEach((key) => { delete vars[key]; });
    Object.assign(vars, outer);
  };

  add(L.head, single ? tr(`Uma única busca, a partir de ${s}`, `A single search, from ${s}`) : (labeling ? tr('Rotular as componentes', 'Label the components') : tr('Contar as componentes', 'Count the components')), single
    ? tr('Sem o laço externo: o que a busca não alcançar fica para trás.', 'With no outer loop: whatever the search does not reach is left behind.')
    : tr('O laço externo percorre V em ordem alfabética.', 'The outer loop scans V in alphabetical order.'), 'reading');
  if (!vertices.length) add(L.init, tr('V = ∅', 'V = ∅'), tr('Não há vértice para preparar.', 'There is no vertex to set up.'), 'reading');
  for (const v of vertices) {
    state.value[v] = labeling ? -1 : false;
    add(L.init, `${array}[${v}] = ${labeling ? -1 : bool(false)}`, labeling
      ? tr('−1 quer dizer "ainda sem componente".', '−1 means "no component yet".')
      : tr('Ninguém foi descoberto ainda.', 'Nobody has been discovered yet.'), 'update', { vertex: v, cell: v });
  }

  if (single) {
    add(L.call, tr(`Chama BFS_MARCAR(${s})`, `Call BFS_MARK(${s})`), tr('A única busca do algoritmo.', 'The only search in this algorithm.'), 'update', { vertex: s });
    search(s);
    add(L.call, tr('A busca terminou', 'The search is over'), tr(`Ela visitou ${state.parts[0].join(', ')}.`, `It visited ${state.parts[0].join(', ')}.`), 'update');
    const missed = vertices.filter((v) => !marked(v));
    output.push(tr(`Visitados: ${state.parts[0].join(' ')}`, `Visited: ${state.parts[0].join(' ')}`));
    if (missed.length) output.push(tr(`Sem visita: ${missed.join(' ')}`, `Not visited: ${missed.join(' ')}`));
    add(L.ret, missed.length ? tr(`${missed.length} vértice(s) sem visita`, `${missed.length} vertex(es) not visited`) : tr('Todos visitados', 'All visited'), missed.length
      ? tr(`Não há caminho de ${s} até ${missed.join(', ')}. É preciso percorrer V e reiniciar a busca em cada vértice não descoberto.`, `There is no path from ${s} to ${missed.join(', ')}. You have to scan V and restart the search at every undiscovered vertex.`)
      : tr('Neste grafo uma busca basta: ele é conexo.', 'In this graph one search is enough: it is connected.'), missed.length ? 'warning' : 'success');
    return steps;
  }

  vars[counter] = 0;
  state.k = 0;
  add(L.zero, `${counter} = 0`, labeling ? tr('O rótulo da primeira componente será 0.', 'The label of the first component will be 0.') : tr('Nenhuma componente contada.', 'No component counted.'), 'update');
  for (const v of vertices) {
    vars.v = v;
    add(L.for, tr(`Vértice ${v}`, `Vertex ${v}`), tr('Próximo vértice do laço externo.', 'Next vertex of the outer loop.'), 'reading', { vertex: v });
    const fresh = !marked(v);
    add(L.if, fresh ? tr(`${v} ainda não foi visitado`, `${v} has not been visited`) : tr(`${v} já foi alcançado`, `${v} was already reached`), fresh
      ? tr(`Nenhuma busca anterior chegou a ${v}: começa uma componente nova.`, `No earlier search reached ${v}: a new component begins.`)
      : tr(`${v} pertence à componente ${state.group[v]}: o laço ignora.`, `${v} belongs to component ${state.group[v]}: the loop skips it.`), 'comparison', { vertex: v, cell: v });
    if (!fresh) {
      output.push(labeling
        ? tr(`${v}: ignorado, já tem rótulo ${state.group[v]}`, `${v}: skipped, already labeled ${state.group[v]}`)
        : tr(`${v}: ignorado, k = ${state.k}`, `${v}: skipped, k = ${state.k}`));
      continue;
    }
    add(L.call, labeling ? tr(`Chama BFS_ROTULAR(${v}, id = ${state.k})`, `Call BFS_LABEL(${v}, id = ${state.k})`) : tr(`Chama BFS_MARCAR(${v})`, `Call BFS_MARK(${v})`), tr('O laço externo espera a busca terminar.', 'The outer loop waits for the search to finish.'), 'update', { vertex: v });
    search(v);
    vars.v = v;
    add(L.call, tr(`Busca de ${v} concluída`, `Search from ${v} complete`), tr(`Componente ${state.k}: ${braces(state.parts.at(-1))}.`, `Component ${state.k}: ${braces(state.parts.at(-1))}.`), 'success', { vertex: v });
    state.k += 1;
    vars[counter] = state.k;
    output.push(labeling
      ? tr(`${v}: inicia BFS com id = ${state.k - 1}`, `${v}: starts BFS with id = ${state.k - 1}`)
      : tr(`${v}: inicia BFS, k = ${state.k}`, `${v}: starts BFS, k = ${state.k}`));
    add(L.inc, `${counter} = ${state.k}`, labeling ? tr('O próximo rótulo a usar.', 'The next label to use.') : tr('O contador sobe uma vez por busca, não por vértice.', 'The counter goes up once per search, not per vertex.'), 'update', { vertex: v });
  }
  delete vars.v;
  add(L.for, tr('Fim dos vértices', 'No more vertices'), tr('Não sobrou vértice sem componente.', 'No vertex is left without a component.'), 'reading');
  const count = state.parts.length;
  const list = vertices.map((v) => state.value[v]);
  const forest = tr(`A floresta de busca tem |V| − k = ${vertices.length} − ${count} = ${state.tree.length} arestas.`, `The search forest has |V| − k = ${vertices.length} − ${count} = ${state.tree.length} edges.`);
  let verdict = tr(`${count} componentes: o grafo é desconexo.`, `${count} components: the graph is disconnected.`);
  if (!vertices.length) verdict = tr('Grafo vazio: por convenção são 0 componentes, e ele não é classificado como conexo.', 'Empty graph: by convention it has 0 components and is not classified as connected.');
  else if (count === 1) verdict = tr('Uma só componente: o grafo é conexo.', 'A single component: the graph is connected.');
  if (labeling) output.push(`${array} = ${brackets(list)}`);
  state.parts.forEach((part, i) => output.push(`C${i} = ${braces([...part].sort())}`));
  if (!labeling) output.push(`k = ${count}`);
  add(L.ret, labeling ? tr(`devolve ${brackets(list)}`, `returns ${brackets(list)}`) : tr(`devolve ${count}`, `returns ${count}`), vertices.length ? `${verdict} ${forest}` : verdict, 'success');
  return steps;
}

/** Acrescenta os enlaces novos, um por vez, juntando os rótulos das regiões que eles ligam. */
function linkSteps(entry) {
  const { vertices, novos } = entry;
  const { L } = LINKS;
  const found = labelComponents(entry);
  const state = { ...emptyScene(vertices), links: novos.map(() => 'waiting') };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const regroup = () => {
    state.parts = [];
    vertices.forEach((v) => {
      const id = state.value[v];
      state.group[v] = id;
      state.parts[id] = [...(state.parts[id] ?? []), v];
    });
  };
  add(L.head, tr('Integrar a rede', 'Join the network'), tr(`${novos.length} enlace(s) candidato(s), avaliados na ordem em que aparecem.`, `${novos.length} candidate link(s), evaluated in the order they appear.`), 'reading');
  vertices.forEach((v) => { state.value[v] = found.label[v]; });
  regroup();
  state.tree = [...found.tree];
  add(L.labels, tr('Rotula as componentes', 'Label the components'), tr(`Diagnóstico inicial: ${found.k} região(ões).`, `Initial diagnosis: ${found.k} region(s).`), 'update');
  let k = found.k;
  state.k = k;
  vars.k = k;
  add(L.k, `k = ${k}`, tr('Os rótulos começam em 0 e são consecutivos.', 'The labels start at 0 and are consecutive.'), 'update');
  novos.forEach(([u, v], index) => {
    const name = edgeText([u, v]);
    Object.assign(vars, { u, v });
    state.links[index] = 'current';
    add(L.for, tr(`Candidato ${name}`, `Candidate ${name}`), tr(`Ligar ${u} e ${v}.`, `Join ${u} and ${v}.`), 'reading', { vertex: u, other: v });
    const [a, b] = [state.value[u], state.value[v]];
    const differ = a !== b;
    add(L.if, differ ? `${a} ≠ ${b}` : `${a} = ${b}`, differ
      ? tr(`${u} e ${v} estão em regiões diferentes: o enlace vai uni-las.`, `${u} and ${v} are in different regions: the link will merge them.`)
      : tr(`${u} já alcança ${v}: a contagem não muda.`, `${u} already reaches ${v}: the count does not change.`), 'comparison', { vertex: u, other: v });
    if (!differ) {
      state.links[index] = 'redundant';
      output.push(tr(`${name}: redundante, k = ${k}`, `${name}: redundant, k = ${k}`));
      return;
    }
    const keep = Math.min(a, b);
    const drop = Math.max(a, b);
    vars.fica = keep;
    add(L.keep, tr(`fica = ${keep}`, `keep = ${keep}`), tr('O menor rótulo permanece.', 'The smaller label stays.'), 'update', { vertex: u, other: v });
    vars.sai = drop;
    add(L.drop, tr(`sai = ${drop}`, `drop = ${drop}`), tr('O maior rótulo deixa de existir.', 'The larger label ceases to exist.'), 'update', { vertex: u, other: v });
    state.links[index] = 'joined';
    for (const x of vertices) {
      vars.x = x;
      add(L.forX, tr(`Vértice ${x}`, `Vertex ${x}`), tr('Todo vértice da região antiga precisa do novo rótulo.', 'Every vertex of the old region needs the new label.'), 'reading', { vertex: x });
      const change = state.value[x] === drop;
      add(L.ifX, change ? tr(`rotulo[${x}] = ${drop}`, `label[${x}] = ${drop}`) : tr(`rotulo[${x}] ≠ ${drop}`, `label[${x}] ≠ ${drop}`), change
        ? tr(`${x} era da região que está sendo absorvida.`, `${x} belonged to the region being absorbed.`)
        : tr(`${x} fica como está.`, `${x} stays as it is.`), 'comparison', { vertex: x, cell: x });
      if (!change) continue;
      state.value[x] = keep;
      regroup();
      add(L.set, tr(`rotulo[${x}] = ${keep}`, `label[${x}] = ${keep}`), tr(`${x} passa para a região ${keep}.`, `${x} moves to region ${keep}.`), 'update', { vertex: x, cell: x });
    }
    delete vars.x;
    add(L.forX, tr('Fim dos vértices', 'No more vertices'), tr(`Ninguém mais tem rótulo ${drop}.`, `Nobody has label ${drop} any more.`), 'reading');
    k -= 1;
    state.k = k;
    vars.k = k;
    output.push(tr(`${name}: une regiões, k = ${k}`, `${name}: merges regions, k = ${k}`));
    add(L.dec, `k = ${k}`, tr('Cada enlace reduz k em, no máximo, 1.', 'Each link reduces k by at most 1.'), 'update');
    delete vars.fica;
    delete vars.sai;
  });
  delete vars.u;
  delete vars.v;
  add(L.for, tr('Fim dos candidatos', 'No more candidates'), novos.length ? tr('Todos foram avaliados.', 'All of them have been evaluated.') : tr('Não há candidatos: proponha um enlace.', 'There are no candidates: propose a link.'), 'reading');
  const least = tr(`Para integrar tudo, o mínimo é k − 1 = ${found.k - 1} enlace(s), se qualquer ligação for viável.`, `To join everything, the minimum is k − 1 = ${found.k - 1} link(s), if any connection is feasible.`);
  add(L.ret, tr(`devolve ${k}`, `returns ${k}`), k === 1
    ? tr(`Todos os vértices se alcançam. ${least}`, `Every vertex reaches every other. ${least}`)
    : tr(`Restam ${k} regiões: falta(m) pelo menos ${k - 1} enlace(s). ${least}`, `${k} regions remain: at least ${k - 1} more link(s) needed. ${least}`), k === 1 ? 'success' : 'warning');
  return steps;
}

/** Reflexividade, simetria e transitividade da alcançabilidade, com caminhos do próprio grafo. */
function relationSteps(entry) {
  const { vertices, u, v, w } = entry;
  const found = labelComponents(entry);
  const state = { path: [], walked: [], classes: false };
  const vars = { u, v, w };
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const show = (path) => {
    state.path = path;
    state.walked = pathEdges(entry, path);
  };
  add(0, tr('u ~ v: há caminho de u até v', 'u ~ v: there is a path from u to v'), tr(`Vamos conferir as três propriedades com u = ${u}, v = ${v} e w = ${w}.`, `Let us check the three properties with u = ${u}, v = ${v} and w = ${w}.`), 'reading');
  show([u]);
  output.push(tr(`Reflexiva: ${u} ~ ${u}`, `Reflexive: ${u} ~ ${u}`));
  add(1, `${u} ~ ${u}`, tr(`Ficar parado em ${u} é um caminho de comprimento 0.`, `Staying at ${u} is a path of length 0.`), 'success');
  const p = pathBetween(entry, u, v);
  show(p);
  add(2, p.length ? `${u} ~ ${v}` : tr(`${u} não alcança ${v}`, `${u} does not reach ${v}`), p.length
    ? `P = ${arrows(p)}`
    : tr(`Não há caminho de ${u} até ${v}: eles estão em classes diferentes.`, `There is no path from ${u} to ${v}: they are in different classes.`), p.length ? 'update' : 'warning');
  if (p.length) {
    const back = [...p].reverse();
    show(back);
    output.push(tr(`Simétrica: ${arrows(p)} invertido é ${arrows(back)}`, `Symmetric: ${arrows(p)} reversed is ${arrows(back)}`));
    add(3, `${v} ~ ${u}`, tr(`Sem direção nas arestas, o mesmo caminho vale de volta: ${arrows(back)}.`, `With no direction on the edges, the same path works backwards: ${arrows(back)}.`), 'success');
  } else {
    add(3, tr(`${v} também não alcança ${u}`, `${v} does not reach ${u} either`), tr('Se houvesse caminho de volta, ele invertido levaria de u até v.', 'If there were a path back, reversing it would lead from u to v.'), 'neutral');
  }
  const r = pathBetween(entry, v, w);
  show(r);
  add(4, r.length ? `${v} ~ ${w}` : tr(`${v} não alcança ${w}`, `${v} does not reach ${w}`), r.length ? `R = ${arrows(r)}` : tr(`Não há caminho de ${v} até ${w}.`, `There is no path from ${v} to ${w}.`), r.length ? 'update' : 'warning');
  if (p.length && r.length) {
    const walk = [...p, ...r.slice(1)];
    const simple = toPath(walk);
    show(simple);
    output.push(tr(`Transitiva: ${arrows(walk)}`, `Transitive: ${arrows(walk)}`));
    add(5, `${u} ~ ${w}`, simple.length < walk.length
      ? tr(`P seguido de R é ${arrows(walk)}. Ele repete vértices; cortando o trecho repetido sobra o caminho ${arrows(simple)}.`, `P followed by R is ${arrows(walk)}. It repeats vertices; cutting the repeated part leaves the path ${arrows(simple)}.`)
      : tr(`P seguido de R: ${arrows(walk)}.`, `P followed by R: ${arrows(walk)}.`), 'success');
  } else {
    show([]);
    add(5, tr('Nada a concluir', 'Nothing to conclude'), tr('A transitividade só se aplica quando u ~ v e v ~ w.', 'Transitivity only applies when u ~ v and v ~ w.'), 'neutral');
  }
  show([]);
  state.classes = true;
  const mine = [...found.parts[found.label[u]]].sort();
  found.parts.forEach((part, i) => output.push(`C${i} = ${braces([...part].sort())}`));
  add(6, tr(`classe(${u}) = ${braces(mine)}`, `class(${u}) = ${braces(mine)}`), tr(`Por ser uma relação de equivalência, ~ divide V em ${found.k} classe(s), sem sobreposição: as componentes conexas. São ${vertices.length} vértices, cada um em exatamente uma.`, `Being an equivalence relation, ~ splits V into ${found.k} class(es), with no overlap: the connected components. There are ${vertices.length} vertices, each in exactly one.`), 'success');
  return steps;
}

/** As duas buscas lado a lado, uma descoberta por vez em cada uma. */
function compareSteps(entry) {
  const { vertices, edges } = entry;
  const found = labelComponents(entry);
  const deep = dfs(entry, vertices, false);
  const sides = [
    { order: found.parts.flat(), tree: found.tree },
    {
      order: deep.order,
      tree: vertices.filter((v) => deep.parent[v]).map((v) => edgeIndex(edges, false, deep.parent[v], v)),
    },
  ];
  const state = { sides: sides.map(() => ({ discovered: [], tree: [] })), group: fill(vertices, undefined), label: found.label };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  add(0, tr('BFS e DFS nas componentes', 'BFS and DFS on the components'), tr('O mesmo laço externo, trocando apenas a busca interna.', 'The same outer loop, changing only the inner search.'), 'reading');
  sides[0].order.forEach((_, i) => {
    const picked = sides.map((side) => side.order[i]);
    const id = found.label[picked[0]];
    const first = i === 0 || found.label[sides[0].order[i - 1]] !== id;
    picked.forEach((v, which) => {
      const side = state.sides[which];
      side.discovered.push(v);
      // A aresta de descoberta é a da árvore que liga o vértice a um já descoberto.
      const edge = sides[which].tree.find((e) => edges[e].includes(v) && edges[e].some((x) => x !== v && side.discovered.includes(x)));
      if (edge !== undefined) side.tree.push(edge);
    });
    vars.id = id;
    add(first ? 1 : 2, tr(`${i + 1}ª descoberta: ${picked[0]} e ${picked[1]}`, `Discovery ${i + 1}: ${picked[0]} and ${picked[1]}`), first
      ? tr(`${picked[0]} não tem rótulo: as duas buscas começam a componente ${id} nele.`, `${picked[0]} has no label: both searches start component ${id} there.`)
      : tr(`Componente ${id}: a BFS vai por níveis, a DFS desce por um ramo.`, `Component ${id}: BFS goes level by level, DFS goes down one branch.`), 'update', { vertex: picked[0], other: picked[1] });
  });
  delete vars.id;
  found.parts.forEach((part, i) => output.push(`C${i} = ${braces([...part].sort())}`));
  add(5, tr('Mesma partição', 'Same partition'), tr(`As duas encontram as mesmas ${found.k} componentes, em O(V + E). As florestas podem usar arestas diferentes, mas ambas têm |V| − k = ${vertices.length - found.k}.`, `Both find the same ${found.k} components, in O(V + E). The forests may use different edges, but both have |V| − k = ${vertices.length - found.k}.`), 'success');
  return steps;
}

/** O que cada versão da contagem devolve. */
export function miscounts(entry) {
  const found = labelComponents(entry);
  const used = new Set(entry.edges.flat());
  return {
    found,
    right: found.k,
    single: entry.vertices.length ? 1 : 0,
    perVertex: entry.vertices.length,
    onlyEdges: found.parts.filter((part) => used.has(part[0])).length,
  };
}

function mistakeSteps(entry) {
  const { vertices } = entry;
  const {
    found, right, single, perVertex, onlyEdges,
  } = miscounts(entry);
  const used = new Set(entry.edges.flat());
  const state = { group: fill(vertices, undefined), tree: [], results: [], badge: {} };
  const vars = {};
  const { steps, output, add } = recorder(() => ({ scene: state, variables: vars }));
  const paint = (keep) => {
    state.group = Object.fromEntries(vertices.map((v) => [v, keep(v) ? found.label[v] : undefined]));
    state.tree = found.tree.filter((i) => keep(entry.edges[i][0]));
    state.badge = {};
  };
  const result = (line, name, k, title, description) => {
    state.results.push({ name, k, wrong: k !== right });
    vars.k = k;
    output.push(`${name}: k = ${k}`);
    add(line, title, description, k === right ? 'success' : 'warning');
  };
  add(0, tr('Três erros ao contar', 'Three counting mistakes'), tr('O mesmo grafo, contado certo e de três jeitos errados.', 'The same graph, counted correctly and in three wrong ways.'), 'reading');
  paint(() => true);
  result(1, tr('Correto', 'Correct'), right, `k = ${right}`, tr('Uma busca nova para cada vértice que sobrar sem marca, percorrendo todo V.', 'One new search for each vertex left unmarked, scanning all of V.'));
  paint((v) => found.label[v] === 0);
  result(2, tr('Buscar uma única vez', 'Searching only once'), single, `k = ${single}`, single === right
    ? tr('Aqui o erro não aparece: o grafo é conexo.', 'The mistake does not show here: the graph is connected.')
    : tr('Sintoma: vértices sem visita. Correção: laço externo sobre todos os vértices.', 'Symptom: unvisited vertices. Fix: an outer loop over every vertex.'));
  paint(() => true);
  state.badge = Object.fromEntries(vertices.map((v, i) => [v, `+1 (${i + 1})`]));
  result(3, tr('Incrementar por vértice', 'Incrementing per vertex'), perVertex, `k = ${perVertex}`, perVertex === right
    ? tr('Aqui o erro não aparece: todos os vértices são isolados.', 'The mistake does not show here: every vertex is isolated.')
    : tr('Sintoma: k igual ao número de vértices. Correção: incrementar depois de cada chamada da busca.', 'Symptom: k equals the number of vertices. Fix: increment after each call to the search.'));
  paint((v) => used.has(v));
  result(4, tr('Ignorar isolados', 'Ignoring isolated vertices'), onlyEdges, `k = ${onlyEdges}`, onlyEdges === right
    ? tr('Aqui o erro não aparece: não há vértice isolado.', 'The mistake does not show here: there is no isolated vertex.')
    : tr('Sintoma: k menor que o esperado. Correção: percorrer todos os índices, mesmo sem vizinhos.', 'Symptom: k smaller than expected. Fix: scan every index, even with no neighbors.'));
  delete vars.k;
  paint(() => true);
  add(5, tr('Compare os resultados', 'Compare the results'), tr(`Só ${right} está certo. Teste também o grafo vazio, vértices isolados e um grafo conexo.`, `Only ${right} is right. Also test the empty graph, isolated vertices and a connected graph.`), 'success');
  return steps;
}

export const BUILDERS = {
  relacao: relationSteps,
  busca: (entry) => searchSteps('busca', entry),
  contar: (entry) => searchSteps('contar', entry),
  rotular: (entry) => searchSteps('rotular', entry),
  comparar: compareSteps,
  enlaces: linkSteps,
  erros: mistakeSteps,
};

export const SUMMARY_CODE = { relacao: RELATION, comparar: COMPARE, erros: MISTAKES };
