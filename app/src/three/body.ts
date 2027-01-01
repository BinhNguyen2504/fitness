// Tải mô hình cơ thể và tô vùng cơ. Cơ chính tô đặc, cơ hỗ trợ có sọc để phân biệt được cả khi không thấy màu.
// Mô hình là một lớp da (CR-03). Mỗi đỉnh nhớ cơ nằm ngay dưới nó, và cơ nằm sâu hơn nếu có.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import url from '../assets/body-skin.glb?url';

const COLORS = { prime: '#ff4b33', assist: '#ffb13d' }, SKIN = '#8a8e99';
let cache: Promise<THREE.Group> | null = null;
/** Chỉ tải một lần. Hỏng thì lần gọi sau tải lại. */
export const loadBody = () => (cache ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then((g) => g.scene).catch((e) => { cache = null; throw e; }));

export function dress(body: THREE.Group) {
  let found: THREE.SkinnedMesh | undefined; body.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) found = o as THREE.SkinnedMesh; });
  if (!found) throw new Error('mô hình không có khung xương');
  const mesh = found, g = mesh.geometry; mesh.frustumCulled = false;
  const names = Object.entries((mesh.userData.structures ?? g.userData.structures) as Record<string, string>);
  const near = g.attributes['_structure']!, deep = g.attributes['_deep']!, index = g.index!, n = near.count;
  // Hai kênh cho mỗi đỉnh: cơ chính, cơ hỗ trợ. Làm mịn qua đỉnh kề để mép vùng tô không răng cưa theo lưới.
  const role = new THREE.BufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('aRole', role);
  const mat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.78, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    for (const [k, c] of Object.entries(COLORS)) s.uniforms[`u_${k}`] = { value: new THREE.Color(c) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRole; varying vec2 vRole;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRole=aRole;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRole; uniform vec3 u_prime,u_assist;')
      .replace('#include <color_fragment>', `vec2 sc=gl_FragCoord.xy/6.; float st=smoothstep(.35,.65,abs(fract((sc.x+sc.y)*.5)-.5)*2.);
        vec2 aa=max(fwidth(vRole),vec2(.02)), on=smoothstep(vec2(.5)-aa,vec2(.5)+aa,vRole);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(u_assist,u_assist*.42,st),on.y); diffuseColor.rgb=mix(diffuseColor.rgb,u_prime,on.x);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=u_prime*.16*on.x;');
  };
  mesh.material = mat;
  const ids = (list: string[]) => new Set(names.filter(([, x]) => list.some((y) => x.startsWith(y))).map(([i]) => +i));
  return {
    mesh,
    paint(prime: string[], assist: string[], on: boolean) {
      let r = new Float32Array(n * 2);
      if (on) {
        const a = ids(prime), b = ids(assist);
        for (let i = 0; i < n; i++) { const s = near.getX(i), d = deep.getX(i); if (a.has(s) || a.has(d)) r[i * 2] = 1; else if (b.has(s) || b.has(d)) r[i * 2 + 1] = 1; }
        for (let k = 0; k < 3; k++) {
          const q = new Float32Array(n * 2), c = new Float32Array(n);
          for (let t = 0; t < index.count; t += 3) for (let e = 0; e < 3; e++) { const x = index.getX(t + e), y = index.getX(t + ((e + 1) % 3)); q[x * 2]! += r[y * 2]!; q[x * 2 + 1]! += r[y * 2 + 1]!; c[x]!++; }
          for (let i = 0; i < n; i++) for (const e of [0, 1]) q[i * 2 + e] = c[i] ? 0.4 * r[i * 2 + e]! + (0.6 * q[i * 2 + e]!) / c[i]! : r[i * 2 + e]!;
          r = q;
        }
      }
      (role.array as Float32Array).set(r); role.needsUpdate = true;
    },
    dispose() { mat.dispose(); },
  };
}
