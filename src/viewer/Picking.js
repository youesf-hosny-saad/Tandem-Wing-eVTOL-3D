/**
 * @fileoverview Raycast part picking on the eVTOL aircraft with semantic highlight and EventBus label emission.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

const SEMANTIC_PART_PREFIXES = [
  'fan_front_L1',
  'fan_front_L2',
  'fan_front_R1',
  'fan_front_R2',
  'fan_rear_L1',
  'fan_rear_L2',
  'fan_rear_R1',
  'fan_rear_R2',
  'nose_propeller',
  'gear_nose',
  'gear_left',
  'gear_right',
  'light_left',
  'light_right',
  'light_tail',
  'wing_front',
  'wing_rear',
  'canopy',
  'tail',
  'interior',
  'fuselage',
];

function resolveSemanticPart(object) {
  let curr = object;
  while (curr) {
    if (curr.name) {
      for (const prefix of SEMANTIC_PART_PREFIXES) {
        if (curr.name === prefix || curr.name.startsWith(`${prefix}_`)) {
          return { partId: prefix, node: curr };
        }
      }
    }
    curr = curr.parent;
  }
  return null;
}

export class Picking {
  constructor() {
    this._raycaster = new THREE.Raycaster();
    this._pointer = new THREE.Vector2();
    this._downPos = new THREE.Vector2();
    this._camera = null;
    this._aircraft = null;
    this._dom = null;
    this._bus = null;
    this._highlighted = new Map();
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
  }

  init(context) {
    this._camera = context.camera;
    this._aircraft = context.aircraft;
    this._dom = context.renderer?.domElement;
    this._bus = context.bus;

    if (this._dom) {
      this._dom.addEventListener('pointerdown', this._onPointerDown);
      this._dom.addEventListener('pointerup', this._onPointerUp);
    }

    context.bus?.on('picking:clear', () => {
      this.clearHighlight();
      document.body.dataset.selectedPart = '';
    });

    return this;
  }

  _onPointerDown(e) {
    this._downPos.set(e.clientX, e.clientY);
  }

  _onPointerUp(e) {
    if (!this._camera || !this._aircraft || !this._dom) return;
    if (e.button !== 0) return;
    const dragDist = Math.hypot(e.clientX - this._downPos.x, e.clientY - this._downPos.y);
    if (dragDist > 6) return;

    const rect = this._dom.getBoundingClientRect();
    this._pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this._raycaster.setFromCamera(this._pointer, this._camera);
    const hits = this._raycaster.intersectObject(this._aircraft, true);
    const meshHit = hits.find((h) => h.object && h.object.isMesh);

    if (!meshHit) {
      this.clearHighlight();
      document.body.dataset.selectedPart = '';
      this._bus?.emit('part:selected', null);
      return;
    }

    const resolved = resolveSemanticPart(meshHit.object);
    if (resolved) {
      this.highlightNode(resolved.node);
      document.body.dataset.selectedPart = resolved.partId;
      this._bus?.emit('part:selected', { partId: resolved.partId });
    }
  }

  highlightNode(node) {
    this.clearHighlight();
    if (!node) return;
    node.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      if (obj.material.name === 'mat_xray') return;
      const origMat = obj.material;
      const cloned = origMat.clone();
      if (cloned.emissive) {
        cloned.emissive.setHex(COLORS.wireframe.pickHighlight);
        cloned.emissiveIntensity = Math.max(cloned.emissiveIntensity || 0, 0.38);
      }
      this._highlighted.set(obj, { origMat, cloned });
      obj.material = cloned;
    });
  }

  clearHighlight() {
    for (const [obj, entry] of this._highlighted.entries()) {
      obj.material = entry.origMat;
      entry.cloned.dispose();
    }
    this._highlighted.clear();
  }

  dispose() {
    this.clearHighlight();
    if (this._dom) {
      this._dom.removeEventListener('pointerdown', this._onPointerDown);
      this._dom.removeEventListener('pointerup', this._onPointerUp);
    }
  }
}
