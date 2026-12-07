/**
 * @fileoverview EffectComposer pipeline with subtle UnrealBloomPass for nav lights, FXAA, and OutputPass.
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { SETTINGS } from '../config/settings.js';

export class PostProcessing {
  constructor() {
    this.composer = null;
    this.bloomPass = null;
    this.fxaaPass = null;
    this._enabled = false;
    this._context = null;
  }

  init(context) {
    this._context = context;
    const { renderer, scene, camera, isSoftwareGl } = context;
    if (!renderer || !scene || !camera) return this;

    const width = renderer.domElement.clientWidth || window.innerWidth;
    const height = renderer.domElement.clientHeight || window.innerHeight;
    const pixelRatio = renderer.getPixelRatio();

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      SETTINGS.bloom.strength,
      SETTINGS.bloom.radius,
      SETTINGS.bloom.threshold
    );
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const fxaaPass = new ShaderPass(FXAAShader);
    fxaaPass.material.uniforms.resolution.value.set(1 / (width * pixelRatio), 1 / (height * pixelRatio));
    composer.addPass(fxaaPass);

    this.composer = composer;
    this.bloomPass = bloomPass;
    this.fxaaPass = fxaaPass;

    // Bypass multi-pass post-processing on software WebGL for smooth responsiveness
    this._enabled = !isSoftwareGl;

    context.renderFrame = () => this.render();

    context.bus?.on('viewport:resize', ({ width: w, height: h }) => {
      this.resize(w, h);
    });

    context.bus?.on('quality:change', (preset) => {
      if (!preset) return;
      if (this.bloomPass) this.bloomPass.enabled = Boolean(preset.bloomEnabled);
      if (this.fxaaPass) this.fxaaPass.enabled = Boolean(preset.fxaaEnabled);
      this._enabled = !context.isSoftwareGl && (preset.bloomEnabled || preset.fxaaEnabled);
      this.resize(renderer.domElement.clientWidth || window.innerWidth, renderer.domElement.clientHeight || window.innerHeight);
    });

    return this;
  }

  resize(width, height) {
    if (!this.composer || !this._context?.renderer) return;
    const pr = this._context.renderer.getPixelRatio();
    this.composer.setPixelRatio(pr);
    this.composer.setSize(width, height);
    if (this.bloomPass) {
      this.bloomPass.resolution.set(width, height);
    }
    if (this.fxaaPass) {
      this.fxaaPass.material.uniforms.resolution.value.set(1 / (width * pr), 1 / (height * pr));
    }
  }

  render() {
    const ctx = this._context;
    if (!ctx?.renderer || !ctx.scene || !ctx.camera) return;
    if (this._enabled && this.composer) {
      this.composer.render();
    } else {
      ctx.renderer.render(ctx.scene, ctx.camera);
    }
  }

  dispose() {
    this.composer?.dispose();
    this.composer = null;
  }
}
