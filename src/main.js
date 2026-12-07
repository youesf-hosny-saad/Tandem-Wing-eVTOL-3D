/**
 * @fileoverview Application entry point: wires modules together, registers animated modules with Loop, and starts rendering.
 */

import './ui/styles.css';
import { SETTINGS } from './config/settings.js';
import { EventBus } from './core/EventBus.js';
import { Renderer } from './core/Renderer.js';
import { SceneManager } from './core/SceneManager.js';
import { CameraManager } from './core/CameraManager.js';
import { Loop } from './core/Loop.js';
import { Resize } from './core/Resize.js';
import { MaterialLibrary } from './materials/MaterialLibrary.js';
import { TextureFactory } from './textures/TextureFactory.js';
import { Aircraft } from './model/Aircraft.js';
import { LightRig } from './lights/LightRig.js';
import { EnvironmentManager } from './environment/EnvironmentManager.js';
import { FlightController } from './motion/FlightController.js';
import { WireframeMode } from './wireframe/WireframeMode.js';
import { XRayMode } from './wireframe/XRayMode.js';
import { EdgesOverlay } from './wireframe/EdgesOverlay.js';
import { Controls } from './viewer/Controls.js';
import { CameraPresets } from './viewer/CameraPresets.js';
import { Picking } from './viewer/Picking.js';
import { Hotkeys } from './viewer/Hotkeys.js';
import { Shadows } from './render/Shadows.js';
import { PostProcessing } from './render/PostProcessing.js';
import { QualityPresets } from './render/QualityPresets.js';
import { Screenshot } from './render/Screenshot.js';
import { HighResRender } from './render/HighResRender.js';
import { Panel } from './ui/Panel.js';

const context = {
  container: document.getElementById('viewport'),
  settings: { ...SETTINGS },
};

const bus = new EventBus().init();
context.bus = bus;

const modules = [
  new Renderer(),
  new SceneManager(),
  new CameraManager(),
  new Loop(),
  new Resize(),
  new MaterialLibrary(),
  new TextureFactory(),
  new Aircraft(),
  new LightRig(),
  new EnvironmentManager(),
  new FlightController(),
  new WireframeMode(),
  new XRayMode(),
  new EdgesOverlay(),
  new Controls(),
  new CameraPresets(),
  new Picking(),
  new Hotkeys(),
  new Shadows(),
  new PostProcessing(),
  new QualityPresets(),
  new Screenshot(),
  new HighResRender(),
  new Panel(),
];

for (const mod of modules) {
  mod.init(context);
}

// Register animated modules with Loop
for (const mod of modules) {
  if (typeof mod.update === 'function') {
    context.loop.register(mod);
  }
}

context.loop.start();

window.addEventListener('beforeunload', () => {
  for (let i = modules.length - 1; i >= 0; i--) {
    modules[i].dispose?.();
  }
  bus.dispose();
});
