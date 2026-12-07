/**
 * @fileoverview Builds crisp EdgesGeometry silhouette line overlays across aircraft structural meshes.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export class EdgesOverlay {
  constructor() {
    this.active = false;
    this._xraySync = false;
    this._edgeLines = [];
    this._lineMat = null;
    this._aircraft = null;
  }

  init(context) {
    this._aircraft = context.aircraft || null;
    this._lineMat = new THREE.LineBasicMaterial({
      color: COLORS.wireframe.edgesLine,
      transparent: true,
      opacity: 0.72,
    });

    if (this._aircraft) {
      this._aircraft.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry) return;
        // Skip dense small blades/bulbs so edges remain clean and architectural
        if (obj.name.includes('_blade_') || obj.name.includes('_bulb')) return;

        const edgesGeo = new THREE.EdgesGeometry(obj.geometry, 26);
        const line = new THREE.LineSegments(edgesGeo, this._lineMat);
        line.name = `${obj.name}_edges`;
        line.visible = false;
        line.raycast = () => {};
        obj.add(line);
        this._edgeLines.push(line);
      });
    }

    context.bus?.on('edges:toggle', (val) => {
      this.active = typeof val === 'boolean' ? val : !this.active;
      this._sync();
    });

    context.bus?.on('visualmode:set', (mode) => {
      this.active = mode === 'Edges';
      this._sync();
    });

    context.bus?.on('edges:xraySync', (xrayActive) => {
      this._xraySync = Boolean(xrayActive);
      this._sync();
    });

    return this;
  }

  _sync() {
    const show = this.active || this._xraySync;
    if (this._lineMat) {
      this._lineMat.color.setHex(this._xraySync ? COLORS.wireframe.edgesXrayLine : COLORS.wireframe.edgesLine);
      this._lineMat.opacity = this._xraySync ? 0.65 : 0.75;
    }
    for (let i = 0; i < this._edgeLines.length; i++) {
      this._edgeLines[i].visible = show;
    }
  }

  dispose() {
    for (const line of this._edgeLines) {
      line.geometry?.dispose();
      line.parent?.remove(line);
    }
    this._edgeLines = [];
    this._lineMat?.dispose();
    this._aircraft = null;
  }
}
