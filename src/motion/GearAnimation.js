/**
 * @fileoverview Smoothly extends and retracts landing gear assemblies via EventBus.
 */

import { damp } from '../utils/math.js';

export class GearAnimation {
  constructor() {
    this._gearGroup = null;
    this.extended = true;
    this._retractProgress = 0; // 0 = extended, 1 = retracted
  }

  init(context) {
    this.extended = context.settings?.gearExtended ?? true;
    this._retractProgress = this.extended ? 0 : 1;
    this._gearGroup = context.aircraft?.getObjectByName('landing_gear') || null;

    if (this._gearGroup?.userData?.setRetractProgress) {
      this._gearGroup.userData.setRetractProgress(this._retractProgress);
    }

    context.bus?.on('gear:toggle', (extended) => {
      this.extended = typeof extended === 'boolean' ? extended : !this.extended;
    });

    return this;
  }

  update(dt) {
    if (!this._gearGroup?.userData?.setRetractProgress) return;
    const target = this.extended ? 0 : 1;
    this._retractProgress = damp(this._retractProgress, target, 4.5, dt);
    this._gearGroup.userData.setRetractProgress(this._retractProgress);
  }

  dispose() {
    this._gearGroup = null;
  }
}
