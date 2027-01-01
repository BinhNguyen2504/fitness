// Sân khấu 3D: một khung vẽ và một mô hình dùng chung cho mọi bài, đổi bài chỉ đổi dụng cụ, tư thế và màu.
// Viết lại từ spikes/3d-body/src/stage.js. moves.js và rig.js chép nguyên từ đó.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dress, loadBody } from './body.ts';
import { buildKit } from './kit.ts';
import { MOVES, type Move } from './moves.js';
import { bodyRig } from './forearm.ts';
import { mix } from './rig.js';

export { loadBody };
export interface Look { playing: boolean; slow: boolean; muscles: boolean; care: boolean }
/** Tư thế chính của từng bài, đúng tư thế trong ảnh tĩnh b-*.webp, nên ảnh đổi sang 3D không bị giật. Tính theo phần của cả vòng. */
const STILL: Record<string, number> = { 'weighted-pull-up': 0.31, 'archer-pull-up': 0.42, 'passive-hang': 0, 'l-sit-dip': 0.3, 'pike-push-up': 0.3, 'ring-triceps-extension': 0.4, 'xoay-vai': 0.45, 'dang-vai': 0.45, 'day-vai': 0.05, 'skin-the-cat': 0.24, 'ring-skin-the-cat': 0.24 };
const RAD = Math.PI / 180, ease = (t: number) => t * t * (3 - 2 * t);

/** host là khung chứa, được gắn vào màn hình nào đang cần. on.lost: hệ thống thu hồi bộ nhớ đồ họa, phải dựng lại. */
export async function createStage(host: HTMLElement, on: { phase: (name: string) => void; lost: () => void }) {
  const body = await loadBody(), canvas = document.createElement('canvas');
  // Tự xin ngữ cảnh để máy không hỗ trợ thì báo một lỗi gọn, thay vì để three.js in lỗi.
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!context) throw new Error('máy không có WebGL 2');
  const R = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 30), skin = dress(body); scene.add(body); const rig = bodyRig(skin.mesh);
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
