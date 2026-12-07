/**
 * @fileoverview Computes sun elevation/azimuth, light color, intensity, and sky palette across the 24-hour cycle.
 */

import * as THREE from 'three';
import { clamp, smoothstep } from '../utils/math.js';

const _noonSun = new THREE.Color(0xfff5e4);
const _goldenSun = new THREE.Color(0xff9c52);
const _nightSun = new THREE.Color(0x526b9c);

const _dayZenith = new THREE.Color(0x1f6dc6);
const _goldenZenith = new THREE.Color(0x28477a);
const _nightZenith = new THREE.Color(0x060b18);

const _dayHorizon = new THREE.Color(0xb2d8f7);
const _goldenHorizon = new THREE.Color(0xf6a975);
const _nightHorizon = new THREE.Color(0x121e38);

/**
 * Pure computation of sun vector and lighting palette for a given hour [0..24].
 */
export function computeTimeOfDayState(hour) {
  const h = ((hour % 24) + 24) % 24;
  // Sun rises around 6:00, peaks at 12:30, sets around 19:00
  const sunAngle = ((h - 6) / 13) * Math.PI;
  const elevationSin = Math.sin(sunAngle);
  const daylight = smoothstep(-0.15, 0.25, elevationSin);
  const goldenFactor = clamp(1 - Math.abs(elevationSin - 0.15) * 3.2, 0, 1) * smoothstep(-0.2, 0.05, elevationSin);

  const azimuth = (h / 24) * Math.PI * 2 - Math.PI * 0.4;
  const elev = clamp(elevationSin, 0.08, 0.92);
  const dist = 36;
  const sunPos = new THREE.Vector3(
    Math.cos(azimuth) * Math.cos(elev) * dist,
    Math.max(4, elev * dist),
    Math.sin(azimuth) * Math.cos(elev) * dist
  );

  const sunColor = new THREE.Color().copy(_nightSun).lerp(_noonSun, daylight).lerp(_goldenSun, goldenFactor * 0.85);
  const sunIntensity = 0.25 + daylight * 2.15;

  const skyZenith = new THREE.Color().copy(_nightZenith).lerp(_dayZenith, daylight).lerp(_goldenZenith, goldenFactor * 0.55);
  const skyHorizon = new THREE.Color().copy(_nightHorizon).lerp(_dayHorizon, daylight).lerp(_goldenHorizon, goldenFactor * 0.8);

  return {
    hour: h,
    daylight,
    goldenFactor,
    sunPos,
    sunColor,
    sunIntensity,
    hemiIntensity: 0.35 + daylight * 0.7,
    skyZenith,
    skyHorizon,
  };
}

export class TimeOfDay {
  constructor() {
    this.hour = 13.5;
    this.state = computeTimeOfDayState(this.hour);
  }

  init(context) {
    this.setHour(context.settings?.timeOfDay ?? 13.5);
    context.bus?.on('time:set', (hour) => {
      this.setHour(hour);
      context.bus.emit('time:updated', this.state);
    });
    return this;
  }

  setHour(hour) {
    this.hour = clamp(Number(hour) || 0, 0, 24);
    this.state = computeTimeOfDayState(this.hour);
    return this.state;
  }

  dispose() {}
}
