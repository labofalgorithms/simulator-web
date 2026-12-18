// Layout de "tela única" dos simuladores: carrossel das operações, altura útil para o pseudocódigo,
// ajuste das árvores à tela e ajuda da entrada de dados. O motor chama `initStage` uma vez e
// `update` depois de cada desenho.
import { $ } from './utils.js';

/** Módulos de árvore: visualização alta, então o passo, a pilha e as variáveis ganham uma coluna. */
const TALL_MODULES = new Set(['avl-trees', 'binary-search-trees', 'tree-traversals', 'b-trees']);
/** Visualização baixa: a explicação do passo cabe embaixo dela. Nos demais módulos, que passam da altura
 *  da tela, ela fica acima do pseudocódigo, na coluna que não rola. */
const SHORT_MODULES = new Set(['vectors', 'queues', 'lists', 'dynamic-allocation', 'dynamic-stacks',
  'dynamic-queues', 'dynamic-lists']);
const MIN_TREE_ZOOM = 0.6;
const MIN_HEIGHT = 300;

export function initStage(app) {
  const tall = TALL_MODULES.has(app.module.id);
  const wide = window.matchMedia('(min-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.toggle('stage-tall', tall);

  const explanationAside = !tall && !SHORT_MODULES.has(app.module.id);
  function placeExplanation() {
    const card = $('.explanation-card');
    const column = explanationAside && wide.matches ? $('.stage-code') : $('.stage-side');
    if (card.parentElement !== column) column.prepend(card);
  }

  // O console tem altura limitada: acompanha sempre a última linha escrita.
  const output = $('#console-output');
  new MutationObserver(() => { output.scrollTop = output.scrollHeight; }).observe(output, { childList: true });

  // Ajuda da entrada de dados: as instruções ficam recolhidas até serem pedidas.
  const help = $('#input-help');
  help.addEventListener('click', () => {
    const open = $('.stage-inputs').classList.toggle('show-help');
    help.setAttribute('aria-expanded', String(open));
    app.renderSimulation();
  });

  // Carrossel das operações: as setas passam para a anterior/próxima e a escolhida fica no meio.
  const nav = $('#algorithm-nav');
  const prev = $('#picker-prev');
  const next = $('#picker-next');
  const currentIndex = () => app.module.algorithms.findIndex((item) => item.id === app.state.algorithmId);
  let position = 0;

  function updateEdges() {
    nav.classList.toggle('more-left', nav.scrollLeft > 1);
    nav.classList.toggle('more-right', nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 1);
    prev.disabled = currentIndex() === 0;
    next.disabled = currentIndex() === app.module.algorithms.length - 1;
  }

  function centerActive(behavior) {
    const active = nav.querySelector('.nav-item.active');
    if (!active) return;
    nav.scrollTo({ left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2, behavior: reducedMotion.matches ? 'auto' : behavior });
    updateEdges();
  }

  // O motor redesenha a lista a cada troca: volta para onde estava e desliza até a escolhida.
  new MutationObserver(() => {
    nav.scrollLeft = position;
    centerActive('smooth');
  }).observe(nav, { childList: true });
  nav.addEventListener('scroll', () => { position = nav.scrollLeft; updateEdges(); }, { passive: true });

  for (const [button, step] of [[prev, -1], [next, 1]]) {
    button.addEventListener('click', () => {
      const item = app.module.algorithms[currentIndex() + step];
      if (item) app.changeAlgorithm(item.id);
    });
  }

  /** Altura que sobra entre o topo da área de trabalho e os controles. */
  function measure() {
    const grid = $('.stage-grid');
    const top = grid.getBoundingClientRect().top + window.scrollY;
    const room = Math.max(MIN_HEIGHT, window.innerHeight - top - $('.stage-controls').offsetHeight - 18);
    grid.style.setProperty('--stage-height', `${Math.round(room)}px`);
    return room;
  }

  let runKey = '';
  let runZoom = 1;

  /** Encolhe a árvore até a cena caber na altura disponível. */
  function fitTree(room) {
    const stage = $('#visualization-stage');
    const scene = stage.firstElementChild;
    const board = stage.querySelector('.circ-board, .bt-board');
    if (!wide.matches || !scene || !board) return;
    const boardHeight = board.getBoundingClientRect().height;
    const heading = stage.getBoundingClientRect().top - stage.parentElement.getBoundingClientRect().top;
    const excess = scene.getBoundingClientRect().height - (room - heading - 2);
    const zoom = Number(board.style.zoom || 1);
    const wanted = excess > 0 ? Math.max(MIN_TREE_ZOOM, zoom * ((boardHeight - excess) / boardHeight)) : zoom;
    // Dentro da mesma execução a escala só diminui, para a árvore não "pular" de tamanho a cada passo.
    const key = JSON.stringify([app.state.algorithmId, app.state.data, app.state.config, window.innerHeight, window.innerWidth]);
    if (key !== runKey) { runKey = key; runZoom = 1; }
    runZoom = Math.min(runZoom, wanted);
    board.style.zoom = Math.min(zoom, runZoom).toFixed(3);
  }

  window.addEventListener('resize', () => {
    centerActive('auto');
    app.renderSimulation();
  });

  return {
    update() {
      if (tall) {
        // A pilha de chamadas sai de baixo da árvore e vai para a coluna do passo.
        const stack = $('#visualization-stage').querySelector('.tree-extra');
        $('#stack-slot').replaceChildren(...(stack ? [stack] : []));
      }
      placeExplanation();
      const room = measure();
      if (tall) fitTree(room);
    },
  };
}
