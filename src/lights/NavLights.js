/**
 * @fileoverview Navigation lights controller attaching RED/GREEN/Strobe PointLights and aviation blink cadence.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { DIMENSIONS } from '../config/dimensions.js';

export class NavLights {
  constructor() {
    this.blinkEnabled = true;
    this._leftMat = null;
    this._rightMat = null;
    this._tailMat = null;
    this._leftPoint = null;
    this._rightPoint = null;
    this._tailPoint = null;
  }

  init(context) {
    this.blinkEnabled = context.settings?.navLightsBlink ?? true;
    const mats = context.materials;
    this._leftMat = mats?.get('lightLeft') || null;
    this._rightMat = mats?.get('lightRight') || null;
    this._tailMat = mats?.get('lightTail') || null;

    const aircraft = context.aircraft;
    const nl = DIMENSIONS.navLights;

    if (aircraft) {
      const leftNode = aircraft.getObjectByName('light_left');
      if (leftNode) {
        this._leftPoint = new THREE.PointLight(COLORS.navLights.portRed, nl.pointIntensity, nl.pointDistance, 2);
        this._leftPoint.name = 'nav_point_left';
        leftNode.add(this._leftPoint);
      }

      const rightNode = aircraft.getObjectByName('light_right');
      if (rightNode) {
        this._rightPoint = new THREE.PointLight(COLORS.navLights.starboardGreen, nl.pointIntensity, nl.pointDistance, 2);
        this._rightPoint.name = 'nav_point_right';
        rightNode.add(this._rightPoint);
      }

      const tailNode = aircraft.getObjectByName('light_tail');
      if (tailNode) {
        this._tailPoint = new THREE.PointLight(COLORS.navLights.tailStrobe, nl.pointIntensity * 0.9, nl.pointDistance, 2);
        this._tailPoint.name = 'nav_point_tail';
        tailNode.add(this._tailPoint);
      }
    }

    context.bus?.on('navlights:blink', (enabled) => {
      this.blinkEnabled = Boolean(enabled);
    });

    return this;
  }

  update(_dt, elapsed) {
    // Aviation double-pulse strobe cadence for tail, steady/pulse modulation for wingtip navs
    const cycle = elapsed % 1.6;
    const strobeFlash =
      (cycle > 0.05 && cycle < 0.14) || (cycle > 0.24 && cycle < 0.33) ? 1.0 : 0.12;
    const wingPulse = this.blinkEnabled ? (Math.sin(elapsed * 4.2) > -0.25 ? 1.0 : 0.25) : 1.0;

    if (this._leftMat) this._leftMat.emissiveIntensity = 0.7 + wingPulse * 2.1;
    if (this._rightMat) this._rightMat.emissiveIntensity = 0.7 + wingPulse * 2.1;
    if (this._tailMat) this._tailMat.emissiveIntensity = this.blinkEnabled ? 0.4 + strobeFlash * 2.8 : 1.6;

    const nl = DIMENSIONS.navLights;
    if (this._leftPoint) this._leftPoint.intensity = nl.pointIntensity * wingPulse;
    if (this._rightPoint) this._rightPoint.intensity = nl.pointIntensity * wingPulse;
    if (this._tailPoint) this._tailPoint.intensity = nl.pointIntensity * (this.blinkEnabled ? strobeFlash : 0.8);
  }

  dispose() {
    this._leftPoint?.dispose?.();
    this._rightPoint?.dispose?.();
    this._tailPoint?.dispose?.();
  }
}
