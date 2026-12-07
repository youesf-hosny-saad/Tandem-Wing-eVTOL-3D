/**
 * @fileoverview Controls per-fan RPM, counter-rotation directions, nose propeller speed, and spin-up/down curves.
 */

import { SETTINGS } from '../config/settings.js';
import { damp, lerp } from '../utils/math.js';

const FAN_NAMES = [
  'fan_front_L2',
  'fan_front_L1',
  'fan_front_R1',
  'fan_front_R2',
  'fan_rear_L2',
  'fan_rear_L1',
  'fan_rear_R1',
  'fan_rear_R2',
];

export class FanController {
  constructor() {
    this._fans = [];
    this._noseProp = null;
    this._liftRpm = SETTINGS.motion.hoverFanRpm;
    this._noseRpm = SETTINGS.motion.hoverNosePropRpm;
    this._blend = 0;
  }

  init(context) {
    const aircraft = context.aircraft;
    if (!aircraft) return this;

    this._fans = FAN_NAMES.map((name, idx) => ({
      name,
      node: aircraft.getObjectByName(name),
      // Slight stagger in spin-up responsiveness per station
      response: 3.2 + (idx % 2) * 0.4,
      rpm: this._liftRpm,
    })).filter((f) => Boolean(f.node));

    this._noseProp = aircraft.getObjectByName('nose_propeller');
    return this;
  }

  setBlend(blendFactor) {
    this._blend = blendFactor;
  }

  update(dt) {
    const m = SETTINGS.motion;
    // Target lift fan RPM ramps down in cruise; nose prop ramps up in cruise
    const targetLiftRpm =
      this._blend <= 0.5
        ? lerp(m.hoverFanRpm, m.transitionFanRpm, this._blend * 2)
        : lerp(m.transitionFanRpm, m.cruiseFanRpm, (this._blend - 0.5) * 2);

    const targetNoseRpm =
      this._blend <= 0.5
        ? lerp(m.hoverNosePropRpm, m.transitionNosePropRpm, this._blend * 2)
        : lerp(m.transitionNosePropRpm, m.cruiseNosePropRpm, (this._blend - 0.5) * 2);

    for (let i = 0; i < this._fans.length; i++) {
      const f = this._fans[i];
      f.rpm = damp(f.rpm, targetLiftRpm, f.response, dt);
      const radPerSec = (f.rpm * Math.PI * 2) / 60;
      if (typeof f.node.userData?.spin === 'function') {
        f.node.userData.spin(radPerSec * dt);
      }
    }

    this._noseRpm = damp(this._noseRpm, targetNoseRpm, 3.6, dt);
    if (this._noseProp && typeof this._noseProp.userData?.spin === 'function') {
      const noseRadPerSec = (this._noseRpm * Math.PI * 2) / 60;
      this._noseProp.userData.spin(noseRadPerSec * dt);
    }
  }

  dispose() {
    this._fans = [];
    this._noseProp = null;
  }
}
