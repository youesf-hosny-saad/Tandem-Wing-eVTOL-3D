/**
 * @fileoverview Loads optional external maps from /public/textures when enabled or synthesizes procedural textures and binds them to materials.
 */

import * as THREE from 'three';
import { SETTINGS } from '../config/settings.js';
import {
  createPanelBumpTexture,
  createCarbonTexture,
  createRoughnessNoiseTexture,
  createCloudSpriteTexture,
  createContactShadowTexture,
} from './ProceduralTextures.js';
import { createWaveNormalMap } from './NormalMaps.js';

export class TextureFactory {
  constructor() {
    this._textures = new Map();
    this._loader = new THREE.TextureLoader();
  }

  init(context) {
    const maxAnisotropy = context.renderer?.capabilities?.getMaxAnisotropy?.() || 4;

    const panelBump = createPanelBumpTexture(512, maxAnisotropy);
    const carbonMap = createCarbonTexture(256, maxAnisotropy);
    const roughnessNoise = createRoughnessNoiseTexture(256, maxAnisotropy);
    const cloudSprite = createCloudSpriteTexture(256);
    const contactShadow = createContactShadowTexture(256);
    const waveNormal = createWaveNormalMap(512, maxAnisotropy);

    this._textures.set('panelBump', panelBump);
    this._textures.set('carbonMap', carbonMap);
    this._textures.set('roughnessNoise', roughnessNoise);
    this._textures.set('cloudSprite', cloudSprite);
    this._textures.set('contactShadow', contactShadow);
    this._textures.set('waveNormal', waveNormal);

    // Apply procedural surface textures to registered materials
    const mats = context.materials;
    if (mats) {
      const paint = mats.get('paint');
      if (paint) {
        paint.bumpMap = panelBump;
        paint.bumpScale = 0.004;
        paint.roughnessMap = roughnessNoise;
        paint.needsUpdate = true;
      }

      const wingtipCap = mats.get('wingtipCap');
      if (wingtipCap) {
        wingtipCap.map = carbonMap;
        wingtipCap.bumpMap = carbonMap;
        wingtipCap.bumpScale = 0.005;
        wingtipCap.needsUpdate = true;
      }

      const darkStripe = mats.get('darkStripe');
      if (darkStripe) {
        darkStripe.roughnessMap = roughnessNoise;
        darkStripe.needsUpdate = true;
      }
    }

    if (SETTINGS.loadExternalTextures) {
      this._tryLoadOptional('/textures/paint_bump.png', 'panelBump', false, maxAnisotropy);
      this._tryLoadOptional('/textures/ocean_normal.png', 'waveNormal', false, maxAnisotropy);
    }

    context.textures = this;
    context.bus?.emit('textures:ready', this);
    return this;
  }

  _tryLoadOptional(url, key, isColor, maxAnisotropy) {
    this._loader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = maxAnisotropy;
        if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
        const old = this._textures.get(key);
        if (old) old.dispose();
        this._textures.set(key, tex);
      },
      undefined,
      () => {
        // Keep procedural fallback silently
      }
    );
  }

  get(name) {
    return this._textures.get(name);
  }

  dispose() {
    for (const tex of this._textures.values()) {
      tex.dispose();
    }
    this._textures.clear();
  }
}
