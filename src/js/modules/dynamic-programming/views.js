// Peças visuais do módulo de Programação Dinâmica: a memória (vetores de entrada, variáveis simples e a tabela
// principal, em vetor ou matriz, como nos slides), a árvore de chamadas das versões recursivas e o quadro de
// contas de cada passo (as contas que os balões dos slides fazem, e o resultado dos testes). A pilha de chamadas
// vem do módulo de Recursão (recursion/views.js). O CSS usa o prefixo `dp-`.

import { tr } from '../../core/i18n.js';

const has = (list, index) => list.includes(index);
const hasPair = (list, r, c) => list.some(([x, y]) => x === r && y === c);

function cellClass(cell, base, marks) {
  const classes = [base];
  if (cell === '') classes.push('empty');
  else if (marks.dim !== null && cell === marks.dim) classes.push('unknown');
  if (marks.hot) classes.push('hot');
  if (marks.read) classes.push('read');
  if (marks.hit) classes.push('hit');
  if (marks.answer) classes.push('answer');
  if (marks.write) classes.push('write');
  return classes.join(' ');
}

const chip = (name, escapeText) => `<span class="dp-chip">${escapeText(name)}</span>`;

/** Um vetor: as células com o índice embaixo e as fichas (`pointers`) logo abaixo do índice. */
export function renderVector(table, escapeText) {
  const slots = table.cells.map((cell, position) => {
    const classes = cellClass(cell, 'dp-cell', {
      dim: table.dim, hot: has(table.hot, position), read: has(table.read, position), hit: has(table.hit, position), answer: has(table.answer, position), write: has(table.write, position),
    });
    const names = table.pointers[position] ?? [];
    return `
      <div class="dp-slot">
        <span class="${classes}">${escapeText(cell)}</span>
        <span class="dp-index">${table.start + position}</span>
        <span class="dp-chips">${names.map((name) => chip(name, escapeText)).join('')}</span>
      </div>`;
  }).join('');
  const past = table.past
    ? `<div class="dp-slot past"><span class="dp-cell ghost">${tr('fim', 'end')}</span><span class="dp-index">&nbsp;</span><span class="dp-chips">${chip(table.past, escapeText)}</span></div>`
    : '';
  return `
    <div class="dp-vector${table.big ? ' big' : ''}" role="group" aria-label="${escapeText(table.label)}">
      <span class="dp-label">${escapeText(table.label)}</span>
      <div class="dp-scroll"><div class="dp-cells">${slots}${past}</div></div>
    </div>`;
}

/** Uma matriz: cabeçalho das colunas em cima, das linhas à esquerda, e as setas da linha e da coluna atuais. */
export function renderMatrix(table, escapeText) {
  const rows = table.cells.length;
  const cols = table.cells[0]?.length ?? 0;
  const colPast = table.colPointer && table.colPointer.index >= cols;
  const rowPast = table.rowPointer && table.rowPointer.index >= rows;
  const colHead = (c) => `<th scope="col" class="${table.colPointer?.index === c ? 'on' : ''}"><span>${c}</span>${table.colPointer?.index === c ? chip(table.colPointer.name, escapeText) : ''}</th>`;
  const head = `<tr><th class="dp-corner">${escapeText(table.rowTitle)} \\ ${escapeText(table.colTitle)}</th>${Array.from({ length: cols }, (_, c) => colHead(c)).join('')}${colPast ? `<th class="ghost">${chip(`${table.colPointer.name} = ${table.colPointer.index}`, escapeText)}</th>` : ''}</tr>`;
  const body = table.cells.map((row, r) => {
    const on = table.rowPointer?.index === r;
    const cells = row.map((cell, c) => `<td class="${cellClass(cell, 'dp-cell', {
      dim: table.dim, hot: hasPair(table.hot, r, c), read: hasPair(table.read, r, c), hit: hasPair(table.hit, r, c), answer: hasPair(table.answer, r, c), write: hasPair(table.write, r, c),
    })}">${escapeText(cell)}</td>`).join('');
    return `<tr><th scope="row" class="${on ? 'on' : ''}">${on ? chip(table.rowPointer.name, escapeText) : ''}<span>${r}</span></th>${cells}${colPast ? '<td class="dp-cell ghost"></td>' : ''}</tr>`;
  }).join('');
  const ghostRow = rowPast ? `<tr><th class="on">${chip(`${table.rowPointer.name} = ${table.rowPointer.index}`, escapeText)}</th>${Array.from({ length: cols }, () => '<td class="dp-cell ghost"></td>').join('')}</tr>` : '';
  return `
    <div class="dp-matrix" role="group" aria-label="${escapeText(table.label)}">
      <span class="dp-label">${escapeText(table.label)}</span>
      <div class="dp-scroll"><table class="dp-grid"><thead>${head}</thead><tbody>${body}${ghostRow}</tbody></table></div>
    </div>`;
}

const renderTable = (table, escapeText) => (table.kind === 'matrix' ? renderMatrix(table, escapeText) : renderVector(table, escapeText));

/** A memória do passo: vetores de entrada e variáveis numa linha, a tabela principal embaixo. */
export function renderMemory(memory, escapeText) {
  if (!memory) return '';
  const inputs = (memory.inputs ?? []).map((table) => renderVector(table, escapeText)).join('');
  const scalars = (memory.scalars ?? []).map((item) => `<span class="dp-scalar${item.changed ? ' changed' : ''}"><i>${escapeText(item.name)}</i><b>${escapeText(item.value)}</b></span>`).join('');
  const main = memory.main
    ? renderTable(memory.main, escapeText)
    : memory.placeholder ? `<div class="dp-placeholder">${escapeText(memory.placeholder)}</div>` : '';
  const top = inputs || scalars ? `<div class="dp-top">${inputs}${scalars ? `<div class="dp-scalars">${scalars}</div>` : ''}</div>` : '';
  return `
    <div class="dp-memory" aria-label="${tr('Memória', 'Memory')}">
      <span class="dp-memory-title">${tr('Memória', 'Memory')}</span>
      ${top}
      ${main}
    </div>`;
}

// ---------------------------------------------------------------------------
// Árvore de chamadas
// ---------------------------------------------------------------------------

const SLOT = 54;
const LEVEL = 70;
const NODE_H = 36;

/**
 * A árvore de chamadas em SVG. `tree.shape` tem os nós com a posição (x em folhas, profundidade), o rótulo e o texto
 * da aresta; `tree.states` e `tree.values` são o estado e o retorno de cada nó naquele passo (`hidden` ainda não
 * chamado, `run`, `wait`, `done`, `base`, `memo`). Os nós já resolvidos com a mesma chave da chamada atual ganham a
 * classe `same`: o subproblema repetido.
 */
export function renderTree(tree, escapeText) {
  const { shape, states, values, current } = tree;
  const width = shape.width * SLOT;
  const height = (shape.depth - 1) * LEVEL + NODE_H + 4;
  const pos = (node) => ({ x: (node.x + 0.5) * SLOT, y: node.depth * LEVEL + NODE_H / 2 + 2 });
  const currentKey = current !== null ? shape.nodes[current].key : null;
  const visible = (id) => states[id] !== undefined && states[id] !== 'hidden';

  const edges = shape.nodes.filter((node) => node.parent !== null && visible(node.id)).map((node) => {
    const a = pos(shape.nodes[node.parent]);
    const b = pos(node);
    const right = b.x >= a.x;
    const lx = a.x + (b.x - a.x) * 0.58 + (right ? 5 : -5);
    const ly = a.y + NODE_H / 2 + (b.y - a.y - NODE_H) * 0.58 + 3;
    const label = node.edge
      ? `<text class="dp-edge-label" x="${lx}" y="${ly}" text-anchor="${right ? 'start' : 'end'}">${escapeText(node.edge)}</text>`
      : '';
    return `<line class="dp-edge${states[node.id] === 'memo' ? ' memo' : ''}" x1="${a.x}" y1="${a.y + NODE_H / 2}" x2="${b.x}" y2="${b.y - NODE_H / 2}" />${label}`;
  }).join('');

  const nodes = shape.nodes.filter((node) => visible(node.id)).map((node) => {
    const { x, y } = pos(node);
    const hasValue = values[node.id] !== null && values[node.id] !== undefined;
    const w = Math.max(32, node.label.length * 7.4 + 14, hasValue ? String(values[node.id]).length * 6.6 + 22 : 0);
    const state = states[node.id];
    const classes = ['dp-node', state];
    if (node.id === current) classes.push('current');
    else if (currentKey !== null && node.key === currentKey && ['done', 'base', 'memo'].includes(state)) classes.push('same');
    const value = hasValue ? `<text class="dp-node-value" x="${x}" y="${y + 13}" text-anchor="middle">= ${escapeText(values[node.id])}</text>` : '';
    return `
      <g class="${classes.join(' ')}">
        <rect x="${x - w / 2}" y="${y - NODE_H / 2}" width="${w}" height="${NODE_H}" rx="9" />
        <text x="${x}" y="${hasValue ? y : y + 4}" text-anchor="middle">${escapeText(node.label)}</text>
        ${value}
      </g>`;
  }).join('');

  return `
    <div class="dp-tree">
      <div class="dp-tree-head"><span class="dp-label">${tr('Árvore de chamadas', 'Call tree')}</span><small>${escapeText(shape.caption)}</small></div>
      <div class="dp-tree-scroll">
        <svg class="dp-tree-svg" viewBox="0 0 ${width} ${height}" style="width:100%;min-width:${Math.round(width * 0.62)}px;max-width:${Math.round(width * 1.35)}px" role="img" aria-label="${tr('Árvore de chamadas', 'Call tree')}">${edges}${nodes}</svg>
      </div>
    </div>`;
}

/** O quadro de contas: as linhas da conta (como nos balões dos slides) e, num teste, verdadeiro ou falso. */
export function renderCalc(step, escapeText, hint) {
  const box = step.calc;
  if (!box) return `<div class="dp-calc empty"><span>${hint}</span></div>`;
  const verdict = box.verdict === null ? '' : `<span class="dp-verdict ${box.verdict ? 'yes' : 'no'}">${box.verdict ? tr('verdadeiro', 'true') : tr('falso', 'false')}</span>`;
  return `
    <div class="dp-calc${box.verdict === null ? '' : box.verdict ? ' yes' : ' no'}">
      <div class="dp-calc-lines">${box.lines.map((line, index) => `<code${index === 0 ? ' class="head"' : ''}>${escapeText(line)}</code>`).join('')}</div>
      ${verdict}
    </div>`;
}
