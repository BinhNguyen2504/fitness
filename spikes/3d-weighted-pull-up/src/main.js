import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createFigure } from './figure.js';

const t0 = performance.now(), $ = (id) => document.getElementById(id);
const BAR = 2.25, GRIP = 0.30, CENTER = new THREE.Vector3(0, 1.5, -0.04);
const VIEWS = { back: [1.3, 0.4, -3.35], front: [0.7, 0.15, 3.55], side: [3.6, 0.15, -0.1] };
// Nhịp minh họa, không phải hướng dẫn tốc độ tập
const PHASES = [['Treo, ép vai xuống', 0.7], ['Kéo lên', 1.3], ['Cằm qua xà', 0.5], ['Hạ có kiểm soát', 2.0]];
const TOTAL = PHASES.reduce((s, p) => s + p[1], 0);
const ease = (t) => t * t * (3 - 2 * t);
const state = { t: 0, playing: !matchMedia('(prefers-reduced-motion: reduce)').matches, speed: 1, muscles: true, risk: true };

function at(t) {
  let i = 0, r = t;
  while (i < 3 && r >= PHASES[i][1]) r -= PHASES[i++][1];
  const u = Math.min(1, r / PHASES[i][1]);
  return { i, k: [0, ease(u), 1, 1 - ease(u)][i] };
}

function createScene(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  host.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20);
  scene.add(new THREE.HemisphereLight('#ffffff', '#3b4252', 1.5));
  for (const [x, y, z, i] of [[2.5, 4, 3, 2.2], [-3, 3, -3, 2.4], [2, 1, -3, 0.9]]) { const l = new THREE.DirectionalLight('#ffffff', i); l.position.set(x, y, z); scene.add(l); }
  const steel = new THREE.MeshStandardMaterial({ color: '#9aa3b2', metalness: 0.7, roughness: 0.3 });
  const barG = new THREE.CylinderGeometry(0.016, 0.016, 1.5, 24), bar = new THREE.Mesh(barG, steel);
  bar.rotation.z = Math.PI / 2; bar.position.y = BAR; scene.add(bar);
  const fig = createFigure(); scene.add(fig.root);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false; controls.enableDamping = true; controls.minDistance = 1.5; controls.maxDistance = 5;
  controls.minPolarAngle = 0.5; controls.maxPolarAngle = 2.3;
  const markers = [...document.querySelectorAll('.risk')], v = new THREE.Vector3();

  function view(name) {
    const w = host.clientWidth / host.clientHeight, d = Math.max(1, 0.78 / w);
    controls.enableDamping = false; controls.update(); controls.enableDamping = true; // xả quán tính còn dư trước khi đặt góc
    controls.target.copy(CENTER); camera.position.set(...VIEWS[name]).multiplyScalar(d).add(CENTER); controls.maxDistance = 5 * d;
    controls.update();
  }
  function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(host); resize(); view('back');
  function render() {
    const { k } = at(state.t); fig.pose(k, BAR, GRIP); controls.update(); renderer.render(scene, camera);
    [...fig.joints.shoulders, ...fig.joints.elbows].forEach((p, i) => {
      v.copy(p).project(camera); const m = markers[i];
      m.style.transform = `translate(${((v.x + 1) / 2) * host.clientWidth}px,${((1 - v.y) / 2) * host.clientHeight}px) translate(-50%,-50%)`;
    });
  }
  function dispose() { ro.disconnect(); controls.dispose(); fig.dispose(); barG.dispose(); steel.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
  return { render, view, dispose, fig, camera };
}

const host = $('stage'); let s;
try { s = createScene(host); } catch (e) { fail(); throw e; }
function fail() { document.body.classList.add('no3d'); }
host.addEventListener('webglcontextlost', (e) => { if (!busy) { e.preventDefault(); fail(); } }, true);

const slider = $('scrub'), phase = $('phase');
let last = performance.now(), frames = 0, mark = last, first = true, busy = false;
function sync() {
  slider.value = Math.round((state.t / TOTAL) * 1000); phase.textContent = PHASES[at(state.t).i][0];
  $('play').textContent = state.playing ? 'Tạm dừng' : 'Phát';
}
function loop(now) {
  requestAnimationFrame(loop); if (busy) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (state.playing) state.t = (state.t + dt * state.speed) % TOTAL;
  sync(); s.render();
  if (first) { first = false; $('load').textContent = Math.round(performance.now() - t0) + ' ms'; }
  if (++frames && now - mark > 1000) { $('fps').textContent = Math.round((frames * 1000) / (now - mark)); frames = 0; mark = now; }
}
requestAnimationFrame(loop);

$('play').onclick = () => { state.playing = !state.playing; sync(); };
$('again').onclick = () => { state.t = 0; state.playing = true; sync(); };
$('reset').onclick = () => { s.view('back'); press('views', 'back'); };
$('slow').onclick = (e) => { state.speed = state.speed === 1 ? 0.5 : 1; e.currentTarget.setAttribute('aria-pressed', state.speed !== 1); };
slider.oninput = () => { state.playing = false; state.t = Math.min(TOTAL - 0.001, (slider.value / 1000) * TOTAL); sync(); };
const press = (id, val) => $(id).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === val));
$('views').onclick = (e) => { const v = e.target.dataset.v; if (v) { s.view(v); press('views', v); } };
const applyFlags = () => { s.fig.setMuscles(state.muscles); document.body.classList.toggle('norisk', !state.risk); };
$('muscles').onchange = (e) => { state.muscles = e.target.checked; applyFlags(); };
$('risk').onchange = (e) => { state.risk = e.target.checked; applyFlags(); };
$('cycle').onclick = async (e) => {
  const b = e.currentTarget, times = []; b.disabled = true; busy = true;
  for (let i = 1; i <= 10; i++) {
    s.dispose(); await new Promise((r) => setTimeout(r, 60));
    const a = performance.now();
    try { s = createScene(host); applyFlags(); s.render(); } catch { fail(); $('cycles').textContent = `lỗi ở lần ${i}`; return; }
    times.push(performance.now() - a); $('cycles').textContent = `${i}/10`; await new Promise((r) => setTimeout(r, 60));
  }
  busy = false; b.disabled = false; press('views', 'back');
  $('cycles').textContent = `đạt 10/10, lâu nhất ${Math.round(Math.max(...times))} ms`;
};
window.__spike = { state, set: (t) => { state.playing = false; state.t = t * TOTAL; }, view: (n) => s.view(n), cam: () => s.camera.position.toArray().map((v) => +v.toFixed(3)) };
