/**
 * @fileoverview Hover regime kinematics: gentle vertical bobbing and micro-attitude stabilization.
 */

export class HoverMotion {
  constructor() {
    this.amplitude = 0.14;
    this.frequency = 1.35;
  }

  init(context) {
    const m = context.settings?.motion;
    if (m) {
      this.amplitude = m.hoverBobAmplitude ?? 0.14;
      this.frequency = m.hoverBobFrequency ?? 1.35;
    }
    return this;
  }

  sample(elapsed) {
    const y = 0.18 + Math.sin(elapsed * this.frequency) * this.amplitude;
    const pitch = Math.sin(elapsed * 0.9 + 0.5) * 0.018;
    const roll = Math.cos(elapsed * 1.15) * 0.022;
    const yaw = Math.sin(elapsed * 0.45) * 0.015;
    return { x: 0, y, z: 0, pitch, roll, yaw };
  }

  dispose() {}
}
