/**
 * @fileoverview Global keyboard shortcuts mapped to camera presets, visual modes, flight modes, and UI toggles.
 */

export class Hotkeys {
  constructor() {
    this._bus = null;
    this._settings = null;
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  init(context) {
    this._bus = context.bus;
    this._settings = context.settings;
    window.addEventListener('keydown', this._onKeyDown);
    return this;
  }

  _onKeyDown(e) {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    switch (e.key) {
      case '1':
        this._bus?.emit('camera:preset', 'ThreeQuarter');
        break;
      case '2':
        this._bus?.emit('camera:preset', 'Top');
        break;
      case '3':
        this._bus?.emit('camera:preset', 'Side');
        break;
      case '4':
        this._bus?.emit('camera:preset', 'Front');
        break;
      case '5':
        this._bus?.emit('camera:preset', 'Bottom');
        break;
      case '6':
        this._bus?.emit('camera:preset', 'Cockpit');
        break;
      case 'm':
      case 'M': {
        const modes = ['Hover', 'Transition', 'Cruise'];
        const cur = this._settings?.flightMode || 'Hover';
        const next = modes[(modes.indexOf(cur) + 1) % modes.length];
        if (this._settings) this._settings.flightMode = next;
        this._bus?.emit('mode:change', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'w':
      case 'W': {
        const next = this._settings?.visualMode === 'Wireframe' ? 'Solid' : 'Wireframe';
        if (this._settings) this._settings.visualMode = next;
        this._bus?.emit('visualmode:set', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'x':
      case 'X': {
        const next = this._settings?.visualMode === 'XRay' ? 'Solid' : 'XRay';
        if (this._settings) this._settings.visualMode = next;
        this._bus?.emit('visualmode:set', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'e':
      case 'E': {
        const next = this._settings?.visualMode === 'Edges' ? 'Solid' : 'Edges';
        if (this._settings) this._settings.visualMode = next;
        this._bus?.emit('visualmode:set', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'g':
      case 'G': {
        const next = !(this._settings?.gearExtended ?? true);
        if (this._settings) this._settings.gearExtended = next;
        this._bus?.emit('gear:toggle', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'l':
      case 'L': {
        const next = !(this._settings?.navLightsBlink ?? true);
        if (this._settings) this._settings.navLightsBlink = next;
        this._bus?.emit('navlights:blink', next);
        this._bus?.emit('ui:sync');
        break;
      }
      case 'h':
      case 'H':
        this._bus?.emit('ui:togglePanel');
        break;
      case ' ':
        e.preventDefault();
        if (this._settings) {
          this._settings.autoRotate = !this._settings.autoRotate;
          this._bus?.emit('controls:autoRotate', this._settings.autoRotate);
          this._bus?.emit('ui:sync');
        }
        break;
    }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
  }
}
