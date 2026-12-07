/**
 * @fileoverview Default viewer, flight simulation, quality, and UI settings.
 */

export const QUALITY_PRESETS = {
  low: {
    pixelRatioCap: 1,
    shadowMapSize: 512,
    shadowsEnabled: false,
    bloomEnabled: false,
    fxaaEnabled: false,
    envMapIntensity: 0.85,
  },
  medium: {
    pixelRatioCap: 1.25,
    shadowMapSize: 1024,
    shadowsEnabled: true,
    bloomEnabled: false,
    fxaaEnabled: true,
    envMapIntensity: 1.0,
  },
  high: {
    pixelRatioCap: 1.75,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    bloomEnabled: true,
    fxaaEnabled: true,
    envMapIntensity: 1.15,
  },
  ultra: {
    pixelRatioCap: 2,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    bloomEnabled: true,
    fxaaEnabled: true,
    envMapIntensity: 1.25,
  },
};

export const SETTINGS = {
  flightMode: 'Hover', // 'Hover' | 'Transition' | 'Cruise'
  environment: 'Studio', // 'Studio' | 'Sky' | 'Ocean' | 'Terrain'
  timeOfDay: 13.5, // hours 0..24
  navLightsBlink: true,
  gearExtended: true,
  shadowsEnabled: true,
  formationEnabled: true,
  visualMode: 'Solid', // 'Solid' | 'Wireframe' | 'XRay' | 'Edges'
  cameraPreset: 'ThreeQuarter',
  autoRotate: false,
  quality: 'high',
  language: 'en', // 'en' | 'ar'
  transparent4K: false,
  loadExternalTextures: false,

  motion: {
    hoverFanRpm: 1650,
    transitionFanRpm: 1100,
    cruiseFanRpm: 120,
    hoverNosePropRpm: 180,
    transitionNosePropRpm: 1350,
    cruiseNosePropRpm: 2400,
    hoverBobAmplitude: 0.14,
    hoverBobFrequency: 1.35,
    cruiseSpeed: 28,
    transitionDuration: 1.8,
  },

  bloom: {
    strength: 0.38,
    radius: 0.45,
    threshold: 0.88,
  },
};
