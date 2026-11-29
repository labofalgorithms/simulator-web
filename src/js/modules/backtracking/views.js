// Peças visuais do módulo de Backtracking: o tabuleiro das N-Rainhas, o labirinto com o caminho do robô, a árvore
// de busca (nós com uma casa por coluna nas N-Rainhas, nós com a soma no Subset-Sum) e a tabela da contagem. A
// memória e o quadro de contas vêm do módulo de Programação Dinâmica, e a pilha de chamadas do de Recursão. O CSS
// usa o prefixo `bk-`.

import { locale, tr } from '../../core/i18n.js';

const QUEEN = '♛';
const range = (n) => Array.from({ length: n }, (_, index) => index);
const hasPair = (list, r, c) => (list ?? []).some(([a, b]) => a === r && b === c);
const same = (p, r, c) => Boolean(p) && p[0] === r && p[1] === c;
const chip = (name, escapeText) => `<span class="dp-chip">${escapeText(name)}</span>`;
const num = (value) => value.toLocaleString(locale);

// ---------------------------------------------------------------------------
// Tabuleiro
// ---------------------------------------------------------------------------

/**
 * O tabuleiro N×N. `queens[r]` é a coluna da rainha da linha r (ou -1). Marcas: `test` (a casa testada, `ok` se é
 * segura), `hits` (as rainhas que atacam), `line` (as casas entre elas e a testada), `scan` (as casas que um laço
 * de seguro varreu), `placed` e `removed` (a rainha que acabou de entrar ou de sair) e `sol` (uma solução).
 */
export function renderBoard(board, escapeText, { mini = false } = {}) {
  const { N } = board;
  const size = mini ? 'mini' : N <= 4 ? 'lg' : N <= 6 ? 'md' : 'sm';
  const head = mini ? '' : `<thead><tr><th></th>${range(N).map((c) => `<th scope="col" class="${board.col === c ? 'on' : ''}">${board.col === c ? chip(board.colName, escapeText) : ''}<span>${c}</span></th>`).join('')}</tr></thead>`;
  const body = range(N).map((r) => {
    const cells = range(N).map((c) => {
      const classes = ['bk-sq', (r + c) % 2 ? 'dark' : 'light'];
      const queen = board.queens[r] === c;
      const ghost = same(board.removed, r, c);
      if (queen) classes.push('q');
      if (queen && board.sol) classes.push('sol');
      if (hasPair(board.hits, r, c)) classes.push('hit');
      if (hasPair(board.line, r, c)) classes.push('line');
      if (hasPair(board.scan, r, c)) classes.push('scan');
      if (same(board.test, r, c)) classes.push('test', board.ok ? 'ok' : board.hits?.length ? 'bad' : '');
      if (same(board.placed, r, c)) classes.push('new');
      if (ghost) classes.push('ghost');
      return `<td class="${classes.filter(Boolean).join(' ')}">${queen || ghost ? `<span>${QUEEN}</span>` : ''}</td>`;
    }).join('');
    const label = mini ? '' : `<th scope="row" class="${board.row === r ? 'on' : ''}">${board.row === r ? chip(board.rowName, escapeText) : ''}<span>${r}</span></th>`;
    return `<tr>${label}${cells}</tr>`;
  }).join('');
  const table = `<table class="bk-board ${size}" aria-label="${tr(`Tabuleiro ${N}×${N}`, `${N}×${N} board`)}">${head}<tbody>${body}</tbody></table>`;
  if (mini) return table;
  return `
    <div class="bk-board-wrap">
      <span class="dp-label">${tr('tabuleiro', 'board')}</span>
      <div class="dp-scroll">${table}</div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Labirinto
// ---------------------------------------------------------------------------

const ARROWS = { '0,1': '→', '1,0': '↓', '0,-1': '←', '-1,0': '↑' };

/**
 * O labirinto: paredes, entrada I e saída F, o caminho atual com a seta de cada passo e o robô na ponta. `seen`
 * são as casas já visitadas e abandonadas; marcas do passo: `cand` (a escolha válida), `nope` (as vizinhas que não
 * são escolhas válidas), `back` (a casa que o robô acabou de deixar), `dead` (beco sem saída) e `sol`.
 */
export function renderMaze(maze, escapeText) {
  const {
    R, C, walls, start, exit, path, seen,
  } = maze;
  const index = new Map(path.map(([r, c], k) => [`${r},${c}`, k]));
  const robot = path.at(-1);
  const head = `<tr><th></th>${range(C).map((c) => `<th scope="col">${c}</th>`).join('')}</tr>`;
  const body = range(R).map((r) => {
    const cells = range(C).map((c) => {
      const classes = ['bk-cell'];
      let content = '';
      if (walls[r][c]) classes.push('wall');
      const k = index.get(`${r},${c}`);
      if (k !== undefined) {
        classes.push('path');
        if (maze.sol) classes.push('sol');
        const next = path[k + 1];
        if (next) content = `<b>${ARROWS[`${next[0] - r},${next[1] - c}`]}</b>`;
      } else if (seen[r][c]) classes.push('seen');
      if (same(robot, r, c)) {
        classes.push('robot');
        if (maze.dead) classes.push('dead');
        content = '<i class="bk-robot"></i>';
      }
      if (same(maze.cand, r, c)) classes.push('cand');
      if (hasPair(maze.nope, r, c)) classes.push('nope');
      if (same(maze.back, r, c)) classes.push('back');
      const tag = same(start, r, c) ? 'I' : same(exit, r, c) ? 'F' : '';
      return `<td class="${classes.join(' ')}">${tag ? `<small>${tag}</small>` : ''}${content}</td>`;
    }).join('');
    return `<tr><th scope="row">${r}</th>${cells}</tr>`;
  }).join('');
  const chips = path.map(([r, c], k) => `<span class="bk-step${k === path.length - 1 ? ' top' : ''}">(${r}, ${c})</span>`).join('<i>→</i>');
  return `
    <div class="bk-maze-wrap">
      <div class="dp-scroll"><table class="bk-maze" aria-label="${tr('Labirinto', 'Maze')}"><thead>${head}</thead><tbody>${body}</tbody></table></div>
      <div class="bk-path">
        <span class="dp-label">${tr('caminho atual: uma chamada na pilha por casa', 'current path: one call on the stack per square')}</span>
        <div class="bk-steps">${chips}</div>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Árvore de busca
// ---------------------------------------------------------------------------

const LEVEL = 54;
const CELL = 14;

/**
 * A árvore de busca em SVG, com a posição dos nós calculada no fim da execução (folhas em ordem, pai no meio dos
 * filhos), para nada mudar de lugar entre os passos. Os nós ainda não chamados ficam ocultos. Estados: `run`,
 * `wait`, `done`, `sol` (solução), `dead` (sem solução por baixo), `cut` (podado). Nas N-Rainhas, cada nó tem uma
 * casa por coluna (`rows`): `x` conflito, `ok` segura, `q` rainha colocada, `back` removida, `good` removida depois
 * de achar solução e `sol` rainha da solução; a aresta sai da casa da coluna escolhida.
 */
export function renderTree(tree, escapeText) {
  const {
    shape, states, rows, current,
  } = tree;
  if (!shape.nodes.length) return '';
  const queens = shape.kind === 'queens';
  const H = queens ? 22 : 28;
  const boxW = queens ? shape.cols * CELL + 6 : 0;
  const slot = queens ? Math.max(boxW + 10, 30) : 40;
  const width = shape.width * slot;
  const height = (shape.depth - 1) * LEVEL + H + 4;
  const pos = (node) => ({ x: (node.x + 0.5) * slot, y: node.depth * LEVEL + H / 2 + 2 });
  const visible = (id) => states[id] !== undefined;

  const edges = shape.nodes.filter((node) => node.parent !== null && visible(node.id)).map((node) => {
    const a = pos(shape.nodes[node.parent]);
    const b = pos(node);
    const x1 = queens && node.col !== null ? a.x - boxW / 2 + 3 + (node.col + 0.5) * CELL : a.x;
    const y1 = a.y + H / 2;
    const y2 = b.y - H / 2;
    const right = b.x >= x1;
    const label = node.edge && !queens
      ? `<text class="bk-edge-label" x="${x1 + (b.x - x1) * 0.55 + (right ? 4 : -4)}" y="${y1 + (y2 - y1) * 0.55 + 3}" text-anchor="${right ? 'start' : 'end'}">${escapeText(node.edge)}</text>`
      : '';
    return `<line class="bk-edge ${states[node.id]}" x1="${x1}" y1="${y1}" x2="${b.x}" y2="${y2}" />${label}`;
  }).join('');

  const nodes = shape.nodes.filter((node) => visible(node.id)).map((node) => {
    const { x, y } = pos(node);
    const classes = ['bk-node', states[node.id]];
    if (node.id === current) classes.push('current');
    const row = rows[node.id];
    if (queens && row) {
      const left = x - boxW / 2;
      const squares = row.map((state, c) => {
        const glyph = state === 'x' ? '✕' : ['q', 'back', 'good', 'sol'].includes(state) ? QUEEN : '';
        const cx = left + 3 + c * CELL;
        return `<rect class="bk-tc ${state || 'none'}" x="${cx}" y="${y - H / 2 + 3}" width="${CELL - 1}" height="${H - 6}" rx="2" />${glyph ? `<text class="bk-tc-glyph ${state}" x="${cx + (CELL - 1) / 2}" y="${y + 4}" text-anchor="middle">${glyph}</text>` : ''}`;
      }).join('');
      return `<g class="${classes.join(' ')}"><rect class="bk-box" x="${left}" y="${y - H / 2}" width="${boxW}" height="${H}" rx="5" />${squares}</g>`;
    }
    const w = Math.max(26, node.label.length * 7.4 + 14);
    return `
      <g class="${classes.join(' ')}">
        <rect class="bk-box" x="${x - w / 2}" y="${y - H / 2}" width="${w}" height="${H}" rx="8" />
        <text x="${x}" y="${y + 4}" text-anchor="middle">${escapeText(node.label)}</text>
      </g>`;
  }).join('');

  return `
    <div class="dp-tree bk-tree">
      <div class="dp-tree-head"><span class="dp-label">${tr('Árvore de busca', 'Search tree')}</span><small>${escapeText(shape.caption)}</small></div>
      <div class="dp-tree-scroll">
        <svg class="dp-tree-svg" viewBox="0 0 ${width} ${height}" style="width:100%;min-width:${Math.round(width * 0.6)}px;max-width:${Math.round(width * 1.5)}px" role="img" aria-label="${tr('Árvore de busca', 'Search tree')}">${edges}${nodes}</svg>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Contagem das soluções
// ---------------------------------------------------------------------------

/** A tabela da contagem, uma linha por N, e a primeira solução do N atual num tabuleiro pequeno. */
export function renderCount(count, escapeText) {
  const { rows, shown, current } = count;
  const body = rows.map((row, index) => {
    const done = index < shown;
    const classes = [done ? '' : 'pending', index === current ? 'current' : '', done && !row.count ? 'none' : ''].filter(Boolean).join(' ');
    const cells = done
      ? [row.count, row.calls, row.tests, row.fact, row.brute].map((value, k) => `<td class="${k === 0 ? 'bk-count-main' : ''}">${num(value)}</td>`).join('')
      : '<td colspan="5">…</td>';
    return `<tr class="${classes}"><th scope="row">${row.N}</th>${cells}</tr>`;
  }).join('');
  const row = rows[current];
  const side = row
    ? `<div class="bk-count-side">
        <span class="dp-label">${row.first ? tr(`primeira solução, N = ${row.N}`, `first solution, N = ${row.N}`) : tr(`N = ${row.N}: sem solução`, `N = ${row.N}: no solution`)}</span>
        ${row.first ? renderBoard({ N: row.N, queens: row.first, sol: true }, escapeText, { mini: true }) : `<div class="dp-placeholder">${tr('nenhum tabuleiro', 'no board')}</div>`}
      </div>`
    : '';
  return `
    <div class="bk-count">
      <div class="dp-scroll">
        <table class="bk-count-table">
          <thead><tr><th scope="col">N</th><th scope="col">${tr('soluções', 'solutions')}</th><th scope="col">${tr('chamadas', 'calls')}</th><th scope="col">${tr('testes de SEGURO', 'SAFE tests')}</th><th scope="col">N!</th><th scope="col" title="${tr('tabuleiros da força bruta, com uma rainha por linha', 'brute force boards, with one queen per row')}">Nᴺ</th></tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      ${side}
    </div>`;
}
