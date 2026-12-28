// Đặt tư thế cho khung xương bằng mục tiêu dễ hiểu: hông ở đâu, tay nắm chỗ nào, khuỷu hướng về đâu.
// Mọi xương ở tư thế gốc có hướng thế giới là đơn vị, nên góc quay thế giới là góc quay so với tư thế đứng, lòng bàn tay hướng trước.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4();
const LUMBAR = ['l5', 'l4', 'l3', 'l2', 'l1'], THOR = ['t12', 't11', 't10', 't9', 't8', 't7', 't6', 't5', 't4', 't3', 't2', 't1'], NECK = ['c7', 'c6', 'c5', 'c4', 'c3', 'c2', 'c1', 'head'];
function basis(d, n) { const y = d.clone().normalize(), x = n.clone().addScaledVector(y, -n.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y)); }
/** Quay đưa cặp (hướng d0, pháp tuyến n0) thành (d, n). */
const align = (d0, n0, d, n) => new THREE.Quaternion().setFromRotationMatrix(m1.multiplyMatrices(basis(d, n), m2.copy(basis(d0, n0)).transpose()));

export function createRig(skinned) {
  const B = {}, rest = {}; for (const b of skinned.skeleton.bones) B[b.name] = b;
  skinned.skeleton.pose(); const root = B.pelvis.parent; root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const k in B) rest[k] = B[k].getWorldPosition(V()).applyMatrix4(inv);
  const wq = (b) => { const q = new THREE.Quaternion(); while (b && b !== root) { q.premultiply(b.quaternion); b = b.parent; } return q; };
  const setW = (b, q) => { b.quaternion.copy(wq(b.parent).invert().multiply(q)); b.updateMatrixWorld(true); };
  const pos = (b, o = V()) => b.getWorldPosition(o).applyMatrix4(inv);
  const euler = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D, r[1] * D, r[2] * D, 'YXZ'));
  const spread = (list, r) => { const q = euler(r.map((v) => v / list.length)); for (const n of list) B[n].quaternion.copy(q); };
  const S = {};
  for (const s of ['L', 'R']) {
    const hand = rest['hand_' + s], f3 = rest['p3_' + s], sg = s === 'L' ? 1 : -1;
    S[s] = { sg, arm0: V().subVectors(rest['ulna_' + s], rest['arm_' + s]), fore0: V().subVectors(hand, rest['ulna_' + s]), fing0: V().subVectors(f3, hand).normalize(),
      grip: V().lerpVectors(hand, f3, .86).add(V(0, 0, .024)).sub(hand), thigh0: V().subVectors(rest['leg_' + s], rest['thigh_' + s]), shin0: V().subVectors(rest['foot_' + s], rest['leg_' + s]) };
  }
  function limb(s, A, C, E, d0, f0, n0, target, pole) { // hai đoạn: A gốc, C giữa, E cuối
    const a = pos(B[A + s]), l1 = d0.length(), l2 = f0.length(), v = V().subVectors(target, a), d = Math.min(v.length(), (l1 + l2) * .9995), u = v.normalize();
    const p = pole.clone().addScaledVector(u, -pole.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(u, -u.z); p.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const mid = u.clone().multiplyScalar(x).addScaledVector(p, h), end = u.clone().multiplyScalar(d), n = V().crossVectors(p, u).normalize().multiplyScalar(n0.w);
    setW(B[A + s], align(d0, n0.v, mid, n)); setW(B[C + s], align(f0, n0.v, end.clone().sub(mid), n)); return Math.acos(THREE.MathUtils.clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  }
  function arm(s, o) {
    const g = S[s], sg = g.sg, k = '_' + s, m = (a) => V(a[0] * sg, a[1], a[2]);
    const [up = 0, fwd = 0, rot = 0] = o.shoulder || [];
    B['clavicle' + k].quaternion.setFromEuler(new THREE.Euler(0, -fwd * D * sg, up * D * sg)); B['scapula' + k].quaternion.setFromEuler(new THREE.Euler(0, 0, rot * D * sg));
    B['clavicle' + k].updateMatrixWorld(true);
    const target = m(o.hand), pole = m(o.pole), fing = m(o.fingers).normalize(), palm = m(o.palm).normalize();
    const qh = align(g.fing0, Z, fing, palm), wrist = target.clone().sub(g.grip.clone().applyQuaternion(qh)), aim = wrist.clone(); let ang = 0;
    for (let i = 0; i < 6; i++) {
      ang = limb(k, 'arm', 'ulna', 'hand', g.arm0, g.fore0, { v: V(-1), w: 1 }, aim, pole);
      const qu = wq(B['ulna' + k]), rel = qu.clone().invert().multiply(qh), ax = g.fore0.clone().normalize(), t = 2 * Math.atan2(rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, rel.w); // phần xoay quanh cẳng tay
      const tw = Math.atan2(Math.sin(t), Math.cos(t)); setW(B['radius' + k], qu.multiply(q1.setFromAxisAngle(ax, tw))); setW(B['hand' + k], qh);
      const e = V().subVectors(wrist, pos(B['hand' + k])); if (e.length() < 5e-4) break; aim.add(e);
    }
    const c = o.curl ?? 0; q1.setFromAxisAngle(X, -c * D);
    for (const f of [2, 3, 4, 5]) { B[`p${f}${k}`].quaternion.setFromAxisAngle(X, -c * .75 * D); B[`m${f}${k}`].quaternion.copy(q1); B[`d${f}${k}`].quaternion.setFromAxisAngle(X, -c * .55 * D); }
    B['mc1' + k].quaternion.setFromEuler(new THREE.Euler(-c * .25 * D, -c * .5 * D * sg, 0)); B['p1' + k].quaternion.setFromEuler(new THREE.Euler(-c * .3 * D, 0, -c * .25 * D * sg)); B['d1' + k].quaternion.setFromEuler(new THREE.Euler(-c * .3 * D, 0, -c * .3 * D * sg));
    return { elbow: ang / D, miss: V().subVectors(wrist, pos(B['hand' + k])).length() };
  }
  function leg(s, o) {
    const g = S[s], sg = g.sg, k = '_' + s;
    if (o.foot) { // mục tiêu cổ chân
      limb(k, 'thigh', 'leg', 'foot', g.thigh0, g.shin0, { v: V(1), w: 1 }, V(o.foot[0] * sg, o.foot[1], o.foot[2]), V((o.pole?.[0] ?? .15) * sg, o.pole?.[1] ?? 0, o.pole?.[2] ?? 1));
      setW(B['foot' + k], euler([o.pitch || 0, (o.out ?? 8) * sg, 0]));
    } else {
      const [fl = 0, ab = 0, ro = 0] = o.hip || []; B['thigh' + k].quaternion.setFromEuler(new THREE.Euler(-fl * D, ro * D * sg, ab * D * sg, 'XZY'));
      B['leg' + k].quaternion.setFromAxisAngle(X, (o.knee || 0) * D); B['foot' + k].quaternion.setFromAxisAngle(X, (o.point || 0) * D); B['foot' + k].updateMatrixWorld(true);
    }
    B['patella' + k].quaternion.identity(); B['toes' + k].quaternion.setFromAxisAngle(X, (o.toes || 0) * D); B['hallux' + k].quaternion.copy(B['toes' + k].quaternion);
  }
  function apply(p) {
    B.pelvis.position.set(...p.pelvis); B.pelvis.quaternion.copy(euler(p.tilt || [0, 0, 0]));
    spread(LUMBAR, p.lumbar || [0, 0, 0]); spread(THOR, p.thoracic || [0, 0, 0]); spread(NECK, p.neck || [0, 0, 0]); B.pelvis.updateMatrixWorld(true);
    const info = {}; for (const s of ['L', 'R']) { info[s] = arm(s, { ...p.arms, ...p['arm' + s] }); leg(s, { ...p.legs, ...p['leg' + s] }); }
    B.pelvis.updateMatrixWorld(true); return info;
  }
  return { apply, bones: B, rest, pos: (n) => pos(B[n]), pelvisY: rest.pelvis.y };
}
/** Trộn hai tư thế, số với số. */
export function mix(a, b, t) {
  if (typeof a === 'number' || typeof b === 'number') return (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t;
  if (Array.isArray(a) || Array.isArray(b)) { const n = Math.max(a?.length || 0, b?.length || 0); return Array.from({ length: n }, (_, i) => mix(a?.[i] ?? 0, b?.[i] ?? 0, t)); }
  const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) o[k] = a?.[k] === undefined ? b[k] : b?.[k] === undefined ? a[k] : mix(a[k], b[k], t); return o;
}
