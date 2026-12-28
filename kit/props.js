// PUSTAKA BENDA "DUNIA" (low-poly, flat shading, skala sungguhan dalam METER).
// Semua dibangun dari primitif three.js: tanpa file model, tanpa unduhan. Tiap fungsi mengembalikan grup + bagian yang bisa digerakkan.
// Arah depan kendaraan = +x. Tanah di y = 0. Tanpa Math.random(): sebaran memakai hash() supaya tiap render sama.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { hash } from './lib.js';

export const WARNA = {
  oren: 0xff7a00, kuning: 0xffd400, putih: 0xf2efe8, hitam: 0x1a1a1d, abu: 0x4a4d52, abuMuda: 0x8d9096,
  tanah: 0xd9bb8c, tanahGelap: 0xa78560, dinding: 0xb8996d, jalan: 0x6f6a66, rumput: 0x86b560, daun: 0x5aa05a, batang: 0x7a5232,
  kulit: 0xd9a37a, kaca: 0x1d2a38, bukit: 0x9a8aa0,
};

export const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, flatShading: true, ...o });
export function mesh(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], sh = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const grup = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent && parent.add(g); return g; };
const poli = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
const ngon = (r, n, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r]);

// ---------- langit: bola gradien yang ikut kamera (tanpa paralaks) ----------
export function langit(parent, [atas, tengah, bawah]) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(atas) }, b: { value: new THREE.Color(tengah) }, c: { value: new THREE.Color(bawah) } },
    vertexShader: 'varying float vy; void main(){ vy = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 a,b,c; varying float vy; void main(){ vec3 col = vy < 0.22 ? mix(c, b, smoothstep(-0.02, 0.22, vy)) : mix(b, a, smoothstep(0.22, 0.8, vy)); gl_FragColor = vec4(col, 1.0);\n#include <colorspace_fragment>\n }',
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), mat); s.name = 'langit'; s.frustumCulled = false; s.renderOrder = -10; parent.add(s); return s;
}

// ---------- tanah dengan lubang tambang berundak (pit) ----------
export function tanahPit(parent, { pusat = [0, -70], radius = 44, bench = 7, tinggi = 3.4, lebar = 5.5, warna = WARNA.tanah } = {}) {
  const g = grup(parent), [cx, cz] = pusat, seg = 14;
  const shape = poli(ngon(700, 16)); shape.holes.push(poli(ngon(radius - 1, seg, cx, -cz)));   // sumbu y bentuk = -z dunia
  const gnd = new THREE.Mesh(new THREE.ShapeGeometry(shape), M(warna)); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; g.add(gnd);
  for (let i = 0; i < bench; i++) {
    const r0 = radius - i * lebar, r1 = r0 - 4.0, y0 = -i * tinggi, y1 = -(i + 1) * tinggi;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, tinggi, seg, 1, true), M(i % 2 ? WARNA.dinding : WARNA.tanahGelap, { side: THREE.DoubleSide }));
    wall.position.set(cx, (y0 + y1) / 2, cz); wall.receiveShadow = wall.castShadow = true; g.add(wall);
    const ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(0.01, r0 - lebar), r1, seg), M(i % 2 ? WARNA.tanah : 0xd7b988));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, y1 + 0.02, cz); ring.receiveShadow = true; g.add(ring);
  }
  return g;
}

export function bukitJauh(parent, { warna = WARNA.bukit, jarak = 420, jumlah = 22, tinggi = 38 } = {}) {
  const g = grup(parent);
  for (let i = 0; i < jumlah; i++) {
    const a = (i / jumlah) * Math.PI * 2 + hash(i) * 0.25, r = jarak + hash(i + 9) * 140, s = 38 + hash(i + 3) * 55;
    const m = mesh(g, new THREE.IcosahedronGeometry(1, 1), M(i % 3 ? warna : 0xa9988f), [Math.cos(a) * r, -4, Math.sin(a) * r], [0, hash(i) * 6, 0], false);
    m.scale.set(s * 1.6, tinggi * (0.45 + hash(i + 5) * 0.9), s * 1.1);
  }
  return g;
}

export function awan(parent, [x, y, z], skala = 1) {
  const g = grup(parent, x, y, z), w = M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.55 });
  [[0, 0, 0, 7], [7, -1, 1, 5.5], [-7, -1.5, 0, 5], [3, 3, -1, 5], [-3, 2.5, 2, 4.2]].forEach(([a, b, c, r]) => { const m = mesh(g, new THREE.IcosahedronGeometry(r, 1), w, [a, b, c], [0, 0, 0], false); m.scale.y = 0.65; });
  g.scale.setScalar(skala); return g;
}

export function pohon(parent, [x, z], s = 1) {
  const g = grup(parent, x, 0, z);
  mesh(g, new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 2.2 * s, 6), M(WARNA.batang), [0, 1.1 * s, 0]);
  const d = M(WARNA.daun); mesh(g, new THREE.IcosahedronGeometry(1.7 * s, 0), d, [0, 3.2 * s, 0]); mesh(g, new THREE.IcosahedronGeometry(1.2 * s, 0), d, [0.5 * s, 4.4 * s, 0.2 * s]);
  return g;
}
export function hutan(parent, kotak, jumlah, mulai = 100) {   // kotak = [x0, z0, x1, z1]
  const [x0, z0, x1, z1] = kotak;
  for (let i = 0; i < jumlah; i++) pohon(parent, [x0 + hash(mulai + i) * (x1 - x0), z0 + hash(mulai + i + 500) * (z1 - z0)], 0.8 + hash(mulai + i + 900) * 0.9);
}

// ---------- permukaan tanah: bercak datar + batu + semak (tekstur low-poly, sebaran dari hash) ----------
export function permukaan(parent, [x0, z0, x1, z1], { bercak = 50, batu = 60, semak = 20, mulai = 300 } = {}) {
  const g = grup(parent), at = (i, a, b) => a + hash(mulai + i) * (b - a);
  const warna = [0xcdae7e, 0xe3c797, 0xbf9f6f, 0xd2b283];
  for (let i = 0; i < bercak; i++) {
    const r = 3 + hash(mulai + i + 1000) * 9, m = new THREE.Mesh(new THREE.CircleGeometry(r, 5 + (i % 3)), M(warna[i % 4], { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.set(-Math.PI / 2, 0, hash(mulai + i + 2000) * 6); m.position.set(at(i, x0, x1), 0.02, at(i + 3000, z0, z1)); m.receiveShadow = true; g.add(m);
  }
  const bt = [M(0x9c8366), M(0xb39a78), M(0x877056)];
  for (let i = 0; i < batu; i++) { const s = 0.3 + hash(mulai + i + 4000) ** 2 * 1.6, m = mesh(g, new THREE.IcosahedronGeometry(s, 0), bt[i % 3], [at(i + 5000, x0, x1), s * 0.35, at(i + 6000, z0, z1)], [hash(i) * 3, hash(i + 1) * 3, 0]); m.scale.y = 0.65; }
  for (let i = 0; i < semak; i++) { const s = 0.5 + hash(mulai + i + 7000) * 0.6; mesh(g, new THREE.IcosahedronGeometry(s, 0), M(i % 2 ? 0x7da24f : 0x5f8f4a), [at(i + 8000, x0, x1), s * 0.5, at(i + 9000, z0, z1)]); }
  return g;
}

// ---------- jalan tambang (sumbu x, lebar = lebar meter, tengah di z = 0) ----------
export function jalan(parent, { panjang = 260, lebar = 18, garisTengah = true } = {}) {
  const g = grup(parent);
  mesh(g, box(panjang, 0.06, lebar + 5), M(0xb09878), [0, 0.03, 0], [0, 0, 0], false);
  mesh(g, box(panjang, 0.08, lebar), M(WARNA.jalan), [0, 0.06, 0], [0, 0, 0], false);
  if (garisTengah) for (let x = -panjang / 2 + 3; x < panjang / 2; x += 8) mesh(g, box(3.5, 0.1, 0.28), M(WARNA.putih), [x, 0.1, 0], [0, 0, 0], false);
  for (const z of [-lebar / 2 + 0.5, lebar / 2 - 0.5]) mesh(g, box(panjang, 0.1, 0.18), M(WARNA.kuning), [0, 0.1, z], [0, 0, 0], false);
  return g;
}

// ---------- tanggul pengaman (windrow): deretan batu low-poly sepanjang x ----------
export function tanggul(parent, { z = -10.5, x0 = -60, x1 = 60, tinggi = 1.6 } = {}) {
  const g = grup(parent, 0, 0, z), m = M(0x9a8465);
  for (let x = x0, i = 0; x < x1; x += 2.1, i++) {
    const r = mesh(g, new THREE.IcosahedronGeometry(1, 0), m, [x, tinggi * 0.35, (hash(i) - 0.5) * 0.5], [hash(i + 1) * 3, hash(i + 2) * 3, hash(i + 3) * 3]);
    r.scale.set(1.7 + hash(i + 4) * 0.4, tinggi * 0.95, 1.9 + hash(i + 5) * 0.5);
  }
  return g;
}

export function kerucut(parent, [x, z]) {
  const g = grup(parent, x, 0, z);
  mesh(g, box(0.7, 0.06, 0.7), M(WARNA.hitam), [0, 0.03, 0]); mesh(g, new THREE.ConeGeometry(0.28, 0.85, 10), M(0xff5a00), [0, 0.5, 0]);
  mesh(g, new THREE.CylinderGeometry(0.17, 0.2, 0.14, 10), M(WARNA.putih), [0, 0.52, 0]); return g;
}

// ---------- dump truck (depan = +x). Roda 1.6 m, bak berporos di belakang ----------
export function truk(parent, { warna = WARNA.oren } = {}) {
  const g = grup(parent), body = grup(g), R = 1.6;
  const oren = M(warna), abu = M(WARNA.abu), kaca = M(WARNA.kaca, { roughness: 0.3 });
  mesh(body, box(9.4, 0.9, 3.4), abu, [0, 2.05, 0]);                                   // sasis
  mesh(body, box(2.6, 1.5, 3.2), oren, [3.6, 3.1, 0]);                                 // kap mesin
  mesh(body, box(2.3, 1.8, 2.8), oren, [2.9, 4.15, 0]);                                // kabin
  mesh(body, box(0.06, 1.0, 2.3), kaca, [4.07, 4.35, 0]);                              // kaca depan
  for (const s of [-1, 1]) mesh(body, box(1.5, 0.9, 0.06), kaca, [2.9, 4.4, s * 1.42]);   // kaca samping
  mesh(body, box(0.5, 0.5, 3.6), M(WARNA.kuning), [4.95, 2.1, 0]);                    // bumper
  mesh(body, box(3.6, 0.3, 4.3), oren, [3.0, 5.4, 0]);                                // pelindung kabin
  for (const s of [-1, 1]) mesh(body, box(0.35, 0.22, 0.5), M(WARNA.kuning, { emissive: 0xffd400, emissiveIntensity: 0.4 }), [4.35, 3.55, s * 1.1]);
  const bak = grup(body, -4.6, 2.5, 0);                                                // poros bak (belakang bawah)
  const prof = new THREE.ExtrudeGeometry(poli([[0, 0], [8.0, 0], [8.6, 2.5], [0, 1.9]]), { depth: 4.2, bevelEnabled: false }); prof.translate(0, 0, -2.1);
  mesh(bak, prof, oren);
  mesh(bak, box(8.2, 0.14, 0.1), M(WARNA.kuning), [4.0, 1.0, 2.14], [0, 0, 0.04], false); mesh(bak, box(8.2, 0.14, 0.1), M(WARNA.kuning), [4.0, 1.0, -2.14], [0, 0, 0.04], false);
  const roda = [];
  for (const [x, z] of [[3.3, 1.95], [3.3, -1.95], [-2.6, 1.95], [-2.6, -1.95]]) {
    const w = grup(g, x, R, z), t = new THREE.CylinderGeometry(R, R, 1.1, 18); t.rotateX(Math.PI / 2);
    mesh(w, t, M(0x16161a)); const h = new THREE.CylinderGeometry(0.75, 0.75, 1.16, 10); h.rotateX(Math.PI / 2); mesh(w, h, M(WARNA.kuning));
    for (const a of [0, Math.PI / 2]) mesh(w, box(0.2, 2.5, 1.2), M(WARNA.hitam), [0, 0, 0], [0, 0, a], false);   // jari: putaran terlihat
    roda.push(w);
  }
  return { grup: g, body, bak, roda, R, lebar: 4.4 };
}
// maju sejauh jarak (m) sepanjang x: panggil tiap frame dengan posisi x terkini
export const putarRoda = (t, jarak) => t.roda.forEach((w) => { w.rotation.z = -jarak / t.R; });

// ---------- ekskavator (depan = +x). Bagian gerak: swing, boom, arm, bucket (rotation.z / rotation.y) ----------
export function ekskavator(parent) {
  const g = grup(parent), kuning = M(WARNA.kuning), abu = M(0x2b2c30);
  for (const s of [-1, 1]) { mesh(g, box(6.2, 1.2, 1.3), abu, [0, 0.6, s * 1.7]); mesh(g, box(6.4, 0.14, 1.4), M(0x3a3b40), [0, 1.22, s * 1.7], [0, 0, 0], false); }
  mesh(g, box(3.2, 0.5, 2.4), abu, [0, 1.2, 0]);
  const swing = grup(g, 0, 1.45, 0);
  mesh(swing, box(4.2, 1.4, 3.1), kuning, [0, 0.7, 0]); mesh(swing, box(1.4, 1.5, 3.1), kuning, [-2.5, 0.75, 0]);
  mesh(swing, box(1.9, 1.7, 1.6), kuning, [0.9, 2.1, 0.7]); mesh(swing, box(0.06, 1.1, 1.3), M(WARNA.kaca, { roughness: 0.3 }), [1.87, 2.2, 0.7]);
  const boom = grup(swing, 1.7, 1.1, 0);
  mesh(boom, box(5.6, 0.7, 0.7), kuning, [2.8, 0, 0]);
  const arm = grup(boom, 5.6, 0, 0); mesh(arm, box(3.6, 0.5, 0.5), kuning, [1.7, 0, 0]);
  const bucket = grup(arm, 3.5, 0, 0);
  const prof = new THREE.ExtrudeGeometry(poli([[0, 0], [1.5, -0.2], [1.2, -1.5], [0.1, -1.1]]), { depth: 1.7, bevelEnabled: false }); prof.translate(0, 0, -0.85);
  mesh(bucket, prof, M(0x55575c));
  boom.rotation.z = 0.5; arm.rotation.z = -0.9; bucket.rotation.z = -0.6;
  return { grup: g, swing, boom, arm, bucket };
}

// ---------- pekerja ber-APD (tinggi 1,75 m, menghadap +x) ----------
export function pekerja(parent) {
  const g = grup(parent), oren = M(WARNA.oren), reflek = M(WARNA.kuning, { emissive: 0xffd400, emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) mesh(g, box(0.24, 0.86, 0.26), M(0x24344a), [0, 0.43, s * 0.14]);
  mesh(g, box(0.34, 0.66, 0.54), oren, [0, 1.18, 0]);
  for (const y of [1.08, 1.26]) mesh(g, box(0.36, 0.07, 0.56), reflek, [0, y, 0], [0, 0, 0], false);
  mesh(g, new THREE.IcosahedronGeometry(0.15, 1), M(WARNA.kulit), [0, 1.65, 0]);
  const h = new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2); mesh(g, h, M(WARNA.kuning), [0, 1.67, 0]); mesh(g, box(0.34, 0.03, 0.34), M(WARNA.kuning), [0.04, 1.68, 0], [0, 0, 0], false);
  const lengan = [-1, 1].map((s) => { const a = grup(g, 0, 1.46, s * 0.33); mesh(a, box(0.13, 0.62, 0.13), oren, [0, -0.28, 0]); mesh(a, box(0.12, 0.12, 0.12), M(0x333333), [0, -0.62, 0]); return a; });
  return { grup: g, lengan, tinggi: 1.78 };
}

// ---------- hujan batu kecil untuk adegan muat/buang (posisi = fungsi waktu, tanpa fisika berkeadaan) ----------
export function batuJatuh(parent, jumlah = 18, warna = 0x6a5546) {
  const g = grup(parent), m = M(warna), batu = [];
  for (let i = 0; i < jumlah; i++) { const b = mesh(g, new THREE.IcosahedronGeometry(0.25 + hash(i) * 0.35, 0), m); b.visible = false; batu.push(b); }
  return {
    grup: g,
    // pangkal: titik tumpah; t = detik sejak mulai tumpah. Tiap batu punya jeda & arah sendiri (hash).
    atur(pangkal, t, arah = [-1, 0, 0], g0 = 9.8, tanah = 0.2) {
      batu.forEach((b, i) => {
        const tt = t - i * 0.05, ok = tt > 0; b.visible = ok; if (!ok) return;
        const v = 2 + hash(i + 40) * 3, y = pangkal[1] - 0.5 * g0 * tt * tt;
        b.position.set(pangkal[0] + arah[0] * v * tt + (hash(i + 7) - 0.5) * 0.6, Math.max(tanah, y), pangkal[2] + (hash(i + 21) - 0.5) * 2.4);
        b.rotation.set(tt * (2 + hash(i)), tt * 3, 0);
      });
    },
  };
}

// ---------- model .glb dari luar (CC0/CC-BY: Kenney, Quaternius, Poly Pizza, dll.) ----------
// Pakai di tingkat atas file film (top-level await), SEBELUM film(...):
//   const modelTruk = await muatGLB('models/truk.glb', { tinggi: 5.5 });      // tinggi dalam meter (diskalakan otomatis)
//   ... di bangun(S): const t = modelTruk.clone(); S.grup.add(t); t.position.set(0, 0, 3);
// Model diberi bayangan; pusatnya dipindah ke tengah alas (y = 0 di dasar). Hash/Math.random tak dipakai. Sebut kredit CC-BY di caption.
export async function muatGLB(url, { tinggi = null, putarY = 0 } = {}) {
  const gltf = await new GLTFLoader().loadAsync(url), root = new THREE.Group(), m = gltf.scene;
  m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material && 'roughness' in o.material) { o.material.roughness = 1; o.material.metalness = 0; } } });
  const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(new THREE.Vector3());
  if (tinggi) m.scale.multiplyScalar(tinggi / (bb.max.y - bb.min.y));
  const bb2 = new THREE.Box3().setFromObject(m); m.position.set(-(bb2.min.x + bb2.max.x) / 2, -bb2.min.y, -(bb2.min.z + bb2.max.z) / 2);
  root.add(m); root.rotation.y = putarY; return root;
}
