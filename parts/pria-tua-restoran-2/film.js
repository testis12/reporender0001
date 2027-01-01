// Pria tua di restoran mewah Part 2 — diorama cutout, faceless.
// Render hanya lewat GitHub Actions (testis12/reporender0001). Tanpa logo, tanpa CTA subscribe.
// Semua gerak = fungsi lt deterministik. Drama modern; kontinuitas Part 1.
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



// ---------- Pria tua di restoran mewah Part 2 (drama modern, faceless cutout) ----------
// Tanpa banner atas, tanpa logo/CTA. Framing: tokoh utama |x|<=1,05, pengunjung |x|<=1,75,
// kartu w<=3,2 di tengah, kamera lebar z>=6,15.
const KULIT = [0xf2c9a0, 0xe8b088, 0xc98a5e, 0xf6d7b8];
const KAMR = (x0, x1, ly = 1.5) => [
  { p: [x0, 2.14, 6.75], l: [x0 * 0.5, ly, -0.6], fov: 55 },
  { p: [x1, 2.02, 6.15], l: [x1 * 0.5, ly, -0.6], fov: 53 },
];
const pop = (lt, t, dur = 0.45) => Math.max(0.0001, backOut(clamp((lt - t + 0.3) / dur)));

// tokoh modern faceless: kepala bulat polos, badan baju, kaki celana, lengan
function orang(parent, { kulit = 0xf2c9a0, baju = 0x8a6a45, celana = 0x3a3f4a, rambut = 'rambut',
  warnaRambut = 0x2b2118, dasi = null, rompi = null, peci = false, hijab = null, sandal = false,
  tambalan = false, skala = 1 } = {}) {
  const g = grup(parent);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.44, 24), basic(0x000000, { transparent: true, opacity: 0.20 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1, 0.45, 1); g.add(blob);
  // kaki celana + sepatu/sandal jepit
  const kaki = [-1, 1].map((s) => {
    const k = grup(g, s * 0.15, 0.78, 0);
    datar(k, bentuk([[-0.11, 0], [0.11, 0], [0.09, -0.68], [-0.09, -0.68]]), celana, 0, 0, 0, 1.10);
    if (sandal) {
      datar(k, kotak(0.24, 0.045, 0.05), 0x2e7d9e, 0, -0.745, 0.03, 1.08);            // sol sandal jepit
      datar(k, bentuk([[-0.09, 0], [0, 0.09], [0.09, 0], [0.05, -0.02], [0, 0.045], [-0.05, -0.02]]), 0x2e7d9e, 0, -0.72, 0.055, 1.05); // tali V
    } else {
      datar(k, bentuk([[-0.11, 0], [0.13, 0], [0.15, -0.09], [-0.11, -0.09]]), 0x1c1a17, 0.01, -0.69, 0.02, 1.08); // sepatu
    }
    return k;
  });
  // badan baju
  datar(g, bentuk([[-0.30, 0], [0.30, 0], [0.36, -0.72], [-0.36, -0.72]]), baju, 0, 1.48, 0, 1.05);
  if (rompi) { // rompi pelayan terbuka di tengah
    for (const s of [-1, 1])
      datar(g, bentuk([[s * 0.05, 0], [s * 0.30, 0], [s * 0.36, -0.72], [s * 0.10, -0.72]]), rompi, 0, 1.48, 0.014, 1.04);
  }
  if (tambalan) { // tambalan baju lusuh
    datar(g, kotak(0.20, 0.20, 0.02), 0xa98a68, -0.17, 1.02, 0.02, 1.0);
    datar(g, kotak(0.16, 0.16, 0.02), 0x7a6a52, 0.19, 1.24, 0.02, 1.0);
  }
  datar(g, kotak(0.68, 0.08, 0.02), 0x2b2118, 0, 0.80, 0.016, 1.06); // ikat pinggang
  if (dasi) { // kerah + simpul kecil + blade meruncing lancip di atas pinggang
    for (const s of [-1, 1])
      datar(g, bentuk([[0, 0], [s * 0.20, 0.02], [s * 0.07, -0.16]]), 0xffffff, 0, 1.50, 0.026, 1.05);
    datar(g, bentuk([[-0.065, 0], [0.065, 0], [0.045, -0.13], [-0.045, -0.13]]), dasi, 0, 1.485, 0.032, 1.12); // simpul
    datar(g, bentuk([[-0.05, 0], [0.05, 0], [0.085, -0.34], [0, -0.46], [-0.085, -0.34]]), dasi, 0, 1.36, 0.030, 1.08); // blade runcing
  }
  const lengan = [-1, 1].map((s) => {
    const a = grup(g, s * 0.32, 1.42, 0.01);
    datar(a, bentuk([[-0.09, 0], [0.09, 0], [0.11, -0.50], [-0.11, -0.50]]), rompi || baju, 0, -0.02, 0, 1.12);
    datar(a, new THREE.CircleGeometry(0.075, 16), kulit, 0, -0.58, 0.005, 1.25);
    a.rotation.z = s * 0.16; return a;
  });
  const kepala = grup(g, 0, 1.80, 0.02);
  if (hijab) { // hijab jelas berwarna menutup dada
    datar(kepala, bentuk([[-0.40, 0.20], [0.40, 0.20], [0.47, -0.92], [0.20, -1.06], [-0.20, -1.06], [-0.47, -0.92]]), hijab, 0, 0.08, -0.03, 1.04);
    datar(kepala, new THREE.CircleGeometry(0.30, 36), kulit, 0, 0.02, 0.01, 1.0);
    datar(kepala, bentuk([[-0.33, -0.18], [0.33, -0.18], [0.44, -0.94], [0.18, -1.08], [-0.18, -1.08], [-0.44, -0.94]]), hijab, 0, 0, 0.035, 1.03);
  } else {
    datar(kepala, new THREE.CircleGeometry(0.32, 40), kulit, 0, 0, 0, 1.07); // wajah polos faceless
    if (peci) datar(kepala, bentuk([[-0.30, 0.12], [0.30, 0.12], [0.26, 0.42], [-0.26, 0.42]]), warnaRambut, 0, 0.08, 0.01, 1.07);
    else if (rambut === 'rambut') { // rambut rapi belah samping
      const r = datar(kepala, new THREE.CircleGeometry(0.325, 36), warnaRambut, 0, 0.10, 0.012, 1.0);
      r.m.scale.set(1, 0.62, 1); r.o.scale.set(1.0, 0.62, 1);
      datar(kepala, kotak(0.62, 0.10, 0.02), warnaRambut, 0, 0.16, 0.014, 1.0);
    } else if (rambut === 'uban') { // rambut uban tipis pria tua
      const r = datar(kepala, new THREE.CircleGeometry(0.325, 36), 0xd8d2c4, 0, 0.13, 0.012, 1.0);
      r.m.scale.set(1, 0.5, 1); r.o.scale.set(1.0, 0.5, 1);
    }
  }
  g.scale.setScalar(skala);
  return { grup: g, kepala, lengan, kaki };
}
const PAK_HAJI = { kulit: 0xe8b088, baju: 0xb59d78, celana: 0x6a5a44, peci: true, warnaRambut: 0x1c1a17, sandal: true, tambalan: true };
const PELAYAN = { kulit: 0xf2c9a0, baju: 0xffffff, rompi: 0x23262e, celana: 0x23262e, dasi: 0xc23b2e, rambut: 'rambut', warnaRambut: 0x1c1a17 };
const MANAJER = { kulit: 0xf6d7b8, baju: 0x274156, celana: 0x1d2a3a, dasi: 0x2e7d9e, rambut: 'rambut', warnaRambut: 0x3a2a1c };
function goyangO(t, lt, amp = 0.03, kec = 2.2) {
  t.kepala.rotation.z = amp * Math.sin(lt * kec);
  t.kepala.position.y = 1.80 + 0.015 * Math.sin(lt * kec * 1.35);
}
function keringat(parent, x, y, z) {
  const g = grup(parent, x, y, z);
  for (const [dx, dy] of [[-0.42, 0.12], [0.42, 0.18], [0.30, -0.05]]) {
    const d = datar(g, bentuk([[0, 0.13], [0.07, -0.06], [0, -0.12], [-0.07, -0.06]]), 0x7fd1e8, dx, dy, 0, 1.1);
    d.m.rotation.z = dx < 0 ? 0.5 : -0.5; d.o.rotation.z = d.m.rotation.z;
  }
  return g;
}
function hp(parent, x, y, z, miring = -0.15) {
  const g = grup(parent, x, y, z);
  datar(g, kotak(0.30, 0.52, 0.04), 0x1c1a17, 0, 0, 0, 1.06);
  datar(g, kotak(0.24, 0.42, 0.02), 0xbfe3f2, 0, 0.02, 0.03, 1.0);
  datar(g, new THREE.CircleGeometry(0.045, 14), 0xc23b2e, -0.07, 0.17, 0.045, 1.1); // titik rekam
  g.rotation.z = miring; return g;
}
function mejaRestoran(parent, x, z, skala = 1, { taplak = 0xffffff } = {}) {
  const g = grup(parent, x, 0, z);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.85, 28), basic(0x000000, { transparent: true, opacity: 0.16 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1.2, 0.5, 1); g.add(blob);
  mesh(g, new THREE.CylinderGeometry(0.09, 0.13, 0.78, 12), M(0x5b4632), [0, 0.39, 0]);
  mesh(g, new THREE.CylinderGeometry(0.34, 0.38, 0.07, 20), M(0x5b4632), [0, 0.035, 0]);
  const atas = mesh(g, new THREE.CylinderGeometry(0.78, 0.62, 0.34, 28), M(taplak), [0, 0.78, 0]); // taplak jatuh
  mesh(g, new THREE.CylinderGeometry(0.80, 0.80, 0.05, 28), M(0xf7f2e6), [0, 0.97, 0]);
  // piring + gelas + vas bunga kecil di atas meja
  for (const dx of [-0.34, 0.34]) {
    mesh(g, new THREE.CylinderGeometry(0.20, 0.15, 0.04, 20), M(0xffffff), [dx, 1.015, 0.10], [0, 0, 0], false);
    mesh(g, new THREE.CylinderGeometry(0.055, 0.04, 0.16, 12), M(0xbfe3f2), [dx + 0.24, 1.07, -0.12], [0, 0, 0], false);
  }
  mesh(g, new THREE.CylinderGeometry(0.05, 0.075, 0.20, 12), M(0xc23b2e), [0, 1.09, -0.05], [0, 0, 0], false);
  for (const [dx, dy, w] of [[-0.09, 1.30, 0xe85a7a], [0, 1.38, 0xf2c14e], [0.09, 1.30, 0xe85a7a]])
    datar(g, new THREE.CircleGeometry(0.07, 14), w, dx, dy, -0.05, 1.1);
  for (const s of [-1, 1]) { // kursi sandaran lengkung
    const k = grup(g, s * 1.02, 0, 0.05);
    mesh(k, kotak(0.52, 0.07, 0.48), M(0x7a2e35), [0, 0.52, 0]);
    mesh(k, kotak(0.52, 0.62, 0.07), M(0x7a2e35), [s * 0.24, 0.88, 0]);
    mesh(k, kotak(0.44, 0.10, 0.05), M(EMAS), [s * 0.24, 1.20, 0], [0, 0, 0], false);
    for (const dx of [-0.20, 0.20]) for (const dz of [-0.18, 0.18])
      mesh(k, kotak(0.06, 0.52, 0.06), M(0x5b4632), [dx, 0.26, dz]);
  }
  g.scale.setScalar(skala);
  return g;
}
function setRestoran(S, { menu = true } = {}) {
  const g = S.grup;
  // lantai marmer kotak-kotak krem
  const tex = tekstur(512, 512, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = (i + j) % 2 ? '#e8dcc4' : '#f4ecd8'; c.fillRect(i * 128, j * 128, 128, 128);
      c.strokeStyle = 'rgba(150,120,80,0.55)'; c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 1.4);
  const lantai = new THREE.Mesh(kotak(7.6, 0.12, 5.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  lantai.position.set(0, -0.06, 0.25); lantai.receiveShadow = true; g.add(lantai);
  const karpet = new THREE.Mesh(kotak(2.5, 0.025, 3.4), M(0x7a2e35));
  karpet.position.set(0, 0.014, 0.55); karpet.receiveShadow = true; g.add(karpet);
  mesh(g, kotak(2.5, 0.03, 0.09), M(EMAS), [0, 0.02, 2.2], [0, 0, 0], false);
  // dinding panel krem + wainscot coklat
  mesh(g, kotak(7.6, 4.0, 0.15), M(0xf0e2c8), [0, 2.0, -2.1], [0, 0, 0], false);
  mesh(g, kotak(7.6, 1.05, 0.06), M(0x6a4a33), [0, 0.52, -2.0], [0, 0, 0], false);
  mesh(g, kotak(0.15, 4.0, 5.0), M(0xe6d4b4), [-3.72, 2.0, 0.25], [0, 0, 0], false);
  mesh(g, kotak(0.15, 4.0, 5.0), M(0xe6d4b4), [3.72, 2.0, 0.25], [0, 0, 0], false);
  for (const x of [-2.45, 2.45]) { // jendela lengkung pagi + tirai
    mesh(g, kotak(1.15, 2.15, 0.06), M(0xbfe3f2), [x, 2.25, -2.0], [0, 0, 0], false);
    const lengkung = new THREE.Mesh(new THREE.CircleGeometry(0.575, 28), basic(0xbfe3f2));
    lengkung.position.set(x, 3.32, -2.0); g.add(lengkung);
    mesh(g, kotak(1.27, 0.10, 0.08), M(EMAS), [x, 1.14, -1.98], [0, 0, 0], false);
    mesh(g, kotak(0.07, 2.15, 0.07), M(0x8a6a45), [x, 2.25, -1.97], [0, 0, 0], false);
    for (const s of [-1, 1]) mesh(g, kotak(0.26, 2.5, 0.05), M(0x7a2e35), [x + s * 0.66, 2.42, -1.95], [0, 0, s * 0.05], false);
    const matahari = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), basic(0xffd98a));
    matahari.position.set(x - 0.25, 2.85, -1.96); g.add(matahari);
  }
  // papan menu tengah dinding
  let papan = null;
  if (menu) {
    papan = kartu(g, ['MENU', 'STEAK  •  PASTA  •  SUP'], { w: 2.35, h: 0.92, bg: '#23262e', aksen: '#f2c14e', pos: [0, 3.18, -1.96], px: 84 });
    mesh(g, kotak(2.5, 1.06, 0.05), M(EMAS), [0, 3.18, -2.0], [0, 0, 0], false);
  }
  // lampu gantung kristal
  const lampu = [];
  for (const x of [-1.95, 1.95]) {
    const l = grup(g, x, 3.95, -0.55);
    mesh(l, kotak(0.035, 0.55, 0.035), M(0x8a6a45), [0, -0.27, 0], [0, 0, 0], false);
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 14),
      basic(0xffe9b0, { transparent: true, opacity: 0.92 }));
    bola.position.y = -0.72; bola.scale.y = 0.82; l.add(bola);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const kristal = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), basic(0xfff7e0));
      kristal.position.set(Math.cos(a) * 0.34, -0.82, Math.sin(a) * 0.34); kristal.rotation.x = Math.PI; l.add(kristal);
    }
    lampu.push(l);
  }
  // tanaman pot sudut + lukisan kecil
  for (const s of [-1, 1]) {
    mesh(g, new THREE.CylinderGeometry(0.24, 0.32, 0.55, 14), M(0xa9713f), [s * 2.95, 0.28, -1.35]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6 - 0.5) * 1.7;
      const daun = datar(g, bentuk([[0, 0], [0.10, 0.55], [0, 0.95], [-0.10, 0.55]]), i % 2 ? 0x4e8f4a : 0x6db35a, s * 2.95, 0.95, -1.35, 1.05);
      daun.m.rotation.z = a; daun.o.rotation.z = a;
    }
  }
  return { lampu, papan };
}
function hidupRestoran(set, lt) {
  set.lampu.forEach((l, i) => { l.rotation.z = 0.035 * Math.sin(lt * 1.5 + i * 2.1); });
}
function pengunjung(parent, x, z, skala, opsi) {
  const t = orang(parent, opsi); t.grup.position.set(x, 0.30, z); t.grup.scale.setScalar(skala);
  return t; // duduk: badan terangkat di kursi, kaki menekuk disembunyikan meja
}
function nasiTelur(parent, x, y, z, skala = 1) {
  const g = grup(parent, x, y, z);
  mesh(g, new THREE.CylinderGeometry(0.34, 0.26, 0.05, 24), M(0xffffff), [0, 0, 0], [0, 0, 0], false);
  const nasi = new THREE.Mesh(new THREE.SphereGeometry(0.20, 20, 14), basic(0xfffaf0));
  nasi.position.set(-0.08, 0.07, 0); nasi.scale.y = 0.62; g.add(nasi);
  const putih = datar(g, new THREE.CircleGeometry(0.16, 22), 0xffffff, 0.17, 0.045, 0.02, 1.05);
  putih.m.rotation.x = -0.5; putih.o.rotation.x = -0.5;
  const kuning = datar(g, new THREE.CircleGeometry(0.075, 18), 0xf2a63d, 0.17, 0.075, 0.045, 1.1);
  kuning.m.rotation.x = -0.5; kuning.o.rotation.x = -0.5;
  g.scale.setScalar(skala); return g;
}
function dokumenKontrak(parent, x, y, z, skala = 1) {
  const g = grup(parent, x, y, z);
  const tex = tekstur(512, 640, (c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a45'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = 'center'; c.fillStyle = '#23262e'; c.font = FONT(54);
    c.fillText('SERTIFIKAT', w / 2, 92); c.fillText('TANAH', w / 2, 152);
    c.fillStyle = '#c23b2e'; c.fillRect(70, 182, w - 140, 8);
    c.fillStyle = '#8a6a45';
    for (let i = 0; i < 6; i++) c.fillRect(70, 235 + i * 44, w - 140 - (i % 2) * 70, 16);
    c.strokeStyle = '#c23b2e'; c.lineWidth = 7;
    c.beginPath(); c.arc(w - 125, h - 118, 62, 0, 7); c.stroke();
    c.fillStyle = '#c23b2e'; c.font = FONT(34); c.fillText('SAH', w - 125, h - 106);
    c.fillStyle = '#23262e'; c.font = FONT(36); c.fillText('Pak Haji', 140, h - 92);
  });
  bidang(g, 0.95, 1.19, tex, [0, 0, 0]);
  const kilau = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), basic(0xffe9b0, { transparent: true, opacity: 0.30, depthWrite: false }));
  kilau.position.z = -0.04; kilau.scale.set(1.15, 1.35, 1); g.add(kilau);
  g.scale.setScalar(skala); return { grup: g, kilau };
}


// ---------- helper tambahan Part 2 ----------
function airMata(parent, x, y, z) {
  const g = grup(parent, x, y, z);
  for (const [dx, dy] of [[-0.30, -0.05], [0.30, -0.05], [-0.38, -0.32], [0.38, -0.32]]) {
    const d = datar(g, bentuk([[0, 0.12], [0.065, -0.05], [0, -0.11], [-0.065, -0.05]]), 0x7fd1e8, dx, dy, 0, 1.1);
    d.m.rotation.z = dx < 0 ? 0.35 : -0.35; d.o.rotation.z = d.m.rotation.z;
  }
  return g;
}
function hati(parent, x, y, z, skala = 1) {
  const g = grup(parent, x, y, z);
  for (const s of [-1, 1]) datar(g, new THREE.CircleGeometry(0.16, 20), 0xe85a7a, s * 0.13, 0.10, 0, 1.08);
  datar(g, bentuk([[-0.27, 0.08], [0.27, 0.08], [0, -0.34]]), 0xe85a7a, 0, 0, 0.005, 1.05);
  g.scale.setScalar(skala); return g;
}
function pintu(parent, x, z) {
  const g = grup(parent, x, 0, z);
  mesh(g, kotak(1.30, 2.75, 0.10), M(0x6a4a33), [0, 1.37, 0], [0, 0, 0], false);
  mesh(g, kotak(1.08, 2.52, 0.06), M(0xbfe3f2), [0, 1.30, 0.04], [0, 0, 0], false);
  const lengkung = new THREE.Mesh(new THREE.CircleGeometry(0.65, 28), basic(0x6a4a33));
  lengkung.position.set(0, 2.75, 0); g.add(lengkung);
  const lengkung2 = new THREE.Mesh(new THREE.CircleGeometry(0.54, 28), basic(0xbfe3f2));
  lengkung2.position.set(0, 2.75, 0.04); g.add(lengkung2);
  mesh(g, kotak(1.42, 0.10, 0.12), M(EMAS), [0, 2.78, 0.05], [0, 0, 0], false);
  datar(g, new THREE.CircleGeometry(0.055, 14), EMAS_TERANG, 0.42, 1.25, 0.10, 1.1); // gagang
  return g;
}
function lutut(parent, x, z) { // dua lutut di lantai saat berlutut
  const g = grup(parent, x, 0, z);
  for (const s of [-1, 1]) {
    const k = datar(g, new THREE.CircleGeometry(0.16, 20), 0x23262e, s * 0.17, 0.10, 0.02, 1.08);
    k.m.scale.set(1, 0.72, 1); k.o.scale.set(1.08, 0.78, 1);
  }
  return g;
}

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 HOOK: manajer menarik pelayan ke samping, wajah gemetar
    { ...CAHAYA, langit: LANGIT, ucapan: 'Manajer itu langsung *menarik pelayan* ke samping. Wajahnya *gemetar*.',
      kamera: KAMR(-0.25, 0.25),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.88, 0, 0.55); haji.grup.scale.setScalar(0.96);
        const manajer = orang(S.grup, { ...MANAJER, kulit: 0xf8ecd8 }); manajer.grup.position.set(0.12, 0, 0.38);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.92, 0, 0.30);
        const keringatM = keringat(S.grup, 0.12, 2.05, 0.55);
        const T = S.saat('gemetar', 3.1);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          const tarik = smooth(seg(lt, 0.3, 1.4));
          pelayan.grup.position.x = lerp(1.08, 0.92, tarik);
          pelayan.grup.rotation.z = lerp(0.10, -0.06, tarik);
          manajer.lengan[1].rotation.z = lerp(0.4, 1.55, tarik); // tangan menarik lengan pelayan
          manajer.lengan[0].rotation.z = -0.5;
          pelayan.lengan[0].rotation.z = -1.1; pelayan.lengan[1].rotation.z = 0.7;
          const gem = smooth(seg(lt, T - 0.5, T + 0.4));
          manajer.grup.position.x = 0.12 + Math.sin(lt * 26) * 0.012 * (0.4 + gem);
          manajer.kepala.rotation.z = Math.sin(lt * 22) * 0.03 * (0.4 + gem);
          manajer.kepala.position.y = 1.80;
          keringatM.scale.setScalar(pop(lt, T - 0.6));
          pelayan.kepala.rotation.y = -0.4; pelayan.kepala.rotation.x = 0.12;
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.22; });
        } };
      } },
    // 2 "Kamu tahu siapa dia? Pak Haji pemilik tanah ini"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Kamu tahu *siapa dia*? *Pak Haji* itu *pemilik tanah* ini.',
      kamera: KAMR(0.25, -0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.92, 0, 0.55); haji.grup.scale.setScalar(0.98);
        const manajer = orang(S.grup, { ...MANAJER, kulit: 0xf8ecd8 }); manajer.grup.position.set(0.30, 0, 0.38);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(1.02, 0, 0.28); pelayan.grup.scale.setScalar(0.95);
        const sertifikat = dokumenKontrak(S.grup, -0.15, 3.02, 0.15, 0.78);
        sertifikat.grup.scale.setScalar(0.0001);
        const T = S.saat('pemilik tanah', 2.9);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7); goyangO(pelayan, lt, 0.03, 3.0);
          manajer.lengan[0].rotation.z = lerp(-0.4, -1.5, smooth(seg(lt, T - 0.8, T + 0.2))); // menunjuk Pak Haji
          manajer.lengan[1].rotation.z = 1.2;
          manajer.kepala.rotation.y = 0.45; manajer.kepala.position.y = 1.80;
          pelayan.kepala.rotation.y = -0.5; pelayan.kepala.rotation.x = lerp(0.05, 0.30, smooth(seg(lt, T, T + 0.8)));
          pelayan.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.35; });
          sertifikat.grup.scale.setScalar(0.78 * pop(lt, T - 0.3));
          sertifikat.grup.rotation.z = 0.03 * Math.sin(lt * 2.4);
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.25; });
        } };
      } },
    // 3 "Tanpa dia, restoran kita tutup"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Tanpa dia, *restoran kita tutup*.',
      kamera: KAMR(-0.2, 0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.95, 0, 0.55); haji.grup.scale.setScalar(0.96);
        const manajer = orang(S.grup, { ...MANAJER, kulit: 0xf8ecd8 }); manajer.grup.position.set(0.38, 0, 0.38);
        const pelayan = orang(S.grup, { ...PELAYAN, kulit: 0xf8ecd8 }); pelayan.grup.position.set(1.05, 0, 0.28); pelayan.grup.scale.setScalar(0.95);
        const kartuTutup = kartu(S.grup, ['TANPA DIA', 'RESTORAN TUTUP'], { w: 2.9, h: 1.05, bg: '#7a2e35', aksen: '#ffd400', pos: [0, 3.42, 0.15], px: 76 });
        kartuTutup.scale.setScalar(0.0001);
        const gembok = grup(S.grup, 0.05, 1.95, 0.55);
        datar(gembok, kotak(0.42, 0.36, 0.05), EMAS_TERANG, 0, -0.10, 0, 1.06);
        const lengkung = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20, Math.PI), basic(0x8a6a45));
        lengkung.position.y = 0.08; gembok.add(lengkung);
        datar(gembok, new THREE.CircleGeometry(0.06, 14), 0x23262e, 0, -0.08, 0.04, 1.1);
        gembok.scale.setScalar(0.0001);
        const T = S.saat('tutup', 1.9);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          manajer.kepala.rotation.x = 0.30; manajer.kepala.position.y = 1.80;
          manajer.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.30; });
          pelayan.kepala.rotation.x = 0.32;
          pelayan.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.30; });
          kartuTutup.scale.setScalar(pop(lt, T - 0.9));
          gembok.scale.setScalar(pop(lt, T - 0.4));
          gembok.rotation.z = 0.06 * Math.sin(lt * 3.0);
        } };
      } },
    // 4 pelayan pucat, berlutut di depan pria tua
    { ...CAHAYA, langit: LANGIT, ucapan: 'Pelayan itu *pucat*. Ia langsung *berlutut* di depan *pria tua* itu.',
      kamera: KAMR(0.2, -0.25),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.72, 0, 0.55);
        const pelayan = orang(S.grup, { ...PELAYAN, kulit: 0xf8ecd8 }); pelayan.grup.position.set(0.42, 0, 0.55);
        const manajer = orang(S.grup, { ...MANAJER, kulit: 0xf8ecd8 }); manajer.grup.position.set(1.38, 0, -0.15); manajer.grup.scale.setScalar(0.86);
        const lututP = lutut(S.grup, 0.42, 0.72); lututP.scale.setScalar(0.0001);
        const keringatP = keringat(S.grup, 0.42, 1.75, 0.75);
        const T = S.saat('berlutut', 2.6);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          const turun = smooth(seg(lt, T - 0.5, T + 0.7));
          pelayan.grup.position.y = lerp(0, -0.44, turun);
          pelayan.grup.rotation.x = lerp(0, 0.16, turun);
          pelayan.kepala.rotation.x = lerp(0.10, 0.38, turun);
          pelayan.lengan[0].rotation.z = lerp(-0.4, -2.55, turun); // tangan memohon terangkat
          pelayan.lengan[1].rotation.z = lerp(0.4, 2.55, turun);
          lututP.scale.setScalar(Math.max(0.0001, turun));
          keringatP.position.y = lerp(2.05, 1.62, turun);
          keringatP.scale.setScalar(pop(lt, 0.5));
          manajer.kepala.rotation.x = 0.28; manajer.kepala.position.y = 1.80;
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.22, 0.45, turun); });
        } };
      } },
    // 5 "Pak, maafkan saya. Saya punya anak kecil di rumah"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Pak, *maafkan saya*. Saya punya *anak kecil* di rumah.',
      kamera: KAMR(-0.25, 0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.78, 0, 0.55);
        const pelayan = orang(S.grup, { ...PELAYAN, kulit: 0xf8ecd8 }); pelayan.grup.position.set(0.30, -0.44, 0.55);
        pelayan.grup.rotation.x = 0.16;
        lutut(S.grup, 0.30, 0.72);
        const anak = orang(S.grup, { kulit: KULIT[0], baju: 0xf2c14e, celana: 0x2e7d9e, rambut: 'rambut', warnaRambut: 0x1c1a17, skala: 0.52 });
        anak.grup.position.set(1.18, 0, 0.05);
        const kartuAnak = kartu(S.grup, ['ANAK KECIL', 'DI RUMAH'], { w: 2.2, h: 0.92, bg: '#274156', aksen: '#ffd400', pos: [0.35, 3.42, 0.15], px: 70 });
        kartuAnak.scale.setScalar(0.0001);
        const hatiKecil = hati(S.grup, 1.18, 1.45, 0.30, 0.8); hatiKecil.scale.setScalar(0.0001);
        const T = S.saat('anak kecil', 2.2);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          pelayan.kepala.rotation.x = 0.38 + 0.05 * Math.sin(lt * 3.2);
          pelayan.lengan[0].rotation.z = -2.55 + 0.08 * Math.sin(lt * 3.2);
          pelayan.lengan[1].rotation.z = 2.55 - 0.08 * Math.sin(lt * 3.2);
          const muncul = pop(lt, T - 0.7);
          anak.grup.scale.setScalar(0.52 * Math.max(0.0001, muncul));
          anak.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.5 + 0.25 * Math.sin(lt * 4 + s)); });
          kartuAnak.scale.setScalar(pop(lt, T - 0.5));
          hatiKecil.scale.setScalar(0.8 * pop(lt, T - 0.2));
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.40; });
        } };
      } },
    // 6 "Kalau saya dipecat, kami makan apa?"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Kalau saya *dipecat*, kami *makan apa*?',
      kamera: KAMR(0.2, -0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.82, 0, 0.55);
        const pelayan = orang(S.grup, { ...PELAYAN, kulit: 0xf8ecd8 }); pelayan.grup.position.set(0.28, -0.44, 0.55);
        pelayan.grup.rotation.x = 0.16;
        lutut(S.grup, 0.28, 0.72);
        const anak = orang(S.grup, { kulit: KULIT[0], baju: 0xf2c14e, celana: 0x2e7d9e, rambut: 'rambut', warnaRambut: 0x1c1a17, skala: 0.52 });
        anak.grup.position.set(1.15, 0, 0.05);
        const kartuTanya = kartu(S.grup, ['KAMI MAKAN APA?'], { w: 2.7, h: 0.72, bg: '#7a2e35', aksen: '#ffd400', pos: [0.15, 3.42, 0.15], px: 72 });
        kartuTanya.scale.setScalar(0.0001);
        const piringKosong = grup(S.grup, 0.95, 1.15, 0.65);
        mesh(piringKosong, new THREE.CylinderGeometry(0.34, 0.26, 0.05, 24), M(0xffffff), [0, 0, 0], [0, 0, 0], false);
        piringKosong.scale.setScalar(0.0001);
        const T = S.saat('makan apa', 2.0);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          pelayan.kepala.rotation.x = 0.38 + 0.05 * Math.sin(lt * 3.0);
          pelayan.lengan[0].rotation.z = -2.55; pelayan.lengan[1].rotation.z = 2.55;
          anak.kepala.rotation.x = 0.25;
          anak.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.30; });
          kartuTanya.scale.setScalar(pop(lt, T - 0.7));
          piringKosong.scale.setScalar(pop(lt, T - 0.4));
          piringKosong.position.y = 1.15 + 0.02 * Math.sin(lt * 2.6);
          haji.kepala.rotation.x = 0.14;
        } };
      } },
    // 7 pengunjung terdiam, menunggu Pak Haji marah
    { ...CAHAYA, langit: LANGIT, ucapan: 'Semua *pengunjung terdiam*. Mereka menunggu Pak Haji *marah*.',
      kamera: KAMR(-0.2, 0.25),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.75, -0.55, 0.95); mejaRestoran(S.grup, 1.75, -0.55, 0.95);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.35, 0, 0.60); haji.grup.scale.setScalar(0.98);
        const pelayan = orang(S.grup, { ...PELAYAN, kulit: 0xf8ecd8 }); pelayan.grup.position.set(0.62, -0.44, 0.55); pelayan.grup.scale.setScalar(0.94);
        pelayan.grup.rotation.x = 0.16;
        lutut(S.grup, 0.62, 0.72);
        const tamu1 = pengunjung(S.grup, -1.52, -0.38, 0.88, { kulit: KULIT[1], baju: 0x2e7d9e, celana: 0x274156, rambut: 'rambut', warnaRambut: 0x2b2118 });
        const tamu2 = pengunjung(S.grup, 1.52, -0.38, 0.88, { kulit: KULIT[0], baju: 0xe85a7a, celana: 0x5a3a4a, hijab: 0x1f8a8a });
        const kartuDiam = kartu(S.grup, ['SEMUA TERDIAM'], { w: 2.4, h: 0.66, bg: '#23262e', aksen: '#f2c14e', pos: [0, 3.48, 0.15], px: 68 });
        kartuDiam.scale.setScalar(0.0001);
        const T = S.saat('marah', 3.2);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.015, 1.6);
          pelayan.kepala.rotation.x = 0.40;
          pelayan.lengan[0].rotation.z = -2.55; pelayan.lengan[1].rotation.z = 2.55;
          for (const t of [tamu1, tamu2]) {
            t.kepala.rotation.x = 0.22; t.kepala.rotation.y = 0;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.18; });
          }
          kartuDiam.scale.setScalar(pop(lt, 0.6));
          const tegang = smooth(seg(lt, T - 0.8, T + 0.4));
          haji.kepala.rotation.x = lerp(0.10, -0.02, tegang); // tetap tenang, tidak marah
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.25, 0.50, tegang); });
        } };
      } },
    // 8 Pak Haji mengangkat pelayan berdiri
    { ...CAHAYA, langit: LANGIT, ucapan: 'Tapi Pak Haji hanya *mengangkat pelayan* itu *berdiri*.',
      kamera: KAMR(0.25, -0.15),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.55, 0, 0.58);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.48, -0.44, 0.55);
        pelayan.grup.rotation.x = 0.16;
        const lututP = lutut(S.grup, 0.48, 0.72);
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(1.38, 0, -0.15); manajer.grup.scale.setScalar(0.86);
        const hatiKecil = hati(S.grup, -0.05, 2.55, 0.70, 0.9); hatiKecil.scale.setScalar(0.0001);
        const T = S.saat('berdiri', 2.4);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          const naik = smooth(seg(lt, T - 1.3, T + 0.5));
          pelayan.grup.position.y = lerp(-0.44, 0, naik);
          pelayan.grup.rotation.x = lerp(0.16, 0.05, naik);
          pelayan.kepala.rotation.x = lerp(0.40, 0.18, naik);
          pelayan.lengan[0].rotation.z = lerp(-2.55, -1.15, naik); // tangan disambut Pak Haji
          pelayan.lengan[1].rotation.z = lerp(2.55, 0.35, naik);
          lututP.scale.setScalar(Math.max(0.0001, 1 - naik));
          haji.lengan[1].rotation.z = lerp(0.45, 1.20, naik); // tangan mengangkat
          haji.lengan[0].rotation.z = -0.35;
          haji.kepala.rotation.x = 0.08;
          manajer.kepala.rotation.x = lerp(0.28, 0.10, naik); manajer.kepala.position.y = 1.80;
          hatiKecil.scale.setScalar(0.9 * pop(lt, T - 0.3));
          hatiKecil.position.y = 2.55 + 0.04 * Math.sin(lt * 2.8);
        } };
      } },
    // 9 "Saya tidak akan menutup restoran ini. Dan kamu tidak saya pecat"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Saya *tidak akan menutup* restoran ini. Dan kamu *tidak saya pecat*.',
      kamera: KAMR(-0.15, 0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.62, 0, 0.58); haji.grup.scale.setScalar(1.02);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.62, 0, 0.45); pelayan.grup.scale.setScalar(0.96);
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(1.40, 0, -0.15); manajer.grup.scale.setScalar(0.86);
        const kartuAman = kartu(S.grup, ['TIDAK DIPECAT', 'RESTORAN TETAP BUKA'], { w: 3.1, h: 1.08, bg: '#1f6a4a', aksen: '#ffd400', pos: [0, 3.42, 0.15], px: 80 });
        kartuAman.scale.setScalar(0.0001);
        const T = S.saat('tidak saya pecat', 3.6);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.02, 1.8); goyangO(pelayan, lt, 0.025, 2.4);
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.65 + 0.08 * Math.sin(lt * 2.2 + s)); }); // tangan terbuka menenangkan
          haji.kepala.rotation.x = -0.02;
          pelayan.kepala.rotation.x = lerp(0.30, 0.12, smooth(seg(lt, T - 0.6, T + 0.8)));
          pelayan.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.30; });
          manajer.kepala.rotation.x = 0.12; manajer.kepala.position.y = 1.80;
          kartuAman.scale.setScalar(pop(lt, T - 0.8));
        } };
      } },
    // 10 pelayan menangis lega, Pak Haji berkata pelan
    { ...CAHAYA, langit: LANGIT, ucapan: 'Pelayan itu *menangis lega*. Lalu Pak Haji berkata *pelan*.',
      kamera: KAMR(0.2, -0.2),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.68, 0, 0.58);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.55, 0, 0.48); pelayan.grup.scale.setScalar(0.97);
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(1.40, 0, -0.15); manajer.grup.scale.setScalar(0.86);
        const mata = airMata(S.grup, 0.55, 1.78, 0.72);
        const hatiKecil = hati(S.grup, 0.55, 2.62, 0.60, 0.85); hatiKecil.scale.setScalar(0.0001);
        const T = S.saat('pelan', 3.4);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          pelayan.grup.position.y = Math.abs(Math.sin(lt * 5.5)) * 0.02; // bahu terguncang lega
          pelayan.kepala.rotation.x = 0.30;
          pelayan.lengan[0].rotation.z = -2.30; pelayan.lengan[1].rotation.z = 2.30; // tangan menutup wajah lega
          mata.position.y = 1.78 - 0.10 * ((lt * 0.7) % 1);
          mata.scale.setScalar(pop(lt, 0.4));
          hatiKecil.scale.setScalar(0.85 * pop(lt, 0.9));
          const pelan = smooth(seg(lt, T - 0.9, T + 0.3));
          haji.lengan[1].rotation.z = lerp(0.45, 1.05, pelan); // satu tangan terangkat pelan
          haji.lengan[0].rotation.z = -0.30;
          haji.kepala.rotation.x = lerp(0.05, 0.14, pelan);
          manajer.kepala.rotation.x = 0.18; manajer.kepala.position.y = 1.80;
        } };
      } },
    // 11 syarat: setiap Jumat makan gratis 50 orang miskin
    { ...CAHAYA, langit: LANGIT, ucapan: 'Tapi, mulai hari ini, *setiap Jumat*, restoran ini *wajib* memberi *makan gratis* untuk *50 orang miskin*.',
      kamera: KAMR(-0.2, 0.15, 1.45),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.95, -0.95, 0.88); mejaRestoran(S.grup, 1.95, -0.95, 0.88);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.72, 0, 0.58); haji.grup.scale.setScalar(1.0);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.55, 0, 0.45); pelayan.grup.scale.setScalar(0.96);
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(1.42, 0, -0.12); manajer.grup.scale.setScalar(0.86);
        const kartuSyarat = kartu(S.grup, ['SETIAP JUMAT', 'MAKAN GRATIS 50 ORANG'], { w: 3.2, h: 1.12, bg: '#1f6a4a', aksen: '#ffd400', pos: [0, 3.42, 0.15], px: 82 });
        kartuSyarat.scale.setScalar(0.0001);
        const piring = [-0.95, -0.05, 0.85].map((x) => { const p = nasiTelur(S.grup, x, 0.52, 1.05, 0.85); p.scale.setScalar(0.0001); return p; });
        const T1 = S.saat('setiap Jumat', 2.6), T2 = S.saat('makan gratis', 4.6);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.02, 1.8); goyangO(pelayan, lt, 0.02, 2.2);
          haji.lengan[1].rotation.z = 1.25 + 0.07 * Math.sin(lt * 2.4); // menunjuk kartu syarat
          haji.lengan[0].rotation.z = -0.35;
          pelayan.kepala.rotation.x = 0.22; manajer.kepala.rotation.x = 0.22; manajer.kepala.position.y = 1.80;
          pelayan.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.28; });
          kartuSyarat.scale.setScalar(pop(lt, T1 - 0.6));
          piring.forEach((p, i) => { p.scale.setScalar(0.85 * pop(lt, T2 - 0.5 + i * 0.35)); });
        } };
      } },
    // 12 "Kalau tidak, kontrak selesai"
    { ...CAHAYA, langit: LANGIT, ucapan: 'Kalau tidak, *kontrak selesai*.',
      kamera: KAMR(0.15, -0.15),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.9, -0.9, 0.9); mejaRestoran(S.grup, 1.9, -0.9, 0.9);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.85, 0, 0.58);
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(0.95, 0, 0.42); manajer.grup.scale.setScalar(0.95);
        const kontrak = dokumenKontrak(S.grup, 0.02, 2.15, 0.55, 0.95);
        const kartuKontrak = kartu(S.grup, ['KALAU TIDAK', 'KONTRAK SELESAI'], { w: 2.9, h: 1.05, bg: '#7a2e35', aksen: '#ffd400', pos: [0, 3.48, 0.15], px: 78 });
        kartuKontrak.scale.setScalar(0.0001);
        const silang = grup(S.grup, 0.02, 2.15, 0.72);
        for (const r of [0.7, -0.7]) {
          const b = datar(silang, kotak(0.10, 1.25, 0.02), 0xc23b2e, 0, 0, 0, 1.05);
          b.m.rotation.z = r; b.o.rotation.z = r;
        }
        silang.scale.setScalar(0.0001);
        const T = S.saat('kontrak selesai', 1.4);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          haji.lengan[1].rotation.z = 1.15; haji.lengan[0].rotation.z = -0.30;
          manajer.kepala.rotation.x = 0.30; manajer.kepala.position.y = 1.80;
          manajer.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.28; });
          kontrak.grup.rotation.z = 0.03 * Math.sin(lt * 2.4);
          kartuKontrak.scale.setScalar(pop(lt, T - 0.9));
          silang.scale.setScalar(pop(lt, T - 0.2));
        } };
      } },
    // 13 sejak hari itu pelayan menyambut mereka di pintu
    { ...CAHAYA, langit: LANGIT, ucapan: 'Sejak hari itu, pelayan yang dulu *menghina* orang miskin jadi orang pertama yang *menyambut* mereka *di pintu*.',
      kamera: KAMR(-0.15, 0.2, 1.45),
      bangun(S) {
        const set = setRestoran(S, { menu: false });
        pintu(S.grup, 1.02, -1.15);
        mejaRestoran(S.grup, -1.95, -0.95, 0.88);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-1.28, 0, 0.10); haji.grup.scale.setScalar(0.92);
        const tamuA = orang(S.grup, { kulit: KULIT[2], baju: 0x7a8a99, celana: 0x4a4238, rambut: 'rambut', warnaRambut: 0x2b2118, sandal: true, tambalan: true });
        tamuA.grup.position.set(-0.55, 0, 0.55); tamuA.grup.scale.setScalar(0.95);
        const tamuB = orang(S.grup, { kulit: KULIT[1], baju: 0x8a5a7a, celana: 0x4a3a4a, hijab: 0xc23b6e, sandal: true });
        tamuB.grup.position.set(0.22, 0, 0.45); tamuB.grup.scale.setScalar(0.93);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(1.02, 0, 0.30); pelayan.grup.scale.setScalar(0.98);
        const kartuSambut = kartu(S.grup, ['SELAMAT DATANG', 'MAKAN GRATIS'], { w: 2.7, h: 1.0, bg: '#1f6a4a', aksen: '#ffd400', pos: [-0.25, 3.48, 0.15], px: 76 });
        kartuSambut.scale.setScalar(0.0001);
        const piring = nasiTelur(S.grup, -0.35, 0.52, 1.08, 0.9); piring.scale.setScalar(0.0001);
        const T = S.saat('menyambut', 4.2);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7); goyangO(pelayan, lt, 0.025, 2.3);
          const masuk = smooth(seg(lt, T - 1.6, T + 1.2));
          tamuA.grup.position.x = lerp(-0.85, -0.45, masuk);
          tamuB.grup.position.x = lerp(-0.05, 0.30, masuk);
          tamuA.grup.position.y = Math.abs(Math.sin(lt * 5.0)) * 0.025 * (1 - masuk);
          tamuB.grup.position.y = Math.abs(Math.sin(lt * 5.0 + 1.5)) * 0.025 * (1 - masuk);
          tamuA.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.35; });
          tamuB.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.35; });
          pelayan.lengan[0].rotation.z = lerp(-0.4, -1.35, masuk); // tangan menyambut mempersilakan
          pelayan.lengan[1].rotation.z = lerp(0.4, 1.35, masuk);
          pelayan.kepala.rotation.x = 0.14;
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.45; });
          kartuSambut.scale.setScalar(pop(lt, T - 1.0));
          piring.scale.setScalar(0.9 * pop(lt, T - 0.4));
        } };
      } },
    // 14 PENUTUP moral: membalas dengan perubahan (tamat)
    { ...CAHAYA, langit: LANGIT, ucapan: 'Karena *orang baik* tidak membalas hinaan dengan *kehancuran*. Ia membalasnya dengan *perubahan*.',
      kamera: KAMR(0.15, 0.0, 1.5),
      bangun(S) {
        const set = setRestoran(S);
        mejaRestoran(S.grup, -1.95, -0.95, 0.88); mejaRestoran(S.grup, 1.95, -0.95, 0.88);
        const haji = orang(S.grup, PAK_HAJI); haji.grup.position.set(-0.30, 0, 0.58); haji.grup.scale.setScalar(1.04);
        const pelayan = orang(S.grup, PELAYAN); pelayan.grup.position.set(0.78, 0, 0.40); pelayan.grup.scale.setScalar(0.96);
        pelayan.grup.rotation.x = 0.30; // membungkuk hormat
        const manajer = orang(S.grup, MANAJER); manajer.grup.position.set(1.52, 0, -0.10); manajer.grup.scale.setScalar(0.84);
        manajer.grup.rotation.x = 0.34;
        const tamuB = orang(S.grup, { kulit: KULIT[1], baju: 0x8a5a7a, celana: 0x4a3a4a, hijab: 0xc23b6e, sandal: true });
        tamuB.grup.position.set(-1.32, 0, 0.15); tamuB.grup.scale.setScalar(0.90);
        const berkas = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.4),
          basic(0xffe9b0, { transparent: true, opacity: 0.14, depthWrite: false }));
        berkas.position.set(-0.30, 2.6, -0.5); berkas.rotation.z = 0.12; S.grup.add(berkas);
        const hatiBesar = hati(S.grup, -0.30, 2.78, 0.65, 1.15); hatiBesar.scale.setScalar(0.0001);
        const kartuAkhir = kartu(S.grup, ['MEMBALAS DENGAN PERUBAHAN', '— TAMAT —'],
          { w: 3.2, h: 1.15, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.62, 0.15], px: 72 });
        kartuAkhir.scale.setScalar(0.0001);
        const T = S.saat('perubahan', 5.2);
        return { aksi(lt) {
          hidupRestoran(set, lt); goyangO(haji, lt, 0.018, 1.7);
          haji.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.60; });
          haji.kepala.rotation.x = -0.03;
          pelayan.kepala.rotation.x = 0.35; manajer.kepala.rotation.x = 0.35; manajer.kepala.position.y = 1.80;
          tamuB.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.45; });
          berkas.material.opacity = 0.11 + 0.05 * smooth(seg(lt, T - 1.6, T)) + 0.02 * Math.sin(lt * 2.6);
          hatiBesar.scale.setScalar(1.15 * pop(lt, T - 1.8));
          hatiBesar.position.y = 2.78 + 0.04 * Math.sin(lt * 2.6);
          const popAkhir = backOut(clamp((lt - T + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, popAkhir));
          kartuAkhir.rotation.z = 0.015 * Math.sin(lt * 1.8) * clamp(popAkhir);
        } };
      } },
  ],
});
