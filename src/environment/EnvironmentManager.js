/**
 * @fileoverview Coordinates active environment (Studio, Sky, Ocean, Terrain), background, fog, and scroll speed.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { EnvMap } from './EnvMap.js';
import { Studio } from './Studio.js';
import { Sky } from './Sky.js';
import { Clouds } from './Clouds.js';
import { Ocean } from './Ocean.js';
import { Terrain } from './Terrain.js';

export class EnvironmentManager {
  constructor() {
    this.activeEnv = 'Studio';
    this.scrollSpeed = 0;
    this._context = null;
    this.envMap = new EnvMap();
    this.studio = new Studio();
    this.sky = new Sky();
    this.clouds = new Clouds();
    this.ocean = new Ocean();
    this.terrain = new Terrain();
    this._groups = {};
  }

  init(context) {
    this._context = context;
    this.envMap.init(context);

    this._groups = {
      Studio: this.studio.init(context),
      Sky: this.sky.init(context),
      Clouds: this.clouds.init(context),
      Ocean: this.ocean.init(context),
      Terrain: this.terrain.init(context),
    };

    const layer = context.sceneManager?.getLayer('environment') || context.scene;
    for (const grp of Object.values(this._groups)) {
      layer.add(grp);
    }

    this.setEnvironment(context.settings?.environment || 'Studio');

    context.bus?.on('env:set', (name) => {
      this.setEnvironment(name);
    });

    context.bus?.on('time:updated', (state) => {
      this.sky.applyTimeState(state);
      this._syncFogAndBg(state);
    });

    context.bus?.on('motion:scrollSpeed', (speed) => {
      this.scrollSpeed = speed;
    });

    context.environmentManager = this;
    return this;
  }

  setEnvironment(name) {
    this.activeEnv = name;
    document.body.dataset.env = name;

    const isStudio = name === 'Studio';
    this._groups.Studio.visible = isStudio;
    this._groups.Sky.visible = !isStudio;
    this._groups.Clouds.visible = !isStudio;
    this._groups.Ocean.visible = name === 'Ocean';
    this._groups.Terrain.visible = name === 'Terrain';

    this._syncFogAndBg();
  }

  _syncFogAndBg(timeState = null) {
    const scene = this._context?.scene;
    if (!scene) return;

    if (this.activeEnv === 'Studio') {
      scene.background = new THREE.Color(COLORS.environments.studioBg);
      scene.fog = new THREE.Fog(COLORS.environments.studioFog, 26, 68);
    } else {
      const horizon = timeState?.skyHorizon || this.sky.material?.uniforms?.uHorizonColor?.value || new THREE.Color(COLORS.environments.skyHorizonDay);
      scene.background = null;
      scene.fog = new THREE.FogExp2(horizon.getHex(), 0.0042);
    }
  }

  update(dt, elapsed) {
    const aircraftY = this._context?.aircraft?.position?.y || 0;
    if (this.activeEnv === 'Studio') {
      this.studio.update(dt, elapsed, aircraftY);
    } else {
      this.clouds.update(dt, elapsed, this.scrollSpeed);
      if (this.activeEnv === 'Ocean') {
        this.ocean.update(dt, elapsed, this.scrollSpeed);
      } else if (this.activeEnv === 'Terrain') {
        this.terrain.update(dt, elapsed, this.scrollSpeed);
      }
    }
  }

  dispose() {
    this.envMap.dispose();
    this.studio.dispose();
    this.sky.dispose();
    this.clouds.dispose();
    this.ocean.dispose();
    this.terrain.dispose();
  }
}
