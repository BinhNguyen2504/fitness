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
  let info; function draw() {
    if (!st.alive) return; const [i, u] = phase(), [a, b] = move.track[i], x = a + (b - a) * (move.swing ? .5 - .5 * Math.cos(u * Math.PI * 2) : ease(u)), k = Math.min(move.keys.length - 2, Math.max(0, Math.floor(x))); info = rig.apply(mix(move.keys[k], move.keys[k + 1], x - k));
    if (kit) { const p = rig.pos('l5'); kit.position.set(p.x, p.y - .0, p.z + .012); }
    R.render(scene, cam); const w = host.clientWidth, h = host.clientHeight;
    move.care.forEach((n, q) => { v.copy(rig.pos(n)).project(cam); marks[q].style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; marks[q].hidden = !st.care; }); onFrame?.(i, (st.t % total) / total);
  }
  const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); home(); }); ro.observe(host);
  let last = 0; const loop = (n) => { if (!st.alive) return; requestAnimationFrame(loop); const dt = Math.min(.1, (n - last) / 1000); last = n; if (st.playing && !document.hidden) { st.t = (st.t + dt * st.speed) % total; draw(); } }; requestAnimationFrame(loop);
  ctl.addEventListener('change', () => { if (!st.playing) draw(); });
  return { st, home, draw, rig, info: () => info, canvas: R.domElement, seek(f) { st.playing = false; st.t = f * total * .9999; draw(); }, set(o) { Object.assign(st, o); look.paint(move.prime, move.assist, st.muscles); draw(); },
    turn(yaw) { const s = move.view.yaw; move.view.yaw = yaw; home(); move.view.yaw = s; },
    dispose() { st.alive = false; ro.disconnect(); ctl.dispose(); own.forEach((o) => o.dispose()); look.dispose(); marks.forEach((m) => m.remove()); R.dispose(); R.forceContextLoss(); R.domElement.remove(); } };
}
