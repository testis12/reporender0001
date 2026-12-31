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


// ---------- Part 43: Musa & Harun menghadap Fir'aun, tongkat dilempar (cliffhanger) ----------
// Musa olive bercahaya + tongkat; Harun teal/biru turban; Fir'aun siluet gelap mahkota Mesir.
// Allah tidak digambarkan: cahaya emas dari atas + kartu teks. Tanpa banner atas, tanpa logo/CTA.
// Framing: kamera lebar, tokoh |x|<=1,05 di depan, pengawal jauh |x|<=1,7, kartu w<=3,2 di tengah.
const MUSA = { jubah: 0x6b7a3a, aksen: 0xd9c98a, penutup: 'turban', warnaPenutup: 0xf2ead8, glow: 0xfff3c4, halo: true };
const HARUN = { jubah: 0x1f6f7a, aksen: 0x9fe8d8, penutup: 'turban', warnaPenutup: 0x2e5f9e, glow: 0xfff3c4, halo: true };
const FIRAUN = { jubah: 0x2b2b3d, aksen: EMAS_TERANG, penutup: 'mahkota', glow: 0x6a5f52 };
const PENGAWAL = { jubah: 0x27324a, aksen: 0xb8a888, penutup: 'peci', warnaPenutup: 0xc23b2e, glow: 0x8a7a68 };
const RAKYAT = [0x8a6a45, 0x7a5a3d, 0x6a4a33];
const KAM43 = (x0, x1, ly = 1.5) => [
  { p: [x0, 2.18, 7.05], l: [x0 * 0.5, ly, -0.6], fov: 55 },
  { p: [x1, 2.05, 6.35], l: [x1 * 0.5, ly, -0.6], fov: 53 },
];
function berkasEmas(parent, x = 0, lebar = 1.6, opacity = 0.18) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(lebar, 4.6),
    basic(0xffe9b0, { transparent: true, opacity, depthWrite: false }));
  b.position.set(x, 2.7, -0.8); b.rotation.z = 0.14; parent.add(b); return b;
}
function tongkat(parent, x, y, z, miring = 0.10) {
  const g = grup(parent, x, y, z);
  datar(g, kotak(0.07, 1.55, 0.03), 0x7a5232, 0, 0, 0, 1.25);
  const kait = datar(g, new THREE.TorusGeometry(0.16, 0.035, 8, 20, Math.PI), 0x7a5232, 0, 0.80, 0, 1.1);
  kait.m.rotation.z = 0.4; kait.o.rotation.z = 0.4;
  g.rotation.z = miring; return g;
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
function setPadang(S, { malam = false } = {}) {
  const g = S.grup;
  const tanah = new THREE.Mesh(kotak(9.5, 0.12, 6.0), M(malam ? 0x8a7452 : 0xd9bd8a));
  tanah.position.set(0, -0.06, 0.2); tanah.receiveShadow = true; g.add(tanah);
  for (let i = 0; i < 6; i++)
    mesh(g, kotak(9.5, 0.05, 0.30), M(malam ? 0x77613f : 0xc9a86a), [0, 0.02, -1.9 + i * 0.62], [0, 0, 0], false);
  datar(g, bentuk([[-4.6, 0], [-2.4, 1.15], [-0.6, 0.35], [1.2, 1.35], [3.0, 0.45], [4.6, 0]]),
    malam ? 0x5a6a8a : 0xb8c49a, 0, 0.55, -3.0, 1.0);
  const rumput = [];
  for (let i = 0; i < 12; i++) {
    const x = -2.6 + hash(i * 3) * 5.2, z = -1.2 + hash(i * 7) * 2.2;
    rumput.push(datar(g, bentuk([[-0.09, 0], [0, 0.30], [0.09, 0]]), malam ? 0x4a6a4a : 0x6db35a, x, 0.16, z, 1.1));
  }
  const pohon1 = pohon(g, -2.35, -1.55, 0.95), pohon2 = pohon(g, 2.45, -1.75, 0.85);
  const benda = new THREE.Mesh(new THREE.CircleGeometry(0.46, 30),
    basic(malam ? 0xfff3c4 : 0xffd98a, { transparent: true, opacity: 0.95 }));
  benda.position.set(malam ? -2.1 : 2.2, 3.65, -3.2); g.add(benda);
  if (malam) {
    const sabit = new THREE.Mesh(new THREE.CircleGeometry(0.39, 28), basic(0x27355e));
    sabit.position.set(-1.94, 3.76, -3.18); g.add(sabit);
    for (let i = 0; i < 30; i++) {
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.025 + hash(i) * 0.03, 8),
        basic(0xffffff, { transparent: true, opacity: 0.55 + hash(i + 9) * 0.45 }));
      b.position.set(-3.0 + hash(i * 5) * 6.0, 2.6 + hash(i * 11) * 1.7, -3.15); g.add(b);
    }
  }
  return { rumput, pohon: [pohon1, pohon2], benda };
}
function hidupPadang(set, lt) {
  set.rumput.forEach((r, i) => { r.m.rotation.z = 0.10 * Math.sin(lt * 2.0 + i * 1.3); r.o.rotation.z = r.m.rotation.z; });
  set.pohon.forEach((p, i) => { p.daun.rotation.z = 0.03 * Math.sin(lt * 1.6 + i * 2.0); });
}
function pengawal(parent, x, z = -1.05, skala = 0.78) {
  const t = tokoh(parent, PENGAWAL); t.grup.position.set(x, 0, z); t.grup.scale.setScalar(skala);
  const tombak = grup(parent, x + (x < 0 ? -0.42 : 0.42), 0, z + 0.05);
  datar(tombak, kotak(0.05, 2.0, 0.03), 0x5b4632, 0, 1.0, 0, 1.3);
  datar(tombak, bentuk([[-0.09, 0], [0.09, 0], [0, 0.34]]), 0xd9d9d9, 0, 2.02, 0, 1.1);
  tombak.scale.setScalar(skala);
  return t;
}
function firaunTakhta(parent, skala = 1.02) {
  const f = tokoh(parent, FIRAUN);
  f.grup.position.set(0, 0.52, -1.02); f.grup.scale.setScalar(skala);
  // kerah emas lebar horizontal + tongkat kerajaan pendek di tangan kanan
  datar(f.grup, kotak(0.92, 0.18, 0.03), EMAS_TERANG, 0, 1.34, 0.03, 1.04);
  datar(f.grup, kotak(0.76, 0.09, 0.03), 0xc23b2e, 0, 1.19, 0.032, 1.04);
  const tong = grup(f.grup, 0.52, 0.95, 0.06);
  datar(tong, kotak(0.06, 1.05, 0.03), EMAS, 0, 0, 0, 1.25);
  datar(tong, new THREE.CircleGeometry(0.11, 16), EMAS_TERANG, 0, 0.60, 0.01, 1.1);
  return f;
}
function musaHarun(parent, { musaX = -0.62, harunX = 0.62, z = 0.42, skala = 1.0 } = {}) {
  const musa = tokoh(parent, MUSA); musa.grup.position.set(musaX, 0, z); musa.grup.scale.setScalar(skala);
  const tong = tongkat(parent, musaX + 0.52, 0.82, z + 0.08);
  const harun = tokoh(parent, HARUN); harun.grup.position.set(harunX, 0, z); harun.grup.scale.setScalar(skala * 0.98);
  return { musa, harun, tong };
}
const pop = (lt, t, dur = 0.45) => Math.max(0.0001, backOut(clamp((lt - t + 0.3) / dur)));

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 HOOK: Fir'aun mengaku Tuhan paling tinggi
    { ...CAHAYA, langit: LANGIT, ucapan: "Fir'aun berkata, *akulah Tuhanmu* yang *paling tinggi*.",
      kamera: KAM43(-0.35, 0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.06);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const kartuKlaim = kartu(S.grup, ['"AKULAH TUHANMU', 'YANG PALING TINGGI"'],
          { w: 3.1, h: 1.1, bg: '#2b2b3d', aksen: '#ffd400', pos: [0, 3.42, -1.85], px: 78 });
        kartuKlaim.scale.setScalar(0.0001);
        const T = S.saat('akulah', 1.8);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6); goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const bangkit = smooth(seg(lt, T - 0.5, T + 0.9));
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 2.15, bangkit); });
          f.kepala.rotation.x = lerp(0.05, -0.14, bangkit);
          kartuKlaim.scale.setScalar(pop(lt, T));
        } };
      } },
    // 2 Musa merasa lidahnya kurang fasih
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Musa merasa *lidahnya* kurang *fasih berbicara*.',
      kamera: KAM43(0.3, -0.3),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const berkas = berkasEmas(S.grup, -0.4, 1.7, 0.13);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.4, 0, 0.45); musa.grup.scale.setScalar(1.02);
        tongkat(S.grup, 0.14, 0.82, 0.53);
        const gelembung = kartu(S.grup, ['"a-aku... a-aku..."'],
          { w: 2.15, h: 0.62, bg: '#1d2a4d', aksen: '#9fe8d8', pos: [0.72, 3.05, -1.55], px: 62 });
        gelembung.scale.setScalar(0.0001);
        const label = kartu(S.grup, ['LIDAH KURANG FASIH'],
          { w: 2.35, h: 0.56, bg: '#274156', pos: [0, 3.72, -1.9], px: 56 });
        const T = S.saat('lidahnya', 2.4);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0);
          musa.kepala.rotation.x = lerp(0.08, 0.34, smooth(seg(lt, T - 0.6, T + 1.0)));
          musa.lengan[1].rotation.z = lerp(0.5, 2.55, smooth(seg(lt, T - 0.4, T + 0.8))); // tangan ke arah mulut
          musa.lengan[0].rotation.z = -0.45;
          gelembung.scale.setScalar(pop(lt, T));
          berkas.material.opacity = 0.11 + 0.04 * Math.sin(lt * 2.4);
          label.rotation.z = 0.015 * Math.sin(lt * 1.7);
        } };
      } },
    // 3 doa: lapangkan dadaku, mudahkan urusanku, lepaskan kekakuan lidahku
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM,
      ucapan: 'Ia *berdoa*, ya *Tuhanku*, *lapangkanlah dadaku*, *mudahkan urusanku*, dan *lepaskan kekakuan lidahku*.',
      kamera: KAM43(-0.3, 0.3, 1.55),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const berkas = berkasEmas(S.grup, -0.35, 2.1, 0.16);
        const musa = tokoh(S.grup, MUSA); musa.grup.position.set(-0.35, 0, 0.45); musa.grup.scale.setScalar(1.02);
        tongkat(S.grup, 0.22, 0.82, 0.53, 0.22);
        const k1 = kartu(S.grup, ['LAPANGKAN DADAKU'], { w: 2.5, h: 0.58, bg: '#1d2a4d', pos: [0.55, 3.62, -1.8], px: 58 });
        const k2 = kartu(S.grup, ['MUDAHKAN URUSANKU'], { w: 2.7, h: 0.58, bg: '#274156', pos: [0.55, 2.98, -1.8], px: 56 });
        const k3 = kartu(S.grup, ['LEPASKAN KEKAKUAN LIDAHKU'], { w: 3.15, h: 0.58, bg: '#2e6b62', pos: [0.1, 2.34, -1.8], px: 52 });
        [k1, k2, k3].forEach((k) => k.scale.setScalar(0.0001));
        const T1 = S.saat('lapangkanlah', 2.8), T2 = S.saat('mudahkan', 4.6), T3 = S.saat('lepaskan', 6.2);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.028, 1.9);
          const doa = smooth(seg(lt, 0.3, 1.8));
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 2.3, doa); }); // menengadah
          musa.kepala.rotation.x = lerp(0.25, -0.14, doa);
          k1.scale.setScalar(pop(lt, T1)); k2.scale.setScalar(pop(lt, T2)); k3.scale.setScalar(pop(lt, T3));
          berkas.material.opacity = 0.14 + 0.10 * doa + 0.04 * Math.sin(lt * 2.6);
        } };
      } },
    // 4 jadikanlah Harun pendampingku
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: '*Jadikanlah Harun*, saudaraku, sebagai *pendampingku*.',
      kamera: KAM43(0.3, -0.25),
      bangun(S) {
        const set = setPadang(S, { malam: true });
        const berkas = berkasEmas(S.grup, 0.35, 2.2, 0.15);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.68, harunX: 0.68 });
        const label = kartu(S.grup, ['HARUN'], { w: 1.35, h: 0.52, bg: '#1f6f7a', aksen: '#9fe8d8', pos: [0.68, 3.05, -1.5], px: 64 });
        label.scale.setScalar(0.0001);
        const T = S.saat('Harun', 0.7), T2 = S.saat('pendampingku', 2.3);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          const muncul = smooth(seg(lt, T - 0.4, T + 1.1));
          harun.grup.position.x = lerp(1.55, 0.68, muncul);
          harun.grup.position.y = Math.abs(Math.sin(lt * 4.8)) * 0.03 * (1 - muncul);
          musa.lengan[1].rotation.z = lerp(0.5, 1.85, muncul); // menunjuk Harun
          musa.kepala.rotation.x = 0.05; harun.kepala.rotation.x = lerp(0.3, 0.08, muncul);
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 0.95, smooth(seg(lt, T2 - 0.4, T2 + 0.7))); });
          label.scale.setScalar(pop(lt, T));
          berkas.material.opacity = 0.13 + 0.08 * muncul + 0.03 * Math.sin(lt * 2.6);
        } };
      } },
    // 5 doa dikabulkan, Harun diangkat jadi nabi menemani Musa
    { ...CAHAYA, langit: LANGIT_LADANG,
      ucapan: 'Allah *mengabulkan doa* Musa. Harun *diangkat* jadi *nabi* untuk menemani Musa.',
      kamera: KAM43(-0.3, 0.3),
      bangun(S) {
        const set = setPadang(S);
        const berkas = berkasEmas(S.grup, 0, 2.6, 0.17);
        const { musa, harun, tong } = musaHarun(S.grup, {});
        const kartuKabul = kartu(S.grup, ['DOA DIKABULKAN', 'HARUN JADI NABI'],
          { w: 2.9, h: 1.05, bg: '#1d2a4d', pos: [0, 3.5, -1.85], px: 66 });
        kartuKabul.scale.setScalar(0.0001);
        const T = S.saat('mengabulkan', 0.8);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          const jalan = smooth(seg(lt, 2.6, 5.6));
          musa.grup.position.x = lerp(-0.85, -0.45, jalan);
          harun.grup.position.x = lerp(0.4, 0.8, jalan);
          tong.position.x = musa.grup.position.x + 0.52;
          musa.grup.position.y = Math.abs(Math.sin(lt * 4.8)) * 0.028 * jalan * (1 - jalan) * 4 * 0.25;
          harun.grup.position.y = Math.abs(Math.sin(lt * 4.8 + 1.1)) * 0.028 * jalan * (1 - jalan) * 4 * 0.25;
          musa.kepala.rotation.x = -0.06; harun.kepala.rotation.x = -0.04;
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.8; });
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.8; });
          kartuKabul.scale.setScalar(pop(lt, T));
          berkas.material.opacity = 0.15 + 0.06 * Math.sin(lt * 2.8);
        } };
      } },
    // 6 firman: pergilah kalian berdua kepada Fir'aun
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Allah *berfirman*, *pergilah* kalian berdua kepada *Fir'aun*.",
      kamera: KAM43(0.3, -0.3, 1.55),
      bangun(S) {
        const set = setPasir(S);
        const berkas = berkasEmas(S.grup, -0.3, 2.3, 0.17);
        const { musa, harun, tong } = musaHarun(S.grup, {});
        const kartuFirman = kartu(S.grup, ['"PERGILAH KALIAN BERDUA', 'KEPADA FIR\'AUN"'],
          { w: 3.15, h: 1.05, bg: '#1d2a4d', pos: [0, 3.55, -1.85], px: 62 });
        kartuFirman.scale.setScalar(0.0001);
        const T = S.saat('pergilah', 1.5);
        return { aksi(lt) {
          goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          const jalan = smooth(seg(lt, T - 0.3, T + 1.7));
          musa.grup.position.x = lerp(-0.95, -0.5, jalan);
          harun.grup.position.x = lerp(0.3, 0.75, jalan);
          tong.position.x = musa.grup.position.x + 0.52;
          musa.kepala.rotation.x = lerp(-0.1, 0.08, jalan); harun.kepala.rotation.x = 0.08;
          kartuFirman.scale.setScalar(pop(lt, T - 0.7));
          berkas.material.opacity = 0.15 + 0.07 * Math.sin(lt * 2.8);
        } };
      } },
    // 7 berbicaralah lemah lembut, mudah-mudahan sadar atau takut
    { ...CAHAYA, langit: LANGIT, ucapan: '*Berbicaralah* kepadanya dengan *lemah lembut*, mudah-mudahan dia *sadar* atau *takut*.',
      kamera: KAM43(-0.3, 0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, -0.55, 1.9, 0.13);
        const f = firaunTakhta(S.grup, 0.92);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: 0.85, z: 0.55, skala: 0.94 });
        const kartuLembut = kartu(S.grup, ['LEMAH LEMBUT'], { w: 2.3, h: 0.58, bg: '#2e6b62', aksen: '#9fe8d8', pos: [0, 3.68, -1.85], px: 60 });
        kartuLembut.scale.setScalar(0.0001);
        const T = S.saat('lemah', 1.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          const lembut = smooth(seg(lt, T - 0.5, T + 0.9));
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.15, lembut); }); // tangan terbuka lembut
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.0, lembut); });
          musa.kepala.rotation.x = 0.16; harun.kepala.rotation.x = 0.16;
          f.kepala.rotation.x = lerp(-0.1, 0.14, smooth(seg(lt, 3.4, 4.8))); // Fir'aun menunduk sesaat
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.55; });
          kartuLembut.scale.setScalar(pop(lt, T));
          berkas.material.opacity = 0.11 + 0.04 * Math.sin(lt * 2.5);
        } };
      } },
    // 8 Musa dan Harun masuk istana
    { ...CAHAYA, langit: LANGIT, ucapan: "Musa dan Harun *masuk istana* Fir'aun.",
      kamera: KAM43(0.35, -0.2, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 0.95);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const { musa, harun, tong } = musaHarun(S.grup, { z: 0.6, skala: 0.96 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6);
          const jalan = smooth(seg(lt, 0.15, 1.9));
          musa.grup.position.x = lerp(-1.05, -0.62, jalan);
          harun.grup.position.x = lerp(0.18, 0.62, jalan);
          tong.position.x = musa.grup.position.x + 0.52;
          musa.grup.position.y = Math.abs(Math.sin(lt * 5.2)) * 0.03 * (1 - jalan);
          harun.grup.position.y = Math.abs(Math.sin(lt * 5.2 + 1.2)) * 0.03 * (1 - jalan);
          goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          musa.kepala.rotation.x = 0.1; harun.kepala.rotation.x = 0.1;
          g1.lengan[1].rotation.z = lerp(0.4, 1.7, jalan); g2.lengan[0].rotation.z = lerp(-0.4, -1.7, jalan);
        } };
      } },
    // 9 kami utusan Tuhanmu, lepaskanlah Bani Israel
    { ...CAHAYA, langit: LANGIT,
      ucapan: 'Mereka berkata, kami *utusan Tuhanmu*, *lepaskanlah Bani Israel* bersama kami, dan *jangan siksa* mereka.',
      kamera: KAM43(-0.3, 0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 0.95);
        const rakyat = [-1.5, -1.05, -0.62].map((x, i) => {
          const t = tokoh(S.grup, { jubah: RAKYAT[i], aksen: 0xb8a888, penutup: 'turban', warnaPenutup: 0xe8dcc0, glow: 0xe8d0ac });
          t.grup.position.set(x, 0, -0.95); t.grup.scale.setScalar(0.6); return t;
        });
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.35, harunX: 0.85, z: 0.55, skala: 0.96 });
        const kartuLepas = kartu(S.grup, ['LEPASKAN BANI ISRAEL', 'JANGAN SIKSA MEREKA'],
          { w: 3.05, h: 1.05, bg: '#274156', pos: [0, 3.55, -1.85], px: 64 });
        kartuLepas.scale.setScalar(0.0001);
        const T = S.saat('lepaskanlah', 3.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          rakyat.forEach((t, i) => { goyang(t, lt, 0.03, 2.0 + i * 0.2); t.kepala.rotation.x = 0.3; });
          const tegas = smooth(seg(lt, T - 0.5, T + 0.8));
          musa.lengan[1].rotation.z = lerp(0.6, 1.95, tegas); // menunjuk Fir'aun
          musa.lengan[0].rotation.z = lerp(-0.5, -1.2, tegas); // menunjuk rakyat
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.0, tegas); });
          musa.kepala.rotation.x = 0.05; harun.kepala.rotation.x = 0.1;
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 0.3, tegas); });
          kartuLepas.scale.setScalar(pop(lt, T));
        } };
      } },
    // 10 Fir'aun mengejek: mengasuhmu sejak kecil, membunuh orang itu
    { ...CAHAYA, langit: LANGIT,
      ucapan: "Fir'aun *mengejek* Musa, bukankah kami telah *mengasuhmu* sejak *kecil*, dan engkau telah *membunuh* orang itu?",
      kamera: KAM43(0.3, -0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.0);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: 0.85, z: 0.55, skala: 0.94 });
        // panel memori: Musa kecil di istana (tanpa kekerasan)
        const panel = grup(S.grup, 0.78, 3.28, -1.75);
        const latar = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.2), basic(0x3a4a6e));
        panel.add(latar);
        const bingkai = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), basic(0xffd98a));
        bingkai.scale.set(0.98, 0.6, 1); bingkai.position.z = 0.02; panel.add(bingkai);
        const musaKecil = tokoh(panel, MUSA); musaKecil.grup.position.set(-0.35, -0.58, 0.05); musaKecil.grup.scale.setScalar(0.42);
        const firaunKecil = tokoh(panel, FIRAUN); firaunKecil.grup.position.set(0.42, -0.58, 0.04); firaunKecil.grup.scale.setScalar(0.46);
        panel.scale.setScalar(0.0001);
        const label = kartu(S.grup, ['SEJAK KECIL'], { w: 1.7, h: 0.5, bg: '#2b2b3d', pos: [0.78, 2.42, -1.75], px: 58 });
        label.scale.setScalar(0.0001);
        const T = S.saat('mengasuhmu', 3.4), T2 = S.saat('membunuh', 6.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.025, 1.8); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const ejek = smooth(seg(lt, 0.6, 1.6));
          f.lengan[0].rotation.z = lerp(-0.55, -2.0, ejek); // menunjuk Musa
          f.lengan[1].rotation.z = lerp(0.55, 1.3, ejek);
          f.kepala.rotation.x = lerp(-0.08, 0.12, ejek);
          f.grup.position.y = 0.52 + 0.05 * Math.sin(lt * 3.2) * ejek; // tertawa mengejek
          musa.kepala.rotation.x = lerp(0.08, 0.32, smooth(seg(lt, T2 - 0.5, T2 + 0.8)));
          harun.kepala.rotation.x = 0.18;
          panel.scale.setScalar(pop(lt, T)); label.scale.setScalar(pop(lt, T + 0.25));
        } };
      } },
    // 11 Musa menjawab: belum tahu, lalu lari karena takut
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa menjawab, aku melakukannya saat aku *belum tahu*, lalu aku *lari* karena *takut*.',
      kamera: KAM43(-0.3, 0.3),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 0.95);
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -0.62, harunX: 0.78, z: 0.55, skala: 0.96 });
        const kartuTahu = kartu(S.grup, ['"AKU BELUM TAHU"'], { w: 2.45, h: 0.6, bg: '#274156', aksen: '#9fe8d8', pos: [-0.35, 3.55, -1.8], px: 60 });
        kartuTahu.scale.setScalar(0.0001);
        const T = S.saat('belum', 2.6), T2 = S.saat('lari', 4.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6); goyang(harun, lt, 0.03, 2.1);
          const tunduk = smooth(seg(lt, 0.5, 1.6));
          musa.kepala.rotation.x = lerp(0.08, 0.36, tunduk);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.9, 0.35, tunduk); });
          const lari = smooth(seg(lt, T2 - 0.4, T2 + 1.0));
          musa.grup.position.x = lerp(-0.62, -1.0, lari);
          tong.position.x = musa.grup.position.x + 0.52;
          musa.grup.position.y = Math.abs(Math.sin(lt * 6.4)) * 0.04 * lari * (1 - lari) * 4 * 0.25;
          harun.kepala.rotation.x = 0.14;
          kartuTahu.scale.setScalar(pop(lt, T));
        } };
      } },
    // 12 Tuhanku memberiku hikmah dan menjadikanku rasul
    { ...CAHAYA, langit: LANGIT, ucapan: 'Kemudian Tuhanku memberiku *hikmah* dan menjadikanku *rasul*.',
      kamera: KAM43(0.3, -0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, -0.62, 2.0, 0.16);
        const f = firaunTakhta(S.grup, 0.95);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.62, harunX: 0.78, z: 0.55, skala: 0.96 });
        const k1 = kartu(S.grup, ['HIKMAH'], { w: 1.7, h: 0.56, bg: '#1d2a4d', pos: [-0.95, 3.6, -1.8], px: 62 });
        const k2 = kartu(S.grup, ['RASUL'], { w: 1.55, h: 0.56, bg: '#2e6b62', aksen: '#9fe8d8', pos: [0.85, 3.6, -1.8], px: 62 });
        k1.scale.setScalar(0.0001); k2.scale.setScalar(0.0001);
        const T = S.saat('hikmah', 2.4), T2 = S.saat('rasul', 3.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          const tegak = smooth(seg(lt, 0.4, 1.8));
          musa.kepala.rotation.x = lerp(0.3, -0.08, tegak);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 1.25, tegak); });
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.85; });
          harun.kepala.rotation.x = 0.1;
          k1.scale.setScalar(pop(lt, T)); k2.scale.setScalar(pop(lt, T2));
          berkas.material.opacity = 0.14 + 0.08 * tegak + 0.04 * Math.sin(lt * 2.7);
        } };
      } },
    // 13 Fir'aun bertanya siapa Tuhan semesta alam
    { ...CAHAYA, langit: LANGIT, ucapan: "Fir'aun bertanya, *siapa Tuhan* *semesta alam* itu?",
      kamera: KAM43(-0.3, 0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.0);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: 0.85, z: 0.55, skala: 0.94 });
        const kartuTanya = kartu(S.grup, ['"SIAPA TUHAN', 'SEMESTA ALAM ITU?"'],
          { w: 2.9, h: 1.05, bg: '#2b2b3d', pos: [0, 3.55, -1.85], px: 66 });
        kartuTanya.scale.setScalar(0.0001);
        const T = S.saat('siapa', 1.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.025, 1.8); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const tanya = smooth(seg(lt, T - 0.5, T + 0.8));
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.6, tanya); }); // tangan terbuka bertanya
          f.kepala.rotation.z = 0.1 * Math.sin(lt * 2.2) * tanya;
          musa.kepala.rotation.x = 0.06; harun.kepala.rotation.x = 0.12;
          kartuTanya.scale.setScalar(pop(lt, T));
        } };
      } },
    // 14 Tuhan langit dan bumi
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa menjawab, *Tuhan* *langit* dan *bumi*, dan apa yang ada di antara keduanya.',
      kamera: KAM43(0.3, -0.3, 1.6),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, -0.62, 2.1, 0.15);
        const panel = panelMimpi(S.grup, { w: 3.5, h: 2.05, pos: [0, 3.28, -1.85] });
        const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), basic(0xffd98a));
        matahari.position.set(-1.05, 0.42, 0.04); panel.add(matahari);
        const bumi = new THREE.Mesh(new THREE.CircleGeometry(0.52, 32), basic(0x2e7d9e));
        bumi.position.set(0.85, -0.28, 0.04); panel.add(bumi);
        for (const [x, y, r] of [[0.68, -0.12, 0.2], [1.02, -0.45, 0.16], [0.9, -0.18, 0.12]]) {
          const darat = new THREE.Mesh(new THREE.CircleGeometry(r, 18), basic(0x4e8f4a));
          darat.position.set(x, y, 0.05); panel.add(darat);
        }
        const kartuLangit = kartu(S.grup, ['TUHAN LANGIT DAN BUMI'],
          { w: 3.0, h: 0.6, bg: '#1d2a4d', pos: [0, 2.02, -1.8], px: 58 });
        kartuLangit.scale.setScalar(0.0001);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.62, harunX: 0.78, z: 0.55, skala: 0.96 });
        const T = S.saat('langit', 2.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1);
          const tunjuk = smooth(seg(lt, T - 0.6, T + 0.9));
          musa.lengan[1].rotation.z = lerp(0.6, 2.5, tunjuk); // menunjuk langit
          musa.lengan[0].rotation.z = lerp(-0.5, -1.1, tunjuk);
          musa.kepala.rotation.x = lerp(0.08, -0.16, tunjuk);
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.9; });
          harun.kepala.rotation.x = -0.06;
          matahari.scale.setScalar(1 + 0.07 * Math.sin(lt * 3.0));
          kartuLangit.scale.setScalar(pop(lt, T));
          berkas.material.opacity = 0.13 + 0.05 * Math.sin(lt * 2.6);
        } };
      } },
    // 15 Fir'aun marah mengancam penjara
    { ...CAHAYA, langit: LANGIT,
      ucapan: "Fir'aun *marah* dan *mengancam*, jika engkau menyembah Tuhan selain aku, engkau akan *kupenjarakan*.",
      kamera: KAM43(-0.3, 0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.04);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.72, harunX: 0.82, z: 0.55, skala: 0.95 });
        // jeruji penjara muncul mengelilingi Musa saat ancaman diucapkan
        const jeruji = grup(S.grup, -0.72, 0, 1.05);
        for (let i = 0; i < 5; i++) mesh(jeruji, kotak(0.07, 2.5, 0.07), M(0x37424e), [-0.62 + i * 0.31, 1.25, 0]);
        for (const y of [0.35, 1.3, 2.3]) mesh(jeruji, kotak(1.45, 0.09, 0.09), M(0x2b333d), [0, y, 0.01]);
        mesh(jeruji, kotak(0.3, 0.4, 0.12), M(EMAS), [0.66, 1.3, 0.06], [0, 0, 0], false);
        jeruji.scale.setScalar(0.0001);
        const kartuPenjara = kartu(S.grup, ['"ENGKAU AKAN', 'KUPENJARAKAN!"'],
          { w: 2.85, h: 1.05, bg: '#5e1f24', aksen: '#ffd400', pos: [0.25, 3.6, -1.85], px: 68 });
        kartuPenjara.scale.setScalar(0.0001);
        const T = S.saat('kupenjarakan', 5.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.028, 2.0); goyang(harun, lt, 0.03, 2.1);
          goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const marah = smooth(seg(lt, 0.3, 1.5));
          f.grup.position.y = 0.52 + 0.1 * marah + 0.02 * Math.sin(lt * 9) * marah; // bangkit marah bergetar
          f.lengan[0].rotation.z = lerp(-0.55, -2.15, marah);
          f.lengan[1].rotation.z = lerp(0.55, 1.9, marah);
          f.kepala.rotation.x = lerp(-0.05, 0.18, marah);
          musa.kepala.rotation.x = 0.12; harun.kepala.rotation.x = 0.2;
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.55; });
          jeruji.scale.setScalar(pop(lt, T, 0.5));
          kartuPenjara.scale.setScalar(pop(lt, T - 0.9));
        } };
      } },
    // 16 bukti yang nyata — tunjukkan buktimu
    { ...CAHAYA, langit: LANGIT,
      ucapan: "Musa berkata, walaupun aku membawa *bukti yang nyata*. Fir'aun berkata, *tunjukkan buktimu* itu.",
      kamera: KAM43(0.3, -0.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, -0.62, 1.9, 0.14);
        const f = firaunTakhta(S.grup, 0.98);
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -0.62, harunX: 0.82, z: 0.55, skala: 0.96 });
        const k1 = kartu(S.grup, ['BUKTI YANG NYATA'], { w: 2.55, h: 0.58, bg: '#1d2a4d', pos: [-0.5, 3.62, -1.8], px: 58 });
        const k2 = kartu(S.grup, ['"TUNJUKKAN BUKTIMU!"'], { w: 2.85, h: 0.58, bg: '#5e1f24', pos: [0.35, 2.98, -1.8], px: 56 });
        k1.scale.setScalar(0.0001); k2.scale.setScalar(0.0001);
        const T = S.saat('bukti', 2.5), T2 = S.saat('tunjukkan', 6.0);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.03, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.022, 1.7);
          const angkat = smooth(seg(lt, T - 0.6, T + 0.9));
          musa.lengan[1].rotation.z = lerp(0.6, 2.45, angkat); // mengangkat tongkat
          tong.position.y = lerp(0.82, 1.55, angkat);
          tong.rotation.z = lerp(0.10, -0.35, angkat);
          musa.kepala.rotation.x = lerp(0.08, -0.1, angkat);
          harun.kepala.rotation.x = 0.1;
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.8; });
          const tantang = smooth(seg(lt, T2 - 0.5, T2 + 0.7));
          f.lengan[0].rotation.z = lerp(-0.7, -2.0, tantang);
          f.kepala.rotation.x = lerp(0.1, -0.06, tantang);
          k1.scale.setScalar(pop(lt, T)); k2.scale.setScalar(pop(lt, T2));
          berkas.material.opacity = 0.12 + 0.08 * angkat + 0.03 * Math.sin(lt * 2.7);
        } };
      } },
    // 17 PENUTUP cliffhanger: tongkat dilempar, berhenti di udara bercahaya (ular belum tampak)
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa pun *melempar tongkatnya*. Lanjut *part 44*.',
      kamera: KAM43(-0.25, 0.05, 1.6),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, 0.1, 2.2, 0.15);
        const f = firaunTakhta(S.grup, 0.98);
        const g1 = pengawal(S.grup, -1.68), g2 = pengawal(S.grup, 1.68);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: 0.9, z: 0.55, skala: 0.95 });
        const tongLayang = tongkat(S.grup, -0.2, 1.5, 0.62, -0.3);
        const cincin = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 10, 40),
          basic(0xffd98a, { transparent: true, opacity: 0.0 }));
        cincin.position.set(0.12, 1.35, 0.58); S.grup.add(cincin);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 44', 'TONGKAT ITU JADI APA?'],
          { w: 3.2, h: 1.2, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.55, -1.85], px: 88 });
        kartuAkhir.scale.setScalar(0.0001);
        const T = S.saat('melempar', 0.8), T2 = S.saat('part 44', 2.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.028, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const lempar = smooth(seg(lt, T - 0.2, T + 1.15));
          tongLayang.position.set(lerp(-0.28, 0.12, lempar), lerp(1.62, 1.35, lempar) + Math.sin(lempar * Math.PI) * 0.35, 0.62);
          tongLayang.rotation.z = lerp(-0.3, -1.25, lempar); // berputar lalu berhenti miring di udara
          musa.lengan[1].rotation.z = lerp(2.45, 1.55, lempar); // ayunan melempar
          musa.kepala.rotation.x = -0.06; harun.kepala.rotation.x = -0.02;
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.8, 1.35, lempar); });
          f.kepala.rotation.x = lerp(-0.05, 0.16, lempar);
          cincin.material.opacity = 0.75 * smooth(seg(lt, T + 0.9, T + 1.5)) * (0.8 + 0.2 * Math.sin(lt * 5));
          cincin.scale.setScalar(1 + 0.12 * Math.sin(lt * 5));
          const popAkhir = backOut(clamp((lt - T2 + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, popAkhir));
          kartuAkhir.rotation.z = 0.015 * Math.sin(lt * 1.8) * clamp(popAkhir);
          berkas.material.opacity = 0.13 + 0.05 * Math.sin(lt * 2.7);
        } };
      } },
  ],
});
