// Nabi Yusuf Part 31 — Mimpi Raja Mesir (diorama cutout, faceless glowing silhouettes).
// Render hanya lewat GitHub Actions (testis12/reporender0001). Tanpa logo, tanpa CTA subscribe.
// Semua gerak = fungsi lt deterministik. Allah tidak digambarkan; cahaya emas dari atas saja.
import { film, THREE, clamp, lerp, seg, smooth, easeOut, backOut, spring, hash } from './dunia.js';
import { M, mesh } from './props.js';

const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const HITAM = 0x1c1a17, EMAS = 0xd9a441, EMAS_TERANG = 0xf2c14e, TOSCA = 0x2e8f86, TOSCA_MUDA = 0x7fd1c0;
const grup = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent && parent.add(g); return g; };
const kotak = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const FONT = (px, berat = 800) => `${berat} ${px}px Montserrat, Inter, sans-serif`;

function tekstur(w, h, gambar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function bidang(parent, w, h, tex, pos, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.set(...pos); m.rotation.set(...rot); parent.add(m); return m;
}
// kartu teks terbaca (banner/papan): baris pendek saja supaya muat
function kartu(parent, baris, { w = 2.6, h = 1.0, bg = '#274156', fg = '#ffffff', aksen = '#ffd400', pos = [0, 2.6, -1.9], px = 64 } = {}) {
  const tex = tekstur(768, Math.round(768 * h / w), (c, cw, ch) => {
    c.fillStyle = bg; c.fillRect(0, 0, cw, ch);
    c.fillStyle = aksen; c.fillRect(0, ch - 16, cw, 16); c.fillRect(0, 0, cw, 10);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    baris.forEach((b, i) => {
      c.fillStyle = i === 0 ? fg : aksen;
      let ukuran = i === 0 ? px : Math.round(px * 0.72);   // auto-fit: teks kartu tidak boleh melewati lebar kartu
      c.font = FONT(ukuran);
      const lebar = c.measureText(b).width;
      if (lebar > cw * 0.92) { ukuran = Math.floor(ukuran * cw * 0.92 / lebar); c.font = FONT(ukuran); }
      c.fillText(b, cw / 2, ch * (baris.length === 1 ? 0.5 : 0.32 + i * 0.36));
    });
  });
  return bidang(parent, w, h, tex, pos);
}
// bentuk datar cutout + outline hitam di belakang
function datar(parent, geo, warna, x, y, z, skalaOutline = 1.08, opacity = 1) {
  const o = new THREE.Mesh(geo, basic(HITAM, { transparent: opacity < 1, opacity }));
  o.position.set(x, y, z - 0.012); o.scale.setScalar(skalaOutline); parent.add(o);
  const m = new THREE.Mesh(geo, basic(warna, { transparent: opacity < 1, opacity }));
  m.position.set(x, y, z); m.castShadow = true; parent.add(m);
  return { m, o };
}
function bentuk(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ShapeGeometry(s); }

// ---------- tokoh faceless: jubah panjang, kepala bercahaya tanpa wajah ----------
function tokoh(parent, { jubah = 0x8a6a45, aksen = EMAS, penutup = 'turban', warnaPenutup = 0xf2ead8, glow = 0xffe9b0, halo = false, hijab = null } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), basic(0x000000, { transparent: true, opacity: 0.20 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1, 0.45, 1); g.add(blob);
  // jubah panjang trapesium sampai mata kaki
  datar(g, bentuk([[-0.30, 0], [0.30, 0], [0.42, -1.28], [-0.42, -1.28]]), jubah, 0, 1.34, 0, 1.05);
  datar(g, kotak(0.86, 0.10, 0.02), aksen, 0, 0.16, 0.012, 1.06);            // lis bawah jubah
  for (const s of [-1, 1]) {                                                 // lis tepi jubah mengikuti trapesium (bukan garis tengah: tidak membentuk salib)
    const lis = datar(g, kotak(0.07, 1.20, 0.02), aksen, s * 0.32, 0.72, 0.014, 1.10);
    lis.m.rotation.z = s * 0.09; lis.o.rotation.z = s * 0.09;
  }
  datar(g, kotak(0.52, 0.09, 0.02), aksen, 0, 1.30, 0.014, 1.08);            // lis kerah
  datar(g, kotak(0.62, 0.09, 0.02), aksen, 0, 1.02, 0.016, 1.08);            // ikat pinggang
  for (const s of [-1, 1]) datar(g, kotak(0.24, 0.09, 0.04), HITAM, s * 0.17, 0.045, 0.01, 1.0); // sandal
  const lengan = [-1, 1].map((s) => {
    const a = grup(g, s * 0.31, 1.28, 0.01);
    datar(a, bentuk([[-0.09, 0], [0.09, 0], [0.13, -0.52], [-0.13, -0.52]]), jubah, 0, -0.02, 0, 1.12); // lengan jubah lebar
    datar(a, new THREE.CircleGeometry(0.075, 16), glow, 0, -0.60, 0.005, 1.25);                        // tangan bercahaya
    a.rotation.z = s * 0.18; return a;
  });
  const kepala = grup(g, 0, 1.62, 0.02);
  if (halo) {
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 10, 40),
      basic(0xffd98a, { transparent: true, opacity: 0.75 }));
    cincin.position.z = -0.06; kepala.add(cincin);
  }
  datar(kepala, new THREE.CircleGeometry(0.33, 40), glow, 0, 0, 0, 1.07);   // wajah: cahaya polos, tanpa fitur
  if (hijab) { // hijab jelas berwarna, menjuntai menutup dada
    datar(kepala, bentuk([[-0.40, 0.18], [0.40, 0.18], [0.46, -0.95], [0.20, -1.08], [-0.20, -1.08], [-0.46, -0.95]]), hijab, 0, 0.10, -0.03, 1.04);
    datar(kepala, new THREE.CircleGeometry(0.30, 36), glow, 0, 0.02, 0.01, 1.0);
    // drape depan: menjuntai menutup dada DI DEPAN jubah, warna kontras supaya terbaca
    datar(kepala, bentuk([[-0.34, -0.16], [0.34, -0.16], [0.45, -0.98], [0.18, -1.12], [-0.18, -1.12], [-0.45, -0.98]]), hijab, 0, 0, 0.035, 1.03);
    datar(kepala, kotak(0.64, 0.07, 0.02), aksen, 0, -1.04, 0.045, 1.05);   // lis bawah drape hijab
  } else if (penutup === 'mahkota') {
    datar(kepala, bentuk([[-0.34, 0.16], [-0.34, 0.52], [-0.17, 0.34], [0, 0.60], [0.17, 0.34], [0.34, 0.52], [0.34, 0.16]]), EMAS_TERANG, 0, 0.10, 0.01, 1.07);
    datar(kepala, new THREE.CircleGeometry(0.07, 16), 0xc23b2e, 0, 0.38, 0.03, 1.15);
    for (const s of [-1, 1]) datar(kepala, kotak(0.10, 0.55, 0.02), 0x274156, s * 0.36, -0.12, -0.01, 1.10); // nemes samping
  } else if (penutup === 'turban') {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.13, 12, 32), basic(warnaPenutup));
    t.position.set(0, 0.24, 0.01); t.scale.set(1.08, 0.72, 1); kepala.add(t);
    datar(kepala, new THREE.CircleGeometry(0.20, 24), warnaPenutup, 0, 0.34, 0.005, 1.06);
    datar(kepala, new THREE.CircleGeometry(0.055, 14), aksen, 0, 0.26, 0.05, 1.15);
  } else if (penutup === 'peci') {
    datar(kepala, bentuk([[-0.30, 0.14], [0.30, 0.14], [0.26, 0.44], [-0.26, 0.44]]), warnaPenutup, 0, 0.08, 0.01, 1.07);
  }
  return { grup: g, kepala, lengan };
}
const YUSUF = { jubah: TOSCA, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0xeafaf3, glow: 0xfff3c4, halo: true };
const RAJA = { jubah: 0xf2ead8, aksen: EMAS, penutup: 'mahkota', glow: 0xffe9b0 };

// ---------- sapi cutout siluet (tanpa adegan makan grafis) ----------
function sapi(parent, { gemuk = true, warna = 0xf2ead8, aksen = 0x8a6a45 } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), basic(0x000000, { transparent: true, opacity: 0.18 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1.25, 0.4, 1); g.add(blob);
  const badan = datar(g, new THREE.CircleGeometry(0.52, 32), warna, 0, 0.82, 0, 1.06);
  badan.m.scale.set(gemuk ? 1.35 : 1.30, gemuk ? 0.92 : 0.55, 1);
  badan.o.scale.set(1.35 * 1.06, (gemuk ? 0.92 : 0.55) * 1.06, 1);
  if (gemuk) for (const [x, y, r] of [[-0.28, 0.95, 0.17], [0.22, 0.72, 0.14], [0.02, 1.02, 0.11]])
    datar(g, new THREE.CircleGeometry(r, 20), aksen, x, y, 0.012, 1.0);
  else for (let i = 0; i < 4; i++) datar(g, kotak(0.045, 0.34, 0.02), aksen, -0.30 + i * 0.20, 0.82, 0.012, 1.0); // rusuk kurus
  for (const x of [-0.48, -0.30, 0.34, 0.52]) datar(g, kotak(0.10, 0.62, 0.03), warna, x, 0.31, -0.01, 1.25);
  const kepala = grup(g, 0.78, 0.98, 0.01);
  datar(kepala, new THREE.CircleGeometry(0.27, 28), warna, 0, 0, 0, 1.08);
  datar(kepala, new THREE.CircleGeometry(0.15, 20), 0xe8b8a0, 0.10, -0.13, 0.012, 1.08); // moncong
  for (const s of [-1, 1]) {
    const tanduk = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20, Math.PI * 0.85), basic(0xe8dcc0));
    tanduk.position.set(s * 0.20, 0.20, -0.01); tanduk.rotation.z = s > 0 ? -0.5 : Math.PI + 0.5 - Math.PI * 0.85; kepala.add(tanduk);
    datar(kepala, new THREE.CircleGeometry(0.10, 16), warna, s * 0.28, 0.02, -0.005, 1.15); // telinga
  }
  const ekor = grup(g, -0.68, 1.02, -0.01);
  datar(ekor, kotak(0.06, 0.62, 0.02), warna, -0.06, -0.28, 0, 1.3);
  datar(ekor, new THREE.CircleGeometry(0.09, 14), aksen, -0.10, -0.62, 0, 1.1);
  return { grup: g, kepala, ekor, badan };
}
// bulir gandum cutout
function bulir(parent, { hijau = true, skala = 1 } = {}) {
  const g = grup(parent);
  const batang = hijau ? 0x5f9e4a : 0xb08a4a, biji = hijau ? 0x8fce62 : 0xd9b06a;
  datar(g, kotak(0.055, 1.5, 0.02), batang, 0, 0.75, 0, 1.35);
  for (let i = 0; i < 6; i++) {
    const y = 1.06 + i * 0.13;
    for (const s of [-1, 1]) {
      const b = datar(g, new THREE.CircleGeometry(0.105, 16), biji, s * 0.11, y, 0.01, 1.12);
      b.m.scale.set(0.62, hijau ? 1.25 : 0.95, 1); b.m.rotation.z = s * (hijau ? 0.55 : 0.95);
      b.o.scale.set(0.62 * 1.12, (hijau ? 1.25 : 0.95) * 1.12, 1); b.o.rotation.z = b.m.rotation.z;
    }
  }
  if (hijau) for (const s of [-1, 1]) {
    const daun = datar(g, bentuk([[0, 0], [s * 0.55, 0.16], [s * 0.62, 0.30], [0, 0.22]]), 0x6db35a, 0, 0.42, -0.01, 1.05);
    daun.m.rotation.z = s * 0.15;
  }
  g.scale.setScalar(skala);
  return g;
}

// ---------- set diorama ----------
function lantaiKarpet(g, warnaLantai = 0xc9a06a, warnaKarpet = 0x7a2e35) {
  const tex = tekstur(512, 512, (c, w, h) => {
    c.fillStyle = '#c9a06a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? '#bd945c' : '#d4ab74'; c.fillRect(i * 64, j * 64, 64, 64);
      c.strokeStyle = 'rgba(120,85,45,0.5)'; c.strokeRect(i * 64, j * 64, 64, 64);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 1.4);
  const lantai = new THREE.Mesh(kotak(7.6, 0.12, 5.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, color: warnaLantai }));
  lantai.position.set(0, -0.06, 0.25); lantai.receiveShadow = true; g.add(lantai);
  const karpet = new THREE.Mesh(new THREE.CircleGeometry(1.95, 36), M(warnaKarpet));
  karpet.rotation.x = -Math.PI / 2; karpet.position.set(0, 0.012, 0.35); karpet.scale.set(1.3, 0.62, 1);
  karpet.receiveShadow = true; g.add(karpet);
  mesh(g, kotak(2.6, 0.03, 0.10), M(EMAS), [0, 0.02, 1.28], [0, 0, 0], false);
  mesh(g, kotak(2.6, 0.03, 0.10), M(EMAS), [0, 0.02, -0.58], [0, 0, 0], false);
}
function dindingHieroglif(g, warna = 0xe8d3ae, gelap = false) {
  mesh(g, kotak(7.6, 4.0, 0.15), M(warna), [0, 2.0, -2.1], [0, 0, 0], false);
  mesh(g, kotak(0.15, 4.0, 5.0), M(gelap ? 0x9a8465 : 0xdfc69c), [-3.72, 2.0, 0.25], [0, 0, 0], false);
  mesh(g, kotak(0.15, 4.0, 5.0), M(gelap ? 0x9a8465 : 0xdfc69c), [3.72, 2.0, 0.25], [0, 0, 0], false);
  // strip hieroglif dekoratif (bentuk geometris original, bukan teks)
  const tex = tekstur(1024, 128, (c, w, h) => {
    c.fillStyle = gelap ? '#8a7452' : '#e0c491'; c.fillRect(0, 0, w, h);
    const cols = ['#274156', '#c23b2e', '#2e7d78', '#d9a441'];
    for (let i = 0; i < 16; i++) {
      c.fillStyle = cols[i % 4]; const x = 32 + i * 62, y = h / 2;
      if (i % 4 === 0) { c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.fillStyle = '#fff7e8'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
      else if (i % 4 === 1) { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 22, y + 22); c.lineTo(x - 22, y + 22); c.fill(); }
      else if (i % 4 === 2) { c.fillRect(x - 20, y - 8, 40, 16); c.fillRect(x - 6, y - 26, 12, 52); }
      else { c.beginPath(); c.ellipse(x, y, 26, 13, 0, 0, 7); c.fill(); }
    }
  });
  bidang(g, 6.8, 0.85, tex, [0, 3.35, -2.01]);
  for (const x of [-3.1, 3.1]) { // tiang istana/penjara
    mesh(g, new THREE.CylinderGeometry(0.20, 0.24, 3.7, 12), M(gelap ? 0xa8906a : 0xd9bd8a), [x, 1.85, -1.55]);
    mesh(g, kotak(0.62, 0.22, 0.62), M(EMAS), [x, 3.62, -1.55]);
    mesh(g, kotak(0.62, 0.22, 0.62), M(gelap ? 0x8a7452 : 0xc9a06a), [x, 0.11, -1.55]);
    mesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.16, 12), M(0xc23b2e), [x, 2.9, -1.55], [0, 0, 0], false);
    mesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.16, 12), M(0x2e7d78), [x, 0.85, -1.55], [0, 0, 0], false);
  }
}
function obor(g, x, y, z) {
  const o = grup(g, x, y, z);
  mesh(o, kotak(0.07, 0.55, 0.07), M(0x5b4632), [0, -0.28, 0]);
  mesh(o, new THREE.CylinderGeometry(0.14, 0.08, 0.16, 12), M(EMAS), [0, 0.02, 0]);
  const api = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 12),
    basic(0xffa63d, { transparent: true, opacity: 0.92 }));
  api.position.y = 0.30; o.add(api);
  const inti = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 10), basic(0xffe9b0));
  inti.position.y = 0.27; o.add(inti);
  return { grup: o, api, inti };
}
function setIstana(S, { malam = false } = {}) {
  const g = S.grup;
  lantaiKarpet(g, malam ? 0xa8906a : 0xffffff, malam ? 0x4a2438 : 0x7a2e35);
  dindingHieroglif(g, malam ? 0xcbb086 : 0xe8d3ae, malam);
  // takhta emas bertingkat di tengah belakang
  const takhta = grup(g, 0, 0, -1.35);
  mesh(takhta, kotak(1.7, 0.22, 1.1), M(0xb08a4a), [0, 0.11, 0.25]);
  mesh(takhta, kotak(1.35, 0.22, 0.9), M(0xc9a06a), [0, 0.33, 0.18]);
  mesh(takhta, kotak(1.05, 0.55, 0.75), M(0x7a2e35), [0, 0.72, 0]);
  mesh(takhta, kotak(1.15, 1.55, 0.16), M(EMAS), [0, 1.55, -0.34]);
  mesh(takhta, kotak(0.92, 1.30, 0.06), M(0x274156), [0, 1.55, -0.25], [0, 0, 0], false);
  const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.30, 28), basic(EMAS_TERANG));
  matahari.position.set(0, 1.95, -0.20); takhta.add(matahari);
  for (const s of [-1, 1]) {
    mesh(takhta, kotak(0.16, 0.55, 0.75), M(EMAS), [s * 0.60, 1.05, 0.05]);
    const sayap = mesh(takhta, kotak(0.85, 0.14, 0.05), M(EMAS_TERANG), [s * 0.85, 2.05, -0.30], [0, 0, s * -0.28], false);
    sayap.scale.y = 1;
  }
  const obors = [obor(g, -2.55, 1.9, -1.8), obor(g, 2.55, 1.9, -1.8)];
  // vas + gulungan papirus di lantai
  for (const s of [-1, 1]) {
    mesh(g, new THREE.CylinderGeometry(0.17, 0.26, 0.62, 14), M(s < 0 ? 0x2e7d78 : 0xc23b2e), [s * 2.2, 0.31, -0.9]);
    mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 0.75, 10), M(0xf2ead8), [s * 1.65, 0.08, 0.95], [Math.PI / 2, 0, s * 0.4], false);
  }
  return { takhta, obors };
}
function setPenjara(S) {
  const g = S.grup;
  lantaiKarpet(g, 0x9a8465, 0x6a5a3d);
  dindingHieroglif(g, 0xcbb086, true);
  // jeruji besi di depan sisi kanan (Yusuf di dalam, utusan di luar)
  const jeruji = grup(g, 1.55, 0, 0.55);
  for (let i = 0; i < 7; i++) mesh(jeruji, kotak(0.07, 2.7, 0.07), M(0x37424e), [-0.95 + i * 0.32, 1.35, 0]);
  for (const y of [0.35, 1.45, 2.55]) mesh(jeruji, kotak(2.15, 0.09, 0.09), M(0x2b333d), [0, y, 0.01]);
  mesh(jeruji, kotak(0.34, 0.44, 0.12), M(EMAS), [-1.02, 1.45, 0.06], [0, 0, 0], false); // gembok besar
  const obors = [obor(g, -2.55, 1.95, -1.8), obor(g, 2.85, 1.95, -1.8)];
  // tikar jerami + kendi + rantai dinding (tanpa belenggu di badan)
  mesh(g, kotak(1.5, 0.05, 0.8), M(0xd9b06a), [1.9, 0.03, -0.75], [0, 0.15, 0], false);
  mesh(g, new THREE.CylinderGeometry(0.16, 0.24, 0.55, 14), M(0xa9713f), [2.75, 0.28, -0.55]);
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 18), M(0x4a4d52));
    ring.position.set(-2.9 + i * 0.05, 2.55 - i * 0.20, -1.95); g.add(ring);
  }
  // cahaya emas dari jendela kecil atas (Allah hanya cahaya)
  const cahaya = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.4),
    basic(0xffe9b0, { transparent: true, opacity: 0.16, depthWrite: false }));
  cahaya.position.set(1.85, 2.1, -0.9); cahaya.rotation.z = 0.42; g.add(cahaya);
  mesh(g, kotak(0.75, 0.55, 0.08), M(0xffe9b0), [2.55, 3.45, -2.0], [0, 0, 0], false);
  return { jeruji, obors, cahaya };
}
function setLadang(S, { kering = false, hujan = false } = {}) {
  const g = S.grup;
  const tanah = new THREE.Mesh(kotak(9.5, 0.12, 6.0), M(kering ? 0xc2a06a : 0x8a6a45));
  tanah.position.set(0, -0.06, 0.2); tanah.receiveShadow = true; g.add(tanah);
  for (let i = 0; i < 7; i++) // alur ladang
    mesh(g, kotak(9.5, 0.05, 0.30), M(kering ? 0xa98a55 : 0x75552f), [0, 0.02, -1.9 + i * 0.62], [0, 0, 0], false);
  // sungai Nil di belakang + pohon kurma
  mesh(g, kotak(9.5, 0.06, 0.95), M(hujan ? 0x3d8fa8 : kering ? 0x7a9a8a : 0x2e7d9e), [0, 0.03, -2.55], [0, 0, 0], false);
  const kurmas = [];
  for (const x of [-3.3, 3.35]) {
    const k = grup(g, x, 0, -1.85);
    mesh(k, new THREE.CylinderGeometry(0.13, 0.20, 2.5, 8), M(0x7a5232), [0, 1.25, 0], [0, 0, x < 0 ? 0.10 : -0.10]);
    const daun = grup(k, x < 0 ? -0.25 : 0.25, 2.55, 0);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      const d = mesh(daun, new THREE.ConeGeometry(0.13, 1.25, 6), M(kering ? 0x9aa04f : 0x4e8f4a),
        [Math.cos(a) * 0.45, 0.10, Math.sin(a) * 0.45]);
      d.rotation.set(Math.sin(a) * 0.95, 0, -Math.cos(a) * 0.95);
    }
    kurmas.push(daun);
  }
  // matahari / awan
  const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32),
    basic(kering ? 0xffb03d : 0xffd98a, { transparent: true, opacity: hujan ? 0.35 : 0.95 }));
  matahari.position.set(2.7, 3.55, -3.2); g.add(matahari);
  const awans = [];
  if (hujan || kering) for (let i = 0; i < 3; i++) {
    const a = grup(g, -2.4 + i * 2.4, 3.65 - (i % 2) * 0.3, -2.9);
    const warnaAwan = hujan ? 0x8fa3b8 : 0xf2ead8;
    for (const [x, y, r] of [[0, 0, 0.55], [0.55, -0.08, 0.42], [-0.55, -0.10, 0.45], [0.15, 0.25, 0.42]]) {
      const b = new THREE.Mesh(new THREE.CircleGeometry(r, 24), basic(warnaAwan, { transparent: true, opacity: 0.92 }));
      b.position.set(x, y, 0); b.scale.y = 0.62; a.add(b);
    }
    awans.push(a);
  }
  let tetes = null;
  if (hujan) {
    const N = 90, pos = new Float32Array(N * 3), benih = [];
    for (let i = 0; i < N; i++) benih.push([-4 + hash(i) * 8, hash(i + 50) * 4.2, -2 + hash(i + 90) * 3.4]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    tetes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xbfe3f2, size: 0.055, transparent: true, opacity: 0.85, depthWrite: false }));
    g.add(tetes); tetes.userData = { pos, benih };
  }
  return { kurmas, awans, tetes, matahari };
}
function panelMimpi(g, { w = 4.6, h = 2.9, pos = [0, 2.35, -1.55] } = {}) {
  const p = grup(g, ...pos);
  const latar = new THREE.Mesh(new THREE.CircleGeometry(1, 40),
    basic(0x2b3a67, { transparent: true, opacity: 0.94 }));
  latar.scale.set(w / 2, h / 2, 1); p.add(latar);
  const bingkai = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 10, 56),
    basic(0xffd98a, { transparent: true, opacity: 0.9 }));
  bingkai.scale.set(w / 2, h / 2, 1); bingkai.position.z = 0.02; p.add(bingkai);
  for (let i = 0; i < 26; i++) { // bintang mimpi deterministik
    const x = (hash(i) - 0.5) * (w - 0.7), y = (hash(i + 40) - 0.5) * (h - 0.6);
    if ((x / (w / 2)) ** 2 + (y / (h / 2)) ** 2 > 0.92) continue;
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.025 + hash(i + 80) * 0.03, 10), basic(0xfff3c4));
    b.position.set(x, y, 0.015); p.add(b);
  }
  const bulan = new THREE.Mesh(new THREE.CircleGeometry(0.30, 28), basic(0xfff3c4));
  bulan.position.set(w / 2 - 0.55, h / 2 - 0.45, 0.015); p.add(bulan);
  const sabit = new THREE.Mesh(new THREE.CircleGeometry(0.26, 28), basic(0x2b3a67));
  sabit.position.set(w / 2 - 0.42, h / 2 - 0.38, 0.02); p.add(sabit);
  return p;
}
function hidupkanObor(obors, lt) {
  obors.forEach((o, i) => {
    const f = 1 + 0.16 * Math.sin(lt * 11 + i * 2.4) + 0.08 * Math.sin(lt * 23 + i);
    o.api.scale.set(1, f, 1); o.api.rotation.z = 0.10 * Math.sin(lt * 7 + i * 1.7);
    o.inti.scale.set(1, f, 1);
  });
}
function goyang(t, lt, amp = 0.035, kec = 2.2) {
  t.kepala.rotation.z = amp * Math.sin(lt * kec);
  t.kepala.position.y = 1.62 + 0.016 * Math.sin(lt * kec * 1.35);
}
const CAHAYA = { hemi: [0xfff1d8, 0x9a7a55, 1.25], matahari: { arah: [7, 6, 5], warna: 0xffd9a3, kuat: 2.6, bayang: 6.5, pusat: [0, 1, -0.5] } };
const CAHAYA_MALAM = { hemi: [0xbccdf2, 0x5a4a3d, 0.95], matahari: { arah: [-6, 7, 4], warna: 0xcfe0ff, kuat: 1.7, bayang: 6.5, pusat: [0, 1, -0.5] } };
const LANGIT = [0xf7e3c2, 0xf3d9b4, 0xecc9a0], LANGIT_MALAM = [0x27355e, 0x4a5a8a, 0x8a7a6a], LANGIT_LADANG = [0x9fd3e8, 0xd8ecd8, 0xf2e3bc];
const KAM = (x0, x1, y0 = 2.05, y1 = 1.95, z0 = 6.3, z1 = 5.6, ly = 1.45) => [
  { p: [x0, y0, z0], l: [x0 * 0.55, ly, -0.6], fov: 55 },
  { p: [x1, y1, z1], l: [x1 * 0.55, ly, -0.6], fov: 53 },
];

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 · MIMPI SAPI: panel mimpi di atas takhta, 7 sapi gemuk meredup saat 7 sapi kurus mendekat (tanpa makan grafis)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, judul: 'TUJUH SAPI *GEMUK*|DIMAKAN SAPI *KURUS*',
      ucapan: 'Raja Mesir bermimpi melihat *tujuh sapi gemuk* dimakan *tujuh sapi kurus*.',
      kamera: KAM(-0.7, 0.7, 2.2, 2.05, 6.6, 5.9, 1.8),
      bangun(S) {
        const set = setIstana(S, { malam: true });
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(0, 0.72, -1.28); raja.grup.scale.setScalar(0.92);
        raja.kepala.rotation.z = 0.16; // tertidur miring di takhta
        const panel = panelMimpi(S.grup, { w: 5.0, h: 2.75, pos: [0, 2.95, -1.45] });
        const gemuk = [], kurus = [];
        for (let i = 0; i < 7; i++) {
          const s = sapi(panel, { gemuk: true, warna: 0xf6efdc, aksen: 0xa9713f });
          s.grup.position.set(-1.85 + (i % 4) * 0.92, i < 4 ? 0.28 : -0.72, 0.06 + (i % 2) * 0.03);
          s.grup.scale.setScalar(0.52); gemuk.push(s);
          const k = sapi(panel, { gemuk: false, warna: 0x9a8a76, aksen: 0x5f5142 });
          k.grup.position.set(2.6, i < 4 ? 0.28 : -0.72, 0.10);
          k.grup.scale.setScalar(0.52); kurus.push(k);
        }
        const T_KURUS = S.saat('tujuh sapi kurus', 3.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          raja.kepala.position.y = 1.62 + 0.02 * Math.sin(lt * 1.4); // napas tidur
          panel.position.y = 2.95 + 0.05 * Math.sin(lt * 0.9);
          const maju = smooth(seg(lt, T_KURUS - 0.6, T_KURUS + 1.1));
          kurus.forEach((k, i) => {
            const tx = -1.15 + (i % 4) * 0.92 + 0.35;
            k.grup.position.x = lerp(2.6, tx, maju);
            k.kepala.rotation.z = 0.08 * Math.sin(lt * 3 + i);
            k.ekor.rotation.z = 0.25 * Math.sin(lt * 4 + i * 1.3);
          });
          gemuk.forEach((s, i) => { // sapi gemuk menyusut + meredup, tidak ditampilkan dimakan
            const pudar = smooth(seg(lt, T_KURUS + 0.25 + i * 0.07, T_KURUS + 1.25 + i * 0.07));
            s.grup.scale.setScalar(0.52 * (1 - 0.45 * pudar));
            s.badan.m.material.opacity = 1 - 0.55 * pudar; s.badan.m.material.transparent = true;
            s.kepala.rotation.z = 0.06 * Math.sin(lt * 2.4 + i * 0.9);
          });
        } };
      } },
    // 2 · MIMPI BULIR: 7 bulir hijau tegak vs 7 bulir kering menunduk di panel mimpi
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, judul: 'TUJUH BULIR *HIJAU*|DAN YANG *KERING*',
      ucapan: 'Ia juga melihat *tujuh bulir gandum hijau* dan tujuh bulir lainnya yang *kering*.',
      kamera: KAM(0.7, -0.7, 2.15, 2.0, 6.5, 5.8, 1.8),
      bangun(S) {
        const set = setIstana(S, { malam: true });
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(0, 0.72, -1.28); raja.grup.scale.setScalar(0.92);
        raja.kepala.rotation.z = -0.14;
        const panel = panelMimpi(S.grup, { w: 5.0, h: 2.85, pos: [0, 2.95, -1.45] });
        const hijau = [], kering = [];
        for (let i = 0; i < 7; i++) {
          const b = bulir(panel, { hijau: true, skala: 0.95 });
          b.position.set(-2.0 + i * 0.34, -1.05, 0.06); hijau.push(b);
          const k = bulir(panel, { hijau: false, skala: 0.95 });
          k.position.set(0.55 + i * 0.34, -1.05, 0.06); kering.push(k);
        }
        kartu(panel, ['7 HIJAU', '7 KERING'], { w: 1.7, h: 0.78, bg: '#1d2a4d', pos: [0, 1.02, 0.08], px: 58 });
        const T_KERING = S.saat('kering', 3.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          raja.kepala.position.y = 1.62 + 0.02 * Math.sin(lt * 1.4 + 1);
          panel.position.y = 2.95 + 0.05 * Math.sin(lt * 0.9 + 0.6);
          hijau.forEach((b, i) => { b.rotation.z = 0.05 * Math.sin(lt * 1.8 + i * 0.7); });
          const layu = smooth(seg(lt, T_KERING - 0.4, T_KERING + 0.9));
          kering.forEach((b, i) => { b.rotation.z = lerp(0.04 * Math.sin(lt * 1.6 + i), 0.38, layu); b.scale.setScalar(0.95 * (1 - 0.16 * layu)); });
        } };
      } },
    // 3 · RAJA MENGUMPULKAN PENAFSIR
    { ...CAHAYA, langit: LANGIT, judul: 'PENAFSIR MIMPI|*ISTANA* DIKUMPULKAN',
      ucapan: 'Raja mengumpulkan para *penafsir mimpi* istana.',
      kamera: KAM(-1.0, 0.9),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(0, 0.72, -1.28); raja.grup.scale.setScalar(0.95);
        const warna = [0x274156, 0x7a2e35, 0x2e7d78, 0x6a4a8a];
        const penafsir = warna.map((w, i) => {
          const t = tokoh(S.grup, { jubah: w, aksen: EMAS, penutup: 'peci', warnaPenutup: 0xf2ead8, glow: 0xf2d8b0 });
          t.grup.position.set(-2.1 + i * 1.4, 0, 0.55); t.grup.scale.setScalar(0.94); return t;
        });
        kartu(S.grup, ['TAFSIR MIMPI'], { w: 2.2, h: 0.62, pos: [0, 3.62, -1.95], px: 66 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(raja, lt, 0.03, 1.8);
          raja.lengan[0].rotation.z = -1.15 + 0.10 * Math.sin(lt * 2.6);
          raja.lengan[1].rotation.z = 1.15 - 0.10 * Math.sin(lt * 2.6 + 1);
          penafsir.forEach((t, i) => {
            const masuk = easeOut(seg(lt, i * 0.16, 0.75 + i * 0.16));
            t.grup.position.y = Math.abs(Math.sin(lt * 6 + i)) * 0.035 * (1 - masuk);
            t.kepala.rotation.x = 0.22 * smooth(seg(lt, 1.0 + i * 0.15, 1.6 + i * 0.15)); // membungkuk hormat
            goyang(t, lt + i, 0.025, 2.0);
          });
        } };
      } },
    // 4 · RAJA MEMINTA TAFSIR
    { ...CAHAYA, langit: LANGIT,
      ucapan: '*Tafsirkan mimpiku* ini jika kalian bisa.',
      label: [{ tipe: 'angka', nilai: '7 + 7', teks: 'sapi & bulir', pos: [0.5, 0.20], saat: 'mimpiku', warna: 'kuning' }],
      kamera: KAM(0.9, -0.4, 2.0, 1.9, 5.9, 5.2, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(-0.9, 0.72, -1.15); raja.grup.scale.setScalar(1.02);
        const panel = panelMimpi(S.grup, { w: 2.5, h: 1.7, pos: [1.35, 2.75, -1.5] });
        const s1 = sapi(panel, { gemuk: true }); s1.grup.position.set(-0.55, -0.15, 0.06); s1.grup.scale.setScalar(0.5);
        const s2 = sapi(panel, { gemuk: false, warna: 0x9a8a76 }); s2.grup.position.set(0.55, -0.15, 0.06); s2.grup.scale.setScalar(0.5);
        const penafsir = [0x274156, 0x7a2e35, 0x2e7d78].map((w, i) => {
          const t = tokoh(S.grup, { jubah: w, aksen: EMAS, penutup: 'peci', warnaPenutup: 0xf2ead8, glow: 0xf2d8b0 });
          t.grup.position.set(-1.5 + i * 1.5, 0, 0.75); t.grup.scale.setScalar(0.92); return t;
        });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(raja, lt, 0.04, 2.4);
          raja.lengan[1].rotation.z = 1.55 + 0.14 * Math.sin(lt * 4.2); // menunjuk panel mimpi
          raja.lengan[0].rotation.z = -0.55;
          panel.position.y = 2.75 + 0.04 * Math.sin(lt * 1.1);
          s1.kepala.rotation.z = 0.07 * Math.sin(lt * 2.6); s2.ekor.rotation.z = 0.3 * Math.sin(lt * 4.5);
          penafsir.forEach((t, i) => { goyang(t, lt + i * 0.7, 0.045, 3.0); t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.55 + 0.12 * Math.sin(lt * 3.4 + i)); }); });
        } };
      } },
    // 5 · PENAFSIR MENYERAH
    { ...CAHAYA, langit: LANGIT, judul: '\"HANYA *MIMPI KOSONG*\"',
      ucapan: 'Mereka menjawab, itu hanya *mimpi kosong* yang kacau. Kami *tidak ahli* menafsirkan mimpi seperti itu.',
      kamera: KAM(-1.1, 1.0, 2.05, 1.95, 6.2, 5.7),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(0, 0.72, -1.28); raja.grup.scale.setScalar(0.95);
        const warna = [0x274156, 0x7a2e35, 0x2e7d78, 0x6a4a8a];
        const penafsir = warna.map((w, i) => {
          const t = tokoh(S.grup, { jubah: w, aksen: 0xb8a888, penutup: 'peci', warnaPenutup: 0xd8cbb2, glow: 0xe8d0ac });
          t.grup.position.set(-2.1 + i * 1.4, 0, 0.6); t.grup.scale.setScalar(0.94); return t;
        });
        const tandaTanya = kartu(S.grup, ['? ? ?'], { w: 1.9, h: 0.72, bg: '#4a4238', aksen: '#ffd400', pos: [0, 3.55, -1.9], px: 84 });
        const T_TIDAK = S.saat('tidak ahli', 1.8);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const kecewa = smooth(seg(lt, T_TIDAK, T_TIDAK + 0.7));
          raja.kepala.rotation.z = lerp(0.03 * Math.sin(lt * 2), 0.18, kecewa);
          raja.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.8, 0.22, kecewa); });
          tandaTanya.rotation.z = 0.05 * Math.sin(lt * 2.2);
          penafsir.forEach((t, i) => {
            t.kepala.rotation.z = 0.16 * Math.sin(lt * 5.2 + i * 1.4); // menggeleng
            t.kepala.rotation.x = 0.18 + 0.10 * kecewa;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.25 + 0.10 * Math.sin(lt * 3.2 + i)); }); // angkat tangan menyerah
            t.grup.position.x = -2.1 + i * 1.4 + (i < 2 ? -0.16 : 0.16) * kecewa; // mundur
          });
        } };
      } },
    // 6 · PELAYAN TERINGAT
    { ...CAHAYA, langit: LANGIT, judul: 'PELAYAN ITU|*TERINGAT* YUSUF',
      ucapan: 'Saat itulah *pelayan raja* yang dulu dipenjara bersama Yusuf *teringat*.',
      kamera: KAM(1.15, -0.55, 2.0, 1.9, 6.0, 5.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(-1.55, 0.72, -1.2); raja.grup.scale.setScalar(0.95);
        const pelayan = tokoh(S.grup, { jubah: 0xb85c38, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0x274156, glow: 0xffe0b8 });
        pelayan.grup.position.set(1.15, 0, 0.45); pelayan.grup.scale.setScalar(1.04);
        // gelembung ingatan: jeruji + Yusuf kecil bercahaya
        const ingatan = panelMimpi(S.grup, { w: 2.3, h: 1.85, pos: [1.25, 3.05, -1.35] });
        const yusufKecil = tokoh(ingatan, YUSUF); yusufKecil.grup.position.set(0, -0.82, 0.06); yusufKecil.grup.scale.setScalar(0.62);
        for (let i = 0; i < 5; i++) mesh(ingatan, kotak(0.045, 1.55, 0.03), M(0x9fb4c8), [-0.72 + i * 0.36, -0.05, 0.14], [0, 0, 0], false);
        ingatan.scale.setScalar(0.0001);
        const T_INGAT = S.saat('teringat', 2.0);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(raja, lt, 0.03, 1.9);
          const sadar = backOut(clamp((lt - T_INGAT + 0.35) / 0.45));
          pelayan.grup.position.y = 0.14 * Math.max(0, sadar) * (lt < T_INGAT + 0.55 ? 1 : 0.25);
          pelayan.lengan[1].rotation.z = lerp(0.25, 2.65, clamp(sadar)); // tangan terangkat: ingat!
          pelayan.lengan[0].rotation.z = -0.45;
          pelayan.kepala.rotation.z = lerp(0.12, -0.06, clamp(sadar));
          ingatan.scale.setScalar(Math.max(0.0001, sadar));
          ingatan.position.y = 3.05 + 0.04 * Math.sin(lt * 1.3);
          goyang(yusufKecil, lt, 0.04, 2.2);
        } };
      } },
    // 7 · "AKU TAHU ORANGNYA" + YUSUF DI PENJARA (akhir hook)
    { ...CAHAYA, langit: LANGIT, judul: '\"*AKU TAHU* ORANGNYA!\"',
      ucapan: '*Aku tahu* orang yang bisa menafsirkannya. Yusuf di *penjara*.',
      kamera: KAM(-0.9, 0.85, 2.0, 1.9, 6.1, 5.5, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(-1.7, 0.72, -1.2); raja.grup.scale.setScalar(0.95);
        const pelayan = tokoh(S.grup, { jubah: 0xb85c38, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0x274156, glow: 0xffe0b8 });
        pelayan.grup.position.set(0.15, 0, 0.5); pelayan.grup.scale.setScalar(1.05);
        const ingatan = panelMimpi(S.grup, { w: 2.15, h: 1.95, pos: [1.85, 2.85, -1.25] });
        const yusuf = tokoh(ingatan, YUSUF); yusuf.grup.position.set(0, -0.88, 0.06); yusuf.grup.scale.setScalar(0.68);
        for (let i = 0; i < 5; i++) mesh(ingatan, kotak(0.045, 1.7, 0.03), M(0x9fb4c8), [-0.68 + i * 0.34, -0.02, 0.15], [0, 0, 0], false);
        kartu(ingatan, ['DI PENJARA'], { w: 1.55, h: 0.5, bg: '#1d2a4d', pos: [0, 0.72, 0.1], px: 62 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(raja, lt, 0.05, 2.8);
          raja.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.95 + 0.10 * Math.sin(lt * 3.6)); });
          pelayan.lengan[1].rotation.z = 1.85 + 0.12 * Math.sin(lt * 5.0); // menunjuk ingatan Yusuf
          pelayan.lengan[0].rotation.z = -0.7;
          pelayan.grup.position.y = 0.03 * Math.abs(Math.sin(lt * 5.0));
          goyang(pelayan, lt, 0.05, 3.0);
          ingatan.position.y = 2.85 + 0.045 * Math.sin(lt * 1.25);
          ingatan.scale.setScalar(1 + 0.03 * Math.sin(lt * 2.4));
          goyang(yusuf, lt, 0.04, 2.1);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.42; });
        } };
      } },
    // 8 · UTUSAN KE PENJARA, YUSUF TIDAK MINTA BEBAS
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM,
      ucapan: 'Utusan raja datang ke penjara. Tapi Yusuf *tidak langsung* minta bebas.',
      kamera: KAM(-1.05, 0.75, 2.05, 1.95, 6.2, 5.6, 1.5),
      bangun(S) {
        const set = setPenjara(S);
        const utusan = tokoh(S.grup, { jubah: 0x274156, aksen: EMAS, penutup: 'turban', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 });
        utusan.grup.scale.setScalar(1.0);
        const gulungan = mesh(utusan.grup, new THREE.CylinderGeometry(0.07, 0.07, 0.62, 12), M(0xf2ead8), [0.52, 0.78, 0.12], [0, 0, 1.1], false);
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(1.85, 0, -0.55); yusuf.grup.scale.setScalar(1.05);
        kartu(S.grup, ['PENJARA'], { w: 1.8, h: 0.58, bg: '#37424e', pos: [-1.55, 3.5, -1.95], px: 70 });
        const T_TIDAK = S.saat('tidak langsung', 3.0);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const jalan = easeOut(seg(lt, 0.1, 1.7));
          utusan.grup.position.set(lerp(-2.9, -0.55, jalan), 0.045 * Math.abs(Math.sin(lt * 7)) * (1 - jalan), 0.45);
          utusan.lengan[1].rotation.z = lerp(0.5, 1.35, jalan); // menyodorkan gulungan
          utusan.lengan[0].rotation.z = -0.4 + 0.25 * Math.sin(lt * 7) * (1 - jalan);
          gulungan.rotation.z = 1.1 + 0.08 * Math.sin(lt * 3);
          goyang(yusuf, lt, 0.035, 2.0);
          const tolak = smooth(seg(lt, T_TIDAK, T_TIDAK + 0.6));
          yusuf.kepala.rotation.z = 0.13 * Math.sin(lt * 4.6) * tolak; // menggeleng tenang
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.30, 0.85, tolak); }); // telapak menahan
          set.cahaya.material.opacity = 0.13 + 0.05 * Math.sin(lt * 1.6);
        } };
      } },
    // 9 · TAFSIR: TUJUH TAHUN BERCOCOK TANAM (ladang subur, Yusuf menafsirkan di penjara + panel ladang)
    { ...CAHAYA, langit: LANGIT_LADANG, judul: '*TUJUH TAHUN*|BERCOCOK TANAM',
      ucapan: 'Ia langsung *menafsirkan* mimpi itu. Kalian akan bercocok tanam *tujuh tahun* seperti biasa.',
      label: [{ tipe: 'angka', nilai: '7 TAHUN', teks: 'masa subur', pos: [0.5, 0.20], saat: 'tujuh tahun', warna: 'kuning' }],
      kamera: KAM(-0.8, 0.8, 2.1, 2.0, 6.4, 5.8, 1.6),
      bangun(S) {
        const set = setLadang(S);
        const bulirs = [];
        for (let i = 0; i < 14; i++) {
          const b = bulir(S.grup, { hijau: true, skala: 0.85 + hash(i) * 0.35 });
          b.position.set(-3.1 + i * 0.48, 0, -0.85 + (i % 3) * 0.55); bulirs.push(b);
        }
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(-1.55, 0, 0.75); yusuf.grup.scale.setScalar(1.06);
        const utusan = tokoh(S.grup, { jubah: 0x274156, aksen: EMAS, penutup: 'turban', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 });
        utusan.grup.position.set(1.7, 0, 0.65); utusan.grup.scale.setScalar(0.98);
        const petani = [0x6a7a3d, 0x8a5a33].map((w, i) => {
          const t = tokoh(S.grup, { jubah: w, aksen: 0xd9b06a, penutup: 'peci', warnaPenutup: 0xd9b06a, glow: 0xf2d8b0 });
          t.grup.position.set(0.15 + i * 1.05, 0, -0.15); t.grup.scale.setScalar(0.9); return t;
        });
        return { aksi(lt) {
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.04 * Math.sin(lt * 1.5 + i * 2); });
          bulirs.forEach((b, i) => { b.rotation.z = 0.06 * Math.sin(lt * 1.9 + i * 0.65); });
          goyang(yusuf, lt, 0.04, 2.3);
          yusuf.lengan[1].rotation.z = 1.45 + 0.16 * Math.sin(lt * 2.8); // menunjuk ladang subur
          yusuf.lengan[0].rotation.z = -0.55;
          goyang(utusan, lt, 0.05, 3.1);
          utusan.kepala.rotation.x = 0.16 + 0.06 * Math.sin(lt * 2.4); // mendengar takzim
          petani.forEach((t, i) => {
            t.kepala.rotation.x = 0.30 + 0.14 * Math.sin(lt * 3.4 + i * 1.8); // membungkuk menanam
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.75 + 0.30 * Math.sin(lt * 3.4 + i * 1.8)); });
          });
        } };
      } },
    // 10 · SIMPAN DI BULIRNYA (gudang + karung + bulir tersimpan)
    { ...CAHAYA, langit: LANGIT, judul: 'SIMPAN *DI BULIRNYA*',
      ucapan: 'Simpanlah hasil panen *di bulirnya*, kecuali sedikit untuk dimakan.',
      kamera: KAM(0.85, -0.75, 2.05, 1.95, 6.2, 5.6, 1.55),
      bangun(S) {
        const set = setIstana(S);
        // gudang lumbung di belakang
        const gudang = grup(S.grup, 1.55, 0, -1.35);
        mesh(gudang, kotak(2.3, 2.1, 0.9), M(0xb08a4a), [0, 1.05, 0]);
        mesh(gudang, new THREE.ConeGeometry(1.85, 0.85, 4), M(0x8a5a33), [0, 2.5, 0], [0, Math.PI / 4, 0]);
        mesh(gudang, kotak(0.85, 1.45, 0.08), M(0x5b4632), [0, 0.73, 0.48], [0, 0, 0], false);
        kartu(gudang, ['LUMBUNG'], { w: 1.7, h: 0.52, bg: '#5b4632', pos: [0, 1.78, 0.50], px: 68 });
        const karungs = [];
        for (let i = 0; i < 6; i++) {
          const k = grup(S.grup, 0.35 + (i % 3) * 0.78, 0, 0.85 - Math.floor(i / 3) * 0.15);
          const badanK = new THREE.Mesh(new THREE.CircleGeometry(0.34, 22), M(i % 2 ? 0xd9b06a : 0xc9a06a));
          badanK.position.y = 0.34; badanK.scale.set(1, 1.08, 0.75); badanK.castShadow = true; k.add(badanK);
          mesh(k, new THREE.CylinderGeometry(0.13, 0.19, 0.22, 12), M(0xa98a55), [0, 0.72, 0]);
          const b = bulir(k, { hijau: true, skala: 0.55 }); b.position.set(0.05, 0.62, 0.05); b.rotation.z = 0.35;
          karungs.push(k);
        }
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(-1.8, 0, 0.55); yusuf.grup.scale.setScalar(1.06);
        const pekerja = tokoh(S.grup, { jubah: 0x6a7a3d, aksen: 0xd9b06a, penutup: 'peci', warnaPenutup: 0xd9b06a, glow: 0xf2d8b0 });
        pekerja.grup.position.set(-0.35, 0, 0.95); pekerja.grup.scale.setScalar(0.95);
        const mangkuk = grup(S.grup, -0.35, 0.92, 1.12);
        mesh(mangkuk, new THREE.CylinderGeometry(0.24, 0.13, 0.15, 18), M(EMAS), [0, 0, 0]);
        const isi = new THREE.Mesh(new THREE.CircleGeometry(0.20, 18), basic(0xf2d98a));
        isi.rotation.x = -Math.PI / 2; isi.position.y = 0.08; mangkuk.add(isi);
        kartu(S.grup, ['SEDIKIT SAJA', 'UNTUK DIMAKAN'], { w: 2.1, h: 0.85, bg: '#274156', pos: [-1.50, 3.45, -1.9], px: 56 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(yusuf, lt, 0.04, 2.3);
          yusuf.lengan[1].rotation.z = 1.5 + 0.14 * Math.sin(lt * 2.7); // menunjuk lumbung
          yusuf.lengan[0].rotation.z = -0.5;
          goyang(pekerja, lt, 0.05, 2.9);
          pekerja.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.95; }); // memegang mangkuk kecil
          mangkuk.position.y = 0.92 + 0.025 * Math.sin(lt * 2.9);
          karungs.forEach((k, i) => { const p = backOut(clamp((lt - 0.25 - i * 0.22) / 0.4)); k.scale.setScalar(Math.max(0.0001, p)); });
        } };
      } },
    // 11 · TUJUH TAHUN PACEKLIK (ladang kering, matahari terik, simpanan dibuka)
    { ...CAHAYA, langit: [0xf2c98a, 0xf7dcb0, 0xe8c9a0], judul: '*TUJUH TAHUN*|PACEKLIK BERAT',
      ucapan: 'Setelah itu datang *tujuh tahun paceklik* yang sangat berat, yang menghabiskan simpanan kalian.',
      label: [{ tipe: 'angka', nilai: '7 TAHUN', teks: 'paceklik', pos: [0.5, 0.20], saat: 'paceklik', warna: 'kuning' }],
      kamera: KAM(-0.85, 0.85, 2.15, 2.0, 6.5, 5.9, 1.6),
      bangun(S) {
        const set = setLadang(S, { kering: true });
        const bulirs = [];
        for (let i = 0; i < 12; i++) {
          const b = bulir(S.grup, { hijau: false, skala: 0.75 + hash(i + 7) * 0.3 });
          b.position.set(-3.0 + i * 0.55, 0, -0.8 + (i % 3) * 0.55); b.rotation.z = 0.35; bulirs.push(b);
        }
        // tanah retak
        for (let i = 0; i < 9; i++)
          mesh(S.grup, kotak(0.85, 0.02, 0.07), M(0x8a6a45), [-3 + hash(i) * 6, 0.035, 0.4 + hash(i + 30) * 1.6], [0, hash(i + 60) * 3, 0], false);
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(-1.9, 0, 0.8); yusuf.grup.scale.setScalar(1.05);
        const warga = [0x8a6a5a, 0x6a5a7a, 0x7a6a3d].map((w, i) => {
          const t = tokoh(S.grup, { jubah: w, aksen: 0xb8a888, penutup: i === 1 ? 'turban' : 'peci', warnaPenutup: 0xd8cbb2, glow: 0xe8d0ac });
          t.grup.position.set(0.35 + i * 1.15, 0, 0.7); t.grup.scale.setScalar(0.94); return t;
        });
        const karung = grup(S.grup, 1.45, 0, 1.25);
        const badanK = new THREE.Mesh(new THREE.CircleGeometry(0.36, 22), M(0xd9b06a));
        badanK.position.y = 0.34; badanK.scale.set(1, 1.05, 0.75); karung.add(badanK);
        mesh(karung, new THREE.CylinderGeometry(0.15, 0.20, 0.22, 12), M(0xa98a55), [0, 0.74, 0]);
        return { aksi(lt) {
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.025 * Math.sin(lt * 1.2 + i * 2); });
          set.matahari.scale.setScalar(1 + 0.07 * Math.sin(lt * 2.6));
          bulirs.forEach((b, i) => { b.rotation.z = 0.35 + 0.04 * Math.sin(lt * 1.5 + i); });
          goyang(yusuf, lt, 0.035, 2.1);
          yusuf.lengan[1].rotation.z = 1.35 + 0.12 * Math.sin(lt * 2.5);
          yusuf.lengan[0].rotation.z = -0.6;
          warga.forEach((t, i) => {
            t.kepala.rotation.x = 0.26 + 0.05 * Math.sin(lt * 2.0 + i); // tertunduk lelah
            goyang(t, lt + i, 0.03, 1.7);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.85 + 0.10 * Math.sin(lt * 2.2 + i)); }); // menadah simpanan
          });
          karung.scale.setScalar(1 - 0.18 * smooth(seg(lt, 1.6, 3.4))); // simpanan menipis
        } };
      } },
    // 12 · TAHUN HUJAN + MEMERAS ANGGUR
    { ...CAHAYA, langit: [0x8fb8d8, 0xcfe3d8, 0xf2e3bc], judul: 'TAHUN *HUJAN*|MEMERAS *ANGGUR*',
      ucapan: 'Setelah paceklik itu, datang tahun di mana manusia diberi *hujan* dan *memeras anggur*.',
      kamera: KAM(0.8, -0.8, 2.1, 2.0, 6.4, 5.8, 1.6),
      bangun(S) {
        const set = setLadang(S, { hujan: true });
        const bulirs = [];
        for (let i = 0; i < 10; i++) {
          const b = bulir(S.grup, { hijau: true, skala: 0.8 + hash(i + 3) * 0.3 });
          b.position.set(-3.1 + i * 0.42, 0, -0.95 + (i % 2) * 0.5); bulirs.push(b);
        }
        // pohon anggur + bak peras + cawan emas
        const anggur = grup(S.grup, 1.85, 0, -0.55);
        mesh(anggur, kotak(0.09, 1.9, 0.09), M(0x7a5232), [-0.75, 0.95, 0]);
        mesh(anggur, kotak(0.09, 1.9, 0.09), M(0x7a5232), [0.75, 0.95, 0]);
        mesh(anggur, kotak(1.7, 0.09, 0.09), M(0x8a5a33), [0, 1.88, 0]);
        const buah = [];
        for (let i = 0; i < 7; i++) {
          const tandan = grup(anggur, -0.66 + i * 0.22, 1.78, 0.05);
          for (let j = 0; j < 6; j++) {
            const b = new THREE.Mesh(new THREE.CircleGeometry(0.075, 14), basic(j % 2 ? 0x6a3d8a : 0x7d4fa3));
            b.position.set((j % 2 ? 0.06 : -0.06), -j * 0.105, 0); tandan.add(b);
          }
          const daunA = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), basic(0x4e8f4a));
          daunA.position.set(0, 0.08, -0.01); daunA.scale.set(1.25, 0.7, 1); tandan.add(daunA);
          buah.push(tandan);
        }
        const bak = grup(S.grup, 1.85, 0, 0.75);
        mesh(bak, new THREE.CylinderGeometry(0.52, 0.42, 0.62, 18), M(0x8a5a33), [0, 0.31, 0]);
        const permukaan = new THREE.Mesh(new THREE.CircleGeometry(0.46, 22), basic(0x7d2e4d));
        permukaan.rotation.x = -Math.PI / 2; permukaan.position.y = 0.63; bak.add(permukaan);
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(-1.85, 0, 0.7); yusuf.grup.scale.setScalar(1.05);
        const pemeras = tokoh(S.grup, { jubah: 0x6a3d5a, aksen: EMAS_TERANG, penutup: 'peci', warnaPenutup: 0xd9b06a, glow: 0xf2d8b0 });
        pemeras.grup.position.set(0.85, 0, 0.85); pemeras.grup.scale.setScalar(0.96);
        const T_HUJAN = S.saat('hujan', 3.4);
        return { aksi(lt) {
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.05 * Math.sin(lt * 1.8 + i * 2); });
          set.awans.forEach((a, i) => { a.position.x = -2.4 + i * 2.4 + 0.25 * Math.sin(lt * 0.45 + i * 1.6); });
          if (set.tetes) {
            const { pos, benih } = set.tetes.userData;
            const mulai = smooth(seg(lt, T_HUJAN - 0.3, T_HUJAN + 0.4));
            benih.forEach(([x, y, z], i) => {
              pos[i * 3] = x + 0.15 * Math.sin(lt * 2 + i);
              pos[i * 3 + 1] = mulai <= 0 ? -5 : 4.2 - ((y + lt * 3.4) % 4.2);
              pos[i * 3 + 2] = z;
            });
            set.tetes.geometry.attributes.position.needsUpdate = true;
            set.tetes.material.opacity = 0.85 * mulai;
          }
          bulirs.forEach((b, i) => { b.rotation.z = 0.07 * Math.sin(lt * 2.1 + i * 0.6); });
          buah.forEach((t, i) => { t.rotation.z = 0.08 * Math.sin(lt * 1.9 + i * 0.8); });
          goyang(yusuf, lt, 0.04, 2.2);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.05 + 0.12 * Math.sin(lt * 2.4)); }); // tangan terbuka menyambut hujan
          pemeras.grup.position.y = 0.05 * Math.abs(Math.sin(lt * 4.4));
          pemeras.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.95 + 0.35 * Math.sin(lt * 4.4 + (s ? 0 : Math.PI))); }); // memeras bergantian
          goyang(pemeras, lt, 0.05, 3.2);
          permukaan.scale.setScalar(1 + 0.05 * Math.sin(lt * 4.4));
        } };
      } },
    // 13 · RAJA TERKESAN, YUSUF MENOLAK KELUAR
    { ...CAHAYA, langit: LANGIT, judul: 'RAJA *TERKESAN*',
      ucapan: 'Raja terkesan, *bawakan Yusuf* kepadaku. Tapi Yusuf *menolak keluar* begitu saja.',
      kamera: KAM(-1.0, 0.85, 2.05, 1.95, 6.2, 5.6, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const raja = tokoh(S.grup, RAJA); raja.grup.position.set(-1.65, 0.72, -1.15); raja.grup.scale.setScalar(1.0);
        const utusan = tokoh(S.grup, { jubah: 0x274156, aksen: EMAS, penutup: 'turban', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 });
        utusan.grup.position.set(0.1, 0, 0.55); utusan.grup.scale.setScalar(0.98);
        // panel penjara kecil: Yusuf tetap di dalam, tangan menahan
        const panel = panelMimpi(S.grup, { w: 2.0, h: 2.15, pos: [1.95, 2.55, -1.2] });
        const yusuf = tokoh(panel, YUSUF); yusuf.grup.position.set(0, -0.95, 0.06); yusuf.grup.scale.setScalar(0.72);
        for (let i = 0; i < 5; i++) mesh(panel, kotak(0.045, 1.85, 0.03), M(0x9fb4c8), [-0.64 + i * 0.32, -0.02, 0.15], [0, 0, 0], false);
        const T_TOLAK = S.saat('menolak keluar', 3.4);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const kagum = smooth(seg(lt, 0.3, 1.1));
          raja.grup.position.y = 0.72 + 0.10 * kagum; // bangkit dari takhta
          raja.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 1.5, kagum) + 0.08 * Math.sin(lt * 3.4); });
          goyang(raja, lt, 0.05, 2.9);
          utusan.kepala.rotation.x = 0.24 + 0.05 * Math.sin(lt * 2.6);
          utusan.lengan[1].rotation.z = 1.3 + 0.12 * Math.sin(lt * 3.0);
          goyang(utusan, lt, 0.04, 2.7);
          const tolak = smooth(seg(lt, T_TOLAK, T_TOLAK + 0.7));
          yusuf.kepala.rotation.z = 0.14 * Math.sin(lt * 4.4) * tolak;
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 1.0, tolak); });
          panel.position.y = 2.55 + 0.04 * Math.sin(lt * 1.2);
          goyang(yusuf, lt, 0.035, 2.0);
        } };
      } },
    // 14 · WANITA-WANITA: siluet jauh, tangan berbalut kain, TANPA pisau/darah
    { ...CAHAYA, langit: LANGIT, judul: '\"BAGAIMANA KABAR|*WANITA-WANITA* ITU?\"',
      ucapan: 'Ia berkata, tanyakan dulu kepada raja, bagaimana kabar *wanita-wanita* yang melukai tangan mereka itu.',
      kamera: KAM(0.9, -0.85, 2.05, 1.95, 6.2, 5.6, 1.55),
      bangun(S) {
        const set = setPenjara(S);
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(1.85, 0, -0.5); yusuf.grup.scale.setScalar(1.06);
        const utusan = tokoh(S.grup, { jubah: 0x274156, aksen: EMAS, penutup: 'turban', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 });
        utusan.grup.position.set(-0.45, 0, 0.55); utusan.grup.scale.setScalar(0.98);
        // panel ingatan jauh: tiga wanita berhijab, tangan berbalut kain putih terangkat
        const panel = panelMimpi(S.grup, { w: 2.7, h: 2.0, pos: [-1.55, 2.95, -1.3] });
        const wanita = [[0xc25a7a, 0x274156], [0x7a5aa8, 0xf2b8c6], [0x2e8f86, 0xf2d16b]].map(([w, hj], i) => {
          const t = tokoh(panel, { jubah: w, aksen: EMAS_TERANG, hijab: hj, glow: 0xffe9d8 });
          t.grup.position.set(-0.78 + i * 0.78, -0.88, 0.06); t.grup.scale.setScalar(0.62);
          for (const s of [-1, 1]) { // balutan kain di tangan (kotak putih membungkus tangan)
            const balut = new THREE.Mesh(kotak(0.20, 0.24, 0.05), basic(0xffffff));
            balut.position.set(0, -0.60, 0.03); t.lengan[s < 0 ? 0 : 1].add(balut);
          }
          return t;
        });
        kartu(panel, ['TANGAN BERBALUT'], { w: 1.9, h: 0.5, bg: '#1d2a4d', pos: [0, 0.74, 0.1], px: 56 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          goyang(yusuf, lt, 0.04, 2.2);
          yusuf.lengan[0].rotation.z = -1.5 + 0.12 * Math.sin(lt * 2.8); // menunjuk panel wanita
          yusuf.lengan[1].rotation.z = 0.55;
          goyang(utusan, lt, 0.05, 3.0);
          utusan.kepala.rotation.z = 0.10 * Math.sin(lt * 2.6);
          utusan.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.8 + 0.12 * Math.sin(lt * 3.1)); });
          panel.position.y = 2.95 + 0.04 * Math.sin(lt * 1.15);
          wanita.forEach((t, i) => {
            goyang(t, lt + i * 0.8, 0.04, 2.3);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.85 + 0.14 * Math.sin(lt * 2.6 + i)); }); // tangan berbalut terangkat
          });
          set.cahaya.material.opacity = 0.14 + 0.05 * Math.sin(lt * 1.7);
        } };
      } },
    // 15 · PENUTUP: nama bersih + kartu LANJUT PART 32 (teks saja, tanpa logo/CTA)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM,
      ucapan: 'Yusuf ingin *namanya bersih* dulu. Lanjut *part 32*.',
      kamera: KAM(-0.6, 0.0, 2.05, 1.95, 6.1, 5.2, 1.65),
      bangun(S) {
        const set = setPenjara(S);
        const yusuf = tokoh(S.grup, YUSUF); yusuf.grup.position.set(0.95, 0, -0.35); yusuf.grup.scale.setScalar(1.12);
        const utusan = tokoh(S.grup, { jubah: 0x274156, aksen: EMAS, penutup: 'turban', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 });
        utusan.grup.position.set(-1.85, 0, 0.55); utusan.grup.scale.setScalar(0.96);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 32', 'NAMA YUSUF DIBERSIHKAN?'],
          { w: 3.3, h: 1.25, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.35, -1.85], px: 92 });
        kartuAkhir.scale.setScalar(0.0001);
        const T_LANJUT = S.saat('part 32', 3.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          goyang(yusuf, lt, 0.035, 2.0);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.55 + 0.10 * Math.sin(lt * 2.3)); });
          utusan.kepala.rotation.x = 0.22 + 0.05 * Math.sin(lt * 2.4);
          goyang(utusan, lt, 0.04, 2.6);
          const pop = backOut(clamp((lt - T_LANJUT + 0.55) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, pop));
          kartuAkhir.rotation.z = 0.02 * Math.sin(lt * 1.8) * clamp(pop);
          set.cahaya.material.opacity = 0.16 + 0.06 * Math.sin(lt * 1.8);
        } };
      } },
  ],
});
