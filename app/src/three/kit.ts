// Dụng cụ vẽ bằng mã. Sân khấu của ứng dụng và công cụ đo tools/pose/check.mjs cùng dùng tệp này.
import * as THREE from 'three';
import type { Move, Pose } from './moves.js';

const STEEL = new THREE.MeshStandardMaterial({ color: '#c9ccd3', roughness: 0.35, metalness: 0.3 }), DARK = new THREE.MeshStandardMaterial({ color: '#3a3d46', roughness: 0.7 });

/** Dụng cụ của một bài: xà đơn, xà kép, vòng treo, đai tạ, tạ đơn, ghế, vòng tròn mặt sàn. */
export function buildKit(move: Move) {
  const all = new THREE.Group(), own: THREE.BufferGeometry[] = [];
  // Tên của từng lưới để công cụ đo gọi đúng tên dụng cụ.
  const named = <M extends THREE.Mesh>(name: string, o: M) => { o.name = name; return o; };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = all) => { own.push(g); const o = new THREE.Mesh(g, m); to.add(o); return o; };
  const rod = (r: number, len: number, m = STEEL, to?: THREE.Object3D, sides = 20) => add(new THREE.CylinderGeometry(r, r, len, sides), m, to);
  if (move.bar) { const b = named('xà', rod(0.015, 1.7)); b.rotation.z = Math.PI / 2; b.position.y = move.bar; }
  if (move.bars) for (const x of [-0.28, 0.28]) {
    const b = named('xà kép', rod(0.018, 0.95)); b.rotation.x = Math.PI / 2; b.position.set(x, move.bars, 0.02);
    for (const z of [-0.4, 0.44]) named('xà kép', rod(0.014, move.bars, DARK)).position.set(x, move.bars / 2, z);
  }
  if (move.floor || move.bars) { const f = add(new THREE.RingGeometry(1.02, 1.03, 72), DARK); f.rotation.x = -Math.PI / 2; f.position.z = -0.1; }
  const rings = move.rings ? [-1, 1].map((x) => {
    const g = new THREE.Group(); all.add(g); named('vòng', add(new THREE.TorusGeometry(0.1, 0.014, 12, 40), STEEL, g)).position.y = 0.1; return { x, g, rope: named('dây', rod(0.007, 1, DARK, g, 8)) };
  }) : [];
  let belt: THREE.Group | null = null; const hang = new THREE.Group(), HANG = 0.43; // tạ đeo tựa vào mặt trước đùi, không chìm vào đùi
  if (move.belt) {
    belt = new THREE.Group(); all.add(belt);
    const loop = named('đai', add(new THREE.TorusGeometry(0.158, 0.016, 10, 48), DARK, belt)); loop.scale.set(1.04, 0.86, 2.1); loop.rotation.x = Math.PI / 2;
    hang.position.z = 0.09; belt.add(hang); const bell = new THREE.Group(); bell.position.y = -HANG; hang.add(bell); named('tạ đeo', rod(0.014, 0.2, STEEL, bell, 16)).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      const chain = named('dây tạ', rod(0.0045, HANG, STEEL, hang, 8)); chain.position.set(s * 0.055, -HANG / 2, 0); chain.rotation.z = -s * 0.25;
      const w = named('tạ đeo', rod(0.068, 0.07, DARK, bell, 6)); w.rotation.z = Math.PI / 2; w.position.x = s * 0.11;
    }
  }
  if (move.seat) { const s = named('ghế', add(new THREE.BoxGeometry(0.36, 0.05, 0.34), DARK)); s.position.set(0, move.seat - 0.025, -0.03); for (const x of [-0.15, 0.15]) for (const z of [-0.17, 0.11]) named('ghế', rod(0.014, move.seat - 0.05, DARK)).position.set(x, (move.seat - 0.05) / 2, z); }
  // Tạ đơn: cán nằm ngang lòng bàn tay, vuông góc với hướng ngón tay.
  const bells = move.dumbbells ? [1, -1].map((side) => {
    const g = new THREE.Group(); all.add(g); named('cán tạ', rod(0.013, 0.15, STEEL, g, 16)); for (const y of [-0.095, 0.095]) named('tạ', rod(0.042, 0.06, DARK, g, 24)).position.y = y; return { side, g };
  }) : [];
  const from = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return {
    all,
    follow(pose: Pose, at: (bone: string) => THREE.Vector3) {
      // Hai tay có thể khác nhau: armL và armR ghi đè arms, cùng cách với rig.js. Số của bên phải cũng lấy đối xứng.
      const grip = (side: number) => ({ ...pose.arms, ...((side > 0 ? pose.armL : pose.armR) as Partial<Pose['arms']> | undefined) });
      for (const { x, g, rope } of rings) {
        const [hx, hy, hz] = grip(x).hand; from.set(hx * x, hy, hz); dir.set(hx * x, move.rings![1], move.rings![2]).sub(from); const n = dir.length();
        g.position.copy(from); g.quaternion.setFromUnitVectors(up, dir.normalize()); rope.scale.y = n - 0.2; rope.position.y = 0.2 + (n - 0.2) / 2;
      }
      for (const { side, g } of bells) { const { hand, fingers, palm } = grip(side); dir.fromArray(fingers ?? [0, 1, 0]).cross(from.fromArray(palm ?? [0, 0, 1])).normalize(); dir.y *= side; dir.z *= side; g.position.set(hand[0] * side, hand[1], hand[2]); g.quaternion.setFromUnitVectors(up, dir); }
      if (belt) {
        const hip = at('l5'); belt.position.set(hip.x, hip.y, hip.z + 0.012); let most = 0;
        // Trục đùi cộng bề dày đùi và bán kính tạ là chỗ tạ phải tới. Hai đùi có thể khác nhau, lấy bên nhô hơn.
        for (const s of ['L', 'R']) { const a = at(`thigh_${s}`), b = at(`leg_${s}`), k = Math.min(1, Math.max(0, (a.y - (hip.y - HANG)) / Math.max(0.01, a.y - b.y))); most = Math.max(most, a.z + (b.z - a.z) * k + 0.158 - belt.position.z - hang.position.z); }
        hang.rotation.x = -Math.asin(Math.min(0.9, most / HANG));
      }
    },
    dispose() { all.removeFromParent(); for (const g of own) g.dispose(); },
  };
}
