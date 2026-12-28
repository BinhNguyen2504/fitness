// Sân khấu 3D: một động tác, xoay bằng chạm, phát, tua, tô cơ, đánh dấu vùng cần cẩn thận.
import * as THREE from 'three'; import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadBody, dress } from './body.js'; import { createRig, mix } from './rig.js'; import { clone } from 'three/addons/utils/SkeletonUtils.js';
const ease = (t) => t * t * (3 - 2 * t);
export async function createStage(host, move, { url = 'body-lite.glb', playing = true, interactive = true, onFrame } = {}) {
  const gltf = await loadBody(url), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 30);
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.NeutralToneMapping; host.prepend(R.domElement);
  const body = clone(gltf.scene), look = dress({ scene: body }); scene.add(body); const rig = createRig(look.mesh); look.paint(move.prime, move.assist);
  scene.add(new THREE.HemisphereLight('#ffffff', '#30333d', 1.5));
  for (const [x, y, z, i] of [[-2.5, 4, -3, 2.6], [3, 3, 3, 2.4], [3, 1.5, -3, 1.1]]) { const l = new THREE.DirectionalLight('#ffffff', i); l.position.set(x, y, z); scene.add(l); }
  const own = [], steel = new THREE.MeshStandardMaterial({ color: '#c9ccd3', roughness: .35, metalness: .3 }), dark = new THREE.MeshStandardMaterial({ color: '#3a3d46', roughness: .7 }); own.push(steel, dark);
  const mesh = (g, m, p = scene) => { own.push(g); const o = new THREE.Mesh(g, m); p.add(o); return o; };
  if (move.bar) { const b = mesh(new THREE.CylinderGeometry(.015, .015, 1.7, 24), steel); b.rotation.z = Math.PI / 2; b.position.y = move.bar; }
  if (move.bars) for (const x of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(.018, .018, .95, 20), steel); b.rotation.x = Math.PI / 2; b.position.set(x * .28, move.bars, .02); for (const z of [-.4, .44]) { const l = mesh(new THREE.CylinderGeometry(.014, .014, move.bars, 14), dark); l.position.set(x * .28, move.bars / 2, z); } }
  if (move.floor || move.bars) { const f = mesh(new THREE.RingGeometry(1.02, 1.03, 72), dark); f.rotation.x = -Math.PI / 2; f.position.z = -.1; }
  const rings = []; if (move.rings) for (const x of [-1, 1]) { const g = new THREE.Group(); scene.add(g); const t = mesh(new THREE.TorusGeometry(.1, .014, 12, 40), steel, g); t.position.y = .1; const l = mesh(new THREE.CylinderGeometry(.007, .007, 1, 8), dark, g); rings.push([x, g, l]); }
  let kit; if (move.belt) { // đai, dây và tạ đơn
    kit = new THREE.Group(); scene.add(kit); const belt = mesh(new THREE.TorusGeometry(.158, .016, 10, 48), dark, kit); belt.scale.set(1.04, .86, 2.1); belt.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(.0045, .0045, .43, 8), steel, kit); c.position.set(s * .055, -.215, .09); c.rotation.z = -s * .25; }
    const db = new THREE.Group(); db.position.set(0, -.43, .09); kit.add(db); const h = mesh(new THREE.CylinderGeometry(.014, .014, .2, 16), steel, db); h.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(.068, .068, .07, 6), dark, db); w.rotation.z = Math.PI / 2; w.position.x = s * .11; }
  }
  const total = move.phases.reduce((a, p) => a + p[1], 0), st = { t: 0, playing, speed: 1, care: true, muscles: true, alive: true }, v = new THREE.Vector3();
  const marks = move.care.map(() => { const d = document.createElement('div'); d.className = 'care-mark'; host.append(d); return d; });
  const ctl = new OrbitControls(cam, R.domElement); ctl.enablePan = false; ctl.enabled = interactive; ctl.enableDamping = false; ctl.minPolarAngle = .35; ctl.maxPolarAngle = 2.5;
  function home() { const w = host.clientWidth / Math.max(1, host.clientHeight), k = Math.max(1, (move.view.wide || .62) / w), a = move.view.yaw * Math.PI / 180, p = move.view.pitch * Math.PI / 180, d = move.view.dist * k;
    ctl.target.set(0, move.view.y, 0); cam.position.set(Math.sin(a) * Math.cos(p) * d, move.view.y + Math.sin(p) * d, Math.cos(a) * Math.cos(p) * d); ctl.minDistance = d * .45; ctl.maxDistance = d * 1.4; ctl.update(); draw(); }
  function phase() { let i = 0, r = st.t % total; while (i < move.phases.length - 1 && r >= move.phases[i][1]) r -= move.phases[i++][1]; return [i, Math.min(1, r / move.phases[i][1])]; }
  // Khớp nằm sau thân thì không khoanh, để vòng không rơi vào giữa lưng. Thân xấp xỉ bằng ống quanh cột sống.
  const seg = new THREE.Line3(), hit = new THREE.Vector3(), near = new THREE.Vector3();
  const behind = (p) => { for (let i = 1; i < 12; i++) { hit.lerpVectors(p, cam.position, i * .035); seg.closestPointToPoint(hit, true, near); if (hit.distanceTo(near) < .1) return true; } return false; };
  let info, info_pose; function draw() {
    if (!st.alive) return; const [i, u] = phase(), [a, b] = move.track[i], x = a + (b - a) * (move.swing ? .5 - .5 * Math.cos(u * Math.PI * 2) : ease(u)), k = Math.min(move.keys.length - 2, Math.max(0, Math.floor(x))); info_pose = mix(move.keys[k], move.keys[k + 1], x - k); info = rig.apply(info_pose);
    for (const [x, g, l] of rings) { const h = info_pose.arms.hand, from = v.set(h[0] * x, h[1], h[2]).clone(), to = new THREE.Vector3(h[0] * x, move.rings[1], move.rings[2]), d = to.clone().sub(from), n = d.length(); g.position.copy(from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); l.scale.y = n - .2; l.position.y = .2 + (n - .2) / 2; }
    if (kit) { const p = rig.pos('l5'); kit.position.set(p.x, p.y - .0, p.z + .012); }
    R.render(scene, cam); seg.set(rig.pos('l3'), rig.pos('t4')); const w = host.clientWidth, h = host.clientHeight;
    move.care.forEach((n, q) => { v.copy(rig.pos(n)).project(cam); marks[q].style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; marks[q].hidden = !st.care || behind(rig.pos(n)); }); onFrame?.(i, (st.t % total) / total);
  }
  const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); home(); }); ro.observe(host);
  let last = 0; const loop = (n) => { if (!st.alive) return; requestAnimationFrame(loop); const dt = Math.min(.1, (n - last) / 1000); last = n; if (st.playing && !document.hidden) { st.t = (st.t + dt * st.speed) % total; draw(); } }; requestAnimationFrame(loop);
  ctl.addEventListener('change', () => { if (!st.playing) draw(); });
  return { st, home, draw, camPos: () => cam.position.toArray(), rig, info: () => info, canvas: R.domElement, seek(f) { st.playing = false; st.t = f * total * .9999; draw(); }, set(o) { Object.assign(st, o); look.paint(move.prime, move.assist, st.muscles); draw(); },
    turn(yaw) { const s = move.view.yaw; move.view.yaw = yaw; home(); move.view.yaw = s; },
    dispose() { st.alive = false; ro.disconnect(); ctl.dispose(); own.forEach((o) => o.dispose()); look.dispose(); marks.forEach((m) => m.remove()); R.dispose(); R.forceContextLoss(); R.domElement.remove(); } };
}
