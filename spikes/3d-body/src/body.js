// Tải mô hình, vật liệu và tô vùng cơ. 0 bình thường, 1 cơ chính, 2 cơ hỗ trợ.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
export const COLORS = { prime: '#ff4b33', assist: '#ffb13d', muscle: '#666975', bone: '#d9d5cc' };
let cache; export const loadBody = (url) => (cache ??= (async () => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); 
  // Khung bị hạn chế có thể chặn fetch tới data:, nên giải mã tại chỗ.
  if (url.startsWith('data:')) return l.parseAsync(Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer, ''); return l.loadAsync(url); })().catch((e) => { cache = null; throw e; }));
export function dress(gltf) {
  let mesh; gltf.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; }); mesh.frustumCulled = false;
  const names = mesh.userData.structures || mesh.geometry.userData.structures, W = 1200, data = new Uint8Array(W), tex = new THREE.DataTexture(data, W, 1, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uRole = { value: tex }; for (const k in COLORS) s.uniforms['u_' + k] = { value: new THREE.Color(COLORS[k]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _structure; uniform sampler2D uRole; flat varying float vRole; varying vec3 vRest;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRole=floor(texelFetch(uRole,ivec2(int(_structure+.5),0),0).r*255.+.5); vRest=position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vRole; varying vec3 vRest; uniform vec3 u_prime,u_assist,u_muscle,u_bone;')
      .replace('#include <color_fragment>', `float isM=step(vColor.g,vColor.r*.45); vec3 base=mix(u_bone,u_muscle,isM);
        vec2 sc=gl_FragCoord.xy/6.; float st=smoothstep(.35,.65,abs(fract((sc.x+sc.y)*.5)-.5)*2.);
        if(vRole>1.5) base=mix(u_assist,u_assist*.42,st); else if(vRole>.5) base=u_prime; diffuseColor.rgb=base;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vRole>.5&&vRole<1.5) totalEmissiveRadiance+=u_prime*.16;');
  };
  mesh.material = mat;
  const find = (list) => Object.entries(names).filter(([, n]) => list.some((x) => n.startsWith(x))).map(([i]) => +i);
  function paint(prime, assist, on = true) { data.fill(0); if (on) { for (const i of find(assist)) data[i] = 2; for (const i of find(prime)) data[i] = 1; } tex.needsUpdate = true; return [find(prime).length, find(assist).length]; }
  return { mesh, paint, names, dispose() { mat.dispose(); tex.dispose(); } };
}
