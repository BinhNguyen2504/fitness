// Hình người dựng hoàn toàn bằng mã. Không dùng mô hình hay chuyển động của bên thứ ba.
// Đơn vị: mét. Người quay mặt về +z.
import * as THREE from 'three';

const SKIN = new THREE.Color('#b9bec7');
const SHORTS = new THREE.Color('#4a505c');
export const PRIMARY = new THREE.Color('#ff5a36');
export const SECONDARY = new THREE.Color('#ffc15e');

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (x, a, b, s) => smooth(a - s, a + s, x) * (1 - smooth(b - s, b + s, x));
const lerp = (a, b, t) => a + (b - a) * t;

// Nội suy bậc ba đơn điệu, tránh gợn giữa các tiết diện
function sample(rows, y) {
  const n = rows.length; if (y <= rows[0][0]) return rows[0]; if (y >= rows[n - 1][0]) return rows[n - 1];
  let i = 0; while (y > rows[i + 1][0]) i++;
  const h = rows[i + 1][0] - rows[i][0], t = (y - rows[i][0]) / h, out = [y];
  const slope = (a, k) => (rows[a + 1][k] - rows[a][k]) / (rows[a + 1][0] - rows[a][0]);
  const tan = (a, k) => { if (a === 0) return slope(0, k); if (a === n - 1) return slope(n - 2, k); const p = slope(a - 1, k), q = slope(a, k); return p * q <= 0 ? 0 : (2 * p * q) / (p + q); };
  for (let k = 1; k < rows[0].length; k++) {
    const a = rows[i][k], b = rows[i + 1][k], m0 = tan(i, k) * h, m1 = tan(i + 1, k) * h, t2 = t * t, t3 = t2 * t;
    out.push((2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b + (t3 - t2) * m1);
  }
  return out;
}

// rows: [y, nửa rộng, sâu trước, sâu sau]. paint(theta, y) trả về {p, s, base, bulge}; theta = 0 là phía trước (+z).
function loft(rows, { nu = 56, nv = 72, power = 2, paint = () => ({}) } = {}) {
  const y0 = rows[0][0], y1 = rows[rows.length - 1][0];
  const pos = [], off = [], on = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    const y = lerp(y0, y1, j / nv), [, w, f, b] = sample(rows, y);
    const cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * j / nv - 1), 14)));
    for (let i = 0; i <= nu; i++) {
      const th = -Math.PI + (2 * Math.PI * i) / nu, s = Math.sin(th), c = Math.cos(th);
      const r = Math.pow(Math.pow(Math.abs(s), power) + Math.pow(Math.abs(c), power), -1 / power);
      const m = paint(th, y), k = 1 + (m.bulge || 0);
      pos.push(s * r * w * k * cap, y, c * r * (c > 0 ? f : b) * k * cap);
      const base = m.base || SKIN, col = base.clone();
      off.push(col.r, col.g, col.b);
      col.lerp(SECONDARY, m.s || 0).lerp(PRIMARY, m.p || 0);
      on.push(col.r, col.g, col.b);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(on, 3));
  g.setIndex(idx); g.computeVertexNormals();
  // Nối pháp tuyến ở đường may
  const n = g.attributes.normal;
  for (let j = 0; j <= nv; j++) {
    const a = j * (nu + 1), b = a + nu;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  g.userData = { on: new Float32Array(on), off: new Float32Array(off) };
  return g;
}

export const L = { upper: 0.29, fore: 0.255, hand: 0.055, thigh: 0.43, shin: 0.42, shoulderX: 0.185, shoulderY: 0.47 };

export function createFigure() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 });
  const root = new THREE.Group(), body = new THREE.Group(), geos = [];
  const mesh = (g, parent) => { geos.push(g); const m = new THREE.Mesh(g, mat); parent.add(m); return m; };
  root.add(body);

  // Thân: xô (chính), cơ giữa lưng (hỗ trợ)
  mesh(loft([
    [-0.12, 0.10, 0.075, 0.085], [-0.05, 0.155, 0.10, 0.125], [0.03, 0.158, 0.098, 0.115], [0.13, 0.136, 0.09, 0.085],
    [0.24, 0.146, 0.10, 0.092], [0.36, 0.170, 0.118, 0.108], [0.44, 0.178, 0.104, 0.102], [0.49, 0.152, 0.072, 0.085], [0.53, 0.092, 0.056, 0.068], [0.565, 0.058, 0.052, 0.058], [0.67, 0.052, 0.05, 0.052],
  ], {
    nu: 96, nv: 128, power: 2.35, paint: (th, y) => {
      const a = Math.abs(th), up = smooth(0.06, 0.38, y);
      const lat = smooth(lerp(2.75, 1.55, up) - 0.12, lerp(2.75, 1.55, up) + 0.12, a) * (1 - smooth(lerp(3.3, 2.5, smooth(0.24, 0.42, y)) - 0.1, lerp(3.3, 2.5, smooth(0.24, 0.42, y)) + 0.1, a)) * band(y, 0.07, 0.41, 0.025);
      const mid = smooth(2.45, 2.75, a) * band(y, 0.27, 0.50, 0.025);
      const spine = a > 2.95 ? -0.05 * smooth(2.95, 3.14, a) * band(y, 0.05, 0.46, 0.05) : 0;
      const pec = 0.05 * band(a, 0.12, 1.0, 0.12) * band(y, 0.31, 0.43, 0.03);
      const abs = 0.018 * band(a, 0.06, 0.42, 0.05) * band(y, 0.04, 0.29, 0.02) * (0.6 + 0.4 * Math.cos(y * 85));
      return { p: lat, s: mid * (1 - lat), base: y < 0.035 ? SHORTS : SKIN, bulge: 0.11 * lat + 0.03 * mid + spine + pec + abs };
    },
  }), body);

  // Đầu
  const head = mesh(loft([[-0.125, 0.012, 0.03, 0.0], [-0.112, 0.036, 0.074, 0.01], [-0.085, 0.052, 0.084, 0.04], [-0.03, 0.068, 0.088, 0.082], [0.03, 0.076, 0.09, 0.1], [0.08, 0.068, 0.076, 0.09], [0.108, 0.048, 0.05, 0.062], [0.126, 0.012, 0.012, 0.016]], { nu: 48, nv: 64, paint: (th, y) => { const a = Math.abs(th); return { bulge: 0.13 * (1 - smooth(0.05, 0.22, a)) * band(y, -0.045, 0.0, 0.018) }; } }), body);
  head.position.set(0, 0.705, 0.012);

  const arms = [-1, 1].map((side) => {
    // Trong hệ trục của tay: +z là phía khuỷu nhô ra, -z là phía gập (bắp tay trước)
    const upper = mesh(loft([[-0.062, 0.018, 0.018, 0.018], [-0.045, 0.045, 0.045, 0.045], [0.0, 0.062, 0.06, 0.06], [0.07, 0.056, 0.053, 0.055], [0.16, 0.044, 0.045, 0.045], [0.25, 0.037, 0.037, 0.037], [0.30, 0.034, 0.034, 0.032]], {
      nu: 40, nv: 56, paint: (th, y) => {
        const a = Math.abs(th), bi = smooth(1.75, 2.15, a) * band(y, 0.09, 0.25, 0.022), del = band(y, -0.02, 0.085, 0.018) * smooth(0.2, 0.5, 1.6 - a);
        return { s: Math.max(bi, del * 0.9), bulge: 0.2 * bi * Math.sin(Math.PI * smooth(0.06, 0.28, y)) + 0.08 * del };
      },
    }), root);
    const fore = mesh(loft([[-0.02, 0.034, 0.033, 0.033], [0.05, 0.042, 0.039, 0.039], [0.12, 0.036, 0.034, 0.034], [0.22, 0.025, 0.021, 0.021], [0.265, 0.024, 0.02, 0.02]], {
      nu: 32, nv: 40, paint: (th, y) => { const f = smooth(1.5, 1.9, Math.abs(th)) * band(y, 0.02, 0.17, 0.02); return { s: f * 0.8, bulge: 0.08 * f }; },
    }), root);
    const hand = new THREE.Group(); root.add(hand);
    const palm = mesh(loft([[-0.045, 0.038, 0.014, 0.014], [0, 0.043, 0.016, 0.016], [0.035, 0.041, 0.013, 0.013]], { nu: 24, nv: 12, power: 3 }), hand);
    palm.position.set(0, -0.018, -0.026);
    for (let i = 0; i < 4; i++) {
      const g = new THREE.TorusGeometry(0.027, 0.0098, 10, 20, Math.PI * 1.25);
      const c = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < c.length; k += 3) SKIN.toArray(c, k);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.userData = { on: c.slice(), off: c.slice() };
      const f = mesh(g, hand); f.rotation.y = Math.PI / 2; f.rotation.x = 0; f.position.x = -0.03 + i * 0.02;
    }
    return { side, upper, fore, hand };
  });

  const legs = [-1, 1].map((side) => {
    const thigh = mesh(loft([[-0.05, 0.06, 0.06, 0.07], [0.02, 0.086, 0.085, 0.095], [0.12, 0.08, 0.082, 0.083], [0.28, 0.06, 0.063, 0.058], [0.40, 0.048, 0.05, 0.045], [0.455, 0.044, 0.047, 0.042]], { nu: 40, nv: 48, paint: (th, y) => ({ base: y < 0.2 ? SHORTS : SKIN, bulge: y < 0.2 ? 0.04 : 0 }) }), root);
    const shin = mesh(loft([[-0.03, 0.045, 0.045, 0.04], [0.04, 0.047, 0.043, 0.052], [0.12, 0.05, 0.04, 0.062], [0.26, 0.034, 0.032, 0.038], [0.37, 0.027, 0.03, 0.03], [0.42, 0.029, 0.033, 0.034]], { nu: 32, nv: 40 }), root);
    const foot = mesh(loft([[-0.06, 0.024, 0.02, 0.03], [0, 0.034, 0.028, 0.04], [0.10, 0.043, 0.02, 0.026], [0.17, 0.034, 0.012, 0.016]], { nu: 28, nv: 28 }), root);
    return { side, thigh, shin, foot };
  });

  // Dây đai tạ và tạ đơn treo phía trước
  const dark = new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.5 }), steel = new THREE.MeshStandardMaterial({ color: '#8b93a1', roughness: 0.35, metalness: 0.6 });
  const extra = [dark, steel];
  const add = (g, m, parent) => { geos.push(g); const o = new THREE.Mesh(g, m); parent.add(o); return o; };
  const belt = add(new THREE.TorusGeometry(0.152, 0.013, 12, 64), dark, body); belt.rotation.x = Math.PI / 2; belt.scale.set(1.06, 0.74, 2.6); belt.position.y = 0.055;
  const straps = [-1, 1].map(() => add(new THREE.CylinderGeometry(0.005, 0.005, 1, 8), steel, root));
  const bell = new THREE.Group(); root.add(bell);
  const bar = add(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 16), steel, bell); bar.rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => { const p = add(new THREE.CylinderGeometry(0.056, 0.056, 0.07, 6), dark, bell); p.rotation.z = Math.PI / 2; p.position.x = s * 0.09; });

  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  const place = (o, a, b, pole) => { // trục y chạy a -> b, trục z hướng theo pole
    Y.subVectors(b, a).normalize(); Z.copy(pole).addScaledVector(Y, -pole.dot(Y)).normalize(); X.crossVectors(Y, Z);
    o.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); o.position.copy(a);
  };
  const joints = { shoulders: [new THREE.Vector3(), new THREE.Vector3()], elbows: [new THREE.Vector3(), new THREE.Vector3()] };

  // k = 0: treo duỗi tay, k = 1: cằm qua xà
  function pose(k, barY, grip) {
    const e = k, lean = lerp(0.03, 0.27, smooth(0, 1, e));
    const depress = lerp(0.035, -0.012, smooth(0, 0.3, e)); // vai nhô lên khi treo, ép xuống khi bắt đầu kéo
    const shY = lerp(barY - 0.595, barY - 0.165, e), shZ = lerp(-0.015, -0.155, smooth(0, 0.75, e));
    body.rotation.x = -lean;
    const c = Math.cos(-lean), s = Math.sin(-lean), ly = L.shoulderY;
    body.position.set(0, shY - ly * c - depress * 0.6, shZ - ly * s);
    body.updateMatrixWorld();
    head.rotation.x = lerp(-0.12, 0.12, e);
    arms.forEach((A, i) => {
      const S = joints.shoulders[i].set(A.side * lerp(0.168, L.shoulderX, smooth(0, 0.35, e)), L.shoulderY + depress, 0).applyMatrix4(body.matrix);
      const G = new THREE.Vector3(A.side * grip, barY, 0), W = new THREE.Vector3(A.side * grip, barY - L.hand, -0.012);
      const D = new THREE.Vector3().subVectors(W, S), d = Math.min(D.length(), L.upper + L.fore - 0.002); D.normalize();
      const pole = new THREE.Vector3(A.side * 0.75, -0.5, lerp(0.5, 0.22, e)); pole.addScaledVector(D, -pole.dot(D)).normalize();
      const x = (L.upper ** 2 - L.fore ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L.upper ** 2 - x * x));
      const E = joints.elbows[i].copy(S).addScaledVector(D, x).addScaledVector(pole, h);
      const flex = pole.clone();
      place(A.upper, S, E, flex); place(A.fore, E, W, flex);
      A.hand.position.copy(G);
    });
    const hipL = new THREE.Vector3(), pole = new THREE.Vector3(0, 0, 1);
    let mid = new THREE.Vector3();
    legs.forEach((g) => {
      const H = hipL.set(g.side * 0.082, -0.055, 0).applyMatrix4(body.matrix).clone();
      const th = 0.10 + 0.05 * e, kn = 0.30;
      const K = H.clone().add(new THREE.Vector3(g.side * 0.03, -Math.cos(th) * L.thigh, Math.sin(th) * L.thigh));
      const F = K.clone().add(new THREE.Vector3(-g.side * 0.012, -Math.cos(kn - th) * L.shin, -Math.sin(kn - th) * L.shin));
      place(g.thigh, H, K, pole); place(g.shin, K, F, pole);
      const T = F.clone().add(new THREE.Vector3(0, -0.13, 0.075)); place(g.foot, F, T, pole);
      mid.add(K);
    });
    bell.position.set(0, body.position.y - 0.36, body.position.z + 0.19 + 0.02 * e);
    straps.forEach((o, i) => {
      const a = new THREE.Vector3((i ? 1 : -1) * 0.09, 0.05, 0.10).applyMatrix4(body.matrix), b = bell.position.clone();
      place(o, a.clone().lerp(b, 0.5), b, pole); o.scale.y = a.distanceTo(b);
    });
  }

  function setMuscles(on) {
    geos.forEach((g) => { if (!g.userData.on) return; g.attributes.color.array.set(on ? g.userData.on : g.userData.off); g.attributes.color.needsUpdate = true; });
  }
  function dispose() { geos.forEach((g) => g.dispose()); mat.dispose(); extra.forEach((m) => m.dispose()); }
  return { root, pose, setMuscles, joints, dispose };
}
