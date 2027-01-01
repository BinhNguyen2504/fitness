// Khung xương chỉ có hai xương cẳng tay. Úp bàn tay thì xương quay xoay hơn nửa vòng quanh xương trụ, da trộn giữa hai xương bị bóp còn một phần ba.
// Thêm ba xương chia đều góc xoay, và chia lại trọng số dọc cẳng tay, nên cẳng tay giữ được bề dày. rig.js giữ nguyên.
import * as THREE from 'three';
import type { Pose } from './moves.js';
import { createRig, type Rig } from './rig.js';

const STEPS = 4, CUT = (115 * Math.PI) / 180;
interface Arm { turn: THREE.Bone; axis: THREE.Vector3; sign: number; mid: THREE.Bone[] }
/** Mô hình chỉ tải một lần và dùng lại khi dựng lại sân khấu, nên cũng chỉ chia xương một lần. */
const done = new WeakMap<THREE.SkinnedMesh, Arm[]>();

function split(mesh: THREE.SkinnedMesh): Arm[] {
  const old = mesh.skeleton; old.pose(); mesh.updateWorldMatrix(true, true);
  const bones = [...old.bones], inverses = old.boneInverses.map((m) => m.clone()), at = (n: string) => bones.findIndex((b) => b.name === n);
  const index = mesh.geometry.attributes.skinIndex!, weight = mesh.geometry.attributes.skinWeight!, place = mesh.geometry.attributes.position!, v = new THREE.Vector3();
  const arms = ['L', 'R'].map((s) => {
    const ulna = at(`ulna_${s}`), radius = at(`radius_${s}`), turn = bones[radius]!, chain = [ulna];
    for (let k = 1; k < STEPS; k++) { const b = new THREE.Bone(); b.name = `radius${k}_${s}`; b.position.copy(turn.position); turn.parent!.add(b); chain.push(bones.length); bones.push(b); inverses.push(old.boneInverses[radius]!.clone()); }
    chain.push(radius); const a = bones[ulna]!.getWorldPosition(new THREE.Vector3()), axis = bones[at(`hand_${s}`)]!.getWorldPosition(new THREE.Vector3()).sub(a), len = axis.length(); axis.normalize();
    for (let i = 0; i < index.count; i++) {
      const id = [0, 1, 2, 3].map((k) => index.getComponent(i, k)), w = [0, 1, 2, 3].map((k) => weight.getComponent(i, k)), mine = [0, 1, 2, 3].filter((k) => w[k]! > 0 && (id[k] === ulna || id[k] === radius)); if (!mine.length) continue;
      const sum = mine.reduce((n, k) => n + w[k]!, 0), t = mesh.localToWorld(v.fromBufferAttribute(place, i)).sub(a).dot(axis) / len, x = THREE.MathUtils.clamp((t - 0.08) / 0.84, 0, 1) * STEPS, low = Math.min(STEPS - 1, Math.floor(x));
      for (const k of mine) w[k] = 0; const free = [0, 1, 2, 3].filter((k) => w[k] === 0);
      // Chỉ dùng ô trống. Còn một ô thì dồn vào xương gần nhất, không lấy của bàn tay hay ngón cái.
      if (free.length < 2) { id[free[0]!] = chain[Math.round(x)]!; w[free[0]!] = sum; } else for (const [n, k] of free.slice(0, 2).entries()) { id[k] = chain[low + n]!; w[k] = sum * (n ? x - low : 1 - x + low); }
      const all = w.reduce((n, k) => n + k, 0), first = w.indexOf(Math.max(...w)); [id[0], id[first]] = [id[first]!, id[0]!]; [w[0], w[first]] = [w[first]!, w[0]!]; // xương chính đứng đầu
      index.setXYZW(i, id[0]!, id[1]!, id[2]!, id[3]!); weight.setXYZW(i, w[0]! / all, w[1]! / all, w[2]! / all, w[3]! / all);
    }
    return { turn, axis: bones[at(`hand_${s}`)]!.position.clone().normalize(), sign: s === 'L' ? 1 : -1, mid: chain.slice(1, STEPS).map((n) => bones[n]!) };
  });
  index.needsUpdate = weight.needsUpdate = true; mesh.bind(new THREE.Skeleton(bones, inverses), mesh.bindMatrix); old.dispose();
  return arms;
}

/** Dùng thay cho createRig ở mọi nơi dựng cơ thể. */
export function bodyRig(mesh: THREE.SkinnedMesh): Rig {
  const arms = done.get(mesh) ?? split(mesh), v = new THREE.Vector3(); done.set(mesh, arms);
  const rig = createRig(mesh);
  return { ...rig, apply(p: Pose) { const info = rig.apply(p); for (const { turn, axis, sign, mid } of arms) {
    // Góc úp tay đi từ 0 tới quá 180 độ. Lấy đường ngắn nhất như slerp thì qua 180 độ xương giữa lật ngược, nên luôn tính theo chiều úp.
    // Chỗ cắt ở -115 độ: các bài hiện có dùng 55 đến 205, treo ngửa tay khoảng -74. Cách đều hai đầu.
    const q = turn.quaternion, full = THREE.MathUtils.euclideanModulo(2 * Math.atan2(v.set(q.x, q.y, q.z).dot(axis), q.w) * sign + CUT, Math.PI * 2) - CUT;
    for (const [k, b] of mid.entries()) { b.quaternion.setFromAxisAngle(axis, (sign * full * (k + 1)) / STEPS); b.updateMatrixWorld(true); }
  } return info; } };
}
