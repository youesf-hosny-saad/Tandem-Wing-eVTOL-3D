/**
 * @fileoverview WebGLRenderer setup with software-WebGL detection, ACES Filmic tone mapping, sRGB output, and fence-synced afterDraw pacing.
 */

import * as THREE from 'three';

function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class Renderer {
  constructor() {
    this.instance = null;
    this.isSoftwareGl = false;
    this.container = null;
    this._syncTimer = 0;
    this._onContextLost = (e) => {
      e.preventDefault();
    };
  }

  init(context) {
    this.container = context.container || document.getElementById('viewport') || document.body;
    this.isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.setAttribute('data-testid', 'evtol-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.addEventListener('webglcontextlost', this._onContextLost);

    this.container.appendChild(renderer.domElement);
    this.instance = renderer;
    context.renderer = renderer;
    context.rendererModule = this;
    context.isSoftwareGl = this.isSoftwareGl;
    return this;
  }

  afterDraw(cb) {
    if (!this.instance) return;
    const gl = this.instance.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      this._syncTimer = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!this.instance) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this._syncTimer = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this._syncTimer = window.setTimeout(cb, 80);
      }
    };
    this._syncTimer = window.setTimeout(poll, 5);
  }

  dispose() {
    window.clearTimeout(this._syncTimer);
    if (this.instance) {
      this.instance.domElement.removeEventListener('webglcontextlost', this._onContextLost);
      this.instance.dispose();
      this.instance.domElement.remove();
      this.instance = null;
    }
  }
}
