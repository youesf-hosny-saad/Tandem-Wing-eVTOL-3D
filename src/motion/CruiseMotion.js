/**
 * @fileoverview Cruise regime kinematics: gentle banking turns, forward glide attitude, and environment scroll velocity.
 */

export class CruiseMotion {
  constructor() {
    this.cruiseSpeed = 28;
  }

  init(context) {
    this.cruiseSpeed = context.settings?.motion?.cruiseSpeed ?? 28;
    return this;
  }

  sample(elapsed) {
    const bankWave = Math.sin(elapsed * 0.55);
    const x = Math.sin(elapsed * 0.55) * 0.65;
    const y = 0.45 + Math.sin(elapsed * 0.85) * 0.12;
    const z = Math.cos(elapsed * 0.4) * 0.25;
    const pitch = -0.045 + Math.cos(elapsed * 0.85) * 0.012;
    const roll = -bankWave * 0.16;
    const yaw = bankWave * 0.05;
    return { x, y, z, pitch, roll, yaw, speed: this.cruiseSpeed };
  }

  dispose() {}
}
