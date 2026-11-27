// Peças visuais do módulo de Algoritmos Gulosos: as pilhas de moedas e a bandeja do troco (slides 15 a 23), a
// memória do TrocoGuloso (vetor moedas com a seta, valor e solucao, slides 25 a 53), o guloso contra o ótimo, a
// grade de valores de um sistema de moedas, os cartões e a linha do tempo das atividades (slides 58 a 88), os três
// critérios em paralelo e a mochila com a barra de capacidade.

import { fmt } from '../shared/sort-steps.js';
import { tr } from '../../core/i18n.js';

/** Cores das atividades, pela posição na lista digitada (as dos slides 58 a 65 vêm primeiro). */
const PALETTE = ['#fb923c', '#facc15', '#e11d48', '#a855f7', '#22c55e', '#3b82f6', '#14b8a6', '#ec4899'];
const colorOf = (names, name) => PALETTE[Math.max(0, names.indexOf(name)) % PALETTE.length];

const coin = (value, extra = '') => `<span class="gr-coin${extra}">${value}</span>`;
const coinRow = (values, fresh, empty) => (values.length
  ? values.map((value, index) => coin(value, index === fresh ? ' fresh' : '')).join('')
  : `<span class="gr-empty">${empty}</span>`);

const block = (label, body, extra = '') => `<div class="gr-block${extra}"><span class="gr-label">${label}</span>${body}</div>`;

/** Caixa de uma variável simples; `before` aparece riscado (o valor antigo, como nos slides). */
const box = (value, before) => `<span class="gr-box">${before !== undefined ? `<s>${before}</s>` : ''}<strong>${value}</strong></span>`;

// ---------------------------------------------------------------------------
// 01 · Pilhas de moedas e o troco
// ---------------------------------------------------------------------------

export function renderStacks(scene) {
  const stacks = scene.coins.map((value, index) => {
    const discarded = scene.discarded.includes(index);
    const current = scene.current === index;
    const classes = ['gr-stack', discarded ? 'discarded' : '', current ? 'current' : ''].filter(Boolean).join(' ');
    return `
      <div class="${classes}">
        <span class="gr-pointer">${current ? tr('escolha', 'choice') : ''}</span>
        <div class="gr-pile">${coin(value)}<i></i><i></i></div>
        <small>${discarded ? tr('descartada', 'discarded') : `${value}¢`}</small>
      </div>`;
  }).join('');
  const paid = scene.tray.reduce((sum, value) => sum + value, 0);
  const bubble = scene.bubble
    ? `<div class="gr-bubble"><p>${scene.bubble.question}</p><p class="${scene.bubble.yes ? 'yes' : 'no'}"><strong>${scene.bubble.yes ? tr('Sim', 'Yes') : tr('Não', 'No')}</strong>${scene.bubble.answer.replace(/^(Sim|Não|Yes|No)/, '')}</p></div>`
    : `<div class="gr-bubble idle"><p>${tr(`Queremos ${scene.valor} centavos de troco. Quais moedas devemos escolher?`, `We want ${scene.valor} cents of change. Which coins should we choose?`)}</p></div>`;
  return `
    ${bubble}
    <div class="gr-split">
      <div class="gr-stacks" role="group" aria-label="${tr('Moedas disponíveis', 'Available coins')}">${stacks}</div>
      <div class="gr-tray">
        <div class="gr-tray-head"><span>${tr('Troco', 'Change')}</span><span>${tr('falta', 'left')} <strong>${scene.falta}</strong></span></div>
        <div class="gr-coins">${coinRow(scene.tray, scene.fresh, tr('nenhuma moeda ainda', 'no coins yet'))}</div>
        <div class="gr-tray-foot">${paid} ${tr('de', 'of')} ${scene.valor}</div>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// 02 · Memória do TrocoGuloso
// ---------------------------------------------------------------------------

export function renderMemory(scene) {
  const cells = scene.coins.map((value, index) => `
    <div class="sort-slot">
      <div class="sort-chips"><span>${scene.index === index ? `<span class="sort-chip gr-chip">${tr('moeda', 'coin')}</span>` : ''}</span></div>
      <span class="sort-cell gr-cell${scene.index === index ? ' active' : ''}${scene.index !== null && index < scene.index ? ' outside' : ''}">${value}</span>
      <span class="sort-index">${index}</span>
    </div>`).join('');
  const past = scene.index === scene.coins.length
    ? `<div class="sort-slot gr-past"><div class="sort-chips"><span><span class="sort-chip gr-chip">${tr('moeda', 'coin')}</span></span></div><span class="gr-end">${tr('fim', 'end')}</span><span class="sort-index">&nbsp;</span></div>`
    : '';
  const solution = scene.noSolution
    ? `<span class="gr-empty">${tr('ainda não existe', 'does not exist yet')}</span>`
    : `<div class="gr-coins">${coinRow(scene.solution, scene.fresh, tr('lista vazia', 'empty list'))}</div>`;
  return `
    <div class="gr-memory" aria-label="${tr('Memória', 'Memory')}">
      <div class="gr-memory-title">${tr(`Memória · queremos ${scene.inicial} centavos de troco`, `Memory · we want ${scene.inicial} cents of change`)}</div>
      <div class="gr-row">
        ${block(tr('moedas', 'coins'), `<div class="sort-scroll"><div class="sort-row gr-array">${cells}${past}</div></div>`, ' grow')}
        ${block(tr('valor', 'value'), box(scene.valor, scene.before))}
      </div>
      ${block(tr('solucao', 'solution'), solution)}
    </div>`;
}

// ---------------------------------------------------------------------------
// 03 · O guloso contra o ótimo
// ---------------------------------------------------------------------------

export function renderVersus(scene) {
  const kinds = scene.coins.map((value, index) => `<span class="gr-kind${scene.current === index ? ' current' : ''}">${coin(value, ' sm')}</span>`).join('');
  const greedyCount = scene.greedy.length;
  const optimal = scene.optimal;
  const optimalBody = optimal === null
    ? `<span class="gr-empty">${tr('aparece quando o guloso terminar', 'shows up when greedy finishes')}</span>`
    : scene.noOptimal
      ? `<span class="gr-empty">${tr('nenhuma combinação dá o valor exato', 'no combination gives the exact value')}</span>`
      : `<div class="gr-coins">${coinRow(optimal, -1, '')}</div>`;
  const worse = optimal !== null && !scene.noOptimal && (scene.falta > 0 || optimal.length < greedyCount);
  return `
    <div class="gr-kinds"><span class="gr-label">${tr('moedas, da maior para a menor', 'coins, largest to smallest')}</span><div>${kinds}</div></div>
    <div class="gr-lanes">
      <div class="gr-lane${worse ? ' bad' : ''}">
        <div class="gr-lane-head"><span>${tr('Guloso', 'Greedy')}</span><span>${scene.falta > 0 ? tr(`faltam ${scene.falta}`, `${scene.falta} left`) : ''} <strong>${greedyCount}</strong> ${tr('moedas', 'coins')}</span></div>
        <div class="gr-coins">${coinRow(scene.greedy, scene.fresh, tr('nenhuma moeda ainda', 'no coins yet'))}</div>
      </div>
      <div class="gr-lane optimal${optimal === null ? ' waiting' : ''}">
        <div class="gr-lane-head"><span>${tr('Ótimo (programação dinâmica)', 'Optimal (dynamic programming)')}</span><span>${optimal && !scene.noOptimal ? `<strong>${optimal.length}</strong> ${tr('moedas', 'coins')}` : ''}</span></div>
        ${optimalBody}
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// 04 · Grade de valores de um sistema de moedas
// ---------------------------------------------------------------------------

const STATUS = {
  ok: () => tr('guloso = ótimo', 'greedy = optimal'),
  worse: () => tr('guloso usa mais moedas', 'greedy uses more coins'),
  stuck: () => tr('guloso não fecha o troco', 'greedy does not close the change'),
  none: () => tr('sem troco exato', 'no exact change'),
};

export function renderSweep(scene) {
  const cells = Array.from({ length: scene.limit }, (_, index) => {
    const row = scene.rows[index];
    if (!row) return `<span class="gr-value pending"><b>${index + 1}</b></span>`;
    const counts = row.status === 'none' ? '—' : `${row.rest > 0 ? '✗' : row.greedy.length}·${row.optimal.length}`;
    return `<span class="gr-value ${row.status}${index === scene.current ? ' current' : ''}" title="${index + 1}: ${STATUS[row.status]()}"><b>${index + 1}</b><small>${counts}</small></span>`;
  }).join('');
  const row = scene.rows[scene.current];
  const detail = row
    ? `<div class="gr-detail ${row.status}">
        <strong>${row.v}</strong>
        <span>${tr('guloso', 'greedy')}: ${row.greedy.length ? row.greedy.join(' + ') : '—'}${row.rest > 0 ? tr(` (faltam ${row.rest})`, ` (${row.rest} left)`) : ''}</span>
        <span>${tr('ótimo', 'optimal')}: ${row.optimal ? row.optimal.join(' + ') : tr('não existe', 'none')}</span>
        <em>${STATUS[row.status]()}</em>
      </div>`
    : `<div class="gr-detail"><span>${tr(`Valores de 1 a ${scene.limit}. Em cada quadro: moedas do guloso · moedas do ótimo.`, `Values from 1 to ${scene.limit}. In each square: greedy coins · optimal coins.`)}</span></div>`;
  return `
    <div class="gr-kinds"><span class="gr-label">${tr('sistema de moedas', 'coin system')}</span><div>${scene.coins.map((value) => coin(value, ' sm')).join('')}</div></div>
    ${scene.summary ? '' : detail}
    <div class="gr-values" role="group" aria-label="${tr('Valores testados', 'Values tested')}">${cells}</div>`;
}

// ---------------------------------------------------------------------------
// 05 · Cartões e linha do tempo das atividades
// ---------------------------------------------------------------------------

function activityCard(a, scene, { solution = false } = {}) {
  const classes = ['gr-card'];
  if (!solution) {
    if (scene.current === a.nome) classes.push('current');
    if (scene.solution.some((s) => s.nome === a.nome)) classes.push('chosen');
    if (scene.rejected.includes(a.nome)) classes.push('rejected');
  }
  if (scene.fresh === a.nome) classes.push('fresh');
  return `
    <div class="gr-card-slot">
      <div class="sort-chips"><span>${!solution && scene.current === a.nome ? `<span class="sort-chip gr-chip">${tr('atividade', 'activity')}</span>` : ''}</span></div>
      <div class="${classes.join(' ')}" style="--c:${colorOf(scene.names, a.nome)}">
        <strong>${a.nome}</strong><span>${tr('Início', 'Start')} = ${a.inicio}</span><span>${tr('Término', 'Finish')} = ${a.fim}</span>
      </div>
    </div>`;
}

/** Linha do tempo de 0 a `max`: uma faixa por atividade, na ordem da lista, e a linha de `fim_atual`. */
function timeline(scene) {
  const max = Math.max(1, scene.max);
  const pct = (value) => `${(value / max) * 100}%`;
  const rows = scene.list.map((a) => {
    const classes = ['gr-bar'];
    if (scene.current === a.nome) classes.push('current');
    if (scene.solution.some((s) => s.nome === a.nome)) classes.push('chosen');
    if (scene.rejected.includes(a.nome)) classes.push('rejected');
    return `
      <div class="gr-tl-row">
        <span class="gr-tl-name">${a.nome}</span>
        <div class="gr-tl-track"><span class="${classes.join(' ')}" style="left:${pct(a.inicio)};width:${pct(a.fim - a.inicio)};--c:${colorOf(scene.names, a.nome)}">${a.inicio}–${a.fim}</span></div>
      </div>`;
  }).join('');
  const ticks = Array.from({ length: max + 1 }, (_, value) => `<span style="left:${pct(value)}">${value}</span>`).join('');
  const line = typeof scene.fimAtual === 'number'
    ? `<span class="gr-tl-now${scene.test === false ? ' blocked' : scene.test === true ? ' open' : ''}" style="left:${pct(scene.fimAtual)}"><b>${tr('fim_atual', 'current_end')} = ${scene.fimAtual}</b></span>`
    : '';
  return `
    <div class="gr-timeline" style="--gr-span:${max}" role="group" aria-label="${tr('Linha do tempo das atividades', 'Timeline of the activities')}">
      <div class="gr-tl-body"><div class="gr-tl-grid">${line}</div>${rows}</div>
      <div class="gr-tl-axis"><span class="gr-tl-name"></span><div class="gr-tl-ticks">${ticks}</div></div>
    </div>`;
}

export function renderActivities(scene) {
  const cards = scene.list.map((a) => activityCard(a, scene)).join('');
  const chosen = scene.sorted
    ? (scene.solution.length ? scene.solution.map((a) => activityCard(a, scene, { solution: true })).join('') : `<span class="gr-empty">${tr('vazia', 'empty')}</span>`)
    : `<span class="gr-empty">${tr('ainda não existe', 'does not exist yet')}</span>`;
  return `
    <div class="gr-memory">
      <div class="gr-row">
        ${block(scene.sorted ? tr('Lista de atividades (ordenada pelo término)', 'Activity list (sorted by finish time)') : tr('Lista de atividades', 'Activity list'), `<div class="gr-cards${scene.moved ? ' moved' : ''}">${cards}</div>`, ' grow')}
        ${block(tr('fim_atual', 'current_end'), box(scene.fimAtual, scene.before))}
      </div>
      ${block(tr('Solução', 'Solution'), `<div class="gr-cards solution">${chosen}</div>`)}
    </div>
    ${timeline(scene)}`;
}

// ---------------------------------------------------------------------------
// 06 · Três critérios em paralelo
// ---------------------------------------------------------------------------

function agenda(scene, items, candidate, conflict) {
  const max = Math.max(1, scene.max);
  const pct = (value) => `${(value / max) * 100}%`;
  const bar = (a, extra) => `<span class="gr-bar${extra}" style="left:${pct(a.inicio)};width:${pct(a.fim - a.inicio)};--c:${colorOf(scene.list.map((x) => x.nome), a.nome)}">${a.nome}</span>`;
  const top = candidate ? `<div class="gr-tl-track">${bar(candidate, conflict ? ' current blocked' : ' current')}</div>` : '<div class="gr-tl-track ghost"></div>';
  return `<div class="gr-agenda">${top}<div class="gr-tl-track">${items.map((a) => bar(a, ' chosen')).join('')}</div></div>`;
}

export function renderCriteria(scene) {
  const byName = new Map(scene.list.map((a) => [a.nome, a]));
  const lanes = scene.lanes.map((lane) => {
    const chips = lane.order.map((a) => {
      const classes = ['gr-tag'];
      if (lane.current === a.nome) classes.push(lane.ok ? 'current' : 'current blocked');
      else if (lane.chosen.some((c) => c.nome === a.nome)) classes.push('chosen');
      else if (lane.rejected.includes(a.nome)) classes.push('rejected');
      return `<span class="${classes.join(' ')}" style="--c:${colorOf(scene.list.map((x) => x.nome), a.nome)}">${a.nome}</span>`;
    }).join('');
    const candidate = lane.current ? byName.get(lane.current) : null;
    const lost = scene.best && lane.chosen.length < scene.best.length;
    return `
      <div class="gr-lane${lost ? ' bad' : scene.best ? ' good' : ''}">
        <div class="gr-lane-head"><span>${lane.label} <small>${tr('ordem por', 'order by')} ${lane.key}</small></span><span><strong>${lane.chosen.length}</strong> ${tr('atividades', 'activities')}</span></div>
        <div class="gr-tags">${scene.sorted ? chips : `<span class="gr-empty">${tr('ainda não ordenou', 'not sorted yet')}</span>`}</div>
        ${agenda(scene, lane.chosen, candidate, lane.current && !lane.ok)}
        ${lane.conflict ? `<p class="gr-note">${tr(`${lane.current} conflita com ${lane.conflict}`, `${lane.current} conflicts with ${lane.conflict}`)}</p>` : ''}
      </div>`;
  }).join('');
  const best = scene.best
    ? `<div class="gr-lane optimal">
        <div class="gr-lane-head"><span>${tr('Máximo possível', 'Largest possible')} <small>${tr('testando todos os subconjuntos', 'testing every subset')}</small></span><span><strong>${scene.best.length}</strong> ${tr('atividades', 'activities')}</span></div>
        ${agenda(scene, scene.best, null, false)}
      </div>`
    : '';
  const axisMax = Math.max(1, scene.max);
  const ticks = Array.from({ length: axisMax + 1 }, (_, value) => `<span style="left:${(value / axisMax) * 100}%">${value}</span>`).join('');
  return `<div class="gr-lanes criteria" style="--gr-span:${axisMax}">${lanes}${best}<div class="gr-tl-ticks lone">${ticks}</div></div>`;
}

// ---------------------------------------------------------------------------
// 07 e 08 · Mochila
// ---------------------------------------------------------------------------

function capacityBar(label, taken, capacidade, extra = '') {
  const used = taken.reduce((sum, t) => sum + t.part * t.item.peso, 0);
  const value = taken.reduce((sum, t) => sum + t.part * t.item.valor, 0);
  const free = Math.max(0, capacidade - used);
  const segments = taken.map((t, index) => {
    const weight = t.part * t.item.peso;
    const name = t.part < 1 ? `${Math.round(t.part * 100)}% ${t.item.nome}` : t.item.nome;
    return `<span class="gr-seg${t.part < 1 ? ' part' : ''}${index === taken.length - 1 && extra.includes('fresh') ? ' fresh' : ''}" style="flex:${weight} 1 0;--c:${PALETTE[index % PALETTE.length]}" title="${name}: ${fmt(Math.round(weight * 100) / 100)} kg"><b>${name}</b><small>${fmt(Math.round(weight * 100) / 100)} kg</small></span>`;
  }).join('');
  const rest = free > 1e-9 ? `<span class="gr-seg free" style="flex:${free} 1 0"><small>${tr('livre', 'free')} ${fmt(Math.round(free * 100) / 100)} kg</small></span>` : '';
  return `
    <div class="gr-pack${extra.replace('fresh', '')}">
      <div class="gr-lane-head"><span>${label}</span><span>${fmt(Math.round(used * 100) / 100)}/${fmt(capacidade)} kg · ${tr('utilidade', 'usefulness')} <strong>${fmt(Math.round(value * 100) / 100)}</strong></span></div>
      <div class="gr-capacity">${segments}${rest}</div>
    </div>`;
}

export function renderKnapsack(scene) {
  const cards = scene.list.map((item) => {
    const taken = scene.taken.find((t) => t.item.nome === item.nome);
    const classes = ['gr-card', 'item'];
    if (scene.current === item.nome) classes.push('current');
    if (taken) classes.push(taken.part < 1 ? 'chosen part' : 'chosen');
    if (scene.skipped.includes(item.nome)) classes.push('rejected');
    if (scene.fresh === item.nome) classes.push('fresh');
    return `
      <div class="gr-card-slot">
        <div class="sort-chips"><span>${scene.current === item.nome ? '<span class="sort-chip gr-chip">item</span>' : ''}</span></div>
        <div class="${classes.join(' ')}">
          <strong>${item.nome}</strong><span>${fmt(item.peso)} kg · ${fmt(item.valor)}</span><em>${fmt(Math.round((item.valor / item.peso) * 100) / 100)} ${tr('por kg', 'per kg')}</em>${taken && taken.part < 1 ? `<small>${Math.round(taken.part * 100)}%</small>` : ''}
        </div>
      </div>`;
  }).join('');
  const space = typeof scene.espaco === 'number' ? fmt(Math.round(scene.espaco * 100) / 100) : scene.espaco;
  return `
    <div class="gr-memory">
      <div class="gr-row">
        ${block(scene.sorted ? tr('Itens (ordenados por valor/peso)', 'Items (sorted by value/weight)') : tr('Itens', 'Items'), `<div class="gr-cards${scene.moved ? ' moved' : ''}">${cards}</div>`, ' grow')}
        ${block(tr('espaco', 'space'), box(space))}
      </div>
    </div>
    ${capacityBar(scene.fractional ? tr('Mochila (pode fracionar)', 'Knapsack (fractions allowed)') : tr('Mochila gulosa (itens inteiros)', 'Greedy knapsack (whole items)'), scene.taken, scene.capacidade, scene.fresh ? 'fresh' : '')}
    ${scene.best ? capacityBar(tr('Melhor mochila possível', 'Best possible knapsack'), scene.best, scene.capacidade, ' optimal') : ''}`;
}
