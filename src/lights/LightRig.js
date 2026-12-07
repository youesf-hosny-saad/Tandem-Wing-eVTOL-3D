/**
 * @fileoverview Unified 3-point lighting rig combining SunLight, HemisphereLight fill, cool fill, warm rim, and NavLights.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { SunLight } from './SunLight.js';
import { TimeOfDay } from './TimeOfDay.js';
import { NavLights } from './NavLights.js';

export class LightRig {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'light_rig';
    this.sunLight = new SunLight();
    this.timeOfDay = new TimeOfDay();
    this.navLights = new NavLights();
    this.hemiLight = null;
    this.fillLight = null;
    this.rimLight = null;
    this._envType = 'Studio';
  }

  init(context) {
    this.timeOfDay.init(context);
    const sun = this.sunLight.init(context);
    this.group.add(sun);

    this.hemiLight = new THREE.HemisphereLight(
      COLORS.lighting.hemiSkyStudio,
      COLORS.lighting.hemiGroundStudio,
      1.05
    );
    this.hemiLight.name = 'hemi_light';
    this.group.add(this.hemiLight);

    // Cool fill light from opposite side for soft cabin & fuselage gradient
    this.fillLight = new THREE.DirectionalLight(COLORS.lighting.fillCool, 0.72);
    this.fillLight.name = 'fill_light';
    this.fillLight.position.set(-14, 6, 12);
    this.group.add(this.fillLight);

    // Warm rim backlight to carve out silhouette against sky/ocean
    this.rimLight = new THREE.DirectionalLight(COLORS.lighting.rimWarm, 0.85);
    this.rimLight.name = 'rim_light';
    this.rimLight.position.set(4, 10, 18);
    this.group.add(this.rimLight);

    context.sceneManager?.add(this.group, 'lights');
    context.sunLight = this.sunLight.light;

    this.navLights.init(context);
    this._applyLighting(this.timeOfDay.state);

    context.bus?.on('time:updated', (state) => {
      this._applyLighting(state);
    });

    context.bus?.on('env:set', (envName) => {
      this._envType = envName;
      this._applyLighting(this.timeOfDay.state);
    });

    return this;
  }

  _applyLighting(state) {
    if (!state) return;
    this.sunLight.applyTimeState(state);

    if (this._envType === 'Studio') {
      this.hemiLight.color.setHex(COLORS.lighting.hemiSkyStudio);
      this.hemiLight.groundColor.setHex(COLORS.lighting.hemiGroundStudio);
      this.hemiLight.intensity = Math.max(0.95, state.hemiIntensity);
      this.sunLight.light.intensity = Math.max(1.85, state.sunIntensity);
    } else {
      this.hemiLight.color.copy(state.skyZenith).lerp(state.skyHorizon, 0.55);
      const groundHex =
        this._envType === 'Ocean'
          ? COLORS.environments.oceanDeep
          : this._envType === 'Terrain'
            ? COLORS.environments.terrainGrass
            : COLORS.lighting.hemiGroundDay;
      this.hemiLight.groundColor.setHex(groundHex);
      this.hemiLight.intensity = state.hemiIntensity;
    }
  }

  update(dt, elapsed) {
    this.navLights.update(dt, elapsed);
  }

  dispose() {
    this.sunLight.dispose();
    this.timeOfDay.dispose();
    this.navLights.dispose();
    this.hemiLight?.dispose?.();
    this.fillLight?.dispose?.();
    this.rimLight?.dispose?.();
  }
}
