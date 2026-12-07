/**
 * @fileoverview Flight state machine (Hover | Transition | Cruise) coordinating motion blend, fans, gear, and formation.
 */

import { lerp } from '../utils/math.js';
import { TransitionBlend } from './TransitionBlend.js';
import { HoverMotion } from './HoverMotion.js';
import { CruiseMotion } from './CruiseMotion.js';
import { FanController } from './FanController.js';
import { GearAnimation } from './GearAnimation.js';
import { Formation } from './Formation.js';

export class FlightController {
  constructor() {
    this.mode = 'Hover';
    this._context = null;
    this.transition = new TransitionBlend();
    this.hover = new HoverMotion();
    this.cruise = new CruiseMotion();
    this.fans = new FanController();
    this.gear = new GearAnimation();
    this.formation = new Formation();
  }

  init(context) {
    this._context = context;
    this.mode = context.settings?.flightMode || 'Hover';
    document.body.dataset.flightMode = this.mode;

    this.transition.init(context);
    this.hover.init(context);
    this.cruise.init(context);
    this.fans.init(context);
    this.gear.init(context);
    this.formation.init(context);

    context.bus?.on('mode:change', (newMode) => {
      this.setMode(newMode);
    });

    context.flightController = this;
    return this;
  }

  setMode(newMode) {
    if (!['Hover', 'Transition', 'Cruise'].includes(newMode)) return;
    this.mode = newMode;
    document.body.dataset.flightMode = newMode;
    this.transition.setMode(newMode);
  }

  update(dt, elapsed) {
    const blend = this.transition.update(dt);
    const hoverSample = this.hover.sample(elapsed);
    const cruiseSample = this.cruise.sample(elapsed);

    const aircraft = this._context?.aircraft;
    if (aircraft) {
      aircraft.position.x = lerp(hoverSample.x, cruiseSample.x, blend);
      aircraft.position.y = lerp(hoverSample.y, cruiseSample.y, blend);
      aircraft.position.z = lerp(hoverSample.z, cruiseSample.z, blend);

      aircraft.rotation.x = lerp(hoverSample.pitch, cruiseSample.pitch, blend);
      aircraft.rotation.z = lerp(hoverSample.roll, cruiseSample.roll, blend);
      aircraft.rotation.y = lerp(hoverSample.yaw, cruiseSample.yaw, blend);
    }

    const scrollSpeed = lerp(0, cruiseSample.speed, blend);
    this._context?.bus?.emit('motion:scrollSpeed', scrollSpeed);

    this.fans.setBlend(blend);
    this.fans.update(dt);
    this.gear.update(dt);
    this.formation.update(dt, elapsed);
  }

  dispose() {
    this.transition.dispose();
    this.hover.dispose();
    this.cruise.dispose();
    this.fans.dispose();
    this.gear.dispose();
    this.formation.dispose();
  }
}
