// Tìm tam giác nhìn thấy được từ bên ngoài, ở nhiều tư thế, để bỏ phần nằm khuất bên trong cơ thể.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
window.run = async () => {
  const g = await new GLTFLoader().loadAsync('/body.glb'); let m; g.scene.traverse((o) => { if (o.isSkinnedMesh) m = o; });
  const src = m.geometry, n = src.index.count / 3, geo = src.toNonIndexed(), col = new Uint8Array(n * 9);
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) col.set([(t + 1) & 255, ((t + 1) >> 8) & 255, ((t + 1) >> 16) & 255], (t * 3 + k) * 3);
  geo.setAttribute('id3', new THREE.BufferAttribute(col, 3, true)); m.geometry = geo; m.frustumCulled = false;
  m.material = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 id3; varying vec3 c;\n#include <skinning_pars_vertex>\nvoid main(){c=id3;\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}',
    fragmentShader: 'varying vec3 c; void main(){gl_FragColor=vec4(c,1.);}' });
  const S = 1000, r = new THREE.WebGLRenderer({ antialias: false }), rt = new THREE.WebGLRenderTarget(S, S, { colorSpace: THREE.NoColorSpace }); r.setRenderTarget(rt); r.setClearColor(0, 0);
  const s = new THREE.Scene(); s.add(g.scene); const cam = new THREE.OrthographicCamera(-.55, .55, .55, -.55, .01, 10), px = new Uint8Array(S * S * 4), seen = new Uint8Array(n);
  const B = (x) => m.skeleton.bones.find((b) => b.name === x), rest = m.skeleton.bones.map((b) => b.quaternion.clone());
  const poses = [[], [['arm_L', 'z', 2.6], ['arm_R', 'z', -2.6], ['scapula_L', 'z', .5], ['scapula_R', 'z', -.5]], [['arm_L', 'z', 1.4], ['arm_R', 'z', -1.4], ['ulna_L', 'x', -1.9], ['ulna_R', 'x', -1.9], ['thigh_L', 'x', -1.5], ['thigh_R', 'x', -1.5], ['leg_L', 'x', 1.6], ['leg_R', 'x', 1.6]]];
  for (const p of poses) {
    m.skeleton.bones.forEach((b, i) => b.quaternion.copy(rest[i])); for (const [b, a, v] of p) B(b).rotation[a] = v; g.scene.updateMatrixWorld(true);
    for (const cy of [.35, 1.0, 1.65]) for (const el of [-.9, -.3, .3, .9]) for (let a = 0; a < 8; a++) {
      const y = (a / 8) * Math.PI * 2; cam.position.set(Math.sin(y) * Math.cos(el) * 3, cy + Math.sin(el) * 3, Math.cos(y) * Math.cos(el) * 3); cam.lookAt(0, cy, 0);
      r.clear(); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, S, S, px);
      for (let i = 0; i < px.length; i += 4) { const id = px[i] | (px[i + 1] << 8) | (px[i + 2] << 16); if (id && id <= n) seen[id - 1] = 1; }
    }
  }
  let b = ''; for (let i = 0; i < n; i += 8) { let v = 0; for (let k = 0; k < 8; k++) v |= (seen[i + k] || 0) << k; b += String.fromCharCode(v); }
  return { n, seen: seen.reduce((a, x) => a + x, 0), bits: btoa(b) };
};
window.ready = 1;
