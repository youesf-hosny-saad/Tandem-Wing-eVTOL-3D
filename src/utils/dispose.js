/**
 * @fileoverview Safe disposal utilities for Three.js geometries, materials, and textures.
 */

export function disposeMaterial(material) {
  if (!material) return;
  const list = Array.isArray(material) ? material : [material];
  for (const mat of list) {
    if (!mat) continue;
    const textureProps = [
      'map',
      'normalMap',
      'roughnessMap',
      'metalnessMap',
      'aoMap',
      'bumpMap',
      'emissiveMap',
      'alphaMap',
      'envMap',
      'clearcoatMap',
      'clearcoatRoughnessMap',
      'clearcoatNormalMap',
    ];
    for (const key of textureProps) {
      if (mat[key] && typeof mat[key].dispose === 'function') {
        mat[key].dispose();
      }
    }
    if (typeof mat.dispose === 'function') {
      mat.dispose();
    }
  }
}

export function disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      disposeMaterial(obj.material);
    }
  });
}
