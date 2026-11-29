// Peças visuais do módulo de Branch and Bound: a árvore de busca (cada nó com o limite embaixo e a melhor solução
// até agora em destaque), a tabela da comparação das podas, o mapa do caixeiro viajante (os pontos, a rota atual, o
// candidato e a melhor rota) e a matriz de distâncias. A memória da mochila e o quadro de contas vêm do módulo de
// Programação Dinâmica, e a pilha de chamadas do de Recursão. O CSS usa o prefixo `bb-`.

import { locale, tr } from '../../core/i18n.js';

const num = (value) => value.toLocaleString(locale);
const hasPair = (list, a, b) => (list ?? []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));

// ---------------------------------------------------------------------------
// Árvore de busca
// ---------------------------------------------------------------------------

const LEVEL = 62;
const H = 26;

/**
 * A árvore de busca em SVG, com a posição dos nós calculada no fim da execução (folhas em ordem, pai no meio dos
 * filhos), para nada mudar de lugar entre os passos. Os nós ainda não criados ficam ocultos. Estados: `run`, `wait`,
 * `done`, `cut` (inválido: peso > W), `bound` (podado pelo limite), `dead` (acabaram os itens). `subs` é o texto
 * embaixo de cada nó (o limite) e `best` o nó da melhor solução até agora.
 */
export function renderTree(tree, escapeText) {
  const {
    shape, states, subs, current, best,
  } = tree;
  if (!shape.nodes.length) return '';
  const { slot } = shape;
  const width = shape.width * slot;
  const height = (shape.depth - 1) * LEVEL + H + 18;
  const pos = (node) => ({ x: (node.x + 0.5) * slot, y: node.depth * LEVEL + H / 2 + 2 });
  const visible = (id) => states[id] !== undefined;

  const edges = shape.nodes.filter((node) => node.parent !== null && visible(node.id)).map((node) => {
    const a = pos(shape.nodes[node.parent]);
    const b = pos(node);
    const y1 = a.y + H / 2 + (subs[node.parent] ? 12 : 0);
    const y2 = b.y - H / 2;
    const right = b.x >= a.x;
    const label = node.edge
      ? `<text class="bb-edge-label" x="${a.x + (b.x - a.x) * 0.5 + (right ? 5 : -5)}" y="${y1 + (y2 - y1) * 0.5 + 3}" text-anchor="${right ? 'start' : 'end'}">${escapeText(node.edge)}</text>`
      : '';
    return `<line class="bb-edge ${states[node.id]}" x1="${a.x}" y1="${y1}" x2="${b.x}" y2="${y2}" />${label}`;
  }).join('');

  const nodes = shape.nodes.filter((node) => visible(node.id)).map((node) => {
    const { x, y } = pos(node);
    const classes = ['bb-node', states[node.id]];
    if (node.id === current) classes.push('current');
    if (node.id === best) classes.push('best');
    const w = Math.max(30, node.label.length * 7.4 + 14);
    const sub = subs[node.id] ? `<text class="bb-sub" x="${x}" y="${y + H / 2 + 11}" text-anchor="middle">${escapeText(subs[node.id])}</text>` : '';
    return `
      <g class="${classes.join(' ')}">
        <rect class="bb-box" x="${x - w / 2}" y="${y - H / 2}" width="${w}" height="${H}" rx="8" />
        <text x="${x}" y="${y + 4}" text-anchor="middle">${escapeText(node.label)}</text>
        ${sub}
      </g>`;
  }).join('');

  return `
    <div class="dp-tree bb-tree">
      <div class="dp-tree-head"><span class="dp-label">${tr('Árvore de busca', 'Search tree')}</span><small>${escapeText(shape.caption)}</small></div>
      <div class="dp-tree-scroll">
        <svg class="dp-tree-svg" viewBox="0 0 ${width} ${height}" style="width:100%;min-width:${Math.round(width * 0.6)}px;max-width:${Math.round(width * 1.4)}px" role="img" aria-label="${tr('Árvore de busca', 'Search tree')}">${edges}${nodes}</svg>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Comparação das podas
// ---------------------------------------------------------------------------

/** A tabela da comparação: uma linha por versão, com uma barra proporcional às chamadas, e a árvore sem poda. */
export function renderCompare(compare, escapeText) {
  const {
    rows, shown, current, full,
  } = compare;
  const bar = (value, kind) => `<span class="bb-bar ${kind}"><i style="width:${Math.max(1, (value / full) * 100).toFixed(1)}%"></i></span>`;
  const body = rows.map((row, index) => {
    const done = index < shown;
    const classes = [done ? '' : 'pending', index === current ? 'current' : ''].filter(Boolean).join(' ');
    const cells = done
      ? `<td class="bb-calls">${num(row.calls)}${bar(row.calls, row.mode)}</td><td>${num(row.invalid)}</td><td>${row.mode === 'none' ? '—' : num(row.bound)}</td><td class="bb-best">${num(row.best)}</td><td>${escapeText(row.items.join(', ') || '—')}</td>`
      : '<td colspan="5">…</td>';
    return `<tr class="${classes}"><th scope="row">${escapeText(row.name)}</th>${cells}</tr>`;
  }).join('');
  return `
    <div class="bb-compare dp-scroll">
      <table class="bb-compare-table">
        <thead><tr><th scope="col">${tr('versão', 'version')}</th><th scope="col">${tr('chamadas', 'calls')}</th><th scope="col">${tr('podas por peso', 'weight prunings')}</th><th scope="col">${tr('podas por limite', 'bound prunings')}</th><th scope="col">${tr('melhorValor', 'bestValue')}</th><th scope="col">${tr('itens', 'items')}</th></tr></thead>
        <tbody>${body}<tr class="bb-full"><th scope="row">${tr('sem poda nenhuma', 'no pruning at all')}</th><td class="bb-calls">${num(full)}${bar(full, 'full')}</td><td colspan="4">2ⁿ⁺¹ − 1</td></tr></tbody>
      </table>
    </div>`;
}

// ---------------------------------------------------------------------------
// Caixeiro viajante: mapa e distâncias
// ---------------------------------------------------------------------------

const MAP_W = 320;
const MAP_H = 270;
const R = 16;

/** Os pontos num círculo, com S no alto e os clientes em sentido horário. */
const layout = (m) => Array.from({ length: m }, (_, k) => {
  const angle = -Math.PI / 2 + (2 * Math.PI * k) / m;
  return { x: MAP_W / 2 + 112 * Math.cos(angle), y: MAP_H / 2 + 108 * Math.sin(angle) };
});

/**
 * O mapa: todas as distâncias (finas), a rota atual (com setas), a aresta candidata (de r até c), a volta para S
 * ao fechar uma rota, as distâncias da estimativa (`lowRead`) e a melhor rota até agora (tracejada).
 */
export function renderMap(graph, escapeText) {
  const {
    names, dist, route, visited, current, cand, closing, best, bestCost, lowRead,
  } = graph;
  const m = names.length;
  const at = layout(m);
  const onRoute = (a, b) => route.some((k, index) => index && ((route[index - 1] === a && k === b) || (route[index - 1] === b && k === a)));
  const onBest = (a, b) => Boolean(best) && best.some((k, index) => index && ((best[index - 1] === a && k === b) || (best[index - 1] === b && k === a)));
  const last = route.at(-1);
  const t = m === 3 || m === 5 ? 0.5 : 0.38;
  let lines = '';
  let labels = '';
  for (let a = 0; a < m; a += 1) {
    for (let b = a + 1; b < m; b += 1) {
      const classes = ['bb-road'];
      if (onBest(a, b)) classes.push('best');
      if (hasPair(lowRead, a, b)) classes.push('low');
      if (onRoute(a, b)) classes.push('route');
      if (cand !== null && ((last === a && cand === b) || (last === b && cand === a))) classes.push('cand');
      if (closing && a === 0 && last === b) classes.push('cand');
      const p = at[a];
      const q = at[b];
      lines += `<line class="${classes.join(' ')}" x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" />`;
      const lx = p.x + (q.x - p.x) * t;
      const ly = p.y + (q.y - p.y) * t;
      labels += `<text class="${classes.join(' ').replace('bb-road', 'bb-road-label')}" x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle">${dist[a][b]}</text>`;
    }
  }
  const points = names.map((name, k) => {
    const classes = ['bb-point'];
    if (k === 0) classes.push('depot');
    if (visited.includes(k) || k === 0) classes.push('visited');
    if (k === current) classes.push('current');
    if (k === cand) classes.push('cand');
    const { x, y } = at[k];
    return `<g class="${classes.join(' ')}"><circle class="base" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" /><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" /><text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle">${escapeText(name)}</text></g>`;
  }).join('');
  const chips = (list, top) => list.map((k, index) => `<span class="bk-step${top && index === list.length - 1 ? ' top' : ''}">${escapeText(names[k])}</span>`).join('<i>→</i>');
  const bestLine = best
    ? `<div class="bb-route best"><span class="dp-label">${tr(`melhor rota até agora: custo ${bestCost}`, `best route so far: cost ${bestCost}`)}</span><div class="bk-steps">${chips(best, false)}</div></div>`
    : `<div class="bb-route best"><span class="dp-label">${tr('melhor rota até agora', 'best route so far')}</span><div class="bk-steps"><span class="bb-none">${tr('nenhuma (melhorCusto = ∞)', 'none (bestCost = ∞)')}</span></div></div>`;
  return `
    <div class="bb-map">
      <svg class="bb-map-svg" viewBox="0 0 ${MAP_W} ${MAP_H}" role="img" aria-label="${tr('Mapa dos clientes', 'Map of the clients')}">${lines}${labels}${points}</svg>
      <div class="bb-routes">
        <div class="bb-route"><span class="dp-label">${tr('rota atual', 'current route')}</span><div class="bk-steps">${chips(route, true)}</div></div>
        ${bestLine}
      </div>
    </div>`;
}

/** A memória do caixeiro: as variáveis simples e a matriz de distâncias, com as células lidas no passo. */
export function renderTspMemory(memory, graph, escapeText) {
  const { names, dist, read, lowRead } = graph;
  const scalars = memory.scalars.map((item) => `<span class="dp-scalar${item.changed ? ' changed' : ''}"><i>${escapeText(item.name)}</i><b>${escapeText(item.value)}</b></span>`).join('');
  const head = `<tr><th class="dp-corner">dist</th>${names.map((name) => `<th scope="col">${escapeText(name)}</th>`).join('')}</tr>`;
  const body = dist.map((row, a) => `<tr><th scope="row">${escapeText(names[a])}</th>${row.map((value, b) => {
    const classes = ['dp-cell'];
    if (a === b) classes.push('empty');
    if ((read ?? []).some(([x, y]) => x === a && y === b)) classes.push('read');
    if ((lowRead ?? []).some(([x, y]) => x === a && y === b)) classes.push('low');
    return `<td class="${classes.join(' ')}">${a === b ? '' : value}</td>`;
  }).join('')}</tr>`).join('');
  return `
    <div class="dp-memory" aria-label="${tr('Memória', 'Memory')}">
      <span class="dp-memory-title">${tr('Memória', 'Memory')}</span>
      ${scalars ? `<div class="dp-top"><div class="dp-scalars">${scalars}</div></div>` : ''}
      <div class="dp-matrix" role="group" aria-label="${tr('Distâncias', 'Distances')}">
        <span class="dp-label">${tr('distâncias', 'distances')}</span>
        <div class="dp-scroll"><table class="dp-grid bb-dist">${`<thead>${head}</thead>`}<tbody>${body}</tbody></table></div>
      </div>
    </div>`;
}
