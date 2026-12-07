/**
 * @fileoverview Interactive lil-gui control panel grouped into Model, Lights, Motion, View, and Render with EN/AR RTL support.
 */

import GUI from 'lil-gui';
import { LABELS } from './Labels.js';

function invertMap(obj) {
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    res[v] = k;
  }
  return res;
}

export class Panel {
  constructor() {
    this.gui = null;
    this._context = null;
    this._controllers = [];
    this._collapsed = false;
    this._selectedPartId = null;
    this._mountEl = null;
    this._hudTitle = null;
    this._hudSubtitle = null;
    this._langToggleBtn = null;
    this._panelToggleBtn = null;
    this._partBadge = null;
    this._partNameEl = null;
    this._partDetailEl = null;
    this._partCloseBtn = null;
  }

  init(context) {
    this._context = context;
    this._mountEl = document.getElementById('gui-mount');
    this._hudTitle = document.getElementById('hud-title');
    this._hudSubtitle = document.getElementById('hud-subtitle');
    this._langToggleBtn = document.getElementById('lang-toggle');
    this._panelToggleBtn = document.getElementById('panel-toggle');
    this._partBadge = document.getElementById('part-badge');
    this._partNameEl = document.getElementById('part-name');
    this._partDetailEl = document.getElementById('part-detail');
    this._partCloseBtn = document.getElementById('part-close');

    this._langToggleBtn?.addEventListener('click', () => {
      const next = context.settings.language === 'en' ? 'ar' : 'en';
      this.setLanguage(next);
    });

    this._panelToggleBtn?.addEventListener('click', () => {
      this.toggleCollapsed();
    });

    this._partCloseBtn?.addEventListener('click', () => {
      this._selectedPartId = null;
      this._renderPartBadge();
      context.bus?.emit('picking:clear');
    });

    context.bus?.on('part:selected', (payload) => {
      this._selectedPartId = payload?.partId || null;
      this._renderPartBadge();
    });

    context.bus?.on('ui:togglePanel', () => {
      this.toggleCollapsed();
    });

    context.bus?.on('ui:sync', () => {
      this._syncControllers();
    });

    this.setLanguage(context.settings?.language || 'en');
    return this;
  }

  toggleCollapsed() {
    this._collapsed = !this._collapsed;
    if (this._mountEl) {
      this._mountEl.classList.toggle('collapsed', this._collapsed);
    }
    this._updateHudText();
  }

  setLanguage(lang) {
    const settings = this._context?.settings;
    if (!settings) return;
    settings.language = lang === 'ar' ? 'ar' : 'en';
    const dict = LABELS[settings.language];

    document.documentElement.lang = settings.language;
    document.documentElement.dir = dict.dir;
    document.body.dataset.lang = settings.language;

    this._updateHudText();
    this._renderPartBadge();
    this._rebuildGui();
  }

  _updateHudText() {
    const lang = this._context?.settings?.language || 'en';
    const dict = LABELS[lang];
    if (this._hudTitle) this._hudTitle.textContent = dict.title;
    if (this._hudSubtitle) this._hudSubtitle.textContent = dict.subtitle;
    if (this._langToggleBtn) this._langToggleBtn.textContent = dict.switchLangBtn;
    if (this._panelToggleBtn) {
      this._panelToggleBtn.textContent = this._collapsed ? dict.showPanel : dict.hidePanel;
    }
  }

  _renderPartBadge() {
    if (!this._partBadge) return;
    if (!this._selectedPartId) {
      this._partBadge.classList.add('hidden');
      return;
    }
    const lang = this._context?.settings?.language || 'en';
    const partInfo = LABELS[lang].parts[this._selectedPartId];
    if (!partInfo) {
      this._partBadge.classList.add('hidden');
      return;
    }
    if (this._partNameEl) this._partNameEl.textContent = partInfo.name;
    if (this._partDetailEl) this._partDetailEl.textContent = partInfo.detail;
    this._partBadge.classList.remove('hidden');
  }

  _syncControllers() {
    for (const c of this._controllers) {
      c.updateDisplay();
    }
  }

  _rebuildGui() {
    if (this.gui) {
      this.gui.destroy();
      this.gui = null;
    }
    this._controllers = [];

    const ctx = this._context;
    const settings = ctx.settings;
    const bus = ctx.bus;
    const dict = LABELS[settings.language];

    const gui = new GUI({
      container: this._mountEl || undefined,
      title: dict.guiTitle,
    });
    this.gui = gui;

    const actions = {
      screenshot: () => bus.emit('render:screenshot'),
      export4k: () => bus.emit('render:export4k', { transparent: settings.transparent4K }),
    };

    // 1. Model Folder
    const modelFolder = gui.addFolder(dict.folders.model);
    this._controllers.push(
      modelFolder
        .add(settings, 'visualMode', invertMap(dict.options.visualMode))
        .name(dict.controls.visualMode)
        .onChange((val) => {
          document.body.dataset.renderMode = val;
          bus.emit('visualmode:set', val);
        })
    );
    this._controllers.push(
      modelFolder
        .add(settings, 'gearExtended')
        .name(dict.controls.gearExtended)
        .onChange((val) => bus.emit('gear:toggle', val))
    );
    this._controllers.push(
      modelFolder
        .add(settings, 'formationEnabled')
        .name(dict.controls.formationEnabled)
        .onChange((val) => bus.emit('formation:toggle', val))
    );

    // 2. Lights Folder
    const lightsFolder = gui.addFolder(dict.folders.lights);
    this._controllers.push(
      lightsFolder
        .add(settings, 'timeOfDay', 0, 24, 0.1)
        .name(dict.controls.timeOfDay)
        .onChange((val) => bus.emit('time:set', val))
    );
    this._controllers.push(
      lightsFolder
        .add(settings, 'navLightsBlink')
        .name(dict.controls.navLightsBlink)
        .onChange((val) => bus.emit('navlights:blink', val))
    );
    this._controllers.push(
      lightsFolder
        .add(settings, 'shadowsEnabled')
        .name(dict.controls.shadowsEnabled)
        .onChange((val) => bus.emit('shadows:toggle', val))
    );

    // 3. Motion Folder
    const motionFolder = gui.addFolder(dict.folders.motion);
    this._controllers.push(
      motionFolder
        .add(settings, 'flightMode', invertMap(dict.options.flightMode))
        .name(dict.controls.flightMode)
        .onChange((val) => bus.emit('mode:change', val))
    );
    this._controllers.push(
      motionFolder
        .add(settings, 'environment', invertMap(dict.options.environment))
        .name(dict.controls.environment)
        .onChange((val) => bus.emit('env:set', val))
    );

    // 4. View Folder
    const viewFolder = gui.addFolder(dict.folders.view);
    this._controllers.push(
      viewFolder
        .add(settings, 'cameraPreset', invertMap(dict.options.cameraPreset))
        .name(dict.controls.cameraPreset)
        .onChange((val) => bus.emit('camera:preset', val))
    );
    this._controllers.push(
      viewFolder
        .add(settings, 'autoRotate')
        .name(dict.controls.autoRotate)
        .onChange((val) => bus.emit('controls:autoRotate', val))
    );
    this._controllers.push(
      viewFolder
        .add(settings, 'language', invertMap(dict.options.language))
        .name(dict.controls.language)
        .onChange((val) => this.setLanguage(val))
    );

    // 5. Render Folder
    const renderFolder = gui.addFolder(dict.folders.render);
    this._controllers.push(
      renderFolder
        .add(settings, 'quality', invertMap(dict.options.quality))
        .name(dict.controls.quality)
        .onChange((val) => bus.emit('quality:set', val))
    );
    this._controllers.push(
      renderFolder.add(settings, 'transparent4K').name(dict.controls.transparent4K)
    );
    renderFolder.add(actions, 'screenshot').name(dict.controls.screenshot);
    renderFolder.add(actions, 'export4k').name(dict.controls.export4k);
  }

  dispose() {
    if (this.gui) {
      this.gui.destroy();
      this.gui = null;
    }
    this._controllers = [];
  }
}
