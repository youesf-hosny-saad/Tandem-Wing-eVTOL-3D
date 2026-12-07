import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, lerp, easeInOutCubic, damp, mapRange } from '../src/utils/math.js';
import { sampleAirfoil, createCurvedBladeGeometry } from '../src/utils/geometry.js';
import { EventBus } from '../src/core/EventBus.js';
import { computeTimeOfDayState } from '../src/lights/TimeOfDay.js';
import { TransitionBlend } from '../src/motion/TransitionBlend.js';

test('math utilities clamp, lerp, mapRange, and ease correctly', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(mapRange(5, 0, 10, 100, 200), 150);
  assert.ok(damp(0, 10, 5, 0.1) > 0 && damp(0, 10, 5, 0.1) < 10);
});

test('sampleAirfoil produces positive thickness and zero thickness at trailing edge', () => {
  const mid = sampleAirfoil(0.3, 0.14, 0.02, 0.4);
  const le = sampleAirfoil(0, 0.14, 0.02, 0.4);
  assert.ok(mid.halfThick > 0.05);
  assert.ok(mid.camberY > 0);
  assert.equal(le.halfThick, 0);
});

test('createCurvedBladeGeometry builds indexed valid BufferGeometry', () => {
  const geo = createCurvedBladeGeometry({ rootR: 0.14, tipR: 0.6 });
  assert.ok(geo.attributes.position.count > 20);
  assert.ok(geo.index.count > 30);
  geo.dispose();
});

test('EventBus delivers and unsubscribes events cleanly', () => {
  const bus = new EventBus().init();
  let count = 0;
  const off = bus.on('mode:change', (mode) => {
    if (mode === 'Cruise') count += 1;
  });
  bus.emit('mode:change', 'Cruise');
  off();
  bus.emit('mode:change', 'Cruise');
  assert.equal(count, 1);
  bus.dispose();
});

test('computeTimeOfDayState produces brighter sun at noon than midnight', () => {
  const noon = computeTimeOfDayState(12.5);
  const midnight = computeTimeOfDayState(0.5);
  assert.ok(noon.sunIntensity > midnight.sunIntensity);
  assert.ok(noon.daylight > 0.9);
  assert.ok(midnight.daylight < 0.1);
});

test('TransitionBlend eases smoothly between Hover, Transition, and Cruise', () => {
  const blend = new TransitionBlend().init({ settings: { flightMode: 'Hover', motion: { transitionDuration: 1.0 } } });
  assert.equal(blend.eased, 0);
  blend.setMode('Cruise');
  blend.update(0.5);
  assert.equal(blend.eased, 0.5);
  blend.update(0.5);
  assert.equal(blend.eased, 1);
  blend.setMode('Transition');
  blend.update(0.5);
  assert.equal(blend.progress, 0.5);
});
