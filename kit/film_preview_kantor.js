// PREVIEW TES GAYA: diorama kantor 2.5D paper-cutout (karakter 2D outline tebal di set kantor 3D low-poly).
// Karakter, teks, dan angka di sini ORIGINAL (bukan salinan video referensi mana pun).
// Mesin: Mode Dunia (dunia.js) — subtitle per kata, kamera, dan akumulasi sub-frame dikerjakan mesin.
// Taruh file ini DI DALAM folder kit (sebelah dunia.js/props.js/render.mjs), lalu render dari folder itu.
// Semua gerak = fungsi waktu lt (detik sejak awal adegan). Tanpa Math.random(), tanpa Date.now().
// Tanpa jadwal VO: waktu kata dibagi otomatis dari `ucapan` + `durasi` (cukup untuk tes gaya; VO asli menyusul).
import { film, THREE, clamp, lerp, seg, smooth, easeOut, backOut, spring, hash } from './dunia.js';
import { M, mesh } from './props.js';

// ---------- bahan dasar ----------
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const HITAM = 0x1c1a17;
const grup = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent && parent.add(g); return g; };
const kotak = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// tekstur kanvas: teks terbaca di banner/poster/monitor/dokumen (digambar saat render, di mesin render)
function tekstur(w, h, gambar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const FONT = (px, berat = 800) => `${berat} ${px}px Montserrat, Inter, sans-serif`;
function bidangTekstur(parent, w, h, tex, pos, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.set(...pos); m.rotation.set(...rot); parent.add(m); return m;
}

// ---------- karakter cutout ----------
// Bentuk datar menghadap kamera (+z), outline = salinan hitam sedikit lebih besar di belakang tiap bagian.
// Tinggi total ~1,78 m, kepala besar (r 0,34). Kembalikan bagian yang bisa digerakkan + ganti ekspresi.
function bentukDatar(parent, geo, warna, x, y, z, skalaOutline = 1.09) {
  const o = new THREE.Mesh(geo, basic(HITAM)); o.position.set(x, y, z - 0.012); o.scale.setScalar(skalaOutline); parent.add(o);
  const m = new THREE.Mesh(geo, basic(warna)); m.position.set(x, y, z); m.castShadow = true; parent.add(m);
  return m;
}
function karakter(parent, { kulit = 0xf2c49b, rambut = 0x2b2118, baju = 0xe8a13a, celana = 0x5b4632, kacamata = false, jas = false, dasi = 0xc23b2e } = {}) {
  const g = grup(parent);
  // bayangan alas (blob) supaya karakter "menempel" di lantai diorama
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), basic(0x000000, { transparent: true, opacity: 0.18 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.set(1, 0.45, 1); g.add(blob);
  // kaki stik + sepatu
  for (const s of [-1, 1]) {
    bentukDatar(g, kotak(0.09, 0.58, 0.03), celana, s * 0.13, 0.33, 0, 1.35);
    bentukDatar(g, kotak(0.24, 0.09, 0.04), HITAM, s * 0.15, 0.045, 0.01, 1.0);
  }
  // badan trapesium (bahu lebar, pinggang sempit)
  const badan = new THREE.Shape();
  badan.moveTo(-0.30, 0); badan.lineTo(0.30, 0); badan.lineTo(0.24, -0.62); badan.lineTo(-0.24, -0.62); badan.closePath();
  bentukDatar(g, new THREE.ShapeGeometry(badan), baju, 0, 1.24, 0, 1.07);
  if (jas) { // kemeja putih segitiga + kerah + simpul dasi + dasi meruncing berujung lancip
    // JANGAN dasi persegi panjang lurus dari dagu ke perut: terlihat seperti gantungan (koreksi user 2026-12-16).
    const kemeja = new THREE.Shape(); kemeja.moveTo(-0.15, 0); kemeja.lineTo(0.15, 0); kemeja.lineTo(0, -0.40); kemeja.closePath();
    const km = new THREE.Mesh(new THREE.ShapeGeometry(kemeja), basic(0xffffff)); km.position.set(0, 1.24, 0.012); g.add(km);
    for (const s of [-1, 1]) { // kerah kemeja miring dari leher ke simpul
      const kerah = new THREE.Shape(); kerah.moveTo(0, 0); kerah.lineTo(s * 0.15, 0.015); kerah.lineTo(s * 0.045, -0.11); kerah.closePath();
      const kr = new THREE.Mesh(new THREE.ShapeGeometry(kerah), basic(0xf2ead8)); kr.position.set(0, 1.245, 0.016); g.add(kr);
    }
    const simpul = new THREE.Shape(); // simpul trapesium kecil di leher, di bawah dagu
    simpul.moveTo(-0.038, 0); simpul.lineTo(0.038, 0); simpul.lineTo(0.028, -0.075); simpul.lineTo(-0.028, -0.075); simpul.closePath();
    bentukDatar(g, new THREE.ShapeGeometry(simpul), dasi, 0, 1.225, 0.02, 1.18);
    const ekor = new THREE.Shape(); // badan dasi: sempit di simpul, melebar, ujung lancip di atas ikat pinggang
    ekor.moveTo(-0.026, 0); ekor.lineTo(0.026, 0); ekor.lineTo(0.052, -0.20); ekor.lineTo(0, -0.285); ekor.lineTo(-0.052, -0.20); ekor.closePath();
    bentukDatar(g, new THREE.ShapeGeometry(ekor), dasi, 0, 1.155, 0.02, 1.14);
  } else { // saku + kancing kemeja santai
    bentukDatar(g, kotak(0.13, 0.13, 0.02), 0xc47f24, -0.15, 0.98, 0.012, 1.15);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), basic(HITAM)); b.position.set(0.02, 1.14 - i * 0.16, 0.015); g.add(b); }
  }
  // lengan stik berporos di bahu (rotation.z: 0 = ke bawah; positif = ujung lengan bergerak ke +x/kanan)
  const lengan = [-1, 1].map((s) => {
    const a = grup(g, s * 0.30, 1.20, 0.01);
    bentukDatar(a, kotak(0.085, 0.54, 0.03), baju, 0, -0.25, 0, 1.4);
    bentukDatar(a, new THREE.CircleGeometry(0.075, 16), kulit, 0, -0.55, 0.005, 1.25);
    a.rotation.z = s * 0.16;
    return a;
  });
  // kepala bulat besar + rambut
  const kepala = grup(g, 0, 1.46, 0.02);
  bentukDatar(kepala, new THREE.CircleGeometry(0.34, 40), kulit, 0, 0, 0, 1.07);
  const rambutGeo = new THREE.CircleGeometry(0.345, 40, Math.PI * 0.04, Math.PI * 0.92);
  const rm = new THREE.Mesh(rambutGeo, basic(rambut)); rm.position.set(0, 0.045, 0.008); kepala.add(rm);
  const jambul = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), basic(rambut));
  jambul.position.set(jas ? 0.16 : -0.18, 0.30, 0.009); jambul.scale.set(1.25, 0.62, 1); jambul.rotation.z = jas ? -0.35 : 0.4; kepala.add(jambul);
  // telinga
  for (const s of [-1, 1]) bentukDatar(kepala, new THREE.CircleGeometry(0.07, 16), kulit, s * 0.335, -0.03, -0.005, 1.2);
  // mata + alis
  const mata = [-1, 1].map((s) => {
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.037, 16), basic(HITAM));
    e.position.set(s * 0.125, 0.02, 0.02); kepala.add(e); return e;
  });
  const alis = [-1, 1].map((s) => {
    const b = new THREE.Mesh(kotak(0.13, 0.03, 0.01), basic(HITAM));
    b.position.set(s * 0.125, 0.135, 0.02); kepala.add(b); return b;
  });
  if (kacamata) {
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 10, 32), basic(HITAM));
      ring.position.set(s * 0.125, 0.02, 0.028); kepala.add(ring);
    }
    const jembatan = new THREE.Mesh(kotak(0.07, 0.025, 0.01), basic(HITAM)); jembatan.position.set(0, 0.045, 0.028); kepala.add(jembatan);
  }
  // hidung kecil + pipi
  const hidung = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), basic(0xd99a6c)); hidung.position.set(0, -0.06, 0.02); kepala.add(hidung);
  for (const s of [-1, 1]) {
    const pipi = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), basic(0xf0a184, { transparent: true, opacity: 0.55 }));
    pipi.position.set(s * 0.21, -0.10, 0.015); kepala.add(pipi);
  }
  // mulut: 4 varian, satu tampil bergantian
  const mulut = {};
  const lengkung = (balik) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 10, 24, Math.PI), basic(HITAM));
    t.position.set(0, balik ? -0.24 : -0.13, 0.02); t.rotation.z = balik ? 0 : Math.PI; kepala.add(t); return t;
  };
  mulut.senyum = lengkung(false);
  mulut.marah = lengkung(true);
  mulut.datar = new THREE.Mesh(kotak(0.14, 0.028, 0.01), basic(HITAM)); mulut.datar.position.set(0, -0.185, 0.02); kepala.add(mulut.datar);
  mulut.buka = new THREE.Mesh(new THREE.CircleGeometry(0.062, 20), basic(0x6e2b20)); mulut.buka.position.set(0, -0.20, 0.02); mulut.buka.scale.set(0.85, 1.25, 1); kepala.add(mulut.buka);
  // keringat dingin (muncul saat panik; skala diatur di aksi)
  const keringat = grup(kepala, 0.36, 0.22, 0.03);
  const tetes = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 14), basic(0x5db9e8)); tetes.rotation.z = 0.5; keringat.add(tetes);
  const bulat = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), basic(0x5db9e8)); bulat.position.set(-0.03, -0.055, 0); keringat.add(bulat);
  keringat.scale.setScalar(0.0001);

  function ekspresi(mode) { // 'senyum' | 'serius' | 'marah' | 'kaget'
    mulut.senyum.visible = mode === 'senyum';
    mulut.datar.visible = mode === 'serius';
    mulut.marah.visible = mode === 'marah';
    mulut.buka.visible = mode === 'kaget';
    const mataBesar = mode === 'kaget' ? 1.7 : 1;
    mata.forEach((e) => e.scale.setScalar(mataBesar));
    alis[0].rotation.z = mode === 'marah' ? -0.55 : mode === 'kaget' ? 0.25 : 0.08;
    alis[1].rotation.z = mode === 'marah' ? 0.55 : mode === 'kaget' ? -0.25 : -0.08;
    alis.forEach((b) => { b.position.y = mode === 'kaget' ? 0.175 : 0.135; });
  }
  ekspresi('serius');
  return { grup: g, kepala, lengan, keringat, ekspresi };
}

// ---------- set kantor diorama (satu ruangan, dipakai kedua adegan) ----------
function bangunKantor(S) {
  const g = S.grup;
  const dinding = M(0xf3e2c8), dindingSamping = M(0xe8d3ae);
  // lantai papan kayu
  const lantaiTex = tekstur(512, 512, (c, w, h) => {
    c.fillStyle = '#b9854f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#c08d55' : '#b37e48'; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(90,55,25,0.55)'; c.fillRect(0, i * 64, w, 3); c.fillRect(((i * 197) % w), i * 64, 3, 64); }
  });
  lantaiTex.wrapS = lantaiTex.wrapT = THREE.RepeatWrapping; lantaiTex.repeat.set(2, 1.4);
  const lantai = new THREE.Mesh(kotak(7.4, 0.12, 4.9), new THREE.MeshStandardMaterial({ map: lantaiTex, roughness: 1 }));
  lantai.position.set(0, -0.06, 0.25); lantai.receiveShadow = true; g.add(lantai);
  // karpet
  const karpet = new THREE.Mesh(new THREE.CircleGeometry(1.9, 36), M(0x2e7d78));
  karpet.rotation.x = -Math.PI / 2; karpet.position.set(-0.3, 0.012, 0.35); karpet.scale.set(1.25, 0.62, 1); karpet.receiveShadow = true; g.add(karpet);
  // dinding belakang + samping + plafon sebagian (diorama terbuka di depan)
  mesh(g, kotak(7.4, 3.8, 0.15), dinding, [0, 1.9, -2.05], [0, 0, 0], false);
  mesh(g, kotak(0.15, 3.8, 4.9), dindingSamping, [-3.65, 1.9, 0.25], [0, 0, 0], false);
  mesh(g, kotak(0.15, 3.8, 4.9), dindingSamping, [3.65, 1.9, 0.25], [0, 0, 0], false);
  mesh(g, kotak(7.4, 0.14, 2.6), M(0xf8ecd6), [0, 3.78, -0.85], [0, 0, 0], false);
  mesh(g, kotak(7.4, 0.16, 0.06), M(0x9a6a3d), [0, 0.08, -1.96], [0, 0, 0], false); // plint

  // banner merah di dinding belakang (teks original)
  const bannerTex = tekstur(1024, 160, (c, w, h) => {
    c.fillStyle = '#c23b2e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffd400'; c.fillRect(0, h - 18, w, 18);
    c.fillStyle = '#ffffff'; c.font = FONT(62); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('RAPAT EVALUASI — JUMAT 15.00', w / 2, h / 2 - 6);
  });
  bidangTekstur(g, 3.7, 0.58, bannerTex, [0, 3.02, -1.96]);
  // poster kiri (teks original)
  const posterTex = tekstur(384, 512, (c, w, h) => {
    c.fillStyle = '#fff7e8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2e7d78'; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#2e7d78'; c.textAlign = 'center'; c.font = FONT(64);
    c.fillText('BACA', w / 2, 150); c.fillText('CEK', w / 2, 235); c.fillText('PARAF', w / 2, 320);
    c.fillStyle = '#8a6a45'; c.font = FONT(30, 700); c.fillText('tiga langkah', w / 2, 400); c.fillText('sebelum tanda tangan', w / 2, 442);
  });
  bidangTekstur(g, 0.82, 1.1, posterTex, [-2.55, 1.95, -1.96], [0, 0, -0.02]);

  // jendela kanan: langit sore + siluet gedung + kerai
  const jendela = grup(g, 2.45, 1.95, -1.97);
  const langitTex = tekstur(384, 448, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe3ae'); gr.addColorStop(1, '#ffb27a');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(w * 0.72, h * 0.26, 42, 0, 7); c.fill();
    c.fillStyle = 'rgba(140,90,70,0.75)';
    [[0, 0.55, 0.22], [0.2, 0.42, 0.18], [0.42, 0.6, 0.24], [0.68, 0.48, 0.16], [0.84, 0.58, 0.2]].forEach(([x, y, ww]) => c.fillRect(x * w, y * h, ww * w, h));
  });
  bidangTekstur(jendela, 1.2, 1.4, langitTex, [0, 0, 0]);
  const kusen = M(0x8a5a33);
  mesh(jendela, kotak(1.32, 0.08, 0.07), kusen, [0, 0.74, 0.02]); mesh(jendela, kotak(1.32, 0.08, 0.07), kusen, [0, -0.74, 0.02]);
  mesh(jendela, kotak(0.08, 1.54, 0.07), kusen, [-0.64, 0, 0.02]); mesh(jendela, kotak(0.08, 1.54, 0.07), kusen, [0.64, 0, 0.02]);
  mesh(jendela, kotak(0.05, 1.4, 0.05), kusen, [0, 0, 0.02]);
  for (let i = 0; i < 6; i++) mesh(jendela, kotak(1.2, 0.055, 0.02), M(0xf6ead2), [0, 0.62 - i * 0.085, 0.05], [0.5, 0, 0], false);

  // jam dinding (jarum digerakkan di aksi)
  const jam = grup(g, -2.55, 3.05, -1.94);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.06, 32), M(0x37424e));
  rim.rotation.x = Math.PI / 2; jam.add(rim);
  const mukaTex = tekstur(256, 256, (c, w, h) => {
    c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
    c.fillStyle = '#37424e';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.save(); c.translate(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); c.rotate(a); c.fillRect(-4, -13, 8, 26); c.restore(); }
  });
  bidangTekstur(jam, 0.56, 0.56, mukaTex, [0, 0, 0.035]);
  const jarumJam = grup(jam, 0, 0, 0.05); mesh(jarumJam, kotak(0.035, 0.15, 0.01), basic(HITAM), [0, 0.055, 0], [0, 0, 0], false);
  const jarumMenit = grup(jam, 0, 0, 0.055); mesh(jarumMenit, kotak(0.025, 0.22, 0.01), basic(0xc23b2e), [0, 0.085, 0], [0, 0, 0], false);

  // lampu gantung
  const lampu = [-1.35, 1.35].map((x) => {
    const l = grup(g, x, 3.72, -0.55);
    mesh(l, kotak(0.03, 0.5, 0.03), M(0x37424e), [0, -0.25, 0], [0, 0, 0], false);
    mesh(l, new THREE.ConeGeometry(0.30, 0.26, 24, 1, true), M(0x2e7d78, { side: THREE.DoubleSide }), [0, -0.58, 0]);
    const bohlam = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), basic(0xffe9b0)); bohlam.position.y = -0.68; l.add(bohlam);
    return l;
  });

  // meja kayu + kaki + laci
  const meja = grup(g, -0.45, 0, -0.55);
  mesh(meja, kotak(2.5, 0.09, 1.0), M(0xa9713f), [0, 0.78, 0]);
  mesh(meja, kotak(2.3, 0.05, 0.85), M(0x8f5c30), [0, 0.71, 0]);
  for (const [x, z] of [[-1.15, 0.4], [1.15, 0.4], [-1.15, -0.4], [1.15, -0.4]]) mesh(meja, kotak(0.09, 0.74, 0.09), M(0x6e4525), [x, 0.37, z]);
  mesh(meja, kotak(0.62, 0.5, 0.8), M(0x96622f), [0.85, 0.45, 0]);
  mesh(meja, kotak(0.3, 0.04, 0.04), M(0x37424e), [0.85, 0.58, 0.42], [0, 0, 0], false);

  // monitor dengan spreadsheet (sel merah = angka janggal)
  const monitor = grup(meja, -0.72, 0.83, -0.22); monitor.rotation.y = 0.14;
  mesh(monitor, kotak(0.34, 0.04, 0.24), M(0x2b2f36), [0, 0.02, 0]);
  mesh(monitor, kotak(0.09, 0.3, 0.06), M(0x2b2f36), [0, 0.18, -0.05]);
  mesh(monitor, kotak(0.98, 0.62, 0.05), M(0x2b2f36), [0, 0.48, 0]);
  const layarTex = tekstur(512, 320, (c, w, h) => {
    c.fillStyle = '#fdfdf8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2e7d78'; c.fillRect(0, 0, w, 44);
    c.fillStyle = '#fff'; c.font = FONT(24, 700); c.textAlign = 'left'; c.fillText('rekap_pengadaan.xlsx', 16, 30);
    const baris = [['Kursi kantor', '25', '75.000.000'], ['Meja kerja', '10', '40.000.000'], ['Lampu LED', '60', '9.000.000'], ['TOTAL', '', '124.000.000']];
    c.font = FONT(25, 700);
    baris.forEach((r, i) => {
      const y = 92 + i * 54;
      if (i === 0) { c.fillStyle = 'rgba(255,70,50,0.20)'; c.fillRect(300, y - 34, 200, 46); c.strokeStyle = '#e23a2e'; c.lineWidth = 4; c.strokeRect(300, y - 34, 200, 46); }
      c.fillStyle = i === 3 ? '#1c1a17' : '#4a4238';
      c.fillText(r[0], 18, y); c.textAlign = 'right'; c.fillText(r[1], 285, y); c.fillText(r[2], 492, y); c.textAlign = 'left';
      c.strokeStyle = '#ddd6c4'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y + 14); c.lineTo(w, y + 14); c.stroke();
    });
  });
  bidangTekstur(monitor, 0.90, 0.56, layarTex, [0, 0.48, 0.028]);
  const sorotSel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.085), basic(0xff4632, { transparent: true, opacity: 0.25 }));
  sorotSel.position.set(0.245, 0.565, 0.032); monitor.add(sorotSel);
  // keyboard + mug + tumpukan kertas
  mesh(meja, kotak(0.72, 0.035, 0.26), M(0xe9e2d2), [-0.62, 0.845, 0.28], [0, 0.06, 0]);
  const mug = grup(meja, -0.05, 0.83, 0.30);
  mesh(mug, new THREE.CylinderGeometry(0.065, 0.055, 0.13, 18), M(0xc23b2e), [0, 0.065, 0]);
  mesh(mug, new THREE.TorusGeometry(0.045, 0.014, 8, 18), M(0xc23b2e), [0.075, 0.065, 0]);
  for (let i = 0; i < 5; i++) mesh(meja, kotak(0.42, 0.012, 0.56), M(0xffffff), [1.02 + (hash(i) - 0.5) * 0.05, 0.835 + i * 0.013, 0.12], [0, (hash(i + 9) - 0.5) * 0.35, 0], false);

  // DOKUMEN UTAMA: bersandar di meja, terbaca, jadi tujuan dolly kamera adegan 2
  const dokumen = grup(meja, 0.52, 0.83, -0.10);
  const docTex = tekstur(448, 592, (c, w, h) => {
    c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#274156'; c.fillRect(0, 0, w, 78);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = FONT(36); c.fillText('LAPORAN PENGADAAN', w / 2, 52);
    c.textAlign = 'left'; c.fillStyle = '#4a4238'; c.font = FONT(24, 700);
    const baris = [['Kursi kantor', '25 unit'], ['Harga satuan', 'Rp3.000.000'], ['Total tagihan', 'Rp75.000.000']];
    baris.forEach((r, i) => { const y = 150 + i * 62; c.fillText(r[0], 34, y); c.textAlign = 'right'; c.fillText(r[1], w - 34, y); c.textAlign = 'left'; c.strokeStyle = '#e2dac6'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, y + 18); c.lineTo(w - 30, y + 18); c.stroke(); });
    c.fillStyle = '#fdeceb'; c.fillRect(24, 348, w - 48, 118);
    c.strokeStyle = '#e23a2e'; c.lineWidth = 4; c.strokeRect(24, 348, w - 48, 118);
    c.fillStyle = '#8a2b20'; c.font = FONT(27, 700); c.fillText('Bukti transfer masuk:', 40, 396);
    c.fillStyle = '#c22a1c'; c.font = FONT(44); c.fillText('Rp25.000.000', 40, 448);
    c.fillStyle = '#9a8a70'; c.font = FONT(23, 700); c.fillText('disetujui: ..............', 34, 540);
  });
  const kertas = mesh(dokumen, kotak(0.58, 0.77, 0.015), M(0xffffff), [0, 0.385, 0]);
  kertas.rotation.x = -0.10;
  const mukaDoc = bidangTekstur(dokumen, 0.56, 0.75, docTex, [0, 0.385, 0.012]);
  mukaDoc.rotation.x = -0.10;
  // stempel SELISIH (pop di adegan 2, skala diatur di aksi)
  const stempelTex = tekstur(384, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#c22a1c'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#c22a1c'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('SELISIH!', w / 2, h / 2 + 2);
  });
  const stempel = bidangTekstur(dokumen, 0.44, 0.147, stempelTex, [0.02, 0.30, 0.03], [-0.10, 0, -0.22]);
  stempel.scale.setScalar(0.0001);

  // rak + kardus area barang (kanan), tanaman (kiri depan) — lapisan paralaks
  const rak = grup(g, -3.05, 0, -1.35);
  for (let i = 0; i < 3; i++) mesh(rak, kotak(0.95, 0.06, 0.5), M(0x8f5c30), [0, 0.45 + i * 0.62, 0]);
  for (const s of [-1, 1]) mesh(rak, kotak(0.07, 1.85, 0.5), M(0x6e4525), [s * 0.45, 0.92, 0]);
  const warnaBuku = [0xc23b2e, 0x2e7d78, 0xe8a13a, 0x274156, 0x7a9e43];
  for (let i = 0; i < 9; i++) mesh(rak, kotak(0.09, 0.34 + hash(i) * 0.1, 0.3), M(warnaBuku[i % 5]), [-0.36 + i * 0.095, 1.28, 0], [0, 0, (hash(i + 3) - 0.5) * 0.08], false);
  mesh(rak, kotak(0.5, 0.34, 0.4), M(0xc9a06a), [0, 0.65, 0]); mesh(rak, kotak(0.42, 0.28, 0.36), M(0xbb9057), [0.02, 1.98, 0]);
  const kardus = grup(g, 2.75, 0, 0.55);
  mesh(kardus, kotak(0.85, 0.62, 0.7), M(0xc9a06a), [0, 0.31, 0], [0, 0.18, 0]);
  mesh(kardus, kotak(0.7, 0.52, 0.6), M(0xbb9057), [-0.08, 0.88, 0.02], [0, -0.12, 0]);
  mesh(kardus, kotak(0.86, 0.05, 0.18), M(0xa87f4c), [0, 0.63, 0], [0, 0.18, 0], false);
  const tanaman = grup(g, -2.75, 0, 0.85);
  mesh(tanaman, new THREE.CylinderGeometry(0.24, 0.18, 0.42, 16), M(0xb45a35), [0, 0.21, 0]);
  const daun = grup(tanaman, 0, 0.42, 0);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const d = mesh(daun, new THREE.ConeGeometry(0.11, 0.75, 8), M(i % 2 ? 0x4e8f4a : 0x5fa055), [Math.cos(a) * 0.14, 0.34, Math.sin(a) * 0.14]);
    d.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
  }

  // debu melayang di cahaya jendela (deterministik, benih hash)
  const N_DEBU = 42, posDebu = new Float32Array(N_DEBU * 3), benihDebu = [];
  for (let i = 0; i < N_DEBU; i++) benihDebu.push([0.6 + hash(i) * 2.6, 0.5 + hash(i + 50) * 2.6, -1.6 + hash(i + 90) * 1.8, hash(i + 130) * 6.28]);
  const geoDebu = new THREE.BufferGeometry();
  geoDebu.setAttribute('position', new THREE.BufferAttribute(posDebu, 3));
  const debu = new THREE.Points(geoDebu, new THREE.PointsMaterial({ color: 0xffe9b0, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
  g.add(debu);

  return { jarumJam, jarumMenit, lampu, sorotSel, dokumen, stempel, daun, debu, posDebu, benihDebu };
}

// gerak latar bersama: jam berjalan, lampu & daun bergoyang halus, debu melayang, sel monitor berdenyut
function hidupkanLatar(set, lt) {
  set.jarumMenit.rotation.z = -lt * 0.55 - 2.2;
  set.jarumJam.rotation.z = -lt * 0.046 - 4.6;
  set.lampu.forEach((l, i) => { l.rotation.z = 0.022 * Math.sin(lt * 0.9 + i * 2.1); });
  set.daun.rotation.z = 0.045 * Math.sin(lt * 1.3);
  set.sorotSel.material.opacity = 0.16 + 0.14 * (0.5 + 0.5 * Math.sin(lt * 5.2));
  set.benihDebu.forEach(([x, y, z, f], i) => {
    set.posDebu[i * 3] = x + 0.12 * Math.sin(lt * 0.35 + f);
    set.posDebu[i * 3 + 1] = y + 0.10 * Math.sin(lt * 0.5 + f * 1.7);
    set.posDebu[i * 3 + 2] = z;
  });
  set.debu.geometry.attributes.position.needsUpdate = true;
}

const CAHAYA = { hemi: [0xfff1d8, 0x9a7a55, 1.25], matahari: { arah: [7, 6, 5], warna: 0xffd9a3, kuat: 2.6, bayang: 6.5, pusat: [0, 1, -0.5] } };
const LANGIT = [0xf7e3c2, 0xf3d9b4, 0xecc9a0]; // di luar dinding diorama: krem hangat

export default film({
  tema: { tanda: '', vinyet: 0.12 }, // tanpa logo/watermark
  adegan: [
    // 1 · HOOK: kamera pan dari staf berkacamata (menunjuk monitor) ke atasan berjas yang mulai gugup.
    { ...CAHAYA, langit: LANGIT, durasi: 4.6,
      ucapan: 'Pak, tunggu dulu. Angka laporan ini, janggal sekali.',
      kamera: (lt, k) => {
        const u = smooth(seg(k, 0.08, 0.92));
        return { p: new THREE.Vector3(lerp(-1.75, 0.95, u), lerp(2.1, 1.95, u), lerp(6.1, 5.5, u)),
                 l: new THREE.Vector3(lerp(-1.15, 0.55, u), 1.22, -0.5), fov: 55 };
      },
      bangun(S) {
        const set = bangunKantor(S);
        const staf = karakter(S.grup, { kacamata: true, baju: 0xe8a13a, celana: 0x5b4632, rambut: 0x2b2118 });
        staf.grup.position.set(-2.0, 0, 0.25);
        const atasan = karakter(S.grup, { jas: true, baju: 0x2c3a4d, celana: 0x232c38, rambut: 0x17130f, kulit: 0xe8b088 });
        atasan.grup.position.set(1.55, 0, -0.05);
        const T_JANGGAL = S.saat('janggal', 3.4);
        return {
          aksi(lt) {
            hidupkanLatar(set, lt);
            // staf: lengan kanan menunjuk monitor, kepala mengangguk tegas; marah di kata "janggal"
            const tunjuk = easeOut(seg(lt, 0.25, 0.8));
            staf.lengan[1].rotation.z = lerp(0.16, 1.80, tunjuk) + 0.07 * Math.sin(lt * 6) * tunjuk; // +z putar: lengan kanan menunjuk ke kanan (monitor)
            staf.lengan[0].rotation.z = -0.35 - 0.1 * Math.sin(lt * 2.2);
            staf.kepala.rotation.z = 0.05 * Math.sin(lt * 2.6);
            staf.kepala.position.y = 1.46 + 0.018 * Math.sin(lt * 3.1);
            staf.ekspresi(lt >= T_JANGGAL ? 'marah' : 'serius');
            // atasan: senyum percaya diri -> kaget + mundur selangkah saat dituduh
            const kaget = smooth(seg(lt, T_JANGGAL, T_JANGGAL + 0.45));
            atasan.ekspresi(lt >= T_JANGGAL ? 'kaget' : 'senyum');
            atasan.grup.position.x = 1.55 + 0.22 * kaget;
            atasan.kepala.rotation.z = -0.10 * kaget + 0.03 * Math.sin(lt * 1.8);
            atasan.lengan[0].rotation.z = lerp(-0.5, -1.5, kaget);  // tangan terangkat menahan
            atasan.lengan[1].rotation.z = lerp(0.5, 1.35, kaget);
            atasan.keringat.scale.setScalar(Math.max(0.0001, backOut(clamp((lt - T_JANGGAL - 0.15) / 0.35))));
          },
        };
      } },

    // 2 · BUKTI: kamera dolly-in ke dokumen di meja; stempel SELISIH menghantam di kata kunci.
    { ...CAHAYA, langit: LANGIT, durasi: 5.0,
      ucapan: 'Lihat ini, totalnya beda, dari *BUKTI* transfernya!',
      kamera: (lt, k) => {
        const u = smooth(seg(k, 0.18, 0.82)); // diam sebentar (dua karakter) lalu dolly ke dokumen
        return { p: new THREE.Vector3(lerp(0.55, 0.10, u), lerp(2.0, 1.52, u), lerp(5.3, 1.35, u)),
                 l: new THREE.Vector3(lerp(0.1, 0.07, u), lerp(1.22, 1.16, u), lerp(-0.5, -0.62, u)), fov: lerp(55, 47, u) };
      },
      bangun(S) {
        const set = bangunKantor(S);
        const staf = karakter(S.grup, { kacamata: true, baju: 0xe8a13a, celana: 0x5b4632, rambut: 0x2b2118 });
        staf.grup.position.set(-1.55, 0, 0.30);
        const atasan = karakter(S.grup, { jas: true, baju: 0x2c3a4d, celana: 0x232c38, rambut: 0x17130f, kulit: 0xe8b088 });
        atasan.grup.position.set(1.72, 0, -0.02);
        const T_BUKTI = S.saat('BUKTI', 3.2);
        return {
          aksi(lt) {
            hidupkanLatar(set, lt);
            // staf menunjuk dokumen terus-menerus, makin tegas di kata kunci
            const tegas = easeOut(seg(lt, T_BUKTI - 0.5, T_BUKTI));
            staf.lengan[1].rotation.z = 1.50 + 0.35 * tegas + 0.06 * Math.sin(lt * 6.5); // menunjuk dokumen di kanan
            staf.kepala.rotation.z = 0.06 * Math.sin(lt * 2.8) - 0.08 * tegas;
            staf.ekspresi(lt >= T_BUKTI ? 'marah' : 'serius');
            // atasan panik: kepala menggeleng, keringat membesar
            atasan.ekspresi('kaget');
            atasan.kepala.rotation.z = 0.14 * Math.sin(lt * 7) * smooth(seg(lt, 0.6, 1.4));
            atasan.lengan[0].rotation.z = -1.5 + 0.12 * Math.sin(lt * 5);
            atasan.lengan[1].rotation.z = 1.35 - 0.12 * Math.sin(lt * 5 + 1);
            atasan.keringat.scale.setScalar(0.7 + 0.45 * smooth(seg(lt, T_BUKTI, T_BUKTI + 0.6)) + 0.05 * Math.sin(lt * 8));
            // dokumen terangkat sedikit menyambut kamera; stempel menghantam tepat di "BUKTI"
            const angkat = easeOut(seg(lt, T_BUKTI - 0.7, T_BUKTI + 0.2));
            set.dokumen.position.y = 0.83 + 0.07 * angkat;
            set.dokumen.rotation.x = -0.06 * angkat;
            const hantam = clamp((lt - T_BUKTI) / 0.28);
            set.stempel.scale.setScalar(Math.max(0.0001, 1.9 - 0.9 * backOut(hantam)));
            set.stempel.material.opacity = clamp(hantam / 0.25);
          },
        };
      } },
  ],
});
