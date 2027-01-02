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
  { p: [x0, 2.14, 6.75], l: [x0 * 0.5, ly, -0.6], fov: 55 },
  { p: [x1, 2.02, 6.15], l: [x1 * 0.5, ly, -0.6], fov: 53 },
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
  const tombak = grup(parent, x + (x < 0 ? -0.38 : 0.38), 0, z + 0.05);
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

// ---------- Part 44: tongkat jadi ular, tangan bercahaya, penyihir sujud ----------
// Kontinuitas Part 43: Musa olive faceless glowing + tongkat, Harun teal, Fir'aun gelap
// mahkota Mesir. Allah hanya cahaya emas + kartu firman. Ular menelan tanpa grafis berdarah.
// Tanpa banner atas, tanpa logo/CTA. Framing: tokoh depan |x|<=1,15, kartu w<=3,2 di tengah.
const PENYIHIR_WARNA = [0x5a3a6e, 0x274156, 0x7a2e35, 0x2e5f4a];
function penyihir(parent, x, z, skala, i) {
  const t = tokoh(parent, { jubah: PENYIHIR_WARNA[i % 4], aksen: EMAS_TERANG, penutup: 'peci',
    warnaPenutup: i % 2 ? 0xc23b2e : EMAS, glow: 0xd8b898 });
  t.grup.position.set(x, 0, z); t.grup.scale.setScalar(skala);
  datar(t.grup, kotak(0.80, 0.15, 0.03), EMAS_TERANG, 0, 1.33, 0.03, 1.04); // kerah emas lebar
  return t;
}
function ular(parent, { warna = 0x3f8f4a, perut = 0xf2e3bc, skala = 1, mata = 0x1c1a17 } = {}) {
  const g = grup(parent);
  const segs = [];
  for (let i = 0; i < 8; i++) {
    const x = -0.85 + i * 0.21, y = 0.20 + 0.17 * Math.sin(i * 1.05), r = 0.13 + 0.085 * Math.sin((i / 7) * Math.PI);
    const s = datar(g, new THREE.CircleGeometry(r, 24), warna, x, y, 0, 1.10); s.m.scale.x = 1.4; s.o.scale.x = 1.48;
    datar(g, new THREE.CircleGeometry(r * 0.32, 16), perut, x, y - r * 0.42, 0.012, 1.0);
    segs.push({ ...s, x, y, i });
  }
  const tudung = datar(g, new THREE.CircleGeometry(0.32, 28), warna, 0.78, 0.64, -0.02, 1.08);
  tudung.m.scale.set(0.82, 1.12, 1); tudung.o.scale.set(0.88, 1.18, 1);
  datar(g, new THREE.CircleGeometry(0.24, 24), perut, 0.78, 0.60, -0.008, 1.0).m.scale.set(0.66, 1.05, 1);
  const kepala = grup(g, 0.86, 0.88, 0.02);
  const tengkorak = datar(kepala, new THREE.CircleGeometry(0.20, 28), warna, 0, 0, 0, 1.10);
  tengkorak.m.scale.set(1.42, 0.82, 1); tengkorak.o.scale.set(1.52, 0.90, 1);
  datar(kepala, new THREE.CircleGeometry(0.034, 12), mata, 0.10, 0.07, 0.03, 1.2);
  datar(kepala, new THREE.CircleGeometry(0.034, 12), mata, -0.08, 0.07, 0.03, 1.2);
  const lidah = grup(kepala, 0.30, -0.05, 0.02);
  for (const s of [-1, 1]) {
    const l = datar(lidah, kotak(0.20, 0.035, 0.02), 0xc23b2e, 0.09, s * 0.035, 0, 1.15);
    l.m.rotation.z = s * 0.35; l.o.rotation.z = s * 0.35;
  }
  g.scale.setScalar(skala);
  return { grup: g, segs, kepala, lidah, skala };
}
function gerakUlar(u, lt, amp = 1) {
  u.segs.forEach((s) => { const dy = 0.035 * amp * Math.sin(lt * 3.2 + s.i * 0.9); s.m.position.y = s.y + dy; s.o.position.y = s.y + dy; });
  u.kepala.rotation.z = 0.10 * amp * Math.sin(lt * 2.4);
  u.kepala.position.y = 0.88 + 0.045 * amp * Math.sin(lt * 2.4 + 0.6);
  u.lidah.scale.x = 0.55 + 0.45 * Math.max(0, Math.sin(lt * 5.0));
}
function taliTongkat(parent, x, y, z) {
  const g = grup(parent, x, y, z);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.055, 10, 28), basic(0xb08a4a));
  coil.position.set(-0.18, 0, 0); g.add(coil);
  const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 10, 24), basic(0x8a6a3d));
  coil2.position.set(-0.18, 0.02, 0.02); g.add(coil2);
  const t = tongkat(g, 0.28, 0.05, 0, 1.15); t.scale.setScalar(0.72);
  return g;
}
function paviliun(g) {
  const p = grup(g, 0, 0, -1.45);
  mesh(p, kotak(2.5, 0.20, 1.1), M(0xb08a4a), [0, 0.10, 0.25]);
  mesh(p, kotak(2.0, 0.20, 0.9), M(0xc9a06a), [0, 0.30, 0.18]);
  for (const s of [-1, 1]) mesh(p, new THREE.CylinderGeometry(0.11, 0.13, 2.9, 10), M(0xd9bd8a), [s * 1.15, 1.65, -0.25]);
  const atap = datar(p, bentuk([[-1.55, 0], [1.55, 0], [0, 0.62]]), 0x7a2e35, 0, 3.12, -0.25, 1.03);
  datar(p, new THREE.CircleGeometry(0.17, 24), EMAS_TERANG, 0, 3.42, -0.20, 1.1);
  return p;
}
function setLapangan(S, { kerumunan = false } = {}) {
  const g = S.grup;
  const tanah = new THREE.Mesh(kotak(9.5, 0.12, 6.0), M(0xd9bd8a));
  tanah.position.set(0, -0.06, 0.2); tanah.receiveShadow = true; g.add(tanah);
  for (let i = 0; i < 6; i++) mesh(g, kotak(9.5, 0.05, 0.30), M(0xc9a86a), [0, 0.02, -1.9 + i * 0.62], [0, 0, 0], false);
  const arena = new THREE.Mesh(new THREE.CircleGeometry(1.85, 40), M(0xe8d3ae));
  arena.rotation.x = -Math.PI / 2; arena.position.set(0, 0.015, 0.35); arena.scale.set(1.25, 0.62, 1);
  arena.receiveShadow = true; g.add(arena);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.035, 8, 48), basic(EMAS));
  ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.03, 0.35); ring.scale.set(1.25, 0.62, 1); g.add(ring);
  piramida(g);
  const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.48, 32), basic(0xffd98a, { transparent: true, opacity: 0.95 }));
  matahari.position.set(-2.15, 3.55, -3.1); g.add(matahari);
  const bendera = [];
  for (const s of [-1, 1]) {
    mesh(g, new THREE.CylinderGeometry(0.045, 0.045, 3.1, 8), M(0x7a5232), [s * 2.35, 1.55, -1.5]);
    const b = datar(g, bentuk([[0, 0], [0.78, -0.20], [0, -0.42]]), s < 0 ? 0xc23b2e : 0x2e7d78, s * 2.35, 3.02, -1.48, 1.05);
    if (s > 0) { b.m.scale.x = -1; b.o.scale.x = -1; }
    bendera.push(b);
  }
  const pohon1 = pohon(g, -2.55, -1.15, 0.85), pohon2 = pohon(g, 2.6, -1.3, 0.78);
  const orang = [];
  if (kerumunan) for (let i = 0; i < 6; i++) {
    const x = -1.85 + i * 0.74, t = tokoh(g, { jubah: RAKYAT[i % 3], aksen: 0xd9c98a, penutup: 'turban',
      warnaPenutup: i % 2 ? 0xf2ead8 : 0xc9a86a, glow: 0xe8c9a0 });
    t.grup.position.set(x, 0, -1.85 - (i % 2) * 0.25); t.grup.scale.setScalar(0.72); orang.push(t);
  }
  return { bendera, pohon: [pohon1, pohon2], orang, matahari };
}
function hidupLapangan(set, lt) {
  set.bendera.forEach((b, i) => { b.m.rotation.z = 0.06 * Math.sin(lt * 2.6 + i * 1.7); b.o.rotation.z = b.m.rotation.z; });
  set.pohon.forEach((p, i) => { p.daun.rotation.z = 0.03 * Math.sin(lt * 1.6 + i * 2.0); });
  set.orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.03, 2.0));
}
function sujud(t, p) { // tersungkur sopan: badan merendah, kepala tunduk, lengan ke lantai
  t.grup.scale.y = t.grup.scale.x * lerp(1, 0.58, p);
  t.kepala.rotation.x = lerp(0, 0.55, p);
  t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 1.25, p); });
}
const KAM44 = (x0, x1, ly = 1.5) => [
  { p: [x0, 2.30, 7.65], l: [x0 * 0.5, ly, -0.6], fov: 55 },
  { p: [x1, 2.18, 7.05], l: [x1 * 0.5, ly, -0.6], fov: 53 },
];

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 HOOK: ular Musa menelan ular para penyihir (judul cerita)
    { ...CAHAYA, langit: LANGIT, ucapan: "*Ular Musa* *menelan* semua ular para *penyihir Fir'aun*.",
      kamera: KAM44(-0.3, 0.25, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 0.96);
        const { musa, harun } = musaHarun(S.grup, { musaX: -1.02, harunX: 1.05, z: 0.30, skala: 0.92 });
        const besar = ular(S.grup, { warna: 0x3f8f4a, skala: 1.05 });
        besar.grup.position.set(-0.15, 0.02, 0.85); besar.grup.rotation.y = -0.25;
        const kecil = [0, 1, 2].map((i) => {
          const u = ular(S.grup, { warna: [0x5a3a6e, 0x7a2e35, 0x274156][i], perut: 0xd9c98a, skala: 0.42, mata: 0xc23b2e });
          u.grup.position.set(1.05 + i * 0.18, 0.02, 0.95 - i * 0.30); u.grup.rotation.y = 2.6; return u;
        });
        const kartuJudul = kartu(S.grup, ['ULAR MUSA MENELAN', 'ULAR PARA PENYIHIR'],
          { w: 3.2, h: 1.1, bg: '#1d4d2e', aksen: '#ffd400', pos: [0, 3.45, -1.85], px: 76 });
        kartuJudul.scale.setScalar(0.0001);
        const T = S.saat('menelan', 0.89);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.028, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          gerakUlar(besar, lt, 1.1);
          const telan = smooth(seg(lt, T, T + 2.6));
          kecil.forEach((u, i) => {
            gerakUlar(u, lt + i, 1.4);
            const p = clamp(telan * 1.5 - i * 0.28);
            u.grup.position.x = lerp(1.05 + i * 0.18, 0.62, p);
            u.grup.scale.setScalar(0.42 * (1 - 0.75 * p));
          });
          besar.kepala.rotation.z += 0.18 * Math.sin(telan * Math.PI);
          musa.lengan[1].rotation.z = lerp(0.9, 1.5, telan);
          kartuJudul.scale.setScalar(pop(lt, T));
        } };
      } },
    // 2 Di depan Fir'aun tongkat dilempar, berubah jadi ular nyata
    { ...CAHAYA, langit: LANGIT, ucapan: "Di depan *Fir'aun*, Musa *melempar tongkatnya*. Tongkat itu *berubah* jadi *ular yang nyata*.",
      kamera: KAM44(0.3, -0.2, 1.5),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.0);
        const g1 = pengawal(S.grup, -1.62), g2 = pengawal(S.grup, 1.62);
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -0.92, harunX: 1.0, z: 0.42, skala: 0.95 });
        const tongLayang = tongkat(S.grup, -0.35, 1.45, 0.72, -0.3);
        const besar = ular(S.grup, { warna: 0x3f8f4a, skala: 1.12 });
        besar.grup.position.set(0.05, 0.02, 0.85); besar.grup.scale.setScalar(0.0001);
        const cincin = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 44), basic(0xffd98a, { transparent: true, opacity: 0 }));
        cincin.position.set(0.15, 0.75, 0.8); S.grup.add(cincin);
        const T = S.saat('melempar', 1.6), T2 = S.saat('berubah', 3.42);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.028, 2.0); goyang(harun, lt, 0.03, 2.1);
          goyang(f, lt, 0.02, 1.6); goyang(g1, lt, 0.02, 1.8); goyang(g2, lt, 0.02, 1.9);
          const lempar = smooth(seg(lt, T - 0.25, T + 1.15));
          tong.visible = lempar < 0.05;
          tongLayang.position.set(lerp(-0.38, 0.18, lempar), lerp(1.55, 0.42, lempar) + Math.sin(lempar * Math.PI) * 0.42, 0.72);
          tongLayang.rotation.z = lerp(-0.3, -1.45, lempar);
          const ubah = smooth(seg(lt, T2, T2 + 1.1));
          tongLayang.scale.setScalar(Math.max(0.0001, 1 - ubah));
          besar.grup.scale.setScalar(Math.max(0.0001, 1.12 * backOut(ubah)));
          gerakUlar(besar, lt, 1.1);
          cincin.material.opacity = 0.8 * Math.sin(clamp(ubah) * Math.PI);
          cincin.scale.setScalar(0.6 + ubah * 1.1);
          musa.lengan[1].rotation.z = lerp(2.45, 1.35, lempar);
          f.kepala.rotation.x = lerp(-0.05, 0.20, ubah);
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 1.05, ubah); });
        } };
      } },
    // 3 Tangan Musa bercahaya putih
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa *mengeluarkan tangannya*, *bercahaya putih* bagi yang *melihat*.',
      kamera: KAM44(-0.25, 0.2, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 0.94);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.55, harunX: 0.95, z: 0.45, skala: 0.98 });
        const cahayaTangan = grup(S.grup, 0.02, 2.02, 0.62);
        const inti = new THREE.Mesh(new THREE.CircleGeometry(0.30, 32), basic(0xffffff, { transparent: true, opacity: 0 }));
        cahayaTangan.add(inti);
        const haloT = new THREE.Mesh(new THREE.CircleGeometry(0.52, 32), basic(0xfff3c4, { transparent: true, opacity: 0 }));
        haloT.position.z = -0.02; cahayaTangan.add(haloT);
        const sinar = [];
        for (let i = 0; i < 8; i++) {
          const s = datar(cahayaTangan, kotak(0.05, 0.34, 0.02), 0xffd98a, Math.cos(i * Math.PI / 4) * 0.62, Math.sin(i * Math.PI / 4) * 0.62, -0.01, 1.0);
          s.m.rotation.z = -i * Math.PI / 4 + Math.PI / 2; s.o.rotation.z = s.m.rotation.z; sinar.push(s);
        }
        cahayaTangan.scale.setScalar(0.0001);
        const kartuT = kartu(S.grup, ['TANGAN BERCAHAYA', 'PUTIH BERSINAR'],
          { w: 3.0, h: 1.05, bg: '#274156', aksen: '#ffffff', pos: [0, 3.45, -1.85], px: 74 });
        kartuT.scale.setScalar(0.0001);
        const T = S.saat('mengeluarkan', 0.3), T2 = S.saat('bercahaya', 1.8);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(f, lt, 0.02, 1.6);
          const angkat = smooth(seg(lt, T, T + 1.0));
          musa.lengan[1].rotation.z = lerp(0.55, 2.85, angkat);
          const nyala = smooth(seg(lt, T2 - 0.3, T2 + 0.9));
          cahayaTangan.scale.setScalar(Math.max(0.0001, backOut(nyala) * (1 + 0.06 * Math.sin(lt * 4))));
          inti.material.opacity = 0.98 * nyala; haloT.material.opacity = 0.45 * nyala;
          cahayaTangan.rotation.z = 0.15 * Math.sin(lt * 1.8);
          f.kepala.rotation.x = lerp(0, 0.22, nyala);
          harun.kepala.rotation.x = -0.08 * nyala;
          kartuT.scale.setScalar(pop(lt, T2));
        } };
      } },
    // 4 Fir'aun kepada pembesarnya: Musa penyihir pandai
    { ...CAHAYA, langit: LANGIT, ucapan: "Fir'aun berkata kepada para *pembesarnya*, Musa ini *penyihir yang pandai*.",
      kamera: KAM44(0.25, -0.25, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.04);
        const p1 = penyihir(S.grup, -1.35, -0.55, 0.88, 1), p2 = penyihir(S.grup, 1.35, -0.55, 0.88, 3);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.72, harunX: 0.72, z: 0.62, skala: 0.88 });
        const kartuP = kartu(S.grup, ['"PENYIHIR', 'YANG PANDAI"'],
          { w: 2.7, h: 1.05, bg: '#2b2b3d', aksen: '#ffd400', pos: [0, 3.48, -1.85], px: 80 });
        kartuP.scale.setScalar(0.0001);
        const T = S.saat('pembesarnya', 1.4), T2 = S.saat('penyihir', 2.74);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6); goyang(p1, lt, 0.025, 1.9); goyang(p2, lt, 0.025, 2.0);
          goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          const tunjuk = smooth(seg(lt, T2 - 0.4, T2 + 0.7));
          f.lengan[1].rotation.z = lerp(0.55, 1.65, tunjuk);
          f.lengan[0].rotation.z = -lerp(0.55, 1.15, smooth(seg(lt, T - 0.4, T + 0.7)));
          p1.kepala.rotation.x = 0.16 * tunjuk; p2.kepala.rotation.x = 0.16 * tunjuk;
          kartuP.scale.setScalar(pop(lt, T2));
        } };
      } },
    // 5 Dia ingin mengusir kalian dari negeri kalian
    { ...CAHAYA, langit: LANGIT, ucapan: 'Dia ingin *mengusir kalian* dari negeri kalian dengan *sihirnya*.',
      kamera: KAM44(-0.3, 0.3, 1.5),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.0);
        const p1 = penyihir(S.grup, -1.4, -0.5, 0.86, 0), p2 = penyihir(S.grup, 1.4, -0.5, 0.86, 2);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.68, harunX: 0.68, z: 0.6, skala: 0.9 });
        const panah = grup(S.grup, 0, 2.62, -1.2);
        datar(panah, kotak(1.5, 0.22, 0.03), 0xc23b2e, -0.25, 0, 0, 1.08);
        datar(panah, bentuk([[0, -0.34], [0, 0.34], [0.55, 0]]), 0xc23b2e, 0.55, 0, 0, 1.08);
        panah.scale.setScalar(0.0001);
        const kartuU = kartu(S.grup, ['MENGUSIR KALIAN', 'DARI NEGERI KALIAN'],
          { w: 3.2, h: 1.05, bg: '#7a2e35', aksen: '#ffd400', pos: [0, 3.5, -1.85], px: 72 });
        kartuU.scale.setScalar(0.0001);
        const T = S.saat('mengusir', 0.5);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6); goyang(p1, lt, 0.025, 1.9); goyang(p2, lt, 0.025, 2.0);
          goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          const p = smooth(seg(lt, T, T + 0.9));
          panah.scale.setScalar(Math.max(0.0001, backOut(p)));
          panah.position.x = 0.25 * Math.sin(lt * 3.0) * p;
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.9, p); });
          p1.grup.position.x = lerp(-1.4, -1.52, p); p2.grup.position.x = lerp(1.4, 1.52, p);
          kartuU.scale.setScalar(pop(lt, T));
        } };
      } },
    // 6 Fir'aun mengumpulkan penyihir ahli dari seluruh Mesir
    { ...CAHAYA, langit: LANGIT, ucapan: "Fir'aun *mengumpulkan* semua *penyihir ahli* dari seluruh *Mesir*.",
      kamera: KAM44(0.3, -0.15, 1.5),
      bangun(S) {
        const set = setIstana(S);
        const f = firaunTakhta(S.grup, 1.02);
        const rombongan = [0, 1, 2, 3].map((i) => penyihir(S.grup, 0, 0.35, 0.86, i));
        const kartuK = kartu(S.grup, ['PENYIHIR AHLI', 'DARI SELURUH MESIR'],
          { w: 3.2, h: 1.05, bg: '#274156', aksen: '#ffd400', pos: [0, 3.5, -1.85], px: 72 });
        kartuK.scale.setScalar(0.0001);
        const T = S.saat('mengumpulkan', 0.4), T2 = S.saat('penyihir', 1.3);
        const tujuan = [-1.14, -0.39, 0.39, 1.14];
        return { aksi(lt) {
          hidupkanObor(set.obors, lt); goyang(f, lt, 0.02, 1.6);
          rombongan.forEach((t, i) => {
            goyang(t, lt + i * 0.5, 0.03, 2.1);
            const masuk = smooth(seg(lt, T + i * 0.35, T + 1.7 + i * 0.35));
            const dari = i < 2 ? -2.3 : 2.3;
            t.grup.position.x = lerp(dari, tujuan[i], masuk);
            t.grup.position.y = Math.abs(Math.sin(lt * 6 + i)) * 0.045 * (1 - masuk);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.35 + 0.3 * Math.sin(lt * 6 + i + s * 3)); });
          });
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.7, smooth(seg(lt, T, T + 1.0))); });
          kartuK.scale.setScalar(pop(lt, T2));
        } };
      } },
    // 7 Hari raya pagi hari, manusia berkumpul di lapangan
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Hari pertemuan* ditentukan, *hari raya*, saat manusia *berkumpul* di *pagi hari*.',
      kamera: KAM44(-0.35, 0.25, 1.5),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.9);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.95, harunX: -0.25, z: 0.55, skala: 0.9 });
        const pen = [0, 1].map((i) => penyihir(S.grup, 0.62 + i * 0.72, 0.55, 0.9, i));
        const kartuH = kartu(S.grup, ['HARI RAYA', 'PAGI HARI'],
          { w: 2.7, h: 1.05, bg: '#b85c38', aksen: '#fff3c4', pos: [0, 3.58, -1.12], px: 84 });
        kartuH.scale.setScalar(0.0001);
        const T = S.saat('hari raya', 1.81);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          pen.forEach((t, i) => goyang(t, lt + i, 0.03, 2.0));
          set.matahari.position.y = lerp(3.05, 3.62, smooth(seg(lt, 0, 4.5)));
          set.orang.forEach((t, i) => { t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.7 + 0.45 * Math.sin(lt * 3.4 + i)); }); });
          kartuH.scale.setScalar(pop(lt, T));
        } };
      } },
    // 8 Penyihir bertanya upah jika menang
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Para penyihir berkata kepada Fir'aun, apakah kami mendapat *upah* jika kami *menang*?",
      kamera: KAM44(0.3, -0.2, 1.52),
      bangun(S) {
        const set = setLapangan(S);
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.94);
        const pen = [0, 1, 2].map((i) => penyihir(S.grup, -0.78 + i * 0.78, 0.55, 0.88, i));
        const koin = grup(S.grup, 0, 2.55, -0.7);
        for (const [x, y] of [[-0.42, 0], [0, 0.22], [0.42, 0]]) {
          datar(koin, new THREE.CircleGeometry(0.21, 26), EMAS_TERANG, x, y, 0, 1.1);
          datar(koin, new THREE.CircleGeometry(0.12, 20), EMAS, x, y, 0.015, 1.0);
        }
        koin.scale.setScalar(0.0001);
        const kartuUp = kartu(S.grup, ['UPAH JIKA', 'KAMI MENANG?'],
          { w: 2.8, h: 1.05, bg: '#274156', aksen: '#ffd400', pos: [0, 3.58, -1.12], px: 80 });
        kartuUp.scale.setScalar(0.0001);
        const T = S.saat('upah', 3.35);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6);
          pen.forEach((t, i) => { goyang(t, lt + i * 0.6, 0.03, 2.0); t.kepala.rotation.x = -0.10; 
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 1.35, smooth(seg(lt, T - 1.2, T))); }); });
          const p = smooth(seg(lt, T - 0.2, T + 0.8));
          koin.scale.setScalar(Math.max(0.0001, backOut(p)));
          koin.position.y = 2.55 + 0.07 * Math.sin(lt * 3.2) * p;
          kartuUp.scale.setScalar(pop(lt, T));
        } };
      } },
    // 9 Ya, kalian jadi orang-orang terdekatku
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Fir'aun menjawab, *Ya*, dan kalian akan jadi *orang-orang terdekatku*.",
      kamera: KAM44(-0.25, 0.25, 1.52),
      bangun(S) {
        const set = setLapangan(S);
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.98);
        const pen = [0, 1, 2, 3].map((i) => penyihir(S.grup, -1.14 + i * 0.76, 0.5, 0.86, i));
        const kartuD = kartu(S.grup, ['ORANG-ORANG', 'TERDEKATKU'],
          { w: 2.9, h: 1.05, bg: '#2b2b3d', aksen: '#ffd400', pos: [0, 3.58, -1.12], px: 80 });
        kartuD.scale.setScalar(0.0001);
        const T = S.saat('Ya', 1.15), T2 = S.saat('orang-orang', 3.4);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6);
          const buka = smooth(seg(lt, T - 0.3, T + 0.9));
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 2.1, buka); });
          pen.forEach((t, i) => { goyang(t, lt + i * 0.5, 0.03, 2.1);
            t.grup.position.y = Math.abs(Math.sin(lt * 5 + i * 1.3)) * 0.06 * buka;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 2.3, buka); }); });
          kartuD.scale.setScalar(pop(lt, T2));
        } };
      } },
    // 10 Engkau dulu yang melempar, atau kami?
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Penyihir bertanya kepada Musa, *engkau dulu* yang melempar, atau *kami*?',
      kamera: KAM44(0.3, -0.25, 1.5),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.88);
        const pen = [0, 1].map((i) => penyihir(S.grup, -1.05 + i * 0.72, 0.55, 0.94, i));
        const { musa, harun } = musaHarun(S.grup, { musaX: 0.62, harunX: 1.18, z: 0.55, skala: 0.9 });
        const tali = taliTongkat(S.grup, -0.72, 0.28, 0.95);
        const kartuE = kartu(S.grup, ['ENGKAU DULU,', 'ATAU KAMI?'],
          { w: 2.8, h: 1.05, bg: '#5a3a6e', aksen: '#ffd400', pos: [0, 3.58, -1.12], px: 80 });
        kartuE.scale.setScalar(0.0001);
        const T = S.saat('engkau', 2.29), T2 = S.saat('kami', 4.01);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          pen.forEach((t, i) => { goyang(t, lt + i, 0.03, 2.0);
            const tunjuk = smooth(seg(lt, T - 0.3, T + 0.6));
            t.lengan[1].rotation.z = lerp(0.4, 1.7, tunjuk);
            const diri = smooth(seg(lt, T2 - 0.3, T2 + 0.5));
            t.lengan[0].rotation.z = -lerp(0.4, 2.2, diri); });
          tali.rotation.z = 0.05 * Math.sin(lt * 2.2);
          musa.kepala.rotation.x = 0.05;
          kartuE.scale.setScalar(pop(lt, T));
        } };
      } },
    // 11 Lemparlah kalian dulu — mereka melempar tali dan tongkat
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Musa berkata, *lemparlah* kalian dulu. Mereka melempar *tali dan tongkat* mereka.',
      kamera: KAM44(-0.3, 0.2, 1.5),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.88);
        const pen = [0, 1, 2].map((i) => penyihir(S.grup, -1.25 + i * 0.78, 0.45, 0.92, i));
        const { musa, harun } = musaHarun(S.grup, { musaX: 0.78, harunX: 1.28, z: 0.5, skala: 0.88 });
        const lemparan = [0, 1, 2].map((i) => taliTongkat(S.grup, -1.25 + i * 0.78, 1.35, 0.85));
        const T = S.saat('lemparlah', 1.31), T2 = S.saat('mereka melempar', 3.36);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          const izin = smooth(seg(lt, T - 0.3, T + 0.7));
          musa.lengan[1].rotation.z = lerp(0.55, 1.85, izin);
          pen.forEach((t, i) => { goyang(t, lt + i * 0.6, 0.03, 2.0);
            const ayun = smooth(seg(lt, T2 + i * 0.22 - 0.35, T2 + i * 0.22 + 0.75));
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(2.3, 1.1, ayun); });
            const l = lemparan[i];
            l.position.set(lerp(-1.25 + i * 0.78, -0.45 + i * 0.45, ayun),
              lerp(1.35, 0.30, ayun) + Math.sin(ayun * Math.PI) * 0.75, 0.85);
            l.rotation.z = ayun * 2.4;
          });
        } };
      } },
    // 12 Tali-tali terlihat bergerak seperti ular
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Dengan *sihir*, tali-tali itu terlihat *bergerak* seperti *ular*.',
      kamera: KAM44(0.25, -0.2, 1.48),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.88);
        const pen = [0, 1, 2].map((i) => penyihir(S.grup, -1.3 + i * 0.72, 0.3, 0.9, i));
        const { musa, harun } = musaHarun(S.grup, { musaX: 0.85, harunX: 1.3, z: 0.45, skala: 0.88 });
        const kecil = [0, 1, 2].map((i) => {
          const u = ular(S.grup, { warna: [0x5a3a6e, 0x7a2e35, 0x274156][i], perut: 0xd9c98a, skala: 0.5, mata: 0xc23b2e });
          u.grup.position.set(-0.55 + i * 0.55, 0.02, 0.95 - (i % 2) * 0.28); u.grup.scale.setScalar(0.0001); return u;
        });
        const kilau = [0, 1, 2, 3].map((i) => {
          const k = datar(S.grup, bentuk([[0, 0.16], [0.05, 0.05], [0.16, 0], [0.05, -0.05], [0, -0.16], [-0.05, -0.05], [-0.16, 0], [-0.05, 0.05]]),
            0xb48ae0, -0.7 + i * 0.45, 0.85 + (i % 2) * 0.3, 0.9, 1.05);
          return k;
        });
        const T = S.saat('sihir', 0.3), T2 = S.saat('bergerak', 2.0);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          pen.forEach((t, i) => { goyang(t, lt + i, 0.03, 2.0);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.6 + 0.35 * Math.sin(lt * 4 + i)); }); });
          kecil.forEach((u, i) => {
            const muncul = smooth(seg(lt, T2 - 0.6 + i * 0.3, T2 + 0.4 + i * 0.3));
            u.grup.scale.setScalar(Math.max(0.0001, 0.5 * backOut(muncul)));
            gerakUlar(u, lt + i * 1.3, 1.6);
            u.grup.position.x = -0.55 + i * 0.55 + 0.12 * Math.sin(lt * 1.7 + i * 2);
          });
          kilau.forEach((k, i) => { const p = 0.6 + 0.5 * Math.sin(lt * 5 + i * 1.6); k.m.scale.setScalar(p); k.o.scale.setScalar(p * 1.05);
            k.m.rotation.z = lt * 1.5 + i; k.o.rotation.z = k.m.rotation.z; });
          musa.kepala.rotation.x = 0.14 * smooth(seg(lt, T2, T2 + 0.8));
        } };
      } },
    // 13 Musa merasa takut dalam hatinya
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Musa merasa *takut* dalam *hatinya*.',
      kamera: KAM44(-0.15, 0.15, 1.52),
      bangun(S) {
        const set = setLapangan(S);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.35, harunX: 0.75, z: 0.55, skala: 1.0 });
        const kecil = [0, 1].map((i) => {
          const u = ular(S.grup, { warna: i ? 0x7a2e35 : 0x5a3a6e, perut: 0xd9c98a, skala: 0.46, mata: 0xc23b2e });
          u.grup.position.set(-1.15 + i * 0.5, 0.02, 1.0); return u;
        });
        const berkas = berkasEmas(S.grup, -0.3, 1.7, 0.10);
        const T = S.saat('takut', 0.5);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(harun, lt, 0.03, 2.1);
          const p = smooth(seg(lt, T - 0.3, T + 0.9));
          goyang(musa, lt, 0.05, 3.2);
          musa.kepala.rotation.x = lerp(0.05, 0.30, p);
          musa.grup.position.y = -0.03 * p + 0.008 * Math.sin(lt * 7) * p;
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 0.95, p); });
          harun.lengan[0].rotation.z = -lerp(0.4, 1.15, p);
          kecil.forEach((u, i) => gerakUlar(u, lt + i, 1.5));
          berkas.material.opacity = 0.08 + 0.10 * smooth(seg(lt, 1.4, 2.3)) + 0.02 * Math.sin(lt * 2.7);
        } };
      } },
    // 14 Allah berfirman: jangan takut, engkaulah yang unggul
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Allah *berfirman*, *jangan takut*, *engkaulah* yang *unggul*.',
      kamera: KAM44(0.2, -0.1, 1.55),
      bangun(S) {
        const set = setLapangan(S);
        const berkas = berkasEmas(S.grup, -0.3, 2.3, 0.20);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.42, harunX: 0.68, z: 0.55, skala: 1.0 });
        const kecil = [0, 1].map((i) => {
          const u = ular(S.grup, { warna: i ? 0x7a2e35 : 0x5a3a6e, perut: 0xd9c98a, skala: 0.44, mata: 0xc23b2e });
          u.grup.position.set(-1.25 + i * 0.45, 0.02, 1.0); return u;
        });
        const kartuF = kartu(S.grup, ['"JANGAN TAKUT,', 'ENGKAULAH YANG UNGGUL"'],
          { w: 3.2, h: 1.15, bg: '#8a6a1d', aksen: '#fff3c4', pos: [0, 3.55, -1.12], px: 70 });
        kartuF.scale.setScalar(0.0001);
        const T = S.saat('jangan', 1.38);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          const tenang = smooth(seg(lt, T - 0.3, T + 1.1));
          musa.kepala.rotation.x = lerp(0.28, -0.10, tenang);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.95, 1.55, tenang); });
          harun.kepala.rotation.x = -0.10 * tenang;
          kecil.forEach((u, i) => { gerakUlar(u, lt + i, 1.2); u.grup.position.x = -1.25 + i * 0.45 - 0.35 * tenang; });
          berkas.material.opacity = 0.16 + 0.12 * tenang + 0.03 * Math.sin(lt * 2.7);
          kartuF.scale.setScalar(pop(lt, T));
        } };
      } },
    // 15 Lemparkan tongkatmu, ia akan menelan apa yang mereka buat
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Lemparkan tongkatmu*. Ia akan *menelan* apa yang mereka *buat*.',
      kamera: KAM44(-0.25, 0.15, 1.52),
      bangun(S) {
        const set = setLapangan(S);
        const berkas = berkasEmas(S.grup, -0.55, 2.0, 0.18);
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -0.72, harunX: 0.95, z: 0.5, skala: 0.98 });
        const kecil = [0, 1, 2].map((i) => {
          const u = ular(S.grup, { warna: [0x5a3a6e, 0x7a2e35, 0x274156][i], perut: 0xd9c98a, skala: 0.46, mata: 0xc23b2e });
          u.grup.position.set(0.05 + i * 0.42, 0.02, 1.0 - (i % 2) * 0.25); return u;
        });
        const kartuL = kartu(S.grup, ['LEMPARKAN', 'TONGKATMU'],
          { w: 2.7, h: 1.05, bg: '#8a6a1d', aksen: '#fff3c4', pos: [0, 3.55, -1.12], px: 82 });
        kartuL.scale.setScalar(0.0001);
        const T = S.saat('lemparkan', 0.05);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          const angkat = smooth(seg(lt, T, T + 1.1));
          musa.lengan[1].rotation.z = lerp(0.9, 2.6, angkat);
          tong.position.y = lerp(0.82, 1.28, angkat);
          tong.rotation.z = lerp(0.10, -0.35, angkat);
          kecil.forEach((u, i) => gerakUlar(u, lt + i, 1.4));
          berkas.material.opacity = 0.15 + 0.05 * Math.sin(lt * 2.7);
          kartuL.scale.setScalar(pop(lt, T + 0.2));
        } };
      } },
    // 16 Musa melempar, ular besar menelan semua ular sihir
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Musa *melempar tongkatnya*. *Ular besar* itu *menelan* semua ular sihir mereka.',
      kamera: KAM44(0.3, -0.15, 1.5),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.88);
        const pen = [0, 1].map((i) => penyihir(S.grup, 0.92 + i * 0.58, 0.35, 0.84, i));
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -1.05, harunX: -0.42, z: 0.5, skala: 0.92 });
        const tongLayang = tongkat(S.grup, -0.55, 1.5, 0.8, -0.3);
        const besar = ular(S.grup, { warna: 0x3f8f4a, skala: 1.18 });
        besar.grup.position.set(-0.25, 0.02, 0.9); besar.grup.scale.setScalar(0.0001);
        const kecil = [0, 1, 2].map((i) => {
          const u = ular(S.grup, { warna: [0x5a3a6e, 0x7a2e35, 0x274156][i], perut: 0xd9c98a, skala: 0.46, mata: 0xc23b2e });
          u.grup.position.set(0.75 + i * 0.22, 0.02, 1.0 - i * 0.3); u.grup.rotation.y = 2.7; return u;
        });
        const T = S.saat('melempar', 0.4), T2 = S.saat('menelan', 2.7);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          pen.forEach((t, i) => goyang(t, lt + i, 0.035, 2.4));
          const lempar = smooth(seg(lt, T - 0.25, T + 1.0));
          tong.visible = lempar < 0.05;
          tongLayang.position.set(lerp(-0.55, -0.05, lempar), lerp(1.55, 0.4, lempar) + Math.sin(lempar * Math.PI) * 0.4, 0.8);
          tongLayang.rotation.z = lerp(-0.3, -1.45, lempar);
          const ubah = smooth(seg(lt, T + 1.05, T + 2.0));
          tongLayang.scale.setScalar(Math.max(0.0001, 1 - ubah));
          besar.grup.scale.setScalar(Math.max(0.0001, 1.18 * backOut(ubah)));
          gerakUlar(besar, lt, 1.15);
          const telan = smooth(seg(lt, T2, T2 + 2.3));
          kecil.forEach((u, i) => {
            gerakUlar(u, lt + i, 1.5);
            const p = clamp(telan * 1.55 - i * 0.30);
            u.grup.position.x = lerp(0.75 + i * 0.22, 0.55, p);
            u.grup.position.y = 0.02 + 0.35 * Math.sin(p * Math.PI);
            u.grup.scale.setScalar(Math.max(0.0001, 0.46 * (1 - p)));
          });
          besar.kepala.rotation.z += 0.20 * Math.sin(telan * Math.PI);
          musa.lengan[1].rotation.z = lerp(2.5, 1.4, lempar);
          f.kepala.rotation.x = lerp(0, 0.24, telan);
          pen.forEach((t) => { t.kepala.rotation.x = 0.22 * telan; });
        } };
      } },
    // 17 Para penyihir tersungkur sujud
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Para penyihir langsung *tersungkur sujud*.',
      kamera: KAM44(-0.2, 0.15, 1.52),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.9);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.95, harunX: -0.32, z: 0.35, skala: 0.92 });
        const besar = ular(S.grup, { warna: 0x3f8f4a, skala: 1.0 });
        besar.grup.position.set(-0.55, 0.02, 1.05);
        const pen = [0, 1, 2, 3].map((i) => penyihir(S.grup, 0.38 + (i % 2) * 0.78, 0.75 - Math.floor(i / 2) * 0.55, 0.94, i));
        const berkas = berkasEmas(S.grup, 0.55, 2.0, 0.14);
        const T = S.saat('tersungkur', 0.9);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          gerakUlar(besar, lt, 0.7);
          pen.forEach((t, i) => {
            goyang(t, lt + i * 0.5, 0.02, 1.8);
            sujud(t, smooth(seg(lt, T - 0.35 + i * 0.18, T + 0.75 + i * 0.18)));
          });
          f.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.8, smooth(seg(lt, T, T + 1.0))); });
          berkas.material.opacity = 0.12 + 0.05 * Math.sin(lt * 2.7);
        } };
      } },
    // 18 PENUTUP: apa yang mereka katakan? Lanjut Part 45
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Apa* yang mereka *katakan*? Lanjut *part 45*.',
      kamera: KAM44(0.15, -0.05, 1.58),
      bangun(S) {
        const set = setLapangan(S, { kerumunan: true });
        paviliun(S.grup);
        const f = firaunTakhta(S.grup, 0.9);
        const berkas = berkasEmas(S.grup, 0.4, 2.2, 0.15);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.98, harunX: -0.35, z: 0.35, skala: 0.92 });
        const besar = ular(S.grup, { warna: 0x3f8f4a, skala: 1.02 });
        besar.grup.position.set(-0.6, 0.02, 1.08);
        const pen = [0, 1, 2, 3].map((i) => penyihir(S.grup, 0.38 + (i % 2) * 0.78, 0.75 - Math.floor(i / 2) * 0.55, 0.94, i));
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 45', 'APA YANG MEREKA KATAKAN?'],
          { w: 3.2, h: 1.2, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.58, -1.12], px: 84 });
        kartuAkhir.scale.setScalar(0.0001);
        const T2 = S.saat('part 45', 1.73);
        return { aksi(lt) {
          hidupLapangan(set, lt); goyang(f, lt, 0.02, 1.6); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          gerakUlar(besar, lt, 0.7);
          pen.forEach((t, i) => { goyang(t, lt + i * 0.5, 0.015, 1.6); sujud(t, 1); });
          f.kepala.rotation.x = 0.18;
          const popAkhir = backOut(clamp((lt - T2 + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, popAkhir));
          kartuAkhir.rotation.z = 0.015 * Math.sin(lt * 1.8) * clamp(popAkhir);
          berkas.material.opacity = 0.13 + 0.05 * Math.sin(lt * 2.7);
        } };
      } },
  ],
});
