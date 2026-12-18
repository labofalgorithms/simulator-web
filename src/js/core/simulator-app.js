import { initAnalytics, trackEvent } from './analytics.js';
import { icons } from './icons.js';
import { SimulationController } from './simulation-controller.js';
import { expandTrace, holdCurrent } from './line-trace.js';
import { initStage } from './stage.js';
import { storage } from './storage.js';
import {
  $, escapeText, mirrorSpeed, speedLabel,
} from './utils.js';
import { tr, variableName, displayValue } from './i18n.js';

const DEFAULT_CATEGORY = { name: tr('Estruturas de Dados', 'Data Structures'), anchor: 'estruturas' };

export class SimulatorApp {
  constructor(module) {
    this.module = module;
    const data = module.sanitizeData(module.defaultData);

    this.state = {
      algorithmId: module.defaultAlgorithmId,
      data,
      draft: module.formatData(data),
      config: module.createInitialConfig(data),
      inspectedItem: null,
      randomCount: module.defaultRandomCount,
      inputError: '',
      lightTheme: storage.get('loa-theme', 'dark') === 'light',
    };

    this.controller = new SimulationController({
      speed: 700,
      onChange: () => this.renderSimulation(),
    });
  }

  start() {
    initAnalytics();
    this.bindEvents();
    this.stage = initStage(this);
    this.module.handleAction('random-data', null, this);
  }

  get algorithm() {
    return this.module.algorithms.find((item) => item.id === this.state.algorithmId)
      || this.module.algorithms[0];
  }

  get currentStep() {
    return this.controller.currentStep;
  }

  rebuildSteps(shouldRender = true) {
    this.state.config = this.module.normalizeConfig(this.state.data, this.state.config);
    const steps = this.module.buildSteps(this.state.algorithmId, this.state.data, this.state.config);
    // Telas de análise (`summary`) resumem passadas inteiras; as demais andam uma linha por vez.
    const { summary, pseudocode } = this.algorithm;
    const trace = summary ? steps : expandTrace(pseudocode, steps);
    this.controller.load(this.module.holdCurrent ? holdCurrent(pseudocode, trace) : trace, { notify: false });
    if (shouldRender) this.renderSimulation();
  }

  renderAll() {
    this.renderSidebar();
    this.renderHeader();
    this.renderEditor();
    this.renderConfig();
    this.renderSimulation();
    this.renderTheme();
    // O conteúdo só aparece depois do primeiro desenho, para a página não pular quando o JavaScript termina de montá-lo.
    $('.main-content').classList.add('is-ready');
  }

  renderSidebar() {
    const groups = [...new Set(this.module.algorithms.map((item) => item.group))];
    $('#algorithm-nav').innerHTML = groups.map((group) => `
      <div class="nav-group">
        <p>${escapeText(group)}</p>
        ${this.module.algorithms.filter((item) => item.group === group).map((item) => `
          <button class="nav-item ${item.id === this.state.algorithmId ? 'active' : ''}" type="button" data-core-action="algorithm" data-algorithm="${escapeText(item.id)}" ${item.id === this.state.algorithmId ? 'aria-current="page"' : ''}>
            <span class="nav-number">${escapeText(item.number)}</span><span>${escapeText(item.menuLabel)}</span>
          </button>`).join('')}
      </div>`).join('');
  }

  renderHeader() {
    const item = this.algorithm;
    $('#module-chip-name').textContent = tr(`Módulo: ${this.module.name}`, `Module: ${this.module.name}`);
    const category = this.module.category || DEFAULT_CATEGORY;
    $('#breadcrumb').innerHTML = [
      `<a href="../../index.html">${tr('Simuladores', 'Simulators')}</a>`,
      `<a href="../../index.html#${escapeText(category.anchor)}">${escapeText(category.name)}</a>`,
      escapeText(this.module.name),
      escapeText(item.menuLabel),
    ].join(' <b>/</b> ');
    $('#lesson-kicker').innerHTML = `<span>${escapeText(item.number)}</span> ${tr('algoritmo interativo', 'interactive algorithm')}`;
    $('#lesson-title').textContent = item.title;
    $('#lesson-description').textContent = item.description;
    $('#time-complexity').textContent = item.complexity.time;
    $('#space-complexity').textContent = item.complexity.space;
    $('#interaction-text').textContent = item.interaction;
    $('#complexity-note').textContent = item.complexity.note;
    $('#info-icon').innerHTML = icons.info;
    $('#visualization-title').textContent = this.module.visualizationTitle;
    $('#footer-module').textContent = tr(`${this.module.name} · versão ${this.module.version}`, `${this.module.name} · version ${this.module.version}`);
  }

  renderEditor() {
    $('#data-editor').innerHTML = this.module.renderEditor({ state: this.state, icons, escapeText });
  }

  renderConfig() {
    const panel = $('#config-panel');
    const content = this.module.renderConfig({ state: this.state, algorithm: this.algorithm, escapeText });
    panel.hidden = !content;
    panel.innerHTML = content || '';
  }

  renderVisualization() {
    const stage = $('#visualization-stage');
    stage.innerHTML = this.module.renderVisualization({
      state: this.state,
      step: this.currentStep,
      icons,
      escapeText,
    });
    this.module.afterRender?.({ step: this.currentStep, stage });
  }

  renderStepTrack(total) {
    const track = $('.progress-track');
    if (!track) return;
    const current = this.controller.index;
    if (Number(track.dataset.steps) !== total) {
      track.dataset.steps = total;
      track.innerHTML = Array.from({ length: total }, () => '<span class="step-seg"><i></i></span>').join('');
    }
    track.classList.toggle('dense', total > 20);
    track.classList.toggle('long', total > 120); // centenas de passos: barra contínua, sem vãos
    track.setAttribute('aria-valuemin', 1);
    track.setAttribute('aria-valuemax', total);
    track.setAttribute('aria-valuenow', current + 1);
    track.setAttribute('aria-valuetext', tr(`Passo ${current + 1} de ${total}`, `Step ${current + 1} of ${total}`));
    [...track.children].forEach((seg, index) => {
      seg.className = `step-seg ${index < current ? 'done' : index === current ? 'current' : ''}`.trim();
    });
  }

  renderPlayback() {
    const step = this.currentStep;
    const total = this.controller.steps.length;
    if (!step || !total) return;
    const progress = total <= 1 ? 100 : (this.controller.index / (total - 1)) * 100;
    $('#status-pill').className = `status-pill ${step.tone}`;
    $('#status-pill').querySelector('span').textContent = step.title;
    this.renderStepTrack(total);
    $('#mini-progress').style.width = `${progress}%`;
    $('#step-current').textContent = this.controller.index + 1;
    $('#step-total').textContent = tr(`/ ${total} passos`, `/ ${total} steps`);
    $('#restart').innerHTML = icons.restart;
    $('#previous').innerHTML = icons.previous;
    $('#next').innerHTML = icons.next;
    $('#restart').disabled = this.controller.index === 0;
    $('#previous').disabled = this.controller.index === 0;
    $('#next').disabled = this.controller.index >= total - 1;
    $('#play-toggle').innerHTML = `${this.controller.playing ? icons.pause : icons.play}<span>${this.controller.playing ? tr('Pausar', 'Pause') : tr('Executar', 'Run')}</span>`;
    $('#speed').value = mirrorSpeed($('#speed'), this.controller.speed);
    $('#speed-output').textContent = speedLabel(this.controller.speed);
  }

  renderDetails() {
    const step = this.currentStep;
    if (!step) return;
    $('#step-eyebrow').textContent = tr(`Passo ${this.controller.index + 1} de ${this.controller.steps.length}`, `Step ${this.controller.index + 1} of ${this.controller.steps.length}`);
    $('#step-title').textContent = step.title;
    $('#step-description').textContent = step.description;
    const entries = Object.entries(step.variables || {});
    $('#variables').innerHTML = entries.length
      ? `<dl>${entries.map(([name, value]) => `<div><dt>${escapeText(variableName(name))}</dt><dd>${escapeText(displayValue(value))}</dd></div>`).join('')}</dl>`
      : `<p class="empty-state">${tr('As variáveis aparecerão durante a execução.', 'Variables will appear during execution.')}</p>`;
    const output = step.output || [];
    $('#console-output').innerHTML = output.length
      ? output.map((line) => `<p><span>›</span>${escapeText(line)}</p>`).join('')
      : `<p class="console-placeholder">${tr('Aguardando saída...', 'Waiting for output...')}</p>`;
  }

  renderPseudocode() {
    const activeLine = this.currentStep?.line;
    const isActive = (index) => (Array.isArray(activeLine) ? activeLine.includes(index) : index === activeLine);
    const list = $('#code-lines');
    list.innerHTML = this.algorithm.pseudocode.map((line, index) => `
      <li class="${isActive(index) ? 'active' : ''}"><span class="line-number">${String(index + 1).padStart(2, '0')}</span><code>${escapeText(line || ' ')}</code></li>`).join('');
    // Quando o pseudocódigo não cabe, a lista rola e a linha ativa fica no meio.
    list.classList.toggle('scrolls', Boolean(this.module.codeScroll));
    const active = list.scrollHeight > list.clientHeight + 1 && list.querySelector('li.active');
    if (active) list.scrollTop = Math.max(0, active.offsetTop - (list.clientHeight - active.offsetHeight) / 2);
  }

  renderSimulation() {
    if (!this.currentStep) return;
    this.renderVisualization();
    this.renderPlayback();
    this.renderDetails();
    this.stage?.update();
    this.renderPseudocode();
  }

  renderTheme() {
    document.documentElement.dataset.theme = this.state.lightTheme ? 'light' : 'dark';
    $('#theme-button').innerHTML = this.state.lightTheme ? icons.moon : icons.sun;
    storage.set('loa-theme', this.state.lightTheme ? 'light' : 'dark');
  }

  changeAlgorithm(id) {
    this.state.algorithmId = id;
    trackEvent(`${this.module.id}/${id}`, `${this.module.name} · ${this.algorithm.menuLabel}`);
    this.state.inspectedItem = null;
    this.rebuildSteps(false);
    this.renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setData(data) {
    this.state.data = this.module.sanitizeData(data);
    this.state.draft = this.module.formatData(this.state.data);
    this.state.config = this.module.normalizeConfig(this.state.data, this.state.config);
    this.state.inspectedItem = null;
    this.state.inputError = '';
    this.rebuildSteps(false);
    this.renderAll();
  }

  bindEvents() {
    $('#app').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;

      if (button.dataset.coreAction === 'algorithm') {
        this.changeAlgorithm(button.dataset.algorithm);
        return;
      }

      if (button.dataset.moduleAction) {
        this.module.handleAction(button.dataset.moduleAction, button, this);
        return;
      }

      switch (button.id) {
        case 'theme-button':
          this.state.lightTheme = !this.state.lightTheme;
          this.renderTheme();
          break;
        case 'restart': this.controller.restart(); break;
        case 'previous': this.controller.previous(); break;
        case 'next': this.controller.next(); break;
        case 'play-toggle': this.controller.toggle(); break;
        default: break;
      }
    });

    $('#app').addEventListener('input', (event) => {
      const input = event.target;
      if (input.id === 'speed') {
        this.controller.setSpeed(mirrorSpeed(input, input.value));
        $('#speed-output').textContent = speedLabel(this.controller.speed);
        return;
      }
      if (input.dataset.moduleInput) this.module.handleInput(input.dataset.moduleInput, input, this);
    });

    $('#app').addEventListener('keydown', (event) => {
      if (event.target.matches('[data-module-enter="apply"]') && event.key === 'Enter') {
        event.preventDefault();
        this.module.handleAction('apply-data', event.target, this);
      }
    });

    window.addEventListener('keydown', (event) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (event.key === 'ArrowRight') this.controller.next();
      if (event.key === 'ArrowLeft') this.controller.previous();
      if (event.key === ' ') {
        event.preventDefault();
        this.controller.toggle();
      }
    });
  }
}
