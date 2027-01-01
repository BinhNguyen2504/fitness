// Sân khấu 3D: một khung vẽ và một mô hình dùng chung cho mọi bài, đổi bài chỉ đổi dụng cụ, tư thế và màu.
// Viết lại từ spikes/3d-body/src/stage.js. moves.js và rig.js chép nguyên từ đó.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dress, loadBody } from './body.ts';
import { MOVES, type Move, type Pose } from './moves.js';
import { createRig, mix } from './rig.js';

export { loadBody };
export interface Look { playing: boolean; slow: boolean; muscles: boolean; care: boolean }
/** Tư thế chính của từng bài, đúng tư thế trong ảnh tĩnh b-*.webp, nên ảnh đổi sang 3D không bị giật. Tính theo phần của cả vòng. */
const STILL: Record<string, number> = { 'weighted-pull-up': 0.31, 'archer-pull-up': 0.42, 'passive-hang': 0, 'l-sit-dip': 0.3, 'pike-push-up': 0.3, 'ring-triceps-extension': 0.4, 'xoay-vai': 0.45, 'dang-vai': 0.45, 'day-vai': 0.05, 'skin-the-cat': 0.24, 'ring-skin-the-cat': 0.24 };
const RAD = Math.PI / 180, ease = (t: number) => t * t * (3 - 2 * t);
const STEEL = new THREE.MeshStandardMaterial({ color: '#c9ccd3', roughness: 0.35, metalness: 0.3 }), DARK = new THREE.MeshStandardMaterial({ color: '#3a3d46', roughness: 0.7 });

/** Dụng cụ của một bài: xà đơn, xà kép, vòng treo, đai tạ, tạ đơn, ghế, vòng tròn mặt sàn. */
function buildKit(move: Move) {
  const all = new THREE.Group(), own: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = all) => { own.push(g); const o = new THREE.Mesh(g, m); to.add(o); return o; };
  const rod = (r: number, len: number, m = STEEL, to?: THREE.Object3D, sides = 20) => add(new THREE.CylinderGeometry(r, r, len, sides), m, to);
  if (move.bar) { const b = rod(0.015, 1.7); b.rotation.z = Math.PI / 2; b.position.y = move.bar; }
  if (move.bars) for (const x of [-0.28, 0.28]) {
    const b = rod(0.018, 0.95); b.rotation.x = Math.PI / 2; b.position.set(x, move.bars, 0.02);
    for (const z of [-0.4, 0.44]) rod(0.014, move.bars, DARK).position.set(x, move.bars / 2, z);
  }
  if (move.floor || move.bars) { const f = add(new THREE.RingGeometry(1.02, 1.03, 72), DARK); f.rotation.x = -Math.PI / 2; f.position.z = -0.1; }
  const rings = move.rings ? [-1, 1].map((x) => {
    const g = new THREE.Group(); all.add(g); add(new THREE.TorusGeometry(0.1, 0.014, 12, 40), STEEL, g).position.y = 0.1; return { x, g, rope: rod(0.007, 1, DARK, g, 8) };
  }) : [];
  let belt: THREE.Group | null = null; const hang = new THREE.Group(), HANG = 0.43; // tạ đeo tựa vào mặt trước đùi, không chìm vào đùi
  if (move.belt) {
    belt = new THREE.Group(); all.add(belt);
    const loop = add(new THREE.TorusGeometry(0.158, 0.016, 10, 48), DARK, belt); loop.scale.set(1.04, 0.86, 2.1); loop.rotation.x = Math.PI / 2;
    hang.position.z = 0.09; belt.add(hang); const bell = new THREE.Group(); bell.position.y = -HANG; hang.add(bell); rod(0.014, 0.2, STEEL, bell, 16).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      const chain = rod(0.0045, HANG, STEEL, hang, 8); chain.position.set(s * 0.055, -HANG / 2, 0); chain.rotation.z = -s * 0.25;
      const w = rod(0.068, 0.07, DARK, bell, 6); w.rotation.z = Math.PI / 2; w.position.x = s * 0.11;
    }
  }
  if (move.seat) { const s = add(new THREE.BoxGeometry(0.36, 0.05, 0.34), DARK); s.position.set(0, move.seat - 0.025, -0.03); for (const x of [-0.15, 0.15]) for (const z of [-0.17, 0.11]) rod(0.014, move.seat - 0.05, DARK).position.set(x, (move.seat - 0.05) / 2, z); }
  // Tạ đơn: cán nằm ngang lòng bàn tay, vuông góc với hướng ngón tay.
  const bells = move.dumbbells ? [1, -1].map((side) => {
    const g = new THREE.Group(); all.add(g); rod(0.013, 0.15, STEEL, g, 16); for (const y of [-0.095, 0.095]) rod(0.042, 0.06, DARK, g, 24).position.y = y; return { side, g };
  }) : [];
  const from = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return {
    all,
    follow(pose: Pose, at: (bone: string) => THREE.Vector3) {
      const [hx, hy, hz] = pose.arms.hand;
      for (const { x, g, rope } of rings) {
        from.set(hx * x, hy, hz); dir.set(hx * x, move.rings![1], move.rings![2]).sub(from); const n = dir.length();
        g.position.copy(from); g.quaternion.setFromUnitVectors(up, dir.normalize()); rope.scale.y = n - 0.2; rope.position.y = 0.2 + (n - 0.2) / 2;
      }
      const { hand, fingers, palm } = pose.arms;
      for (const { side, g } of bells) { dir.fromArray(fingers ?? [0, 1, 0]).cross(from.fromArray(palm ?? [0, 0, 1])).normalize(); dir.y *= side; dir.z *= side; g.position.set(hand[0] * side, hand[1], hand[2]); g.quaternion.setFromUnitVectors(up, dir); }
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

/** host là khung chứa, được gắn vào màn hình nào đang cần. on.lost: hệ thống thu hồi bộ nhớ đồ họa, phải dựng lại. */
export async function createStage(host: HTMLElement, on: { phase: (name: string) => void; lost: () => void }) {
  const body = await loadBody(), canvas = document.createElement('canvas');
  // Tự xin ngữ cảnh để máy không hỗ trợ thì báo một lỗi gọn, thay vì để three.js in lỗi.
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!context) throw new Error('máy không có WebGL 2');
  const R = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 30), skin = dress(body); scene.add(body); const rig = createRig(skin.mesh);
  scene.add(new THREE.HemisphereLight('#ffffff', '#30333d', 1.5));
  for (const [x, y, z, i] of [[-2.5, 4, -3, 2.6], [3, 3, 3, 2.4], [3, 1.5, -3, 1.1]] as const) { const l = new THREE.DirectionalLight('#ffffff', i); l.position.set(x, y, z); scene.add(l); }
  const ctl = new OrbitControls(cam, canvas); ctl.enablePan = false; ctl.minPolarAngle = 0.35; ctl.maxPolarAngle = 2.5;
  canvas.setAttribute('aria-hidden', 'true'); host.append(canvas);

  let id = '', move: Move | null = null, kit: ReturnType<typeof buildKit> | null = null, marks: HTMLElement[] = [], look: Look = { playing: false, slow: false, muscles: true, care: true };
  let t = 0, total = 1, phase = -1, shown = false, alive = true, turned = false, base = 1, raf = 0, last = 0;

  // ---------- góc nhìn
  const far = () => { const { dist, wide = 0.62 } = move!.view; return dist * Math.max(1, wide / cam.aspect); };
  const limit = () => { base = far(); ctl.minDistance = base * 0.45; ctl.maxDistance = base * 1.4; };
  function home() {
    if (!move) return; const { yaw, pitch, y } = move.view; turned = false; limit();
    ctl.target.set(0, y, 0); cam.position.setFromSphericalCoords(base, (90 - pitch) * RAD, yaw * RAD).add(ctl.target); ctl.update(); draw();
  }
  /** Khung đổi cỡ khi S03 đổi trạng thái hoặc xoay máy: giữ góc người dùng đã xoay, chỉ chỉnh khoảng cách theo cỡ mới. */
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !move) return;
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!turned) return home();
    const was = base, d = cam.position.clone().sub(ctl.target); limit(); cam.position.copy(ctl.target).add(d.multiplyScalar(base / was)); ctl.update(); draw();
  }

  // ---------- vẽ
  const spine = new THREE.Line3(), at = new THREE.Vector3(), near = new THREE.Vector3(), spot = new THREE.Vector3(), side = new THREE.Vector3(), eye = new THREE.Vector3();
  /** Khớp bị thân che thì không khoanh, để vòng không rơi vào giữa lưng. Thân là ống dẹt quanh cột sống: rộng 17 cm mỗi bên, dày 11 cm. Đốt sống thì chỉ khoanh khi nhìn từ phía lưng. */
  const behind = (p: THREE.Vector3, bone: string) => {
    eye.subVectors(cam.position, p).normalize(); if (/^[lt]\d/.test(bone)) return eye.dot(near.subVectors(spine.end, spine.start).cross(side).negate()) > 0;
    for (let d = 0.04; d < 0.8; d += 0.04) { at.copy(p).addScaledVector(eye, d); spine.closestPointToPoint(at, true, near); at.sub(near); const x = at.dot(side); if ((x / 0.17) ** 2 + (at.lengthSq() - x * x) / 0.0121 < 1) return true; }
    return false;
  };
  function draw() {
    if (!alive || !shown || !move || !kit) return;
    let i = 0, r = t % total; while (i < move.phases.length - 1 && r >= move.phases[i]![1]) r -= move.phases[i++]![1];
    const u = Math.min(1, r / move.phases[i]![1]), [a, b] = move.track[i]!, x = a + (b - a) * (move.swing ? 0.5 - 0.5 * Math.cos(u * Math.PI * 2) : ease(u)), k = Math.min(move.keys.length - 2, Math.max(0, Math.floor(x)));
    const pose = mix(move.keys[k]!, move.keys[k + 1]!, x - k); rig.apply(pose); kit.follow(pose, rig.pos); R.render(scene, cam);
    spine.set(rig.pos('l3'), rig.pos('t4')); side.subVectors(rig.pos('arm_L'), rig.pos('arm_R')).normalize(); const w = host.clientWidth, h = host.clientHeight;
    move.care.forEach((n, q) => { const p = rig.pos(n), m = marks[q]!; m.hidden = !look.care || behind(p, n); spot.copy(p).project(cam); m.style.transform = `translate(${((spot.x + 1) / 2) * w}px,${((1 - spot.y) / 2) * h}px) translate(-50%,-50%)`; });
    if (i !== phase) { phase = i; on.phase(move.phases[i]![0]); }
  }
  // Chỉ chạy vòng lặp khi có gì chuyển động và đang nhìn thấy, để đỡ tốn pin.
  const moving = () => alive && shown && look.playing && !document.hidden;
  const tick = (now: number) => { raf = 0; if (!moving()) return; t = (t + Math.min(0.1, last ? (now - last) / 1000 : 0) * (look.slow ? 0.4 : 1)) % total; last = now; draw(); raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf && moving()) { last = 0; raf = requestAnimationFrame(tick); } };
  ctl.addEventListener('start', () => { turned = true; }); ctl.addEventListener('change', () => { if (!moving()) draw(); });
  const watch = new ResizeObserver(fit); watch.observe(host); document.addEventListener('visibilitychange', wake);

  const lost = () => { dispose(true); on.lost(); }; canvas.addEventListener('webglcontextlost', lost);
  function dispose(gone = false) {
    if (!alive) return; alive = false; cancelAnimationFrame(raf); watch.disconnect(); document.removeEventListener('visibilitychange', wake); canvas.removeEventListener('webglcontextlost', lost);
    ctl.dispose(); kit?.dispose(); skin.dispose(); body.removeFromParent(); for (const m of marks) m.remove(); R.dispose(); if (!gone) R.forceContextLoss(); canvas.remove();
  }
  const set = (l: Look) => { if (move && l.muscles !== look.muscles) skin.paint(move.prime, move.assist, l.muscles); look = l; draw(); wake(); };
  return {
    set, home, dispose,
    show(next: string, l: Look) {
      const m = MOVES[next]; if (!m) throw new Error(`không có chuyển động ${next}`);
      shown = true;
      if (next !== id) {
        kit?.dispose(); for (const x of marks) x.remove();
        id = next; move = m; total = m.phases.reduce((n, p) => n + p[1], 0); t = total * (STILL[next] ?? 0); phase = -1; kit = buildKit(m); scene.add(kit.all);
        marks = m.care.map(() => { const d = document.createElement('div'); d.className = 'care-mark'; host.append(d); return d; });
      }
      turned = false; look = l; skin.paint(m.prime, m.assist, l.muscles); fit(); wake();
    },
    hide() { shown = false; },
    /** Dừng ở một phần của vòng, 0 đến 1. Dùng khi dựng ảnh và khi thử. */
    seek(part: number) { t = total * part; draw(); },
    /** Xoay bằng bàn phím, tính bằng độ. */
    turn(yaw: number, pitch: number) {
      const s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); turned = true;
      s.theta += yaw * RAD; s.phi = Math.min(ctl.maxPolarAngle, Math.max(ctl.minPolarAngle, s.phi + pitch * RAD)); cam.position.setFromSpherical(s).add(ctl.target); ctl.update(); draw();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
