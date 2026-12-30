// Nabi Yusuf Part 34 — Bunyamin & piala raja (diorama cutout, faceless glowing silhouettes).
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

// ---------- Part 41: Musa di Madian, ditawari pekerjaan dan istri ----------
const MUSA = { jubah: 0x6b7a3a, aksen: 0xd9c98a, penutup: 'turban', warnaPenutup: 0xf2ead8, glow: 0xfff3c4, halo: true };
const WANITA1 = { jubah: 0x7a4a6e, aksen: 0xf2c9e0, hijab: 0xb84a8a, glow: 0xffe9d8 };
const WANITA2 = { jubah: 0x2e6b62, aksen: 0x9fe8d8, hijab: 0x1f9a8a, glow: 0xffe9d8 };
const AYAH = { jubah: 0xe8dcc0, aksen: 0xb08a4a, penutup: 'turban', warnaPenutup: 0xffffff, glow: 0xffe9c8 };
function berkasEmas(parent, x = 0, lebar = 1.5, opacity = 0.18) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(lebar, 4.4),
    basic(0xffe9b0, { transparent: true, opacity, depthWrite: false }));
  b.position.set(x, 2.6, -0.75); b.rotation.z = 0.16; parent.add(b); return b;
}
function tongkat(parent, x, y, z, miring = 0.12) {
  const t = datar(parent, kotak(0.07, 1.55, 0.03), 0x7a5232, x, y, z, 1.25);
  t.m.rotation.z = miring; t.o.rotation.z = miring;
  const kait = datar(parent, new THREE.TorusGeometry(0.16, 0.035, 8, 20, Math.PI), 0x7a5232, x - Math.sin(miring) * 0.78, y + 0.78, z, 1.1);
  kait.m.rotation.z = miring + 0.4; kait.o.rotation.z = miring + 0.4;
  return t;
}
function pohon(parent, x, z, skala = 1) {
  const g = grup(parent, x, 0, z);
  mesh(g, new THREE.CylinderGeometry(0.10, 0.17, 1.7, 8), M(0x7a5232), [0, 0.85, 0], [0, 0, 0.08]);
  const daun = grup(g, 0.12, 1.95, 0);
  for (const [dx, dy, r, w] of [[0, 0.25, 0.62, 0x4e8f4a], [-0.5, 0, 0.45, 0x5da354], [0.52, 0.02, 0.48, 0x3f7d3c], [0.1, 0.62, 0.42, 0x6db35a]]) {
    const b = datar(daun, new THREE.CircleGeometry(r, 22), w, dx, dy, 0, 1.05); b.m.scale.y = 0.82; b.o.scale.y = 0.86;
  }
  g.scale.setScalar(skala); return { grup: g, daun };
}
function sumur(parent, x, z, skala = 1) {
  const g = grup(parent, x, 0, z);
  mesh(g, new THREE.CylinderGeometry(0.62, 0.70, 0.62, 14), M(0xb8a888), [0, 0.31, 0]);
  mesh(g, new THREE.CylinderGeometry(0.50, 0.50, 0.08, 14), M(0x2e7d9e), [0, 0.62, 0]);
  for (const s of [-1, 1]) mesh(g, kotak(0.10, 1.35, 0.10), M(0x7a5232), [s * 0.58, 0.95, 0]);
  mesh(g, kotak(1.35, 0.09, 0.09), M(0x5b4632), [0, 1.62, 0]);
  const tali = datar(g, kotak(0.035, 0.75, 0.02), 0x5b4632, 0, 1.25, 0.06, 1.2);
  const ember = datar(g, bentuk([[-0.20, 0.16], [0.20, 0.16], [0.15, -0.18], [-0.15, -0.18]]), 0x9a6a3d, 0, 0.82, 0.07, 1.06);
  datar(g, kotak(0.34, 0.06, 0.02), 0x7fd1e8, 0, 0.96, 0.09, 1.0);
  g.scale.setScalar(skala); return { grup: g, ember, tali };
}
function kambing(parent, { warna = 0xf2ead8, skala = 1 } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), basic(0x000000, { transparent: true, opacity: 0.18 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1.3, 0.45, 1); g.add(blob);
  const badan = datar(g, new THREE.CircleGeometry(0.34, 24), warna, 0, 0.52, 0, 1.06);
  badan.m.scale.set(1.45, 0.85, 1); badan.o.scale.set(1.54, 0.90, 1);
  for (const dx of [-0.32, -0.14, 0.22, 0.38]) datar(g, kotak(0.07, 0.42, 0.02), 0x8a7452, dx, 0.21, -0.01, 1.15);
  const kepala = grup(g, 0.55, 0.78, 0.02);
  datar(kepala, bentuk([[-0.16, 0.14], [0.20, 0.10], [0.26, -0.10], [0.02, -0.22], [-0.16, -0.08]]), warna, 0, 0, 0, 1.08);
  datar(kepala, new THREE.CircleGeometry(0.045, 12), HITAM, 0.08, 0.03, 0.02, 1.0);
  for (const s of [-1, 1]) {
    const tanduk = datar(kepala, new THREE.TorusGeometry(0.13, 0.032, 8, 18, Math.PI * 1.2), 0xb08a4a, -0.08, 0.16, -0.01, 1.1);
    tanduk.m.rotation.z = 2.4 + s * 0.25; tanduk.o.rotation.z = tanduk.m.rotation.z;
    const telinga = datar(kepala, bentuk([[0, 0], [0.22, -0.06], [0.05, -0.16]]), 0xd9c9a8, -0.10, 0.02, -0.01, 1.08);
    telinga.m.rotation.z = s * 0.5; telinga.o.rotation.z = s * 0.5;
  }
  datar(kepala, bentuk([[-0.05, 0], [0.08, 0], [0.01, -0.22]]), 0xd9c9a8, 0.16, -0.18, 0.01, 1.08); // jenggot
  const ekor = datar(g, kotak(0.07, 0.30, 0.02), warna, -0.52, 0.72, -0.01, 1.15);
  ekor.m.rotation.z = 0.7; ekor.o.rotation.z = 0.7;
  g.scale.setScalar(skala); return { grup: g, kepala, ekor };
}
function rumahBatu(parent, x, z, skala = 1, malam = false) {
  const g = grup(parent, x, 0, z);
  mesh(g, kotak(2.1, 1.55, 1.0), M(malam ? 0xa8906a : 0xd9bd8a), [0, 0.78, 0]);
  mesh(g, kotak(2.35, 0.16, 1.15), M(0xb08a4a), [0, 1.64, 0]);
  for (let i = 0; i < 4; i++) mesh(g, kotak(2.12, 0.05, 0.03), M(0xb8a078), [0, 0.35 + i * 0.36, 0.51], [0, 0, 0], false);
  datar(g, kotak(0.52, 0.98, 0.03), 0x5b4632, -0.45, 0.49, 0.52, 1.05);
  datar(g, kotak(0.44, 0.44, 0.03), malam ? 0xffd98a : 0x9fd3e8, 0.52, 0.95, 0.52, 1.05);
  datar(g, kotak(0.05, 0.44, 0.02), 0x5b4632, 0.52, 0.95, 0.54, 1.0);
  g.scale.setScalar(skala); return g;
}
function setPadang(S, { malam = false } = {}) {
  const g = S.grup;
  const tanah = new THREE.Mesh(kotak(9.5, 0.12, 6.0), M(malam ? 0x8a7452 : 0xd9bd8a));
  tanah.position.set(0, -0.06, 0.2); tanah.receiveShadow = true; g.add(tanah);
  for (let i = 0; i < 6; i++) // bukit jauh
    mesh(g, kotak(9.5, 0.05, 0.30), M(malam ? 0x77613f : 0xc9a86a), [0, 0.02, -1.9 + i * 0.62], [0, 0, 0], false);
  const bukit = datar(g, bentuk([[-4.6, 0], [-2.4, 1.15], [-0.6, 0.35], [1.2, 1.35], [3.0, 0.45], [4.6, 0]]), malam ? 0x5a6a8a : 0xb8c49a, 0, 0.55, -3.0, 1.0);
  const rumput = [];
  for (let i = 0; i < 14; i++) {
    const x = -3.4 + hash(i * 3) * 6.8, z = -1.4 + hash(i * 7) * 2.6;
    const r = datar(g, bentuk([[-0.09, 0], [0, 0.30], [0.09, 0]]), malam ? 0x4a6a4a : 0x6db35a, x, 0.16, z, 1.1);
    rumput.push(r);
  }
  const pohon1 = pohon(g, -2.85, -1.55, 1.05), pohon2 = pohon(g, 3.0, -1.75, 0.9);
  const benda = new THREE.Mesh(new THREE.CircleGeometry(0.5, 30),
    basic(malam ? 0xfff3c4 : 0xffd98a, { transparent: true, opacity: 0.95 }));
  benda.position.set(malam ? -2.55 : 2.65, 3.6, -3.2); g.add(benda);
  if (malam) {
    const sabit = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), basic(0x27355e));
    sabit.position.set(-2.37, 3.72, -3.18); g.add(sabit);
    for (let i = 0; i < 36; i++) {
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.025 + hash(i) * 0.03, 8),
        basic(0xffffff, { transparent: true, opacity: 0.55 + hash(i + 9) * 0.45 }));
      b.position.set(-3.8 + hash(i * 5) * 7.6, 2.5 + hash(i * 11) * 1.9, -3.15); g.add(b);
    }
  }
  return { rumput, pohon: [pohon1, pohon2], benda };
}
function hidupPadang(set, lt) {
  set.rumput.forEach((r, i) => { r.m.rotation.z = 0.10 * Math.sin(lt * 2.0 + i * 1.3); r.o.rotation.z = r.m.rotation.z; });
  set.pohon.forEach((p, i) => { p.daun.rotation.z = 0.03 * Math.sin(lt * 1.6 + i * 2.0); });
}
function gunungApi(parent, x, z, skala = 1) {
  const g = grup(parent, x, 0, z);
  datar(g, bentuk([[-1.9, 0], [-0.55, 2.5], [0.35, 3.15], [1.05, 2.2], [1.9, 0]]), 0x4a4a66, 0, 0, 0, 1.015);
  datar(g, bentuk([[0.35, 3.15], [1.05, 2.2], [1.9, 0], [0.55, 0]]), 0x3a3a52, 0, 0, 0.01, 1.0);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32),
    basic(0xffb03d, { transparent: true, opacity: 0.35, depthWrite: false }));
  halo.position.set(0.30, 2.55, 0.05); g.add(halo);
  const api = [];
  for (const [dx, h, w] of [[-0.22, 0.75, 0xe86a2e], [0.05, 1.05, 0xf28c28], [0.30, 0.80, 0xffb03d], [0.08, 0.55, 0xffd98a]]) {
    const f = datar(g, bentuk([[-0.20, 0], [0, h], [0.20, 0]]), w, 0.30 + dx, 2.18, 0.08, 1.05);
    api.push(f);
  }
  const percik = [];
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), basic(0xffd98a, { transparent: true, opacity: 0.9 }));
    p.position.set(0.3, 2.8, 0.1); g.add(p); percik.push(p);
  }
  g.scale.setScalar(skala); return { grup: g, halo, api, percik };
}
function hidupApi(ga, lt) {
  ga.api.forEach((f, i) => {
    const s = 1 + 0.16 * Math.sin(lt * 6.5 + i * 1.7);
    f.m.scale.set(1, s, 1); f.o.scale.set(1.05, s * 1.05, 1);
    f.m.rotation.z = 0.07 * Math.sin(lt * 5.2 + i * 2.1); f.o.rotation.z = f.m.rotation.z;
  });
  ga.halo.material.opacity = 0.32 + 0.10 * Math.sin(lt * 4.3);
  ga.percik.forEach((p, i) => {
    const fase = (lt * 0.45 + hash(i * 13)) % 1;
    p.position.set(0.3 + (hash(i * 7) - 0.5) * 0.7 + fase * 0.25, 2.75 + fase * 1.05, 0.1);
    p.material.opacity = 0.9 * (1 - fase);
  });
}
const LANGIT_SENJA = [0xf7c98a, 0xf2d9b4, 0xe8c9a0];

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 HOOK buronan ditawari pekerjaan dan istri
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Musa yang sedang *kabur* justru *ditawari pekerjaan* dan *istri*.',
      kamera: KAM(-0.75, 0.5, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setPadang(S); const sm = sumur(S.grup, -1.75, -0.55, 0.95);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.55, 0, 0.55); musa.grup.scale.setScalar(1.05);
        tongkat(S.grup, 0.02, 0.85, 0.62);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.position.set(1.05, 0, 0.45); w1.grup.scale.setScalar(0.98);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(1.95, 0, -0.35); ayah.grup.scale.setScalar(0.94);
        kartu(S.grup, ['MADIAN'], { w: 1.55, h: 0.52, bg: '#274156', pos: [0, 3.62, -1.95], px: 60 });
        const k1 = kartu(S.grup, ['PEKERJAAN'], { w: 1.75, h: 0.55, bg: '#2e6b62', pos: [-1.12, 2.95, -1.6], px: 58 });
        const k2 = kartu(S.grup, ['ISTRI'], { w: 1.35, h: 0.55, bg: '#7a2e5e', pos: [1.12, 2.95, -1.6], px: 62 });
        k1.scale.setScalar(0.0001); k2.scale.setScalar(0.0001);
        const T_KERJA = S.saat('pekerjaan', 2.2), T_ISTRI = S.saat('istri', 3.2);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.032, 2.0); goyang(w1, lt, 0.03, 2.1); goyang(ayah, lt, 0.028, 1.8);
          musa.kepala.rotation.x = 0.14; w1.kepala.rotation.x = 0.30;
          ayah.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 1.05; });
          k1.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_KERJA + 0.3) / 0.45))));
          k2.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_ISTRI + 0.3) / 0.45))));
        } };
      } },
    // 2 wanita datang malu-malu
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Salah satu *wanita* yang ditolong Musa datang dengan *malu-malu*.',
      kamera: KAM(0.7, -0.45, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setPadang(S); sumur(S.grup, -1.85, -0.4, 0.95);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.95, 0, 0.5); musa.grup.scale.setScalar(1.04);
        tongkat(S.grup, -0.38, 0.85, 0.57);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.scale.setScalar(1.0);
        const w2 = tokoh(S.grup, WANITA2); w2.grup.position.set(1.85, 0, -0.5); w2.grup.scale.setScalar(0.9);
        return { aksi(lt) {
          hidupPadang(set, lt);
          const jalan = smooth(seg(lt, 0.2, 3.4));
          w1.grup.position.set(lerp(1.55, 0.55, jalan), Math.abs(Math.sin(lt * 5.2)) * 0.035 * (1 - jalan), 0.55);
          w1.kepala.rotation.x = lerp(0.08, 0.38, jalan);
          w1.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.25, 0.62, jalan); });
          goyang(musa, lt, 0.032, 2.0); musa.kepala.rotation.x = 0.10;
          goyang(w2, lt, 0.03, 2.0); w2.kepala.rotation.x = 0.22;
        } };
      } },
    // 3 undangan ayah
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Ayahku mengundangmu* untuk membalas kebaikanmu *mengambilkan air* untuk kami.',
      kamera: KAM(-0.7, 0.5, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setPadang(S); rumahBatu(S.grup, 1.55, -1.65, 1.0); sumur(S.grup, -2.0, -0.35, 0.9);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.85, 0, 0.55); musa.grup.scale.setScalar(1.04);
        tongkat(S.grup, -0.28, 0.85, 0.62);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.position.set(0.45, 0, 0.5); w1.grup.scale.setScalar(1.0);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(1.62, 0, 0.1); ayah.grup.scale.setScalar(0.92);
        const T_AIR = S.saat('air', 3.0);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.032, 2.0); goyang(w1, lt, 0.03, 2.1); goyang(ayah, lt, 0.028, 1.8);
          w1.kepala.rotation.x = 0.30;
          w1.lengan[1].rotation.z = lerp(0.5, 1.35, smooth(seg(lt, 0.4, 1.4))); // menunjuk rumah ayah
          w1.lengan[0].rotation.z = -0.55;
          musa.kepala.rotation.x = lerp(0.05, 0.24, smooth(seg(lt, T_AIR - 0.5, T_AIR + 0.7)));
          ayah.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.95; });
        } };
      } },
    // 4 Musa menceritakan kisahnya
    { ...CAHAYA, langit: LANGIT_SENJA, ucapan: 'Musa datang dan *menceritakan kisahnya*.',
      kamera: KAM(0.65, -0.4, 2.05, 1.9, 6.1, 5.2, 1.45),
      bangun(S) {
        const set = setPadang(S); rumahBatu(S.grup, 0, -1.95, 1.25);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.75, 0, 0.55); musa.grup.scale.setScalar(1.05);
        tongkat(S.grup, -0.18, 0.85, 0.62);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(0.85, 0, 0.5); ayah.grup.scale.setScalar(1.0);
        const panel = kartu(S.grup, ['KISAH MUSA'], { w: 1.95, h: 0.58, bg: '#274156', pos: [0, 3.35, -1.7], px: 60 });
        panel.scale.setScalar(0.0001);
        const T_KISAH = S.saat('menceritakan', 1.2);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.032, 2.0); goyang(ayah, lt, 0.028, 1.8);
          musa.kepala.rotation.x = 0.20;
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.85 + 0.18 * Math.sin(lt * 2.6 + s)); });
          ayah.kepala.rotation.x = 0.16;
          panel.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_KISAH + 0.3) / 0.45))));
        } };
      } },
    // 5 jangan takut, selamat dari orang zalim
    { ...CAHAYA, langit: LANGIT_SENJA, ucapan: 'Ayah wanita itu, seorang yang *soleh*, berkata, *jangan takut*, engkau telah *selamat* dari orang-orang zalim.',
      kamera: KAM(-0.65, 0.45, 2.05, 1.9, 6.2, 5.3, 1.45),
      bangun(S) {
        const set = setPadang(S); rumahBatu(S.grup, -1.7, -1.8, 1.0);
        const berkas = berkasEmas(S.grup, 0.55, 1.7, 0.16);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.85, 0, 0.55); musa.grup.scale.setScalar(1.04);
        tongkat(S.grup, -0.28, 0.85, 0.62);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(0.65, 0, 0.5); ayah.grup.scale.setScalar(1.06);
        tongkat(S.grup, 1.22, 0.82, 0.57, -0.10);
        const T_TAKUT = S.saat('jangan takut', 3.2);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(ayah, lt, 0.028, 1.8);
          const tenang = smooth(seg(lt, T_TAKUT - 0.4, T_TAKUT + 1.4));
          musa.kepala.rotation.x = lerp(0.34, 0.10, tenang);
          ayah.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.25, tenang); });
          berkas.material.opacity = 0.10 + 0.14 * tenang + 0.04 * Math.sin(lt * 2.4);
        } };
      } },
    // 6 putri usul ambil pekerja
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Salah satu putrinya berkata, Ayah, *ambillah dia* sebagai *pekerja*.',
      kamera: KAM(0.7, -0.45, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setPadang(S); rumahBatu(S.grup, 1.65, -1.8, 1.0);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-1.35, 0, 0.35); musa.grup.scale.setScalar(0.98);
        tongkat(S.grup, -0.82, 0.82, 0.42);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.position.set(-0.15, 0, 0.6); w1.grup.scale.setScalar(1.02);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(1.15, 0, 0.45); ayah.grup.scale.setScalar(1.02);
        const kb = kambing(S.grup, { skala: 0.8 }); kb.grup.position.set(-1.95, 0, 0.95);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(w1, lt, 0.03, 2.1); goyang(ayah, lt, 0.028, 1.8);
          w1.kepala.rotation.x = 0.24;
          w1.lengan[0].rotation.z = lerp(-0.4, -1.3, smooth(seg(lt, 1.2, 2.2))); // menunjuk Musa
          w1.lengan[1].rotation.z = 0.55;
          ayah.kepala.rotation.x = 0.14; musa.kepala.rotation.x = 0.18;
          kb.kepala.rotation.z = 0.10 * Math.sin(lt * 2.2); kb.ekor.m.rotation.z = 0.7 + 0.25 * Math.sin(lt * 5.0); kb.ekor.o.rotation.z = kb.ekor.m.rotation.z;
        } };
      } },
    // 7 kuat dan dapat dipercaya
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Sebaik-baik pekerja adalah yang *kuat* dan *dapat dipercaya*.',
      kamera: KAM(-0.7, 0.5, 2.05, 1.9, 6.2, 5.3, 1.4),
      bangun(S) {
        const set = setPadang(S); const sm = sumur(S.grup, 0.15, -0.35, 1.05);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.95, 0, 0.55); musa.grup.scale.setScalar(1.06);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.position.set(1.35, 0, 0.4); w1.grup.scale.setScalar(0.96);
        const k1 = kartu(S.grup, ['KUAT'], { w: 1.25, h: 0.52, bg: '#2e6b62', pos: [-1.05, 3.05, -1.6], px: 62 });
        const k2 = kartu(S.grup, ['DIPERCAYA'], { w: 1.85, h: 0.52, bg: '#274156', pos: [0.95, 3.05, -1.6], px: 58 });
        k1.scale.setScalar(0.0001); k2.scale.setScalar(0.0001);
        const T_KUAT = S.saat('kuat', 1.8), T_PERCAYA = S.saat('dipercaya', 3.4);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(w1, lt, 0.03, 2.1);
          const angkat = smooth(seg(lt, 0.5, 2.6));
          sm.ember.m.position.y = lerp(0.82, 1.42, angkat); sm.ember.o.position.y = sm.ember.m.position.y;
          sm.tali.m.position.y = lerp(1.25, 1.52, angkat); sm.tali.o.position.y = sm.tali.m.position.y;
          sm.tali.m.scale.y = lerp(1, 0.35, angkat); sm.tali.o.scale.y = sm.tali.m.scale.y;
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.15, angkat); });
          musa.kepala.rotation.x = 0.12; w1.kepala.rotation.x = 0.26;
          k1.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_KUAT + 0.3) / 0.45))));
          k2.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_PERCAYA + 0.3) / 0.45))));
        } };
      } },
    // 8 tawaran menikah
    { ...CAHAYA, langit: LANGIT_SENJA, ucapan: 'Ayahnya berkata kepada Musa, Aku ingin *menikahkanmu* dengan salah satu *putriku*,',
      kamera: KAM(0.65, -0.4, 2.05, 1.9, 6.2, 5.3, 1.45),
      bangun(S) {
        const set = setPadang(S); rumahBatu(S.grup, 0, -2.0, 1.2);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-1.05, 0, 0.55); musa.grup.scale.setScalar(1.04);
        tongkat(S.grup, -0.48, 0.85, 0.62);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(0.15, 0, 0.5); ayah.grup.scale.setScalar(1.05);
        const w1 = tokoh(S.grup, WANITA1); w1.grup.position.set(1.35, 0, 0.4); w1.grup.scale.setScalar(0.98);
        const cincin = grup(S.grup, 0.15, 3.05, -1.2);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 12, 36), basic(EMAS_TERANG));
        cincin.add(ring);
        const permata = datar(cincin, new THREE.CircleGeometry(0.13, 18), 0xe86a92, 0, 0.42, 0.02, 1.1);
        cincin.scale.setScalar(0.0001);
        const T_NIKAH = S.saat('menikahkanmu', 3.0);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(ayah, lt, 0.028, 1.8); goyang(w1, lt, 0.03, 2.1);
          ayah.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 1.15; });
          musa.kepala.rotation.x = 0.22; w1.kepala.rotation.x = 0.36;
          const pop = backOut(clamp((lt - T_NIKAH + 0.3) / 0.5));
          cincin.scale.setScalar(Math.max(0.0001, pop));
          cincin.rotation.z = 0.10 * Math.sin(lt * 2.0) * clamp(pop);
          cincin.position.y = 3.05 + 0.07 * Math.sin(lt * 2.4);
        } };
      } },
    // 9 syarat delapan tahun
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'dengan syarat engkau *bekerja padaku* *delapan tahun*.',
      kamera: KAM(-0.65, 0.45, 2.05, 1.9, 6.2, 5.3, 1.45),
      bangun(S) {
        const set = setPadang(S);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.95, 0, 0.55); musa.grup.scale.setScalar(1.04);
        tongkat(S.grup, -0.38, 0.85, 0.62);
        const ayah = tokoh(S.grup, AYAH); ayah.grup.position.set(0.55, 0, 0.5); ayah.grup.scale.setScalar(1.04);
        const kb1 = kambing(S.grup, { skala: 0.85 }); kb1.grup.position.set(1.55, 0, 0.85);
        const kb2 = kambing(S.grup, { warna: 0xd9c9a8, skala: 0.72 }); kb2.grup.position.set(-1.85, 0, 1.0);
        const kartu8 = kartu(S.grup, ['8 TAHUN'], { w: 1.9, h: 0.72, bg: '#274156', pos: [0, 3.25, -1.7], px: 84 });
        kartu8.scale.setScalar(0.0001);
        const T8 = S.saat('delapan', 2.0);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(ayah, lt, 0.028, 1.8);
          musa.kepala.rotation.x = lerp(0.08, 0.30, smooth(seg(lt, T8 - 0.3, T8 + 0.9))); // mengangguk menerima
          ayah.lengan[1].rotation.z = 1.25; ayah.lengan[0].rotation.z = -0.5;
          kb1.kepala.rotation.z = 0.12 * Math.sin(lt * 2.0); kb2.kepala.rotation.z = 0.12 * Math.sin(lt * 1.8 + 2);
          kartu8.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T8 + 0.35) / 0.45))));
        } };
      } },
    // 10 menggembala di Madian bertahun-tahun
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Musa *menerima*. Ia *menggembala kambing* di *Madian* selama bertahun-tahun, jauh dari istana Fir\'aun.',
      kamera: KAM(-0.85, 0.7, 2.1, 1.92, 6.4, 5.5, 1.4),
      bangun(S) {
        const set = setPadang(S);
        const musa = tokoh(S.grup, MUSA); musa.grup.scale.setScalar(1.05);
        const tong = tongkat(S.grup, 0, 0.85, 0.62);
        const kambings = [[-1.75, 0.95, 0.9, 0xf2ead8], [-0.75, 1.25, 0.78, 0xd9c9a8], [0.85, 1.1, 0.85, 0xf2ead8], [1.8, 0.8, 0.95, 0xe8dcc0]]
          .map(([x, z, s, w]) => { const k = kambing(S.grup, { warna: w, skala: s }); k.grup.position.set(x, 0, z); return k; });
        kartu(S.grup, ['MADIAN'], { w: 1.55, h: 0.52, bg: '#274156', pos: [-1.15, 3.55, -1.95], px: 60 });
        return { aksi(lt) {
          hidupPadang(set, lt);
          const jalan = smooth(seg(lt, 0.3, 6.4));
          musa.grup.position.set(lerp(-1.15, 0.55, jalan), Math.abs(Math.sin(lt * 4.6)) * 0.03, 0.45);
          tong.m.position.x = musa.grup.position.x + 0.57; tong.o.position.x = tong.m.position.x;
          goyang(musa, lt, 0.03, 2.0); musa.kepala.rotation.x = 0.14;
          kambings.forEach((k, i) => {
            k.grup.position.x += Math.sin(lt * 0.7 + i * 2.2) * 0.0016;
            k.kepala.rotation.z = 0.14 * Math.sin(lt * 1.9 + i * 1.6);
            k.ekor.m.rotation.z = 0.7 + 0.3 * Math.sin(lt * 5.4 + i); k.ekor.o.rotation.z = k.ekor.m.rotation.z;
          });
          set.benda.position.x = lerp(2.65, -2.4, smooth(seg(lt, 0.5, 6.6))); // tahun berlalu
        } };
      } },
    // 11 berangkat malam dingin bersama keluarga
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Setelah masa kerjanya selesai, Musa *berangkat* bersama *keluarganya* di *malam yang dingin*.',
      kamera: KAM(0.75, -0.55, 2.08, 1.92, 6.3, 5.4, 1.4),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const musa = tokoh(S.grup, MUSA); musa.grup.scale.setScalar(1.05);
        const tong = tongkat(S.grup, 0, 0.85, 0.62);
        const istri = tokoh(S.grup, WANITA1); istri.grup.scale.setScalar(0.98);
        const anak = tokoh(S.grup, { jubah: 0x2e8f86, aksen: 0xf2c14e, penutup: 'peci', warnaPenutup: 0xf2ead8, glow: 0xffe9c8 });
        anak.grup.scale.setScalar(0.58);
        const untaK = unta(S.grup, { warna: 0xc9a06a, muatan: true }); untaK.grup.position.set(1.85, 0, -0.55); untaK.grup.scale.setScalar(0.92);
        return { aksi(lt) {
          hidupPadang(set, lt);
          const jalan = smooth(seg(lt, 0.3, 5.0));
          musa.grup.position.set(lerp(-1.55, -0.35, jalan), Math.abs(Math.sin(lt * 4.8)) * 0.032, 0.55);
          tong.m.position.x = musa.grup.position.x + 0.57; tong.o.position.x = tong.m.position.x;
          istri.grup.position.set(lerp(-0.55, 0.65, jalan), Math.abs(Math.sin(lt * 4.8 + 1.2)) * 0.03, 0.5);
          anak.grup.position.set(lerp(0.05, 1.25, jalan), Math.abs(Math.sin(lt * 6.0)) * 0.035, 0.75);
          goyang(musa, lt, 0.03, 2.0); goyang(istri, lt, 0.03, 2.1);
          musa.kepala.rotation.x = 0.10; istri.kepala.rotation.x = 0.22;
          untaK.grup.position.x = lerp(1.85, 2.15, jalan);
          untaK.grup.position.y = Math.abs(Math.sin(lt * 3.6)) * 0.025;
        } };
      } },
    // 12 melihat api di lereng gunung
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Di kejauhan, Musa melihat *api* di *lereng gunung*. Ia berkata, *Tunggulah di sini*, aku melihat api.',
      kamera: KAM(-0.7, 0.55, 2.08, 1.92, 6.3, 5.4, 1.5),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const ga = gunungApi(S.grup, 1.55, -1.85, 1.02);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-1.15, 0, 0.55); musa.grup.scale.setScalar(1.05);
        tongkat(S.grup, -0.58, 0.85, 0.62);
        const istri = tokoh(S.grup, WANITA1); istri.grup.position.set(-0.15, 0, 0.45); istri.grup.scale.setScalar(0.96);
        const anak = tokoh(S.grup, { jubah: 0x2e8f86, aksen: 0xf2c14e, penutup: 'peci', warnaPenutup: 0xf2ead8, glow: 0xffe9c8 });
        anak.grup.position.set(0.55, 0, 0.7); anak.grup.scale.setScalar(0.58);
        const T_API = S.saat('api', 1.8);
        return { aksi(lt) {
          hidupPadang(set, lt); hidupApi(ga, lt);
          goyang(musa, lt, 0.03, 2.0); goyang(istri, lt, 0.03, 2.1);
          const lihat = smooth(seg(lt, T_API - 0.6, T_API + 0.8));
          musa.lengan[1].rotation.z = lerp(0.5, 1.9, lihat); // menunjuk api
          musa.lengan[0].rotation.z = -0.55;
          musa.kepala.rotation.x = lerp(0.16, -0.06, lihat);
          istri.kepala.rotation.x = 0.18; anak.kepala.rotation.x = 0.05;
        } };
      } },
    // 13 membawa obor menghangatkan
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Mudah-mudahan aku bisa membawa *obor* untuk *menghangatkan kita*.',
      kamera: KAM(0.65, -0.45, 2.08, 1.92, 6.2, 5.3, 1.45),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const ga = gunungApi(S.grup, 1.75, -2.0, 0.92);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.95, 0, 0.55); musa.grup.scale.setScalar(1.05);
        const oborK = grup(S.grup, -0.38, 1.15, 0.68);
        datar(oborK, kotak(0.08, 0.85, 0.03), 0x7a5232, 0, 0, 0, 1.2);
        datar(oborK, bentuk([[-0.13, 0.30], [0.13, 0.30], [0.09, 0.52], [-0.09, 0.52]]), 0x5b4632, 0, 0.12, 0.01, 1.08);
        const istri = tokoh(S.grup, WANITA1); istri.grup.position.set(0.35, 0, 0.45); istri.grup.scale.setScalar(0.96);
        const anak = tokoh(S.grup, { jubah: 0x2e8f86, aksen: 0xf2c14e, penutup: 'peci', warnaPenutup: 0xf2ead8, glow: 0xffe9c8 });
        anak.grup.position.set(1.05, 0, 0.7); anak.grup.scale.setScalar(0.58);
        return { aksi(lt) {
          hidupPadang(set, lt); hidupApi(ga, lt);
          goyang(musa, lt, 0.03, 2.0); goyang(istri, lt, 0.03, 2.1);
          musa.lengan[1].rotation.z = 1.15; musa.lengan[0].rotation.z = -0.5;
          oborK.rotation.z = 0.08 * Math.sin(lt * 2.2);
          istri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.42; }); // memeluk diri kedinginan
          istri.kepala.rotation.x = 0.30; anak.kepala.rotation.x = 0.24;
          anak.grup.position.y = Math.abs(Math.sin(lt * 7.0)) * 0.02; // menggigil
        } };
      } },
    // 14 mendekati api, suara memanggil namanya
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Musa *mendekati api* itu, dan mendengar *suara* yang *memanggil namanya*.',
      kamera: KAM(-0.6, 0.4, 2.08, 1.92, 6.2, 5.2, 1.55),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const ga = gunungApi(S.grup, 1.05, -1.7, 1.18);
        const berkas = berkasEmas(S.grup, 1.35, 2.0, 0.14);
        const musa = tokoh(S.grup, MUSA); musa.grup.scale.setScalar(1.06);
        const tong = tongkat(S.grup, 0, 0.85, 0.72);
        const kartuSuara = kartu(S.grup, ['"MUSA..."'], { w: 1.85, h: 0.66, bg: '#1d2a4d', aksen: '#ffd400', pos: [-0.85, 3.35, -1.6], px: 80 });
        kartuSuara.scale.setScalar(0.0001);
        const T_SUARA = S.saat('suara', 3.4);
        return { aksi(lt) {
          hidupPadang(set, lt); hidupApi(ga, lt);
          const dekat = smooth(seg(lt, 0.3, 3.6));
          musa.grup.position.set(lerp(-1.65, -0.45, dekat), Math.abs(Math.sin(lt * 4.8)) * 0.03 * (1 - dekat), 0.6);
          tong.m.position.x = musa.grup.position.x + 0.57; tong.o.position.x = tong.m.position.x;
          goyang(musa, lt, 0.03, 2.0);
          const dengar = smooth(seg(lt, T_SUARA - 0.4, T_SUARA + 1.0));
          musa.kepala.rotation.x = lerp(0.10, -0.10, dengar);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 0.95, dengar); });
          berkas.material.opacity = 0.10 + 0.16 * dengar + 0.04 * Math.sin(lt * 2.6);
          kartuSuara.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_SUARA + 0.35) / 0.45))));
        } };
      } },
    // 15 PENUTUP
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Lanjut *part 42*.',
      kamera: KAM(-0.5, 0.0, 2.08, 1.95, 6.1, 5.2, 1.55),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const ga = gunungApi(S.grup, 1.35, -1.85, 1.05);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.85, 0, 0.6); musa.grup.scale.setScalar(1.06);
        tongkat(S.grup, -0.28, 0.85, 0.67);
        const istri = tokoh(S.grup, WANITA1); istri.grup.position.set(-1.75, 0, 0.35); istri.grup.scale.setScalar(0.92);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 42', 'SUARA DI GUNUNG API?'],
          { w: 3.35, h: 1.25, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.35, -1.85], px: 90 });
        kartuAkhir.scale.setScalar(0.0001);
        const T_LANJUT = S.saat('part 42', 0.7);
        return { aksi(lt) {
          hidupPadang(set, lt); hidupApi(ga, lt);
          goyang(musa, lt, 0.03, 2.0); goyang(istri, lt, 0.03, 2.1);
          musa.kepala.rotation.x = -0.08; istri.kepala.rotation.x = 0.20;
          const pop = backOut(clamp((lt - T_LANJUT + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, pop));
          kartuAkhir.rotation.z = 0.02 * Math.sin(lt * 1.8) * clamp(pop);
        } };
      } },
  ],
});
