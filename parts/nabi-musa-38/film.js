// Nabi Musa Part 38 — bayi Musa dihanyutkan ke sungai Nil (diorama cutout, faceless glowing silhouettes).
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


// ---------- Part 34: Bunyamin & piala raja ----------
const BUNYAMIN = { jubah: 0xf2c14e, aksen: 0x8a5a1d, penutup: 'turban', warnaPenutup: 0xfff3c4, glow: 0xfff3c4, halo: true };
const SAUDARA = [0x6a4a33, 0x5a4232, 0x7a5a3d, 0x4e3a2e];
const PETUGAS = { jubah: 0x274156, aksen: EMAS, penutup: 'peci', warnaPenutup: 0xc23b2e, glow: 0xf2d8b0 };
const PELAYAN = { jubah: 0xb85c38, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0x274156, glow: 0xffe0b8 };
// Yusuf pejabat Mesir: kerah emas lebar horizontal (tanpa trim vertikal pola salib)
function yusufPejabat(parent) {
  const t = tokoh(parent, YUSUF);
  datar(t.grup, kotak(0.96, 0.20, 0.03), EMAS_TERANG, 0, 1.36, 0.03, 1.04);
  datar(t.grup, kotak(0.80, 0.10, 0.03), EMAS, 0, 1.20, 0.032, 1.04);
  for (const x of [-0.32, 0, 0.32]) datar(t.grup, new THREE.CircleGeometry(0.055, 14), 0xc23b2e, x, 1.36, 0.05, 1.15);
  return t;
}
function saudaraRow(parent, n, y = 0, z = 0.55, skala = 0.94, lebar = 1.35) {
  return Array.from({ length: n }, (_, i) => {
    const t = tokoh(parent, { jubah: SAUDARA[i % 4], aksen: 0xb8a888, penutup: 'turban', warnaPenutup: 0xe8dcc0, glow: 0xe8d0ac });
    t.grup.position.set((i - (n - 1) / 2) * lebar, y, z); t.grup.scale.setScalar(skala); return t;
  });
}
// piala raja emas: mangkuk + tangkai + kaki + permata
function piala(parent, skala = 1) {
  const g = grup(parent);
  const mangkuk = datar(g, bentuk([[-0.34, 0.30], [0.34, 0.30], [0.24, -0.08], [0.08, -0.20], [-0.08, -0.20], [-0.24, -0.08]]), EMAS_TERANG, 0, 0.18, 0, 1.07);
  datar(g, kotak(0.72, 0.09, 0.03), EMAS, 0, 0.50, 0.01, 1.05);            // bibir piala
  datar(g, kotak(0.11, 0.30, 0.03), EMAS, 0, -0.18, 0.005, 1.15);          // tangkai
  datar(g, bentuk([[-0.26, -0.42], [0.26, -0.42], [0.14, -0.30], [-0.14, -0.30]]), EMAS_TERANG, 0, 0, 0.005, 1.07); // kaki
  for (const s of [-1, 1]) {                                                // gagang lengkung
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20, Math.PI), basic(EMAS));
    h.position.set(s * 0.36, 0.30, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(h);
  }
  datar(g, new THREE.CircleGeometry(0.075, 16), 0xc23b2e, 0, 0.22, 0.03, 1.15); // permata merah
  for (const x of [-0.20, 0.20]) datar(g, new THREE.CircleGeometry(0.045, 12), 0x2e7d9e, x, 0.16, 0.03, 1.15);
  const kilau = new THREE.Mesh(new THREE.CircleGeometry(0.30, 24), basic(0xffe9b0, { transparent: true, opacity: 0.35, depthWrite: false }));
  kilau.position.z = -0.03; kilau.scale.set(1.5, 1.15, 1); g.add(kilau);
  g.scale.setScalar(skala);
  return { grup: g, kilau };
}
// karung gandum: badan gembung + ikatan leher + bulir menyembul
function karung(parent, { warna = 0xc9a06a, terbuka = false, skala = 1 } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), basic(0x000000, { transparent: true, opacity: 0.18 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1.15, 0.45, 1); g.add(blob);
  const badan = datar(g, new THREE.CircleGeometry(0.46, 28), warna, 0, 0.46, 0, 1.06);
  badan.m.scale.set(0.92, 1.02, 1); badan.o.scale.set(0.92 * 1.06, 1.02 * 1.06, 1);
  datar(g, bentuk([[-0.20, 0], [0.20, 0], [0.30, 0.26], [-0.30, 0.26]]), warna, 0, 0.86, 0.005, 1.08); // leher karung
  datar(g, kotak(0.46, 0.09, 0.03), 0x7a5232, 0, 0.90, 0.02, 1.06);        // tali ikatan
  for (let i = 0; i < 4; i++) // jahitan + label gandum
    datar(g, kotak(0.30, 0.035, 0.02), 0xa98a55, 0, 0.28 + i * 0.16, 0.02, 1.0);
  const isi = grup(g, 0, 1.02, 0.01);
  if (terbuka) for (let i = 0; i < 5; i++) {
    const b = bulir(isi, { hijau: false, skala: 0.42 });
    b.position.set(-0.22 + i * 0.11, -0.10, 0.01); b.rotation.z = (i - 2) * 0.16;
  }
  g.scale.setScalar(skala);
  return { grup: g, badan, isi };
}
// unta kafilah cutout sederhana
function unta(parent, { warna = 0xc9a06a, muatan = true } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), basic(0x000000, { transparent: true, opacity: 0.18 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1.3, 0.4, 1); g.add(blob);
  const badan = datar(g, new THREE.CircleGeometry(0.55, 28), warna, 0, 1.05, 0, 1.06);
  badan.m.scale.set(1.45, 0.78, 1); badan.o.scale.set(1.45 * 1.06, 0.78 * 1.06, 1);
  datar(g, new THREE.CircleGeometry(0.30, 22), warna, -0.05, 1.42, 0.005, 1.08); // punuk
  const leher = datar(g, kotak(0.20, 0.85, 0.03), warna, 0.82, 1.35, 0.005, 1.18);
  leher.m.rotation.z = -0.42; leher.o.rotation.z = -0.42;
  const kepala = grup(g, 1.12, 1.78, 0.01);
  datar(kepala, new THREE.CircleGeometry(0.20, 22), warna, 0, 0, 0, 1.09);
  datar(kepala, new THREE.CircleGeometry(0.11, 16), 0xe8c9a0, 0.16, -0.06, 0.01, 1.1);
  datar(kepala, new THREE.CircleGeometry(0.07, 12), warna, -0.10, 0.18, 0, 1.15);
  const kaki = [-0.55, -0.32, 0.38, 0.60].map((x) => {
    const k = grup(g, x, 0.78, -0.01);
    datar(k, kotak(0.11, 0.78, 0.03), warna, 0, -0.39, 0, 1.22); return k;
  });
  const ekor = grup(g, -0.78, 1.25, -0.01);
  datar(ekor, kotak(0.06, 0.55, 0.02), warna, -0.05, -0.26, 0, 1.3);
  if (muatan) {
    datar(g, kotak(0.78, 0.14, 0.04), 0x7a2e35, -0.05, 1.52, 0.02, 1.05);  // pelana
    const k1 = karung(g, { skala: 0.62 }); k1.grup.position.set(-0.42, 1.30, 0.06);
    const k2 = karung(g, { warna: 0xb08a4a, skala: 0.55 }); k2.grup.position.set(0.34, 1.34, 0.06);
  }
  return { grup: g, kepala, kaki, ekor };
}
// latar Mesir: piramida jauh + matahari + kurma (di atas set ladang/pasir)
function piramida(g) {
  for (const [x, s, w] of [[-2.9, 1.5, 0xd9bd8a], [2.75, 1.15, 0xc9a06a], [1.55, 0.8, 0xe0c491]]) {
    const p = datar(g, bentuk([[-1, 0], [1, 0], [0, 1.25]]), w, x, 0.55, -2.9, 1.02);
    p.m.scale.setScalar(s); p.o.scale.setScalar(s * 1.02);
    const sisi = datar(g, bentuk([[0, 0], [1, 0], [0, 1.25]]), 0xb08a4a, x, 0.55, -2.88, 1.0);
    sisi.m.scale.setScalar(s); sisi.o.scale.setScalar(s);
  }
}
function setGudang(S) {
  const g = S.grup;
  lantaiKarpet(g, 0xffffff, 0x2e7d78);
  dindingHieroglif(g, 0xe8d3ae, false);
  // rak gudang + tumpukan karung + timbangan gandum
  for (const s of [-1, 1]) {
    const rak = grup(g, s * 2.65, 0, -1.35);
    for (const y of [0.45, 1.25, 2.05]) mesh(rak, kotak(1.7, 0.09, 0.7), M(0x7a5232), [0, y, 0]);
    for (const x of [-0.8, 0.8]) mesh(rak, kotak(0.09, 2.3, 0.7), M(0x5b4632), [x, 1.15, 0]);
    for (let i = 0; i < 6; i++) {
      const k = karung(rak, { skala: 0.52, warna: i % 2 ? 0xb08a4a : 0xc9a06a });
      k.grup.position.set(-0.42 + (i % 2) * 0.84, 0.50 + Math.floor(i / 2) * 0.80, 0.12);
    }
  }
  const obors = [obor(g, -1.7, 2.1, -1.8), obor(g, 1.7, 2.1, -1.8)];
  kartu(g, ['GUDANG GANDUM'], { w: 2.3, h: 0.6, bg: '#274156', pos: [0, 3.55, -1.95], px: 60 });
  return { obors };
}
function setPasir(S) {
  const set = setLadang(S, { kering: true });
  piramida(S.grup);
  return set;
}

// ---------- Part 38: bayi Musa dihanyutkan ke sungai Nil ----------
const IBU = { jubah: 0x5d3a6e, aksen: 0xd9a8e8, hijab: 0x8a4fa3, glow: 0xffe9d8 };
const KAKAK = { jubah: 0x2e6b62, aksen: 0x9fe8d8, hijab: 0x1f9a8a, glow: 0xffe9d8 };
const ISTRI = { jubah: 0xf0d3dc, aksen: EMAS_TERANG, hijab: 0xe86a92, glow: 0xfff0e0 };
const FIRAUN = { jubah: 0x2b2b3a, aksen: EMAS_TERANG, penutup: 'mahkota', glow: 0xd8c8a8 };
const BANI = [0x8a6a45, 0x75552f, 0x9a7a55, 0x6a4a33];
function berkasEmas(parent, x = 0, lebar = 1.5, opacity = 0.18) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(lebar, 4.4),
    basic(0xffe9b0, { transparent: true, opacity, depthWrite: false }));
  b.position.set(x, 2.6, -0.75); b.rotation.z = 0.16; parent.add(b); return b;
}
function redup(parent, opacity = 0.16) {
  const r = new THREE.Mesh(new THREE.PlaneGeometry(9, 7),
    basic(0x27355e, { transparent: true, opacity, depthWrite: false }));
  r.position.set(0, 2.2, 1.9); parent.add(r); return r;
}
// bayi Musa: bundel bercahaya lembut, tanpa wajah detail
function bayiBundel(parent, skala = 1) {
  const g = grup(parent);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28),
    basic(0xffe9b0, { transparent: true, opacity: 0.40, depthWrite: false }));
  halo.position.z = -0.03; halo.scale.set(1.25, 0.85, 1); g.add(halo);
  const badan = datar(g, new THREE.CircleGeometry(0.30, 28), 0xfff3d8, 0, 0, 0, 1.06);
  badan.m.scale.set(1.35, 0.82, 1); badan.o.scale.set(1.35 * 1.06, 0.82 * 1.06, 1);
  for (let i = 0; i < 3; i++) { // lilitan kain
    const l = datar(g, kotak(0.07, 0.46, 0.02), i % 2 ? 0x7fd1c0 : 0xf2c14e, -0.18 + i * 0.18, 0, 0.015, 1.0);
    l.m.rotation.z = 0.5; l.o.rotation.z = 0.5;
  }
  datar(g, new THREE.CircleGeometry(0.14, 22), 0xffe9c8, 0.30, 0.10, 0.02, 1.06); // kepala bercahaya polos
  g.scale.setScalar(skala);
  return { grup: g, halo };
}
// peti kayu di sungai
function peti(parent, { bayi = true, skala = 1 } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), basic(0x0d3a4d, { transparent: true, opacity: 0.35 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -0.30; blob.scale.set(1.35, 0.45, 1); g.add(blob);
  datar(g, bentuk([[-0.62, 0.18], [0.62, 0.18], [0.48, -0.30], [-0.48, -0.30]]), 0x9a6a3d, 0, 0, 0, 1.04);
  for (let i = 0; i < 3; i++) datar(g, kotak(1.16 - i * 0.09, 0.045, 0.02), 0x75552f, 0, 0.08 - i * 0.15, 0.015, 1.0);
  datar(g, kotak(1.32, 0.10, 0.03), 0xb5854a, 0, 0.22, 0.01, 1.04); // bibir peti
  const tutup = datar(g, bentuk([[-0.58, 0], [0.58, 0], [0.40, 0.20], [-0.40, 0.20]]), 0xb5854a, -0.28, 0.34, -0.03, 1.04);
  tutup.m.rotation.z = 0.38; tutup.o.rotation.z = 0.38;
  let b = null;
  if (bayi) { b = bayiBundel(g, 0.92); b.grup.position.set(0.08, 0.34, 0.03); }
  g.scale.setScalar(skala);
  return { grup: g, bayi: b };
}
function papirus(parent, x, z, skala = 1) {
  const g = grup(parent, x, 0, z);
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * 0.16, h = 1.15 + hash(i + x * 10) * 0.55;
    const batang = datar(g, kotak(0.05, h, 0.02), 0x4e8f4a, dx, h / 2, 0, 1.3);
    batang.m.rotation.z = (i - 2) * 0.07; batang.o.rotation.z = batang.m.rotation.z;
    const kepala = datar(g, new THREE.CircleGeometry(0.14, 16), 0x8fce62, dx + (i - 2) * 0.05, h + 0.10, 0.01, 1.08);
    kepala.m.scale.set(1.25, 0.62, 1); kepala.o.scale.set(1.25 * 1.08, 0.62 * 1.08, 1);
  }
  g.scale.setScalar(skala);
  return g;
}
function perahu(parent, x, z, skala = 0.8) {
  const g = grup(parent, x, 0.28, z);
  datar(g, bentuk([[-0.95, 0.18], [0.95, 0.18], [0.62, -0.22], [-0.62, -0.22]]), 0x8a5a33, 0, 0, 0, 1.04);
  datar(g, kotak(0.06, 1.25, 0.02), 0x5b4632, 0, 0.75, -0.01, 1.2);
  datar(g, bentuk([[0.04, 0.35], [0.04, 1.32], [0.72, 0.42]]), 0xf2ead8, 0, 0, 0, 1.04);
  g.scale.setScalar(skala);
  return g;
}
// tepi sungai Nil: pasir depan, air tengah, papirus, piramida + perahu jauh
function setNil(S, { malam = false } = {}) {
  const g = S.grup;
  const pasir = new THREE.Mesh(kotak(9.5, 0.12, 6.0), M(malam ? 0xa8906a : 0xe0c491));
  pasir.position.set(0, -0.06, 0.2); pasir.receiveShadow = true; g.add(pasir);
  mesh(g, kotak(9.5, 0.07, 2.55), M(malam ? 0x1f5a78 : 0x2e8fb8), [0, 0.02, -1.05], [0, 0, 0], false);
  mesh(g, kotak(9.5, 0.05, 0.34), M(0x6db35a), [0, 0.03, 0.38], [0, 0, 0], false); // rumput tepi
  const ombak = [];
  for (let i = 0; i < 9; i++) {
    const o = mesh(g, kotak(0.55 + hash(i) * 0.5, 0.035, 0.06), M(0xbfe3f2),
      [-3.6 + i * 0.92, 0.07, -0.45 - (i % 3) * 0.55], [0, 0, 0], false);
    ombak.push(o);
  }
  piramida(g);
  const p = perahu(g, -2.35, -2.05, 0.78);
  const pap = [papirus(g, -2.75, 0.15, 1.0), papirus(g, 2.8, 0.05, 1.12), papirus(g, 2.25, -0.55, 0.8)];
  const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.5, 30),
    basic(malam ? 0xfff3c4 : 0xffd98a, { transparent: true, opacity: 0.95 }));
  matahari.position.set(malam ? -2.6 : 2.65, 3.6, -3.2); g.add(matahari);
  if (malam) { const sabit = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), basic(0x27355e));
    sabit.position.set(-2.38, 3.72, -3.18); g.add(sabit); }
  return { ombak, perahu: p, papirus: pap, matahari };
}
function ombakJalan(set, lt, kec = 0.55) {
  set.ombak.forEach((o, i) => { o.position.x = -3.6 + ((i * 0.92 + lt * kec) % 7.4); });
  set.perahu.position.y = 0.28 + 0.035 * Math.sin(lt * 1.7);
  set.perahu.rotation.z = 0.03 * Math.sin(lt * 1.4);
  set.papirus.forEach((p, i) => { p.rotation.z = 0.025 * Math.sin(lt * 1.8 + i * 1.7); });
}
function rumah(parent, x, z, skala = 1, redupLampu = false) {
  const g = grup(parent, x, 0, z);
  mesh(g, kotak(1.5, 1.25, 0.9), M(0xd9bd8a), [0, 0.62, 0]);
  mesh(g, kotak(1.66, 0.14, 1.02), M(0xb08a4a), [0, 1.32, 0]);
  datar(g, kotak(0.42, 0.78, 0.03), 0x5b4632, -0.32, 0.39, 0.47, 1.05);
  datar(g, kotak(0.36, 0.36, 0.03), redupLampu ? 0x8a7452 : 0xffd98a, 0.38, 0.82, 0.47, 1.05);
  g.scale.setScalar(skala);
  return g;
}
function baniRow(parent, n, z = 0.55, skala = 0.92, lebar = 1.12) {
  return Array.from({ length: n }, (_, i) => {
    const t = tokoh(parent, { jubah: BANI[i % 4], aksen: 0xb8a888, penutup: 'turban', warnaPenutup: 0xe8dcc0, glow: 0xe8d0ac });
    t.grup.position.set((i - (n - 1) / 2) * lebar, 0, z); t.grup.scale.setScalar(skala); return t;
  });
}

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 · HOOK: ibu menghanyutkan bayinya ke sungai demi menyelamatkannya
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Seorang ibu *membuang bayinya* sendiri ke *sungai* demi menyelamatkannya.',
      kamera: KAM(-0.8, 0.55, 2.05, 1.9, 6.2, 5.3, 1.35),
      bangun(S) {
        const set = setNil(S);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.55, -0.05, 0.75); ibu.grup.scale.setScalar(1.08);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(-2.35, 0, 0.35); kakak.grup.scale.setScalar(0.86);
        const pt = peti(S.grup, { skala: 1.05 }); pt.grup.position.set(-0.25, 0.42, -0.55);
        const T_SUNGAI = S.saat('sungai', 2.6);
        return { aksi(lt) {
          ombakJalan(set, lt);
          const lepas = smooth(seg(lt, T_SUNGAI - 0.5, T_SUNGAI + 1.6));
          pt.grup.position.x = lerp(-0.25, 1.25, lepas);
          pt.grup.position.y = 0.42 + 0.045 * Math.sin(lt * 2.6);
          pt.grup.rotation.z = 0.035 * Math.sin(lt * 2.2);
          pt.bayi.halo.material.opacity = 0.35 + 0.15 * Math.sin(lt * 3.0);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.85, 1.35, lepas); });
          ibu.kepala.rotation.x = lerp(0.10, 0.30, lepas);
          goyang(ibu, lt, 0.03, 1.8);
          kakak.kepala.rotation.x = 0.22; goyang(kakak, lt, 0.035, 2.1);
        } };
      } },
    // 2 · Bani Israel di Mesir, Fir'aun menindas (rumah redup, siluet jauh)
    { ...CAHAYA, langit: LANGIT, ucapan: '*Bani Israel* tinggal di Mesir. Tapi Fir\'aun *menindas* mereka.',
      kamera: KAM(0.85, -0.6, 2.1, 1.95, 6.4, 5.6, 1.45),
      bangun(S) {
        const set = setPasir(S);
        rumah(S.grup, -2.15, -1.5, 1.05); rumah(S.grup, -0.75, -1.75, 0.92, true); rumah(S.grup, 0.55, -1.6, 1.0);
        kartu(S.grup, ['MESIR'], { w: 1.55, h: 0.55, bg: '#274156', pos: [-1.55, 3.35, -1.9], px: 62 });
        const bani = baniRow(S.grup, 4, 0.65, 0.92, 1.05);
        bani.forEach((t) => { t.grup.position.x -= 0.55; });
        const firaun = tokoh(S.grup, FIRAUN); firaun.grup.position.set(2.05, 0.12, -0.35); firaun.grup.scale.setScalar(1.14);
        const selubung = redup(S.grup, 0.03);
        const T_TINDAS = S.saat('menindas', 3.4);
        return { aksi(lt) {
          const tindas = smooth(seg(lt, T_TINDAS - 0.5, T_TINDAS + 0.8));
          firaun.lengan[1].rotation.z = lerp(0.6, 1.95, tindas);
          firaun.lengan[0].rotation.z = -0.55;
          goyang(firaun, lt, 0.025, 1.7);
          bani.forEach((t, i) => {
            t.kepala.rotation.x = lerp(0.08, 0.42, tindas) + 0.03 * Math.sin(lt * 2.2 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 0.85, tindas); });
            goyang(t, lt + i, 0.03, 2.0);
          });
          selubung.material.opacity = lerp(0.03, 0.16, tindas);
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.03 * Math.sin(lt * 1.6 + i * 2); });
        } };
      } },
    // 3 · Mimpi Fir'aun: anak cahaya jauh di panel mimpi, mahkota goyah
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Fir\'aun *bermimpi* ada *anak laki-laki* Bani Israel yang akan *menghancurkan kekuasaannya*.',
      kamera: KAM(-0.7, 0.6, 2.1, 1.95, 6.3, 5.5, 1.6),
      bangun(S) {
        const set = setIstana(S, { malam: true });
        const panel = panelMimpi(S.grup, { w: 4.1, h: 2.65, pos: [-0.35, 2.55, -1.5] });
        const anak = tokoh(panel, { jubah: 0xfff3c4, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0xffffff, glow: 0xfff8dc, halo: true });
        anak.grup.position.set(-0.55, -1.05, 0.06); anak.grup.scale.setScalar(0.78);
        const mahkota = datar(panel, bentuk([[-0.42, 0], [0.42, 0], [0.42, 0.34], [0.2, 0.14], [0, 0.44], [-0.2, 0.14], [-0.42, 0.34]]),
          EMAS_TERANG, 0.95, -0.25, 0.06, 1.06);
        const firaun = tokoh(S.grup, FIRAUN); firaun.grup.position.set(1.65, 0, 0.65); firaun.grup.scale.setScalar(1.08);
        const T_HANCUR = S.saat('menghancurkan kekuasaannya', 4.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const hancur = smooth(seg(lt, T_HANCUR - 0.6, T_HANCUR + 0.9));
          mahkota.m.rotation.z = lerp(0.06 * Math.sin(lt * 2.0), -0.85, hancur);
          mahkota.o.rotation.z = mahkota.m.rotation.z;
          mahkota.m.position.y = lerp(-0.25, -0.85, hancur); mahkota.o.position.y = mahkota.m.position.y;
          anak.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.6, 1.5, hancur); });
          anak.grup.position.y = -1.05 + 0.04 * Math.sin(lt * 2.2);
          firaun.kepala.rotation.x = lerp(0.05, 0.32, hancur);
          firaun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.15, hancur); });
          goyang(firaun, lt, 0.04, 2.6);
          panel.position.y = 2.55 + 0.03 * Math.sin(lt * 1.5);
        } };
      } },
    // 4 · Perintah Fir'aun: kartu perintah + prajurit siluet jauh, tanpa kekerasan grafis
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Fir\'aun pun *memerintahkan* semua *bayi laki-laki* Bani Israel *dibunuh*.',
      kamera: KAM(0.75, -0.55, 2.08, 1.95, 6.3, 5.5, 1.55),
      bangun(S) {
        const set = setIstana(S, { malam: true });
        const firaun = tokoh(S.grup, FIRAUN); firaun.grup.position.set(0.35, 0.30, -0.55); firaun.grup.scale.setScalar(1.16);
        const kartuPerintah = kartu(S.grup, ['PERINTAH', "FIR'AUN"], { w: 2.25, h: 1.05, bg: '#3a2438', aksen: '#ffd400', pos: [-1.45, 3.15, -1.85], px: 72 });
        kartuPerintah.scale.setScalar(0.0001);
        const prajurit = [-1, 1].map((s) => {
          const t = tokoh(S.grup, { jubah: 0x37424e, aksen: 0xc23b2e, penutup: 'peci', warnaPenutup: 0xc23b2e, glow: 0xc8b090 });
          t.grup.position.set(s * 1.95, 0, 0.55); t.grup.scale.setScalar(0.98); return t;
        });
        rumah(S.grup, 2.15, -1.65, 0.85, true);
        const selubung = redup(S.grup, 0.08);
        const T_PERINTAH = S.saat('memerintahkan', 1.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const perintah = smooth(seg(lt, T_PERINTAH - 0.4, T_PERINTAH + 0.7));
          firaun.lengan[1].rotation.z = lerp(0.6, 2.05, perintah);
          firaun.lengan[0].rotation.z = -0.6;
          goyang(firaun, lt, 0.03, 1.9);
          const pop = backOut(clamp((lt - T_PERINTAH + 0.3) / 0.5));
          kartuPerintah.scale.setScalar(Math.max(0.0001, pop));
          prajurit.forEach((t, i) => {
            t.kepala.rotation.x = 0.30 * perintah;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 0.95, perintah); });
            goyang(t, lt + i, 0.028, 2.0);
          });
          selubung.material.opacity = lerp(0.08, 0.18, perintah);
        } };
      } },
    // 5 · Lahirlah Musa, ibunya sangat ketakutan (bayangan prajurit jauh di jendela)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Saat itu *lahirlah Musa*. Ibunya *sangat ketakutan*.',
      kamera: KAM(-0.65, 0.5, 2.0, 1.88, 6.1, 5.2, 1.45),
      bangun(S) {
        lantaiKarpet(S.grup, 0xa8906a, 0x4a3a5e);
        dindingHieroglif(S.grup, 0xcbb086, true);
        const obors = [obor(S.grup, -2.5, 1.9, -1.8)];
        mesh(S.grup, kotak(0.95, 1.15, 0.08), M(0xffe9b0), [2.05, 2.45, -2.0], [0, 0, 0], false); // jendela cahaya
        const bayang = tokoh(S.grup, { jubah: 0x27355e, aksen: 0x27355e, penutup: 'peci', warnaPenutup: 0x27355e, glow: 0x3a4a6e });
        bayang.grup.position.set(2.05, 1.05, -1.9); bayang.grup.scale.setScalar(0.72);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-0.55, 0, 0.55); ibu.grup.scale.setScalar(1.12);
        const bayi = bayiBundel(S.grup, 1.05); bayi.grup.position.set(-0.55, 1.02, 0.95);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(0.75, 0, 0.65); kakak.grup.scale.setScalar(0.86);
        const T_TAKUT = S.saat('sangat ketakutan', 2.9);
        return { aksi(lt) {
          hidupkanObor(obors, lt);
          const takut = smooth(seg(lt, T_TAKUT - 0.5, T_TAKUT + 0.7));
          ibu.grup.position.x = -0.55 + 0.018 * Math.sin(lt * 14) * takut;
          ibu.kepala.rotation.x = lerp(0.18, 0.34, takut);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.95, 1.25, takut); });
          bayi.grup.position.y = 1.02 + 0.03 * Math.sin(lt * 2.4);
          bayi.halo.material.opacity = 0.38 + 0.16 * Math.sin(lt * 3.2);
          bayang.grup.position.x = 2.05 + 0.35 * Math.sin(lt * 0.9);
          kakak.kepala.rotation.x = lerp(0.10, 0.30, takut);
          goyang(kakak, lt, 0.035, 2.2);
        } };
      } },
    // 6 · Allah mewahyukan kepadanya (cahaya emas + kartu wahyu)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: '*Allah mewahyukan* kepadanya.',
      kamera: KAM(0.6, -0.35, 2.05, 1.9, 6.1, 5.2, 1.5),
      bangun(S) {
        lantaiKarpet(S.grup, 0xa8906a, 0x4a3a5e);
        dindingHieroglif(S.grup, 0xcbb086, true);
        const berkas = berkasEmas(S.grup, -0.45, 1.9, 0.10);
        const kartuWahyu = kartu(S.grup, ['WAHYU ALLAH'], { w: 2.35, h: 0.68, bg: '#1d2a4d', aksen: '#ffd400', pos: [0.85, 3.35, -1.9], px: 66 });
        kartuWahyu.scale.setScalar(0.0001);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-0.55, 0, 0.55); ibu.grup.scale.setScalar(1.12);
        const bayi = bayiBundel(S.grup, 1.05); bayi.grup.position.set(-0.55, 1.02, 0.95);
        return { aksi(lt) {
          const turun = smooth(seg(lt, 0.15, 1.3));
          berkas.material.opacity = lerp(0.10, 0.34, turun) + 0.04 * Math.sin(lt * 2.4);
          const pop = backOut(clamp((lt - 0.35) / 0.5));
          kartuWahyu.scale.setScalar(Math.max(0.0001, pop));
          ibu.kepala.rotation.x = lerp(0.30, -0.10, turun);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(1.1, 0.85, turun); });
          goyang(ibu, lt, 0.028, 1.8);
          bayi.grup.position.y = 1.02 + 0.035 * Math.sin(lt * 2.4);
          bayi.halo.material.opacity = 0.40 + 0.18 * Math.sin(lt * 3.2);
        } };
      } },
    // 7 · Susuilah dia; jika khawatir, hanyutkanlah dia ke sungai
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Susuilah dia*. Jika engkau khawatir, *hanyutkanlah dia* ke sungai.',
      kamera: KAM(-0.7, 0.55, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setNil(S);
        const berkas = berkasEmas(S.grup, -1.15, 1.6, 0.16);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.35, 0, 0.75); ibu.grup.scale.setScalar(1.1);
        const bayi = bayiBundel(S.grup, 1.0); bayi.grup.position.set(-1.35, 1.05, 1.12);
        const pt = peti(S.grup, { bayi: false, skala: 1.0 }); pt.grup.position.set(0.85, 0.40, -0.35);
        const T_HANYUT = S.saat('hanyutkanlah dia', 3.2);
        return { aksi(lt) {
          ombakJalan(set, lt);
          const arah = smooth(seg(lt, T_HANYUT - 0.5, T_HANYUT + 1.2));
          bayi.grup.position.x = lerp(-1.35, 0.55, arah);
          bayi.grup.position.y = lerp(1.05, 0.78, arah) + 0.03 * Math.sin(lt * 2.5);
          bayi.halo.material.opacity = 0.38 + 0.16 * Math.sin(lt * 3.1);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(1.05, 1.45, arah); });
          ibu.kepala.rotation.x = lerp(-0.05, 0.24, arah);
          goyang(ibu, lt, 0.03, 1.8);
          pt.grup.position.y = 0.40 + 0.04 * Math.sin(lt * 2.6);
          berkas.material.opacity = 0.15 + 0.05 * Math.sin(lt * 2.2);
        } };
      } },
    // 8 · Jangan takut, jangan bersedih; Kami akan mengembalikannya
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Jangan takut* dan *jangan bersedih*. *Kami akan mengembalikannya* kepadamu.',
      kamera: KAM(0.7, -0.5, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setNil(S);
        const berkas = berkasEmas(S.grup, 0.1, 2.1, 0.14);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.45, 0, 0.75); ibu.grup.scale.setScalar(1.1);
        const pt = peti(S.grup, { skala: 1.05 }); pt.grup.position.set(0.15, 0.42, -0.45);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(1.85, 0, 0.55); kakak.grup.scale.setScalar(0.86);
        const T_KEMBALI = S.saat('Kami akan mengembalikannya', 2.8);
        return { aksi(lt) {
          ombakJalan(set, lt, 0.4);
          const tenang = smooth(seg(lt, 0.3, 2.0));
          const janji = smooth(seg(lt, T_KEMBALI - 0.5, T_KEMBALI + 0.9));
          ibu.kepala.rotation.x = lerp(0.32, 0.02, tenang);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.8, 1.25, janji); });
          goyang(ibu, lt, 0.028, 1.8);
          pt.grup.position.y = 0.42 + 0.045 * Math.sin(lt * 2.6);
          pt.grup.rotation.z = 0.03 * Math.sin(lt * 2.2);
          pt.bayi.halo.material.opacity = lerp(0.35, 0.62, janji) + 0.10 * Math.sin(lt * 3.0);
          berkas.material.opacity = lerp(0.14, 0.32, janji) + 0.04 * Math.sin(lt * 2.3);
          kakak.kepala.rotation.x = lerp(0.26, 0.08, tenang);
          goyang(kakak, lt, 0.035, 2.1);
        } };
      } },
    // 9 · Ibu meletakkan bayinya di peti
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Ibu Musa *meletakkan bayinya* di peti',
      kamera: KAM(-0.6, 0.45, 2.0, 1.88, 6.1, 5.2, 1.3),
      bangun(S) {
        const set = setNil(S);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.25, -0.08, 0.8); ibu.grup.scale.setScalar(1.1);
        const pt = peti(S.grup, { bayi: false, skala: 1.12 }); pt.grup.position.set(0.35, 0.40, -0.3);
        const bayi = bayiBundel(S.grup, 1.0); bayi.grup.position.set(-0.75, 1.15, 0.75);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(1.9, 0, 0.6); kakak.grup.scale.setScalar(0.86);
        return { aksi(lt) {
          ombakJalan(set, lt, 0.4);
          const letak = smooth(seg(lt, 0.35, 1.7));
          bayi.grup.position.x = lerp(-0.75, 0.42, letak);
          bayi.grup.position.y = lerp(1.15, 0.80, letak) + 0.025 * Math.sin(lt * 2.5);
          bayi.grup.position.z = lerp(0.75, -0.22, letak);
          bayi.halo.material.opacity = 0.40 + 0.16 * Math.sin(lt * 3.1);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(1.15, 1.5, letak); });
          ibu.kepala.rotation.x = lerp(0.15, 0.32, letak);
          goyang(ibu, lt, 0.028, 1.8);
          pt.grup.position.y = 0.40 + 0.04 * Math.sin(lt * 2.6);
          kakak.kepala.rotation.x = 0.20; goyang(kakak, lt, 0.035, 2.1);
        } };
      } },
    // 10 · Lalu menghanyutkannya ke sungai Nil
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'lalu *menghanyutkannya* ke *sungai Nil*.',
      kamera: KAM(-0.85, 0.75, 2.05, 1.9, 6.2, 5.3, 1.3),
      bangun(S) {
        const set = setNil(S);
        kartu(S.grup, ['SUNGAI NIL'], { w: 2.0, h: 0.58, bg: '#274156', pos: [-1.5, 3.4, -1.9], px: 60 });
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.85, 0, 0.8); ibu.grup.scale.setScalar(1.08);
        const pt = peti(S.grup, { skala: 1.08 }); pt.grup.position.set(-0.55, 0.42, -0.5);
        const T_NIL = S.saat('sungai Nil', 1.5);
        return { aksi(lt) {
          ombakJalan(set, lt, 0.8);
          const arus = smooth(seg(lt, 0.15, 2.2));
          pt.grup.position.x = lerp(-0.55, 1.55, arus);
          pt.grup.position.y = 0.42 + 0.05 * Math.sin(lt * 2.8);
          pt.grup.rotation.z = 0.04 * Math.sin(lt * 2.4);
          pt.bayi.halo.material.opacity = 0.40 + 0.16 * Math.sin(lt * 3.0);
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(1.45, 0.95, arus); });
          ibu.kepala.rotation.x = 0.28;
          goyang(ibu, lt, 0.03, 1.8);
        } };
      } },
    // 11 · Kakak Musa mengikuti peti dari jauh
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Kakak Musa* mengikuti peti itu *dari jauh*.',
      kamera: KAM(-0.8, 0.7, 2.05, 1.9, 6.2, 5.3, 1.35),
      bangun(S) {
        const set = setNil(S);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(-1.9, 0, 0.85); kakak.grup.scale.setScalar(0.92);
        const pt = peti(S.grup, { skala: 1.0 }); pt.grup.position.set(0.55, 0.42, -0.6);
        return { aksi(lt) {
          ombakJalan(set, lt, 0.7);
          const jalan = smooth(seg(lt, 0.1, 2.5));
          kakak.grup.position.x = lerp(-1.9, 0.15, jalan);
          kakak.grup.position.y = 0.045 * Math.abs(Math.sin(lt * 6.4));
          kakak.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.75 + 0.35 * Math.sin(lt * 6.4 + (s ? 0 : Math.PI))); });
          kakak.kepala.rotation.x = 0.14;
          goyang(kakak, lt, 0.035, 2.2);
          pt.grup.position.x = lerp(0.55, 1.95, jalan);
          pt.grup.position.y = 0.42 + 0.045 * Math.sin(lt * 2.7);
          pt.grup.rotation.z = 0.035 * Math.sin(lt * 2.3);
          pt.bayi.halo.material.opacity = 0.40 + 0.15 * Math.sin(lt * 3.0);
        } };
      } },
    // 12 · Peti terbawa arus sampai ke istana Fir'aun
    { ...CAHAYA, langit: LANGIT, ucapan: 'Peti itu *terbawa arus* sampai ke *istana Fir\'aun*.',
      kamera: KAM(-0.75, 0.65, 2.08, 1.92, 6.3, 5.4, 1.45),
      bangun(S) {
        const set = setIstana(S);
        mesh(S.grup, kotak(9.5, 0.07, 2.0), M(0x2e8fb8), [0, 0.03, 1.15], [0, 0, 0], false); // sungai di depan istana
        const ombak = [];
        for (let i = 0; i < 7; i++) ombak.push(mesh(S.grup, kotak(0.6, 0.035, 0.06), M(0xbfe3f2), [-3.2 + i * 1.05, 0.08, 0.85 + (i % 2) * 0.55], [0, 0, 0], false));
        kartu(S.grup, ['ISTANA'], { w: 1.7, h: 0.55, bg: '#274156', pos: [-1.7, 3.5, -1.9], px: 62 });
        const pt = peti(S.grup, { skala: 1.08 }); pt.grup.position.set(-1.7, 0.42, 1.05);
        const istri = tokoh(S.grup, ISTRI); istri.grup.position.set(2.0, 0, 0.15); istri.grup.scale.setScalar(1.0);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(-2.45, 0, 0.35); kakak.grup.scale.setScalar(0.84);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          ombak.forEach((o, i) => { o.position.x = -3.2 + ((i * 1.05 + lt * 0.7) % 6.8); });
          const arus = smooth(seg(lt, 0.1, 2.7));
          pt.grup.position.x = lerp(-1.7, 0.85, arus);
          pt.grup.position.y = 0.42 + 0.045 * Math.sin(lt * 2.7);
          pt.grup.rotation.z = 0.035 * Math.sin(lt * 2.3);
          pt.bayi.halo.material.opacity = 0.40 + 0.16 * Math.sin(lt * 3.0);
          istri.kepala.rotation.x = lerp(0.05, 0.26, arus);
          istri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.1, arus); });
          goyang(istri, lt, 0.032, 2.0);
          kakak.kepala.rotation.x = 0.18; goyang(kakak, lt, 0.035, 2.1);
        } };
      } },
    // 13 · Ditemukan oleh istri Fir'aun
    { ...CAHAYA, langit: LANGIT, ucapan: 'Dan *ditemukan* oleh *istri Fir\'aun*.',
      kamera: KAM(0.7, -0.45, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setIstana(S);
        mesh(S.grup, kotak(9.5, 0.07, 2.0), M(0x2e8fb8), [0, 0.03, 1.15], [0, 0, 0], false);
        const pt = peti(S.grup, { skala: 1.12 }); pt.grup.position.set(-0.35, 0.42, 0.95);
        const istri = tokoh(S.grup, ISTRI); istri.grup.position.set(1.35, -0.05, 0.55); istri.grup.scale.setScalar(1.08);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(-2.3, 0, 0.3); kakak.grup.scale.setScalar(0.84);
        const pap = papirus(S.grup, -1.85, 0.75, 0.9);
        const T_TEMU = S.saat('istri', 1.4);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const temu = smooth(seg(lt, T_TEMU - 0.6, T_TEMU + 0.8));
          istri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.7, 1.5, temu); });
          istri.kepala.rotation.x = lerp(0.12, 0.34, temu);
          goyang(istri, lt, 0.032, 2.0);
          pt.grup.position.y = 0.42 + 0.04 * Math.sin(lt * 2.6);
          pt.grup.rotation.z = 0.03 * Math.sin(lt * 2.2);
          pt.bayi.halo.material.opacity = lerp(0.42, 0.68, temu) + 0.10 * Math.sin(lt * 3.1);
          kakak.kepala.rotation.x = lerp(0.24, 0.05, temu);
          goyang(kakak, lt, 0.035, 2.1);
          pap.rotation.z = 0.025 * Math.sin(lt * 1.8);
        } };
      } },
    // 14 · PENUTUP: kartu LANJUT PART 39 (teks saja, tanpa logo/CTA)
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Lanjut *part 39*.',
      kamera: KAM(-0.5, 0.0, 2.05, 1.92, 6.1, 5.2, 1.5),
      bangun(S) {
        const set = setNil(S);
        const ibu = tokoh(S.grup, IBU); ibu.grup.position.set(-1.85, 0, 0.65); ibu.grup.scale.setScalar(1.02);
        const kakak = tokoh(S.grup, KAKAK); kakak.grup.position.set(-0.95, 0, 0.8); kakak.grup.scale.setScalar(0.86);
        const pt = peti(S.grup, { skala: 1.1 }); pt.grup.position.set(0.35, 0.42, -0.45);
        const istri = tokoh(S.grup, ISTRI); istri.grup.position.set(1.85, 0, 0.55); istri.grup.scale.setScalar(1.04);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 39', "BAYI DI ISTANA FIR'AUN?"],
          { w: 3.35, h: 1.25, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.35, -1.85], px: 90 });
        kartuAkhir.scale.setScalar(0.0001);
        const T_LANJUT = S.saat('part 39', 0.7);
        return { aksi(lt) {
          ombakJalan(set, lt, 0.45);
          goyang(ibu, lt, 0.03, 1.8); ibu.kepala.rotation.x = 0.16;
          ibu.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.95; });
          goyang(kakak, lt, 0.035, 2.1); kakak.kepala.rotation.x = 0.10;
          goyang(istri, lt, 0.032, 2.0); istri.kepala.rotation.x = 0.24;
          istri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 1.25; });
          pt.grup.position.y = 0.42 + 0.045 * Math.sin(lt * 2.6);
          pt.bayi.halo.material.opacity = 0.45 + 0.16 * Math.sin(lt * 3.0);
          const pop = backOut(clamp((lt - T_LANJUT + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, pop));
          kartuAkhir.rotation.z = 0.02 * Math.sin(lt * 1.8) * clamp(pop);
        } };
      } },
  ],
});
