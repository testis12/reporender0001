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

// ---------- Part 47: minta berhala, Gunung Sinai, anak sapi emas Samiri ----------
// Kontinuitas Part 44: Musa olive faceless glowing + tongkat, Harun teal.
// Allah hanya cahaya emas + kartu teks. Berhala/anak sapi = patung benda di alas;
// sujud siluet sopan. Kemarahan simbolik aura api, tanpa kekerasan.
// Tanpa banner atas, tanpa logo/CTA. Framing: tokoh depan |x|<=1,15, kartu w<=3,2.
const SAMIRI = { jubah: 0x3a2e3f, aksen: EMAS_TERANG, penutup: 'peci', warnaPenutup: 0x1c1a17, glow: 0xc9a888 };
const KAM47 = (x0, x1, ly = 1.5) => [
  { p: [x0, 2.30, 7.65], l: [x0 * 0.5, ly, -0.6], fov: 55 },
  { p: [x1, 2.18, 7.05], l: [x1 * 0.5, ly, -0.6], fov: 53 },
];
function rakyat(parent, x, z, skala, i, hijabWarna = null) {
  const t = tokoh(parent, hijabWarna
    ? { jubah: RAKYAT[i % 3], aksen: 0xd9c98a, penutup: 'turban', warnaPenutup: 0xf2ead8, glow: 0xffe0b8, hijab: hijabWarna }
    : { jubah: RAKYAT[i % 3], aksen: 0xd9c98a, penutup: 'turban', warnaPenutup: i % 2 ? 0xf2ead8 : 0xc9a86a, glow: 0xe8c9a0 });
  t.grup.position.set(x, 0, z); t.grup.scale.setScalar(skala); return t;
}
function barisan(parent, xs, z, skala, hijabDi = -1) {
  return xs.map((x, i) => rakyat(parent, x, z - (i % 2) * 0.18, skala, i, i === hijabDi ? 0xb03a6e : null));
}
function sujud(t, p) {
  t.grup.scale.y = t.grup.scale.x * lerp(1, 0.58, p);
  t.kepala.rotation.x = lerp(0, 0.55, p);
  t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 1.25, p); });
}
function alas(parent, x, z, w = 1.15, h = 0.42) {
  const g = grup(parent, x, 0, z);
  mesh(g, kotak(w, h, 0.62), M(0x9a8a72), [0, h / 2, 0]);
  mesh(g, kotak(w + 0.18, 0.10, 0.74), M(0xb8a888), [0, h + 0.05, 0]);
  return g;
}
function patungBerhala(parent, x, z, skala = 1) { // patung batu benda, tanpa wajah detail
  const g = grup(parent, x, 0, z);
  alas(g, 0, 0, 0.95, 0.40);
  datar(g, bentuk([[-0.26, 0], [0.26, 0], [0.34, -0.95], [-0.34, -0.95]]), 0x8a8578, 0, 1.42, 0, 1.05);
  datar(g, new THREE.CircleGeometry(0.26, 28), 0x9a9588, 0, 1.68, 0, 1.06);
  for (const s of [-1, 1]) {
    const tanduk = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20, Math.PI * 0.8), basic(0xd9d2c0));
    tanduk.position.set(s * 0.24, 1.88, -0.01); tanduk.rotation.z = s > 0 ? -0.4 : Math.PI + 0.4 - Math.PI * 0.8; g.add(tanduk);
    datar(g, kotak(0.13, 0.62, 0.03), 0x8a8578, s * 0.36, 1.12, -0.01, 1.12);
  }
  datar(g, kotak(0.56, 0.09, 0.03), EMAS, 0, 1.34, 0.02, 1.06);
  g.scale.setScalar(skala); return g;
}
function anakSapiEmas(parent, x, z, skala = 1) {
  const g = grup(parent, x, 0, z);
  alas(g, 0, 0, 1.55, 0.40);
  const s = sapi(g, { gemuk: true, warna: EMAS_TERANG, aksen: 0xb8862a });
  s.grup.position.set(-0.18, 0.50, 0.02); s.grup.scale.setScalar(0.92);
  const kilau = [];
  for (let i = 0; i < 7; i++) {
    const k = datar(g, bentuk([[0, 0.16], [0.045, 0.045], [0.16, 0], [0.045, -0.045], [0, -0.16], [-0.045, -0.045], [-0.16, 0], [-0.045, 0.045]]),
      0xfff3c4, -0.75 + hash(i * 3) * 1.6, 0.85 + hash(i * 7) * 1.05, 0.16, 1.0);
    kilau.push(k);
  }
  g.scale.setScalar(skala);
  return { grup: g, sapi: s, kilau };
}
function hidupKilau(kilau, lt) {
  kilau.forEach((k, i) => { const s = 0.65 + 0.45 * Math.abs(Math.sin(lt * 2.6 + i * 1.4)); k.m.scale.setScalar(s); k.o.scale.setScalar(s); });
}
function gunungSinai(parent, x = 0.55, z = -2.35, skala = 1) {
  const g = grup(parent, x, 0, z);
  datar(g, bentuk([[-1.85, 0], [0, 3.15], [1.85, 0]]), 0x8a7a68, 0, 0, 0, 1.0);
  datar(g, bentuk([[-0.85, 0], [0, 3.15], [0.55, 0]]), 0x9a8a76, 0, 0, 0.012, 1.0);
  datar(g, bentuk([[-0.42, 2.42], [0, 3.15], [0.42, 2.42], [0.18, 2.58], [0, 2.44], [-0.18, 2.58]]), 0xfff3c4, 0, 0, 0.02, 1.0);
  for (const [dx, dy, r] of [[-0.55, 3.02, 0.34], [0.05, 3.22, 0.42], [0.62, 3.0, 0.32]])
    datar(g, new THREE.CircleGeometry(r, 24), 0xffffff, dx, dy, 0.03, 1.0).m.scale.y = 0.62;
  g.scale.setScalar(skala); return g;
}
function lauh(parent, x, y, z, skala = 1) { // dua lempeng Taurat bercahaya
  const g = grup(parent, x, y, z);
  for (const s of [-1, 1]) {
    const p = datar(g, bentuk([[-0.24, -0.42], [0.24, -0.42], [0.24, 0.18], [0.12, 0.42], [-0.12, 0.42], [-0.24, 0.18]]),
      0xf7ecd2, s * 0.27, 0, 0, 1.07);
    for (let i = 0; i < 4; i++) datar(g, kotak(0.30 - (i % 2) * 0.08, 0.045, 0.02), 0x8a6a3d, s * 0.27, 0.22 - i * 0.17, 0.02, 1.0);
  }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 10, 44),
    basic(0xffd98a, { transparent: true, opacity: 0.65 }));
  halo.position.z = -0.05; g.add(halo);
  g.scale.setScalar(skala); return { grup: g, halo };
}
function perhiasan(parent, x, z) {
  const g = grup(parent, x, 0, z);
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.13 + hash(i) * 0.07, 0.035, 8, 24), basic(EMAS_TERANG));
    r.position.set(-0.42 + i * 0.17, 0.10 + (i % 2) * 0.07, 0.02 * (i % 3)); r.rotation.x = 0.5; g.add(r);
  }
  for (let i = 0; i < 5; i++) datar(g, new THREE.CircleGeometry(0.07, 16), i % 2 ? 0xc23b2e : 0x2e7d78, -0.35 + i * 0.18, 0.30, 0.06, 1.12);
  return g;
}
function lautTerbelah(parent) {
  const g = grup(parent, 0, 0, -2.15);
  for (const s of [-1, 1]) {
    datar(g, bentuk([[0, 0], [s * 1.55, 0.25], [s * 1.35, 2.55], [s * 0.55, 2.95], [0, 1.9]]), 0x3a8fb8, s * 0.55, 0, 0, 1.0);
    datar(g, bentuk([[0, 0.3], [s * 1.1, 0.5], [s * 0.95, 2.2], [s * 0.4, 2.5], [0, 1.7]]), 0x6fc3e8, s * 0.62, 0, 0.015, 1.0);
    for (let i = 0; i < 4; i++)
      datar(g, new THREE.CircleGeometry(0.10 + hash(i + s) * 0.07, 16), 0xffffff, s * (0.85 + hash(i * 3) * 0.7), 2.35 + hash(i * 5) * 0.45, 0.03, 1.0);
  }
  return g;
}
function auraApi(parent, x, z) {
  const g = grup(parent, x, 0, z); const api = [];
  for (let i = 0; i < 9; i++) {
    const a = -0.85 + i * 0.21, h = 1.5 + 0.85 * Math.sin((i / 8) * Math.PI);
    const f = datar(g, bentuk([[-0.15, 0], [0, h], [0.15, 0]]), i % 2 ? 0xe86a2a : 0xf2a03a, a, 0.05, -0.12, 1.0);
    f.m.material.transparent = true; f.m.material.opacity = 0.55; f.o.material.transparent = true; f.o.material.opacity = 0.35;
    api.push(f);
  }
  return { grup: g, api };
}
function hidupApi(a, lt, kuat = 1) {
  a.api.forEach((f, i) => {
    const s = kuat * (0.88 + 0.18 * Math.sin(lt * 5.2 + i * 1.3));
    f.m.scale.y = s; f.o.scale.y = s; f.m.rotation.z = 0.06 * Math.sin(lt * 4.1 + i);
  });
}
function cincinSuara(parent, x, y, z) {
  const g = grup(parent, x, y, z); const cincin = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.30 + i * 0.24, 0.035, 8, 36),
      basic(0xffd98a, { transparent: true, opacity: 0.8 - i * 0.2 }));
    g.add(c); cincin.push(c);
  }
  return { grup: g, cincin };
}

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 HOOK: baru diselamatkan, malah minta berhala
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Baru saja *diselamatkan* dari *Fir'aun*, Bani Israel malah *minta dibuatkan berhala*.",
      kamera: KAM47(-0.3, 0.25, 1.55),
      bangun(S) {
        const set = setPadang(S); lautTerbelah(S.grup);
        const { musa } = musaHarun(S.grup, { musaX: -1.0, harunX: -0.42, z: 0.30, skala: 0.92 });
        const orang = barisan(S.grup, [0.05, 0.72, 1.12], 0.55, 0.92, 1);
        const patung = patungBerhala(S.grup, 0.62, -0.95, 0.82);
        const kartuJ = kartu(S.grup, ['MINTA DIBUATKAN', 'BERHALA?!'], { w: 2.9, h: 1.05, bg: '#7a2e35', pos: [0, 3.55, -1.05], px: 72 });
        kartuJ.scale.setScalar(0.0001);
        const T = S.saat('berhala', 4.0);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.026, 2.0);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.035, 2.4);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.15, smooth(seg(lt, T - 0.7, T + 0.3))); }); });
          patung.scale.setScalar(0.82 * pop(lt, T - 0.5));
          kartuJ.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.55) / 0.5))));
        } };
      } },
    // 2 menyeberangi laut, melewati kaum penyembah berhala
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Setelah *menyeberangi laut*, mereka melewati kaum yang *menyembah berhala*.',
      kamera: KAM47(0.3, -0.2, 1.5),
      bangun(S) {
        const set = setPadang(S); lautTerbelah(S.grup);
        const patung = patungBerhala(S.grup, 0.95, -0.55, 1.05);
        const kaum = barisan(S.grup, [-0.38, 0.12], 0.35, 0.88);
        const jalan = barisan(S.grup, [-1.35, -0.95], 0.75, 0.92, 0);
        return { aksi(lt) {
          hidupPadang(set, lt);
          kaum.forEach((t, i) => { goyang(t, lt + i * 0.5, 0.02, 1.8); sujud(t, 0.85); });
          jalan.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.04, 2.6);
            t.grup.position.x = [-1.35, -0.95][i] + 0.38 * smooth(seg(lt, 0.2, 3.4)); });
          patung.rotation.z = 0.012 * Math.sin(lt * 1.6);
        } };
      } },
    // 3 mereka berkata: buatkan kami Tuhan
    { ...CAHAYA, langit: LANGIT, ucapan: 'Mereka berkata, *Musa*, *buatkan kami Tuhan* seperti Tuhan mereka.',
      kamera: KAM47(-0.25, 0.2, 1.5),
      bangun(S) {
        const set = setPadang(S);
        const { musa, harun } = musaHarun(S.grup, { musaX: -1.02, harunX: -0.38, z: 0.35, skala: 0.94 });
        const orang = barisan(S.grup, [0.42, 1.02], 0.55, 0.94, 0);
        const patung = patungBerhala(S.grup, 0.72, -1.05, 0.78);
        const kartuK = kartu(S.grup, ['BUATKAN KAMI', 'TUHAN SEPERTI MEREKA'], { w: 3.1, h: 1.05, bg: '#274156', pos: [0, 3.52, -1.05], px: 64 });
        kartuK.scale.setScalar(0.0001);
        const T = S.saat('buatkan', 2.3);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.024, 2.0); goyang(harun, lt, 0.03, 2.1);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.04, 2.6);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.3, smooth(seg(lt, T - 0.4, T + 0.4))); }); });
          kartuK.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 4 Musa menjawab: kaum yang bodoh
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa menjawab, kalian benar-benar kaum yang *bodoh*.',
      kamera: KAM47(0.2, -0.15, 1.52),
      bangun(S) {
        const set = setPadang(S);
        const { musa, harun, tong } = musaHarun(S.grup, { musaX: -0.72, harunX: -0.05, z: 0.4, skala: 0.98 });
        const orang = barisan(S.grup, [0.72, 1.18], 0.55, 0.9, 1);
        const kartuB = kartu(S.grup, ['KALIAN KAUM', 'YANG BODOH'], { w: 2.8, h: 1.05, bg: '#7a2e35', pos: [0, 3.52, -1.05], px: 72 });
        kartuB.scale.setScalar(0.0001);
        const T = S.saat('bodoh', 2.9);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.02, 1.9); goyang(harun, lt, 0.03, 2.1);
          musa.lengan[1].rotation.z = lerp(0.35, 2.45, smooth(seg(lt, 0.5, 1.3)));
          tong.rotation.z = 0.10 + 0.10 * Math.sin(lt * 2.2);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.5, 0.025, 1.9); t.kepala.rotation.x = 0.22 * smooth(seg(lt, T - 0.5, T + 0.4)); });
          kartuB.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.5) / 0.5))));
        } };
      } },
    // 5 Allah melebihkan kalian
    { ...CAHAYA, langit: LANGIT, ucapan: '*Allah* telah *melebihkan kalian* di atas bangsa lain.',
      kamera: KAM47(-0.2, 0.15, 1.55),
      bangun(S) {
        const set = setPadang(S);
        const berkas = berkasEmas(S.grup, -0.35, 2.3, 0.17);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: -0.18, z: 0.4, skala: 0.96 });
        const orang = barisan(S.grup, [0.62, 1.12], 0.55, 0.9, 0);
        const kartuA = kartu(S.grup, ['DILEBIHKAN DI ATAS', 'BANGSA LAIN'], { w: 3.1, h: 1.05, bg: '#1d2a4d', pos: [0, 3.52, -1.05], px: 64 });
        kartuA.scale.setScalar(0.0001);
        const T = S.saat('melebihkan', 0.9);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.5, smooth(seg(lt, T - 0.5, T + 0.5))); });
          orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.03, 2.2));
          berkas.material.opacity = 0.15 + 0.06 * Math.sin(lt * 2.7);
          kartuA.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 6 Musa pergi ke Gunung Sinai 40 hari
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Lalu* Musa pergi ke *Gunung Sinai* selama *empat puluh hari*',
      kamera: KAM47(0.25, -0.2, 1.55),
      bangun(S) {
        const set = setPadang(S); gunungSinai(S.grup, 0.62, -2.3, 1.0);
        const berkas = berkasEmas(S.grup, 0.62, 1.7, 0.16);
        const { musa } = musaHarun(S.grup, { musaX: -1.05, harunX: 2.8, z: 0.45, skala: 0.96 });
        const kartuG = kartu(S.grup, ['GUNUNG SINAI', '40 HARI'], { w: 2.7, h: 1.05, bg: '#274156', pos: [-0.55, 3.52, -1.05], px: 76 });
        kartuG.scale.setScalar(0.0001);
        const T = S.saat('Sinai', 1.5);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.04, 2.7);
          musa.grup.position.x = -1.05 + 0.85 * smooth(seg(lt, 0.4, 3.5));
          musa.grup.scale.setScalar(0.96 - 0.14 * smooth(seg(lt, 0.4, 3.5)));
          berkas.material.opacity = 0.14 + 0.06 * Math.sin(lt * 2.7);
          kartuG.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 7 menerima Taurat
    { ...CAHAYA, langit: LANGIT, ucapan: 'untuk menerima *Taurat* dari *Allah*.',
      kamera: KAM47(-0.15, 0.15, 1.58),
      bangun(S) {
        const set = setPadang(S); gunungSinai(S.grup, 0.0, -2.45, 1.05);
        const berkas = berkasEmas(S.grup, 0, 2.2, 0.20);
        const { musa } = musaHarun(S.grup, { musaX: -0.78, harunX: 2.8, z: 0.4, skala: 0.96 });
        const lh = lauh(S.grup, 0.48, 2.05, -0.55, 1.15);
        lh.grup.scale.setScalar(0.0001);
        const T = S.saat('Taurat', 0.65);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.026, 2.0);
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.55, smooth(seg(lt, T - 0.5, T + 0.5))); });
          lh.grup.scale.setScalar(1.15 * pop(lt, T - 0.35));
          lh.grup.position.y = 2.05 + 0.06 * Math.sin(lt * 2.0);
          lh.halo.material.opacity = 0.5 + 0.25 * Math.sin(lt * 3.0);
          berkas.material.opacity = 0.17 + 0.07 * Math.sin(lt * 2.7);
        } };
      } },
    // 8 pesan kepada Harun
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa berpesan kepada *Harun*, *gantikan aku* memimpin kaumku.',
      kamera: KAM47(0.2, -0.2, 1.5),
      bangun(S) {
        const set = setPadang(S); gunungSinai(S.grup, 1.15, -2.6, 0.72);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.72, harunX: 0.18, z: 0.4, skala: 0.98 });
        const orang = barisan(S.grup, [0.95], 0.6, 0.88, 0);
        const kartuH = kartu(S.grup, ['GANTIKAN AKU', 'MEMIMPIN KAUMKU'], { w: 3.0, h: 1.05, bg: '#1f6f7a', pos: [0, 3.52, -1.05], px: 66 });
        kartuH.scale.setScalar(0.0001);
        const T = S.saat('gantikan', 1.9);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1);
          musa.lengan[1].rotation.z = lerp(0.35, 1.55, smooth(seg(lt, T - 0.8, T)));
          harun.kepala.rotation.x = 0.20 * smooth(seg(lt, T, T + 0.6));
          orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.03, 2.2));
          kartuH.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 9 jangan ikuti jalan kerusakan
    { ...CAHAYA, langit: LANGIT, ucapan: 'Dan jangan ikuti jalan orang-orang yang *berbuat kerusakan*.',
      kamera: KAM47(-0.2, 0.2, 1.5),
      bangun(S) {
        const set = setPadang(S);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.85, harunX: 0.05, z: 0.4, skala: 0.96 });
        const gelap = rakyat(S.grup, 0.95, 0.45, 0.9, 2);
        const kartuR = kartu(S.grup, ['JANGAN IKUTI JALAN', 'KERUSAKAN'], { w: 3.1, h: 1.05, bg: '#7a2e35', pos: [0, 3.52, -1.05], px: 64 });
        kartuR.scale.setScalar(0.0001);
        const silang = grup(S.grup, 0.95, 1.15, 0.72);
        for (const s of [-1, 1]) { const b = datar(silang, kotak(0.11, 1.15, 0.03), 0xc23b2e, 0, 0, 0, 1.1); b.m.rotation.z = s * 0.7; b.o.rotation.z = s * 0.7; }
        silang.scale.setScalar(0.0001);
        const T = S.saat('kerusakan', 2.6);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.026, 2.0); goyang(harun, lt, 0.03, 2.1); goyang(gelap, lt, 0.02, 1.8);
          musa.lengan[1].rotation.z = lerp(0.35, 2.3, smooth(seg(lt, 0.4, 1.1)));
          silang.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.55) / 0.45))));
          kartuR.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.75) / 0.5))));
        } };
      } },
    // 10 Samiri membuat anak sapi emas
    { ...CAHAYA, langit: LANGIT, ucapan: 'Selama Musa pergi, seorang laki-laki bernama *Samiri* membuat *anak sapi* dari *emas perhiasan* Bani Israel.',
      kamera: KAM47(0.3, -0.15, 1.52),
      bangun(S) {
        const set = setPadang(S); gunungSinai(S.grup, -1.35, -2.7, 0.62);
        const samiri = tokoh(S.grup, SAMIRI); samiri.grup.position.set(-0.92, 0, 0.45); samiri.grup.scale.setScalar(0.96);
        const sapiE = anakSapiEmas(S.grup, 0.55, 0.15, 1.02);
        sapiE.grup.scale.setScalar(0.0001);
        const harta = perhiasan(S.grup, -0.35, 0.95);
        const orang = barisan(S.grup, [1.30], -0.15, 0.82, 0);
        const kartuS = kartu(S.grup, ['SAMIRI MEMBUAT', 'ANAK SAPI EMAS'], { w: 3.0, h: 1.05, bg: '#8a6a1d', pos: [0, 3.55, -1.05], px: 68 });
        kartuS.scale.setScalar(0.0001);
        const T = S.saat('Samiri', 2.4), T2 = S.saat('anak sapi', 3.6);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(samiri, lt, 0.04, 2.8);
          samiri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.5 + 0.45 * Math.sin(lt * 4.2 + s)); });
          sapiE.grup.scale.setScalar(1.02 * pop(lt, T2 - 0.4, 0.7));
          hidupKilau(sapiE.kilau, lt);
          harta.position.y = 0.05 * Math.abs(Math.sin(lt * 3.0));
          orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.035, 2.4));
          kartuS.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 11 anak sapi bisa bersuara
    { ...CAHAYA, langit: LANGIT, ucapan: 'Anak sapi itu *bisa bersuara*.',
      kamera: KAM47(-0.2, 0.15, 1.52),
      bangun(S) {
        const set = setPadang(S);
        const samiri = tokoh(S.grup, SAMIRI); samiri.grup.position.set(-1.02, 0, 0.45); samiri.grup.scale.setScalar(0.94);
        const sapiE = anakSapiEmas(S.grup, 0.42, 0.15, 1.08);
        const suara = cincinSuara(S.grup, 1.18, 1.62, 0.55);
        const orang = barisan(S.grup, [1.32], -0.1, 0.82, 0);
        const T = S.saat('bersuara', 1.15);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(samiri, lt, 0.03, 2.2);
          samiri.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.4, smooth(seg(lt, T - 0.6, T + 0.2))); });
          sapiE.sapi.kepala.rotation.z = 0.10 * Math.sin(lt * 3.4) * smooth(seg(lt, T - 0.5, T));
          hidupKilau(sapiE.kilau, lt);
          suara.cincin.forEach((c, i) => { const p = clamp((lt - T + 0.45 + i * 0.22) / 0.7); c.scale.setScalar(Math.max(0.01, p)); c.material.opacity = (0.85 - i * 0.2) * p; });
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.045, 3.0); });
        } };
      } },
    // 12 Samiri berkata: inilah Tuhan kalian
    { ...CAHAYA, langit: LANGIT, ucapan: 'Samiri berkata, *inilah Tuhan kalian* dan Tuhannya Musa. Tapi Musa *lupa*.',
      kamera: KAM47(0.25, -0.2, 1.52),
      bangun(S) {
        const set = setPadang(S);
        const samiri = tokoh(S.grup, SAMIRI); samiri.grup.position.set(-1.0, 0, 0.45); samiri.grup.scale.setScalar(0.96);
        const sapiE = anakSapiEmas(S.grup, 0.52, 0.12, 1.04);
        const orang = barisan(S.grup, [1.32], -0.1, 0.82, 0);
        const kartuI = kartu(S.grup, ['"INILAH TUHAN KALIAN"', 'DAN TUHANNYA MUSA'], { w: 3.2, h: 1.05, bg: '#3a2e3f', pos: [0, 3.55, -1.05], px: 60 });
        kartuI.scale.setScalar(0.0001);
        const T = S.saat('inilah', 1.7);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(samiri, lt, 0.035, 2.5);
          samiri.lengan[1].rotation.z = lerp(0.35, 1.7, smooth(seg(lt, T - 0.7, T)));
          hidupKilau(sapiE.kilau, lt);
          orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.035, 2.4));
          kartuI.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 13 Bani Israel menyembah anak sapi
    { ...CAHAYA, langit: LANGIT, ucapan: 'Bani Israel pun *menyembah anak sapi emas* itu.',
      kamera: KAM47(-0.25, 0.2, 1.5),
      bangun(S) {
        const set = setPadang(S);
        const sapiE = anakSapiEmas(S.grup, 0.1, -0.55, 1.02);
        const orang = barisan(S.grup, [-1.05, -0.42, 0.78, 1.18], 0.72, 0.9, 2);
        const samiri = tokoh(S.grup, SAMIRI); samiri.grup.position.set(-1.28, 0, 0.1); samiri.grup.scale.setScalar(0.86);
        const T = S.saat('menyembah', 0.95);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(samiri, lt, 0.025, 2.0); hidupKilau(sapiE.kilau, lt);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.45, 0.02, 1.8);
            sujud(t, smooth(seg(lt, T - 0.4 + i * 0.16, T + 0.6 + i * 0.16))); });
        } };
      } },
    // 14 Harun melarang: kalian hanya diuji
    { ...CAHAYA, langit: LANGIT, ucapan: 'Harun sudah *melarang*, wahai kaumku, kalian hanya *diuji* dengan ini.',
      kamera: KAM47(0.2, -0.2, 1.52),
      bangun(S) {
        const set = setPadang(S);
        const harun = tokoh(S.grup, HARUN); harun.grup.position.set(-0.92, 0, 0.42); harun.grup.scale.setScalar(0.98);
        const sapiE = anakSapiEmas(S.grup, 0.72, -0.35, 0.92);
        const orang = barisan(S.grup, [0.12, 0.68], 0.78, 0.88, 0);
        const kartuL = kartu(S.grup, ['KALIAN HANYA', 'DIUJI DENGAN INI'], { w: 3.0, h: 1.05, bg: '#1f6f7a', pos: [0, 3.52, -1.05], px: 66 });
        kartuL.scale.setScalar(0.0001);
        const T = S.saat('diuji', 3.6);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(harun, lt, 0.03, 2.2); hidupKilau(sapiE.kilau, lt);
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.45, smooth(seg(lt, 0.3, 1.0))); });
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.03, 2.2); sujud(t, 0.55); });
          kartuL.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.5) / 0.5))));
        } };
      } },
    // 15 Tuhan kalian Allah maha pengasih, ikutilah aku
    { ...CAHAYA, langit: LANGIT, ucapan: 'Tuhan kalian adalah *Allah yang maha pengasih*. *Ikutilah aku*.',
      kamera: KAM47(-0.2, 0.15, 1.55),
      bangun(S) {
        const set = setPadang(S);
        const berkas = berkasEmas(S.grup, -0.55, 2.1, 0.17);
        const harun = tokoh(S.grup, HARUN); harun.grup.position.set(-0.78, 0, 0.42); harun.grup.scale.setScalar(0.98);
        const orang = barisan(S.grup, [0.28, 0.92], 0.65, 0.9, 1);
        const kartuP = kartu(S.grup, ['ALLAH YANG', 'MAHA PENGASIH'], { w: 2.9, h: 1.05, bg: '#1d2a4d', pos: [0.15, 3.52, -1.05], px: 70 });
        kartuP.scale.setScalar(0.0001);
        const T = S.saat('Allah', 1.15);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(harun, lt, 0.03, 2.1);
          harun.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.55, smooth(seg(lt, T - 0.5, T + 0.4))); });
          orang.forEach((t, i) => goyang(t, lt + i * 0.4, 0.03, 2.2));
          berkas.material.opacity = 0.15 + 0.06 * Math.sin(lt * 2.7);
          kartuP.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 16 mereka menjawab: terus menyembahnya
    { ...CAHAYA, langit: LANGIT, ucapan: 'Mereka menjawab, kami akan *terus menyembahnya* sampai Musa kembali.',
      kamera: KAM47(0.25, -0.15, 1.5),
      bangun(S) {
        const set = setPadang(S);
        const harun = tokoh(S.grup, HARUN); harun.grup.position.set(-1.08, 0, 0.35); harun.grup.scale.setScalar(0.94);
        const sapiE = anakSapiEmas(S.grup, 0.55, -0.4, 0.98);
        const orang = barisan(S.grup, [-0.28, 0.38, 1.05], 0.75, 0.9, 1);
        const kartuT = kartu(S.grup, ['TERUS MENYEMBAHNYA', 'SAMPAI MUSA KEMBALI'], { w: 3.2, h: 1.05, bg: '#7a2e35', pos: [0, 3.52, -1.05], px: 60 });
        kartuT.scale.setScalar(0.0001);
        const T = S.saat('terus', 1.55);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(harun, lt, 0.025, 2.0); hidupKilau(sapiE.kilau, lt);
          harun.kepala.rotation.x = 0.22;
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.03, 2.3);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.2, smooth(seg(lt, T - 0.5, T + 0.3))); });
            sujud(t, 0.45 * smooth(seg(lt, T + 0.5, T + 1.4))); });
          kartuT.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T + 0.45) / 0.5))));
        } };
      } },
    // 17 Musa pulang membawa Taurat, melihat penyembahan
    { ...CAHAYA, langit: LANGIT, ucapan: 'Musa *pulang* membawa *Taurat* dan melihat kaumnya *menyembah anak sapi*.',
      kamera: KAM47(-0.3, 0.2, 1.52),
      bangun(S) {
        const set = setPadang(S); gunungSinai(S.grup, -1.5, -2.7, 0.6);
        const { musa, harun } = musaHarun(S.grup, { musaX: -1.05, harunX: -0.38, z: 0.42, skala: 0.96 });
        const lh = lauh(S.grup, -0.72, 1.72, 0.78, 0.78);
        const sapiE = anakSapiEmas(S.grup, 0.72, -0.3, 0.95);
        const orang = barisan(S.grup, [0.18, 0.85], 0.78, 0.88, 0);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.03, 2.4); goyang(harun, lt, 0.03, 2.1); hidupKilau(sapiE.kilau, lt);
          musa.grup.position.x = -1.05 + 0.30 * smooth(seg(lt, 0.2, 2.2));
          lh.grup.position.x = -0.72 + 0.30 * smooth(seg(lt, 0.2, 2.2));
          lh.grup.position.y = 1.72 + 0.04 * Math.sin(lt * 2.2);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.02, 1.8); sujud(t, 0.8); });
        } };
      } },
    // 18 kemarahan Musa meledak, lanjut Part 48
    { ...CAHAYA, langit: LANGIT, ucapan: '*Kemarahan* Musa *meledak*. Lanjut *part 48*.',
      kamera: KAM47(0.15, -0.05, 1.58),
      bangun(S) {
        const set = setPadang(S);
        const aura = auraApi(S.grup, -0.72, 0.30);
        const { musa, harun } = musaHarun(S.grup, { musaX: -0.72, harunX: -0.05, z: 0.45, skala: 0.98 });
        const lh = lauh(S.grup, -0.72, 2.28, 0.72, 0.85);
        const sapiE = anakSapiEmas(S.grup, 0.82, -0.35, 0.92);
        const orang = barisan(S.grup, [0.55, 1.12], 0.85, 0.84, 0);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 48', 'KEMARAHAN MUSA MELEDAK'], { w: 3.2, h: 1.2, bg: '#1d2a4d', pos: [0, 3.62, -1.12], px: 80 });
        kartuAkhir.scale.setScalar(0.0001);
        const T = S.saat('meledak', 1.1), T2 = S.saat('part 48', 2.6);
        return { aksi(lt) {
          hidupPadang(set, lt); goyang(musa, lt, 0.045, 3.2); goyang(harun, lt, 0.03, 2.1); hidupKilau(sapiE.kilau, lt);
          hidupApi(aura, lt, 0.25 + 0.85 * smooth(seg(lt, T - 0.7, T + 0.3)));
          musa.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 2.65, smooth(seg(lt, T - 0.7, T + 0.2))); });
          lh.grup.position.y = 2.28 + 0.05 * Math.sin(lt * 2.6);
          orang.forEach((t, i) => { goyang(t, lt + i * 0.4, 0.04, 2.8); sujud(t, 0.35); });
          const popAkhir = backOut(clamp((lt - T2 + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, popAkhir));
          kartuAkhir.rotation.z = 0.015 * Math.sin(lt * 1.8) * clamp(popAkhir);
        } };
      } },
  ],
});
