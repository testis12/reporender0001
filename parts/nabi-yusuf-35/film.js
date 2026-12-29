// Nabi Yusuf Part 35 — Ya'kub berduka, Bunyamin ditahan (diorama cutout, faceless glowing silhouettes).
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

// ---------- Part 35: Ya'kub berduka, Bunyamin ditahan ----------
const YAKUB = { jubah: 0xe3d3ae, aksen: 0x8a6a45, penutup: 'turban', warnaPenutup: 0x7a93a8, glow: 0xf2ead8 };
const TERTUA = { jubah: 0x5a3a2e, aksen: EMAS_TERANG, penutup: 'turban', warnaPenutup: 0x9e3b32, glow: 0xe8d0ac };
// Ya'kub: tongkat + pita cahaya pucat tipis di area mata (mata memutih, lembut tanpa wajah detail) + tetes air mata cahaya
function yakub(parent, { pitaMata = 0.55 } = {}) {
  const t = tokoh(parent, YAKUB);
  const tongkat = grup(t.grup, 0.52, 0, 0.06);
  datar(tongkat, kotak(0.055, 1.55, 0.03), 0x7a5232, 0, 0.78, 0, 1.25);
  datar(tongkat, new THREE.CircleGeometry(0.09, 14), 0x8a6a45, 0, 1.58, 0, 1.15);
  const pita = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.085),
    basic(0xf6f1e2, { transparent: true, opacity: pitaMata, depthWrite: false }));
  pita.position.set(0, 0.03, 0.045); t.kepala.add(pita);
  const tetes = [-1, 1].map((s) => {
    const d = datar(t.kepala, bentuk([[0, 0.09], [0.055, -0.05], [0, -0.11], [-0.055, -0.05]]), 0xbfe3f2, s * 0.17, -0.16, 0.05, 1.0);
    return { d, s };
  });
  return { ...t, pita, tetes };
}
function airMata(y, lt, kuat = 1) {
  y.tetes.forEach(({ d, s }, i) => {
    const cyc = ((lt * 0.55 + i * 0.5) % 1);
    d.m.position.y = -0.14 - cyc * 0.42; d.o.position.y = d.m.position.y;
    const op = kuat * (1 - cyc);
    d.m.material.transparent = true; d.m.material.opacity = op;
    d.o.material.transparent = true; d.o.material.opacity = op * 0.35;
  });
}
// tenda Kanaan + perapian kecil
function setKanaan(S) {
  const set = setLadang(S, {});
  const tenda = grup(S.grup, -1.85, 0, -1.55);
  const atap = datar(tenda, bentuk([[-1.15, 0], [1.15, 0], [0, 1.35]]), 0xd9c49a, 0, 0.55, 0, 1.03);
  datar(tenda, bentuk([[-0.34, 0], [0.34, 0], [0, 0.78]]), 0x5b4632, 0, 0.55, 0.02, 1.05);
  datar(tenda, kotak(2.35, 0.12, 0.03), 0x9e3b32, 0, 0.62, 0.015, 1.03);
  mesh(tenda, kotak(0.07, 1.0, 0.07), M(0x7a5232), [0, 1.95, 0]);
  const bendera = datar(tenda, bentuk([[0, 0], [0.5, -0.13], [0, -0.27]]), 0x2e7d78, 0.02, 2.42, 0, 1.05);
  const api = obor(S.grup, 1.95, 0.55, -1.2);
  mesh(S.grup, new THREE.CylinderGeometry(0.30, 0.38, 0.22, 12), M(0x8a7452), [1.95, 0.11, -1.2]);
  return { ...set, bendera, obors: [api] };
}
// berkas cahaya emas dari atas (Allah hanya cahaya)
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

export default film({
  tema: { tanda: '', vinyet: 0.12 },
  adegan: [
    // 1 · HOOK: ayah menangis bertahun-tahun, matanya memutih
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Seorang ayah *menangis bertahun-tahun* sampai *matanya memutih* karena kehilangan anaknya.',
      kamera: KAM(-0.7, 0.35, 2.05, 1.92, 6.2, 5.2, 1.5),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.15 }); y.grup.position.set(-0.55, 0, 0.55); y.grup.scale.setScalar(1.12);
        const bayangYusuf = tokoh(S.grup, YUSUF); bayangYusuf.grup.position.set(1.35, 0, -0.55); bayangYusuf.grup.scale.setScalar(0.92);
        const bayangBunyamin = tokoh(S.grup, BUNYAMIN); bayangBunyamin.grup.position.set(2.05, 0, -0.35); bayangBunyamin.grup.scale.setScalar(0.82);
        const selubung = redup(S.grup, 0.05);
        const T_PUTIH = S.saat('matanya memutih', 2.8);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const sedih = smooth(seg(lt, 0.3, 2.2));
          y.kepala.rotation.x = lerp(0.08, 0.34, sedih);
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.35, 0.62, sedih); });
          goyang(y, lt, 0.028, 1.7);
          airMata(y, lt, 0.25 + 0.75 * sedih);
          y.pita.material.opacity = lerp(0.15, 0.85, smooth(seg(lt, T_PUTIH - 0.4, T_PUTIH + 0.8)));
          selubung.material.opacity = lerp(0.05, 0.17, sedih);
          const pudar = 0.55 + 0.25 * Math.sin(lt * 1.6);
          bayangYusuf.grup.position.y = 0.03 * Math.sin(lt * 1.8);
          bayangBunyamin.grup.position.y = 0.03 * Math.sin(lt * 1.8 + 1.4);
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.035 * Math.sin(lt * 1.6 + i * 2); });
        } };
      } },
    // 2 · BUNYAMIN DITAHAN di Mesir (jeruji lembut)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: '*Bunyamin ditahan* di Mesir.',
      kamera: KAM(0.7, 0.15, 2.0, 1.9, 6.1, 5.3, 1.5),
      bangun(S) {
        const set = setPenjara(S);
        const bunyamin = tokoh(S.grup, BUNYAMIN); bunyamin.grup.position.set(1.55, 0, -0.15); bunyamin.grup.scale.setScalar(1.04);
        const petugas = tokoh(S.grup, PETUGAS); petugas.grup.position.set(-1.35, 0, 0.65); petugas.grup.scale.setScalar(1.0);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          bunyamin.kepala.rotation.x = 0.26 + 0.04 * Math.sin(lt * 2.0);
          bunyamin.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.55 + 0.07 * Math.sin(lt * 2.3 + s)); });
          goyang(bunyamin, lt, 0.03, 1.9);
          petugas.lengan[1].rotation.z = 1.15 + 0.08 * Math.sin(lt * 3.0);
          petugas.lengan[0].rotation.z = -0.5;
          goyang(petugas, lt, 0.04, 2.4);
          set.cahaya.material.opacity = 0.13 + 0.05 * Math.sin(lt * 1.8);
        } };
      } },
    // 3 · MEMOHON: wahai pejabat, ayah sangat tua, ambillah salah satu dari kami
    { ...CAHAYA, langit: LANGIT, ucapan: 'Saudara-saudaranya *memohon* kepada Yusuf, *Wahai pejabat*, dia punya ayah yang sudah *sangat tua*. *Ambillah salah satu* dari kami sebagai gantinya.',
      kamera: KAM(-0.9, 0.75, 2.1, 1.95, 6.4, 5.6, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const yusuf = yusufPejabat(S.grup); yusuf.grup.position.set(0, 0.42, -0.95); yusuf.grup.scale.setScalar(1.08);
        const saudara = saudaraRow(S.grup, 4, -0.30, 0.75, 0.94, 1.18);
        const bunyamin = tokoh(S.grup, BUNYAMIN); bunyamin.grup.position.set(2.05, -0.18, 0.35); bunyamin.grup.scale.setScalar(0.9);
        const T_AMBIL = S.saat('Ambillah salah satu', 5.8);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          goyang(yusuf, lt, 0.03, 1.9);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.55; });
          const mohon = smooth(seg(lt, 0.4, 1.6));
          const tawar = smooth(seg(lt, T_AMBIL - 0.4, T_AMBIL + 0.7));
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = 0.34 * mohon + 0.05 * Math.sin(lt * 2.4 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 1.55, Math.max(mohon, tawar)) + 0.06 * Math.sin(lt * 3.0 + i + s); });
            t.grup.position.y = -0.30 + 0.025 * Math.abs(Math.sin(lt * 3.2 + i * 1.1)) * tawar;
          });
          bunyamin.kepala.rotation.x = 0.24;
          goyang(bunyamin, lt, 0.03, 2.0);
        } };
      } },
    // 4 · YUSUF MENOLAK: berlindung kepada Allah (cahaya emas atas)
    { ...CAHAYA, langit: LANGIT, ucapan: 'Yusuf *menolak*. Kami *berlindung kepada Allah* dari menahan orang selain yang ditemukan barang kami padanya.',
      kamera: KAM(0.8, -0.55, 2.05, 1.92, 6.2, 5.3, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, 0, 1.7, 0.10);
        const yusuf = yusufPejabat(S.grup); yusuf.grup.position.set(0, 0.30, -0.55); yusuf.grup.scale.setScalar(1.12);
        const saudara = saudaraRow(S.grup, 3, -0.22, 0.85, 0.92, 1.35);
        const bunyamin = tokoh(S.grup, BUNYAMIN); bunyamin.grup.position.set(1.95, -0.1, 0.45); bunyamin.grup.scale.setScalar(0.92);
        const T_BERLINDUNG = S.saat('berlindung kepada Allah', 1.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const tolak = smooth(seg(lt, 0.15, 0.8));
          yusuf.lengan[1].rotation.z = lerp(0.5, 1.65, tolak);   // telapak menolak tegas
          yusuf.lengan[0].rotation.z = lerp(-0.5, -1.05, tolak);
          yusuf.kepala.rotation.z = 0.10 * Math.sin(lt * 3.6) * (1 - smooth(seg(lt, 1.2, 2.2)));
          goyang(yusuf, lt, 0.025, 1.9);
          berkas.material.opacity = lerp(0.10, 0.26, smooth(seg(lt, T_BERLINDUNG - 0.4, T_BERLINDUNG + 0.9))) + 0.03 * Math.sin(lt * 2.0);
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = 0.30 + 0.04 * Math.sin(lt * 2.2 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(1.35, 0.45, tolak); });
          });
          bunyamin.kepala.rotation.x = 0.20;
          goyang(bunyamin, lt, 0.03, 2.0);
        } };
      } },
    // 5 · SAUDARA TERTUA: sumpah ayah, tidak akan meninggalkan negeri ini
    { ...CAHAYA, langit: LANGIT, ucapan: 'Saudara tertua berkata, Ayah sudah mengambil *sumpah* dari kita. Aku *tidak akan meninggalkan* negeri ini sampai ayah mengizinkanku atau Allah memberi keputusan untukku.',
      kamera: KAM(-0.85, 0.6, 2.08, 1.95, 6.3, 5.5, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const berkas = berkasEmas(S.grup, -0.35, 1.3, 0.08);
        const tertua = tokoh(S.grup, TERTUA); tertua.grup.position.set(-0.55, 0, 0.65); tertua.grup.scale.setScalar(1.10);
        datar(tertua.grup, kotak(0.78, 0.13, 0.03), EMAS_TERANG, 0, 1.24, 0.03, 1.04); // kerah pembeda
        const saudara = saudaraRow(S.grup, 3, 0, 0.05, 0.90, 1.25);
        saudara.forEach((t) => { t.grup.position.x += 1.15; });
        const yusuf = yusufPejabat(S.grup); yusuf.grup.position.set(-1.95, 0.25, -0.75); yusuf.grup.scale.setScalar(0.98);
        const T_TIDAK = S.saat('tidak akan meninggalkan', 4.4);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const sumpah = smooth(seg(lt, 1.2, 2.2));
          tertua.lengan[1].rotation.z = lerp(0.5, 2.55, sumpah);  // tangan terangkat bersumpah
          tertua.lengan[0].rotation.z = -0.75;
          tertua.kepala.rotation.x = lerp(0.18, -0.06, sumpah);
          goyang(tertua, lt, 0.03, 2.0);
          berkas.material.opacity = lerp(0.08, 0.22, smooth(seg(lt, T_TIDAK, T_TIDAK + 1.2))) + 0.03 * Math.sin(lt * 1.9);
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = 0.22 + 0.04 * Math.sin(lt * 2.3 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.55; });
            goyang(t, lt + i, 0.03, 2.0);
          });
          goyang(yusuf, lt, 0.025, 1.8);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.5; });
        } };
      } },
    // 6 · PULANG KE KANAAN tanpa Bunyamin & tertua (unta utuh dalam frame)
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Saudara yang lain pulang ke *Kanaan* tanpa Bunyamin dan tanpa saudara tertua.',
      kamera: KAM(0.95, -0.7, 2.12, 2.0, 6.6, 5.9, 1.5),
      bangun(S) {
        const set = setKanaan(S);
        const u1 = unta(S.grup); u1.grup.position.set(-1.35, 0, -0.35); u1.grup.scale.setScalar(0.82);
        const saudara = saudaraRow(S.grup, 3, 0, 0.65, 0.94, 1.2);
        saudara.forEach((t) => { t.grup.position.x += 0.85; });
        kartu(S.grup, ['KANAAN'], { w: 1.7, h: 0.52, bg: '#2e7d78', pos: [0.9, 3.45, -1.7], px: 62 });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const tiba = easeOut(seg(lt, 0.1, 2.0));
          u1.grup.position.x = lerp(-2.15, -1.35, tiba);
          u1.grup.position.y = 0.03 * Math.abs(Math.sin(lt * 3.4)) * (1 - tiba * 0.6);
          u1.kaki.forEach((k, i) => { k.rotation.z = 0.20 * Math.sin(lt * 3.4 + (i % 2) * Math.PI) * (1 - tiba * 0.7); });
          u1.kepala.rotation.z = 0.07 * Math.sin(lt * 2.2);
          u1.ekor.rotation.z = 0.3 * Math.sin(lt * 4.0);
          saudara.forEach((t, i) => {
            t.grup.position.y = 0.035 * Math.abs(Math.sin(lt * 6 + i * 1.3)) * (1 - tiba);
            t.kepala.rotation.x = 0.24 * tiba;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.42; });
            goyang(t, lt + i * 0.7, 0.032, 2.0);
          });
          set.bendera.m.rotation.z = 0.06 * Math.sin(lt * 2.6); set.bendera.o.rotation.z = set.bendera.m.rotation.z;
          set.kurmas.forEach((k, i) => { k.rotation.z = 0.04 * Math.sin(lt * 1.7 + i * 2); });
        } };
      } },
    // 7 · AYAH, ANAKMU MENCURI
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Mereka berkata, Ayah, *anakmu mencuri*. Kami hanya menyaksikan apa yang kami ketahui.',
      kamera: KAM(-0.8, 0.65, 2.05, 1.92, 6.2, 5.4, 1.5),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.7 }); y.grup.position.set(-1.35, 0, 0.55); y.grup.scale.setScalar(1.08);
        const saudara = saudaraRow(S.grup, 3, 0, 0.6, 0.94, 1.2);
        saudara.forEach((t) => { t.grup.position.x += 0.95; });
        const k = karung(S.grup, { terbuka: true, skala: 0.95 }); k.grup.position.set(0.15, 0, 1.05);
        const T_MENCURI = S.saat('anakmu mencuri', 1.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const kaget = backOut(clamp((lt - T_MENCURI + 0.3) / 0.5));
          y.grup.position.y = 0.07 * Math.max(0, kaget) * (lt < T_MENCURI + 0.8 ? 1 : 0.25);
          y.kepala.rotation.x = lerp(0.14, 0.36, clamp(kaget));
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 0.95, clamp(kaget)); });
          airMata(y, lt, 0.35 + 0.65 * clamp(kaget));
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = 0.30 + 0.04 * Math.sin(lt * 2.4 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.85 + 0.09 * Math.sin(lt * 3.2 + i + s)); });
            goyang(t, lt + i, 0.03, 2.0);
          });
        } };
      } },
    // 8 · YA'KUB MENJAWAB: diri kalianlah yang membujuk kalian
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Ya'kub menjawab seperti dulu. Sebenarnya, *diri kalianlah* yang membujuk kalian.",
      kamera: KAM(0.75, -0.5, 2.05, 1.92, 6.2, 5.3, 1.52),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.75 }); y.grup.position.set(0, 0, 0.45); y.grup.scale.setScalar(1.12);
        const saudara = saudaraRow(S.grup, 4, 0, 0.8, 0.92, 1.22);
        const T_DIRI = S.saat('diri kalianlah', 2.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const tegas = smooth(seg(lt, T_DIRI - 0.5, T_DIRI + 0.6));
          y.lengan[1].rotation.z = lerp(0.55, 1.5, tegas);
          y.lengan[0].rotation.z = -0.6;
          y.kepala.rotation.x = lerp(0.30, 0.10, tegas);
          y.kepala.rotation.z = 0.07 * Math.sin(lt * 3.2) * tegas;
          airMata(y, lt, 0.55);
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = lerp(0.18, 0.38, tegas) + 0.03 * Math.sin(lt * 2.2 + i);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.4; });
            goyang(t, lt + i, 0.028, 1.9);
          });
        } };
      } },
    // 9 · KESABARAN YANG BAIK + mudah-mudahan Allah mengembalikan mereka semua
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Maka *kesabaran yang baik* itulah pilihanku. Mudah-mudahan Allah *mengembalikan mereka semua* kepadaku.',
      kamera: KAM(-0.65, 0.45, 2.05, 1.95, 6.2, 5.4, 1.55),
      bangun(S) {
        const set = setKanaan(S);
        const berkas = berkasEmas(S.grup, -0.7, 1.4, 0.10);
        const y = yakub(S.grup, { pitaMata: 0.7 }); y.grup.position.set(-0.75, 0, 0.55); y.grup.scale.setScalar(1.10);
        const panel = panelMimpi(S.grup, { w: 2.35, h: 1.65, pos: [1.05, 2.85, -1.35] });
        const py = tokoh(panel, YUSUF); py.grup.position.set(-0.62, -0.78, 0.08); py.grup.scale.setScalar(0.52);
        const pb = tokoh(panel, BUNYAMIN); pb.grup.position.set(0.05, -0.78, 0.08); pb.grup.scale.setScalar(0.52);
        const pt = tokoh(panel, TERTUA); pt.grup.position.set(0.70, -0.78, 0.08); pt.grup.scale.setScalar(0.52);
        panel.scale.setScalar(0.0001);
        const T_KEMBALI = S.saat('mengembalikan mereka semua', 3.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const doa = smooth(seg(lt, 0.5, 1.8));
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 1.85, doa); });
          y.kepala.rotation.x = lerp(0.30, -0.10, doa);
          airMata(y, lt, 0.7 * (1 - doa * 0.5));
          berkas.material.opacity = lerp(0.10, 0.28, doa) + 0.03 * Math.sin(lt * 1.9);
          const pop = backOut(clamp((lt - T_KEMBALI + 0.7) / 0.55));
          panel.scale.setScalar(Math.max(0.0001, pop));
          panel.position.y = 2.85 + 0.04 * Math.sin(lt * 1.25);
          [py, pb, pt].forEach((t, i) => goyang(t, lt + i, 0.045, 2.2));
        } };
      } },
    // 10 · BERPALING: aduhai duka citaku terhadap Yusuf
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Ya'kub berpaling dan berkata, *Aduhai duka citaku* terhadap Yusuf.",
      kamera: KAM(0.7, -0.45, 2.02, 1.9, 6.1, 5.2, 1.5),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.8 }); y.grup.position.set(0.15, 0, 0.55); y.grup.scale.setScalar(1.12);
        const saudara = saudaraRow(S.grup, 3, 0, -0.35, 0.88, 1.35);
        saudara.forEach((t) => { t.grup.position.x += 1.55; });
        const selubung = redup(S.grup, 0.06);
        const T_ADUHAI = S.saat('Aduhai duka citaku', 1.9);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const paling = smooth(seg(lt, 0.25, 1.5));
          y.grup.rotation.y = lerp(0, -0.85, paling);      // berpaling menyamping
          y.kepala.rotation.x = lerp(0.12, 0.38, paling);
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 0.85, paling); });
          airMata(y, lt, 0.4 + 0.6 * smooth(seg(lt, T_ADUHAI - 0.4, T_ADUHAI + 0.8)));
          selubung.material.opacity = lerp(0.06, 0.18, paling);
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = 0.28;
            goyang(t, lt + i, 0.028, 1.9);
          });
        } };
      } },
    // 11 · MATANYA MEMUTIH, menahan amarah dalam diam (dekat, redup)
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: '*Matanya memutih* karena kesedihan dan ia *menahan amarahnya* dalam diam.',
      kamera: KAM(-0.55, 0.3, 2.0, 1.9, 5.9, 4.9, 1.52),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.25 }); y.grup.position.set(-0.25, 0, 0.65); y.grup.scale.setScalar(1.22);
        const saudara = saudaraRow(S.grup, 2, 0, -0.45, 0.86, 1.5);
        saudara.forEach((t) => { t.grup.position.x += 1.7; });
        const selubung = redup(S.grup, 0.10);
        const T_AMARAH = S.saat('menahan amarahnya', 2.5);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const putih = smooth(seg(lt, 0.1, 1.6));
          y.pita.material.opacity = lerp(0.25, 0.95, putih);
          y.kepala.rotation.x = lerp(0.18, 0.40, putih);
          const tahan = smooth(seg(lt, T_AMARAH - 0.5, T_AMARAH + 0.7));
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.05, tahan); }); // tangan ke dada menahan
          y.grup.position.y = 0.012 * Math.sin(lt * 7.5) * tahan;  // gemetar halus ditahan
          airMata(y, lt, 0.85);
          selubung.material.opacity = lerp(0.10, 0.22, putih);
          saudara.forEach((t, i) => { t.kepala.rotation.x = 0.3; goyang(t, lt + i, 0.025, 1.8); });
        } };
      } },
    // 12 · ANAK-ANAKNYA: demi Allah, Ayah terus mengingat Yusuf
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: 'Anak-anaknya berkata, *Demi Allah*, Ayah terus mengingat Yusuf sampai Ayah sakit atau binasa.',
      kamera: KAM(0.85, -0.65, 2.08, 1.95, 6.3, 5.6, 1.52),
      bangun(S) {
        const set = setKanaan(S);
        const y = yakub(S.grup, { pitaMata: 0.85 }); y.grup.position.set(-1.55, 0, 0.15); y.grup.scale.setScalar(1.06);
        const saudara = saudaraRow(S.grup, 4, 0, 0.75, 0.94, 1.16);
        saudara.forEach((t) => { t.grup.position.x += 0.55; });
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          y.kepala.rotation.x = 0.34 + 0.03 * Math.sin(lt * 1.9);
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.5; });
          airMata(y, lt, 0.6);
          goyang(y, lt, 0.026, 1.7);
          saudara.forEach((t, i) => {
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (1.05 + 0.13 * Math.sin(lt * 3.6 + i * 1.2 + s)); });
            t.kepala.rotation.z = 0.09 * Math.sin(lt * 3.8 + i);
            t.grup.position.y = 0.02 * Math.abs(Math.sin(lt * 4.2 + i));
          });
        } };
      } },
    // 13 · MENGADUKAN KEPADA ALLAH (doa, cahaya emas dari atas)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: "Ya'kub menjawab, Sesungguhnya, aku hanya *mengadukan* kesusahan dan kesedihanku *kepada Allah*.",
      kamera: KAM(-0.6, 0.4, 2.05, 1.95, 6.1, 5.2, 1.55),
      bangun(S) {
        const set = setKanaan(S);
        const berkas = berkasEmas(S.grup, 0, 1.9, 0.12);
        const y = yakub(S.grup, { pitaMata: 0.8 }); y.grup.position.set(0, 0, 0.55); y.grup.scale.setScalar(1.14);
        const saudara = saudaraRow(S.grup, 3, 0, -0.55, 0.86, 1.45);
        const T_ALLAH = S.saat('kepada Allah', 4.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const doa = smooth(seg(lt, 1.4, 3.0));
          y.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.5, 2.15, doa); }); // tangan terangkat berdoa
          y.kepala.rotation.x = lerp(0.32, -0.14, doa);
          airMata(y, lt, 0.8 * (1 - doa * 0.55));
          berkas.material.opacity = lerp(0.12, 0.34, smooth(seg(lt, T_ALLAH - 1.6, T_ALLAH + 0.6))) + 0.035 * Math.sin(lt * 1.8);
          saudara.forEach((t, i) => {
            t.kepala.rotation.x = lerp(0.15, 0.34, doa);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.4, 1.15, doa); });
            goyang(t, lt + i, 0.026, 1.8);
          });
        } };
      } },
    // 14 · PERGILAH, carilah kabar... jangan berputus asa dari rahmat Allah
    { ...CAHAYA, langit: LANGIT_LADANG, ucapan: "Lalu Ya'kub menyuruh mereka *kembali ke Mesir*. Pergilah, carilah kabar tentang Yusuf dan saudaranya. *Jangan berputus asa* dari rahmat Allah.",
      kamera: KAM(-0.9, 0.8, 2.1, 1.98, 6.5, 5.8, 1.52),
      bangun(S) {
        const set = setKanaan(S);
        const berkas = berkasEmas(S.grup, -1.35, 1.25, 0.14);
        const y = yakub(S.grup, { pitaMata: 0.8 }); y.grup.position.set(-1.45, 0, 0.55); y.grup.scale.setScalar(1.08);
        const u1 = unta(S.grup); u1.grup.position.set(1.35, 0, -0.45); u1.grup.scale.setScalar(0.80);
        const saudara = saudaraRow(S.grup, 3, 0, 0.7, 0.94, 1.18);
        saudara.forEach((t) => { t.grup.position.x += 0.55; });
        kartu(S.grup, ['KE MESIR'], { w: 1.65, h: 0.52, bg: '#274156', pos: [1.35, 3.4, -1.7], px: 60 });
        const T_PERGI = S.saat('Pergilah', 2.2);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const perintah = smooth(seg(lt, T_PERGI - 0.6, T_PERGI + 0.5));
          y.lengan[1].rotation.z = lerp(0.55, 1.75, perintah);   // menunjuk arah Mesir
          y.lengan[0].rotation.z = -0.6;
          y.kepala.rotation.x = lerp(0.30, 0.08, perintah);
          airMata(y, lt, 0.45);
          berkas.material.opacity = 0.14 + 0.05 * Math.sin(lt * 1.9);
          const siap = smooth(seg(lt, T_PERGI + 0.4, T_PERGI + 2.2));
          saudara.forEach((t, i) => {
            t.grup.position.x += 0; // posisi dasar tetap; gerak lewat goyang/langkah
            t.grup.position.y = 0.04 * Math.abs(Math.sin(lt * 6.2 + i * 1.3)) * siap;
            t.kepala.rotation.x = lerp(0.28, 0.06, siap);
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 0.95, siap); });
            goyang(t, lt + i, 0.035, 2.2);
          });
          u1.kaki.forEach((k, i) => { k.rotation.z = 0.18 * Math.sin(lt * 3.6 + (i % 2) * Math.PI) * siap; });
          u1.kepala.rotation.z = 0.07 * Math.sin(lt * 2.3);
          u1.ekor.rotation.z = 0.3 * Math.sin(lt * 4.1);
          set.bendera.m.rotation.z = 0.06 * Math.sin(lt * 2.6); set.bendera.o.rotation.z = set.bendera.m.rotation.z;
        } };
      } },
    // 15 · KEMBALI KETIGA KALINYA — Yusuf akan membuka jati dirinya (cahaya membesar, belum dibocorkan)
    { ...CAHAYA, langit: LANGIT, ucapan: 'Mereka pun kembali ke Mesir untuk *ketiga kalinya*. Dan kali ini, Yusuf akan *membuka jati dirinya*.',
      kamera: KAM(0.9, -0.5, 2.08, 1.95, 6.3, 5.4, 1.55),
      bangun(S) {
        const set = setIstana(S);
        const yusuf = yusufPejabat(S.grup); yusuf.grup.position.set(-1.15, 0.28, -0.45); yusuf.grup.scale.setScalar(1.10);
        const cahaya = new THREE.Mesh(new THREE.CircleGeometry(1.35, 36),
          basic(0xffe9b0, { transparent: true, opacity: 0.16, depthWrite: false }));
        cahaya.position.set(-1.15, 1.8, -0.95); cahaya.scale.set(1.2, 1.15, 1); S.grup.add(cahaya);
        const saudara = saudaraRow(S.grup, 4, -0.18, 0.75, 0.92, 1.12);
        saudara.forEach((t) => { t.grup.position.x += 0.95; });
        const bunyamin = tokoh(S.grup, BUNYAMIN); bunyamin.grup.position.set(2.1, -0.05, 0.3); bunyamin.grup.scale.setScalar(0.9);
        const T_JATI = S.saat('membuka jati dirinya', 4.6);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          const masuk = easeOut(seg(lt, 0.1, 2.0));
          saudara.forEach((t, i) => {
            t.grup.position.y = -0.18 + 0.035 * Math.abs(Math.sin(lt * 6 + i * 1.2)) * (1 - masuk);
            t.kepala.rotation.x = 0.30 * masuk;
            t.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.45, 1.25, masuk); });
            goyang(t, lt + i, 0.032, 2.1);
          });
          const buka = smooth(seg(lt, T_JATI - 0.7, T_JATI + 1.0));
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * lerp(0.55, 1.45, buka); });
          yusuf.kepala.rotation.x = lerp(0.05, -0.08, buka);
          goyang(yusuf, lt, 0.028, 1.9);
          cahaya.material.opacity = lerp(0.16, 0.42, buka) + 0.04 * Math.sin(lt * 2.6);
          cahaya.scale.set(1.2 + 0.35 * buka, 1.15 + 0.3 * buka, 1);
          bunyamin.kepala.rotation.x = lerp(0.22, 0.02, buka);
          goyang(bunyamin, lt, 0.032, 2.1);
        } };
      } },
    // 16 · PENUTUP: kartu LANJUT PART 36 (teks saja, tanpa logo/CTA)
    { ...CAHAYA_MALAM, langit: LANGIT_MALAM, ucapan: 'Lanjut *part 36*.',
      kamera: KAM(-0.5, 0.0, 2.05, 1.95, 6.1, 5.2, 1.65),
      bangun(S) {
        const set = setIstana(S, { malam: true });
        const yusuf = yusufPejabat(S.grup); yusuf.grup.position.set(-0.85, 0, 0.35); yusuf.grup.scale.setScalar(1.08);
        const bunyamin = tokoh(S.grup, BUNYAMIN); bunyamin.grup.position.set(0.55, 0, 0.45); bunyamin.grup.scale.setScalar(1.02);
        const tertua = tokoh(S.grup, TERTUA); tertua.grup.position.set(1.75, 0, 0.55); tertua.grup.scale.setScalar(0.98);
        const kartuAkhir = kartu(S.grup, ['LANJUT PART 36', 'YUSUF MEMBUKA JATI DIRI?'],
          { w: 3.35, h: 1.25, bg: '#1d2a4d', aksen: '#ffd400', pos: [0, 3.35, -1.85], px: 90 });
        kartuAkhir.scale.setScalar(0.0001);
        const T_LANJUT = S.saat('part 36', 0.7);
        return { aksi(lt) {
          hidupkanObor(set.obors, lt);
          goyang(yusuf, lt, 0.03, 1.9);
          yusuf.lengan.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * (0.95 + 0.07 * Math.sin(lt * 2.3 + s)); });
          goyang(bunyamin, lt, 0.035, 2.1);
          bunyamin.kepala.rotation.x = 0.12;
          tertua.kepala.rotation.x = 0.30;
          goyang(tertua, lt, 0.03, 2.0);
          const pop = backOut(clamp((lt - T_LANJUT + 0.45) / 0.5));
          kartuAkhir.scale.setScalar(Math.max(0.0001, pop));
          kartuAkhir.rotation.z = 0.02 * Math.sin(lt * 1.8) * clamp(pop);
        } };
      } },
  ],
});
