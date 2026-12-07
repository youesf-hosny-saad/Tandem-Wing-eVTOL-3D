/**
 * @fileoverview Smooth easing state blender between Hover (0), Transition (0.5), and Cruise (1.0) flight regimes.
 */

import { clamp, easeInOutCubic } from '../utils/math.js';

export class TransitionBlend {
  constructor() {
    this.progress = 0;
    this.target = 0;
    this.duration = 1.8;
    this.eased = 0;
  }

  init(context) {
    this.duration = context.settings?.motion?.transitionDuration ?? 1.8;
    this.setMode(context.settings?.flightMode || 'Hover', true);
    return this;
  }

  setMode(mode, immediate = false) {
    if (mode === 'Hover') this.target = 0;
    else if (mode === 'Transition') this.target = 0.5;
    else if (mode === 'Cruise') this.target = 1;

    if (immediate) {
      this.progress = this.target;
      this.eased = easeInOutCubic(this.progress);
    }
  }

  update(dt) {
    const step = dt / Math.max(this.duration, 0.2);
    if (this.progress < this.target) {
      this.progress = Math.min(this.target, this.progress + step);
    } else if (this.progress > this.target) {
      this.progress = Math.max(this.target, this.progress - step);
    }
    this.eased = easeInOutCubic(clamp(this.progress, 0, 1));
    return this.eased;
  }

  dispose() {}
}
