// Tải mô hình cơ thể và tô vùng cơ. Cơ chính tô đặc, cơ hỗ trợ có sọc để phân biệt được cả khi không thấy màu.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import url from '../assets/body-lite.glb?url';

const COLORS = { prime: '#ff4b33', assist: '#ffb13d', muscle: '#666975', bone: '#d9d5cc' };
let cache: Promise<THREE.Group> | null = null;
/** Chỉ tải một lần. Hỏng thì lần gọi sau tải lại. */
export const loadBody = () => (cache ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then((g) => g.scene).catch((e) => { cache = null; throw e; }));

export function dress(body: THREE.Group) {
  let found: THREE.SkinnedMesh | undefined; body.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) found = o as THREE.SkinnedMesh; });
  if (!found) throw new Error('mô hình không có khung xương');
  const mesh = found; mesh.frustumCulled = false;
  const names = Object.entries((mesh.userData.structures ?? mesh.geometry.userData.structures) as Record<string, string>);
  // Một ô cho mỗi cấu trúc giải phẫu: 0 bình thường, 1 cơ chính, 2 cơ hỗ trợ.
  const role = new Uint8Array(1200), tex = new THREE.DataTexture(role, role.length, 1, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.NearestFilter;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uRole = { value: tex }; for (const [k, c] of Object.entries(COLORS)) s.uniforms[`u_${k}`] = { value: new THREE.Color(c) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _structure; uniform sampler2D uRole; flat varying float vRole;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRole=floor(texelFetch(uRole,ivec2(int(_structure+.5),0),0).r*255.+.5);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vRole; uniform vec3 u_prime,u_assist,u_muscle,u_bone;')
      .replace('#include <color_fragment>', `float isM=step(vColor.g,vColor.r*.45); vec3 base=mix(u_bone,u_muscle,isM);
        vec2 sc=gl_FragCoord.xy/6.; float st=smoothstep(.35,.65,abs(fract((sc.x+sc.y)*.5)-.5)*2.);
        if(vRole>1.5) base=mix(u_assist,u_assist*.42,st); else if(vRole>.5) base=u_prime; diffuseColor.rgb=base;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vRole>.5&&vRole<1.5) totalEmissiveRadiance+=u_prime*.16;');
  };
  mesh.material = mat;
  const mark = (list: string[], v: number) => { for (const [i, n] of names) if (list.some((x) => n.startsWith(x))) role[+i] = v; };
  return {
    mesh,
    paint(prime: string[], assist: string[], on: boolean) { role.fill(0); if (on) { mark(assist, 2); mark(prime, 1); } tex.needsUpdate = true; },
    dispose() { mat.dispose(); tex.dispose(); },
  };
}
