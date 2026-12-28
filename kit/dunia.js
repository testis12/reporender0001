// MESIN "DUNIA": seluruh video = satu dunia 3D layar penuh (bukan kartu di atas latar 2D).
// Sama seperti kit lain: setiap frame adalah fungsi dari t. Tanpa Math.random(), tanpa jam, tanpa keadaan dari frame sebelumnya.
//
// Yang dikerjakan mesin ini (kamu hanya menulis ISI adegan di film_*.js):
//   - jadwal: waktu tiap adegan + tiap kata VO dibaca dari <nama>_jadwal.json (buat_video.py --jadwal; render.mjs --semua)
//   - kamera: rel Catmull-Rom antar kunci, selalu bergerak pelan (tidak ada gambar yang diam)
//   - label: pil/keterangan yang MENEMPEL ke benda 3D (garis penunjuk + titik), muncul tepat saat kata dalam `saat` diucapkan
//   - subtitle per kata (kata penting = kotak kuning), judul pembuka, kartu angka, tanda akun
//   - render akhir: akumulasi sub-frame (anti-alias + motion blur), HUD digambar tajam di atasnya
import * as THREE from 'three';
import { W, H, FPS, clamp, lerp, seg, smooth, easeOut, backOut, spring, halton, hash } from './lib.js';
export { THREE, W, H, FPS, clamp, lerp, seg, smooth, easeOut, backOut, spring, hash };

// ---------- font (dibundel di fonts/ di samping file ini) ----------
for (const [fam, file, weight] of [['Montserrat', 'Montserrat-Bold.ttf', '700'], ['Montserrat', 'Montserrat-ExtraBold.ttf', '800'], ['JetBrains Mono', 'JetBrainsMono-Regular.ttf', '400']]) {
  try { document.fonts.add(await new FontFace(fam, `url(./fonts/${file})`, { weight }).load()); } catch (e) { console.warn('font gagal dimuat: ' + file); }
}

const U = Math.min(W, H) / 720;           // skala HUD: 1 = lebar 720
const POTRET = H > W;
const SHUTTER = 0.5 / FPS;
const TEMA0 = { oren: '#FF7A00', kuning: '#FFD400', gelap: '#121212', putih: '#FFFFFF', tanda: '', vinyet: 0.16 };
const V3 = (a) => new THREE.Vector3(...a);

// ---------- ucapan -> kata bertanda ----------
function tokens(s) {   // "Tanah *tidak dibuang*, tapi" -> [{w, hl}]
  const out = []; let on = false, cur = '', hl = false;
  for (const ch of String(s)) {
    if (ch === '*') { on = !on; continue; }
    if (/\s/.test(ch)) { if (cur) { out.push({ w: cur, hl }); cur = ''; hl = false; } continue; }
    if (on) hl = true; cur += ch;
  }
  if (cur) out.push({ w: cur, hl }); return out;
}
const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function chunkKata(tok, waktuKata = null, maks = 24) {   // potong jadi baris subtitle pendek (maks ~24 huruf / 4 kata, setelah tanda baca, atau jeda frasa >0,35 dtk)
  const out = []; let cur = [];
  tok.forEach((t, i) => {
    if (cur.length && waktuKata && waktuKata[i] - waktuKata[i - 1] > 0.35) { out.push(cur); cur = []; }   // jangan menyeberangi jeda frasa
    cur.push(i);
    const len = cur.reduce((a, j) => a + tok[j].w.length + 1, 0);
    if (/[.?!:;,]$/.test(t.w) || cur.length >= 4 || len > maks) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  if (out.length > 1 && out[out.length - 1].length === 1 && !(waktuKata && waktuKata[out[out.length - 1][0]] - waktuKata[out[out.length - 2].at(-1)] > 0.35)) { out[out.length - 2].push(...out.pop()); }   // jangan sisakan satu kata yatim
  return out;
}

// ---------- jadwal: dari VO (window.JADWAL_SEMUA) atau contoh (durasi + ucapan di definisi) ----------
function susunJadwal(def) {
  const J = window.JADWAL_SEMUA;
  if (J) return { total: J.durasi, adegan: J.adegan.map((a) => ({ mulai: a.mulai, selesai: a.selesai, durasi: a.durasi, kata: a.kata, ucapan: a.ucapan_asli || a.ucapan })) };
  let t = 0; const adegan = def.adegan.map((a) => {
    const d = a.durasi || 3.5, tok = tokens(a.ucapan || ''), tot = tok.reduce((s, x) => s + x.w.length + 1, 0); let j = 0;
    const kata = tok.map((x) => { const r = [norm(x.w), 0.15 + (d - 0.6) * 0.85 * j / tot]; j += x.w.length + 1; return r; });
    const r = { mulai: t, selesai: t + d, durasi: d, kata, ucapan: a.ucapan || '' }; t += d; return r;
  });
  return { total: t, adegan };
}

export function film(def) {
  const tema = { ...TEMA0, ...(def.tema || {}) };
  const jad = susunJadwal(def);
  window.total = jad.total;

  // ---------- renderer: kanvas WebGL tersembunyi -> akumulasi -> kanvas 'stage' (2D, juga memuat HUD) ----------
  const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const stage = document.getElementById('stage'); stage.width = W; stage.height = H; stage.style.width = W + 'px'; stage.style.height = H + 'px';
  const out = stage.getContext('2d');
  const acc = Object.assign(document.createElement('canvas'), { width: W, height: H }), actx = acc.getContext('2d');

  const dunia = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(55, W / H, 0.1, 2000);

  // ---------- adegan ----------
  const sc = def.adegan.map((d, i) => {
    const J = jad.adegan[i]; if (!J) throw new Error(`adegan ${i + 1} ada di film tapi tidak di jadwal (VO punya ${jad.adegan.length} adegan)`);
    const g = new THREE.Group(); g.visible = false; dunia.add(g);
    const tok = tokens(J.ucapan); const cocok = tok.length === J.kata.length;
    if (!cocok) console.warn(`adegan ${i + 1}: jumlah kata ucapan (${tok.length}) beda dari jadwal (${J.kata.length}); waktu kata dibagi rata`);
    const waktuKata = tok.map((_, k) => (cocok ? J.kata[k][1] : 0.15 + (J.durasi - 0.5) * 0.85 * k / Math.max(1, tok.length)));
    const S = {
      grup: g, durasi: J.durasi, mulai: J.mulai, no: i + 1,
      // detik (relatif awal adegan) saat frasa diucapkan, dikurangi 2 frame supaya gambar mendarat sebelum katanya terdengar
      saat(frasa, cadangan = 0) {
        const kunci = String(frasa).split(/\s+/).map(norm).filter(Boolean);
        for (let a = 0; a + kunci.length <= tok.length; a++) if (kunci.every((k, b) => norm(tok[a + b].w) === k)) return Math.max(0, waktuKata[a] - 2 / FPS);
        console.warn(`adegan ${i + 1}: saat('${frasa}') tidak ada di ucapan; waktu cadangan dipakai`); return cadangan;
      },
    };
    // cahaya
    const hm = d.hemi || [0xdfe9ff, 0x8a7355, 1.0], hemi = new THREE.HemisphereLight(hm[0], hm[1], hm[2]); g.add(hemi);
    const mt = { arah: [-40, 60, 30], warna: 0xfff0d8, kuat: 2.2, bayang: 45, pusat: [0, 0, 0], ...(d.matahari || {}) };
    const sun = new THREE.DirectionalLight(mt.warna, mt.kuat); sun.position.set(mt.pusat[0] + mt.arah[0], mt.pusat[1] + mt.arah[1], mt.pusat[2] + mt.arah[2]); sun.target.position.set(...mt.pusat);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -mt.bayang, right: mt.bayang, top: mt.bayang, bottom: -mt.bayang, near: 1, far: 400 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05;
    g.add(sun, sun.target);
    const isi = d.bangun ? d.bangun(S) || {} : {};
    // kamera: daftar kunci [{t (0..1, opsional), p:[x,y,z], l:[x,y,z], fov}] atau fungsi (lt, k) => {p, l, fov}
    let kamFn;
    if (typeof d.kamera === 'function') kamFn = d.kamera;
    else {
      const keys = d.kamera && d.kamera.length ? d.kamera : [{ p: [0, 5, 20], l: [0, 2, 0] }, { p: [0, 5, 18], l: [0, 2, 0] }], n = keys.length;
      const tk = keys.map((k, a) => (k.t != null ? k.t : a / (n - 1)));
      const cp = new THREE.CatmullRomCurve3(keys.map((k) => V3(k.p)), false, 'centripetal'), cl = new THREE.CatmullRomCurve3(keys.map((k) => V3(k.l)), false, 'centripetal');
      kamFn = (lt, k) => {
        let u;
        if (n === 2) u = lerp(k, smooth(k), 0.6);                       // dua kunci: pelan di ujung tapi tetap bergerak
        else { let a = 0; while (a < n - 2 && k > tk[a + 1]) a++; u = (a + clamp((k - tk[a]) / (tk[a + 1] - tk[a]))) / (n - 1); }
        const f0 = keys[0].fov || 55, f1 = keys[n - 1].fov || 55;
        return { p: cp.getPoint(u), l: cl.getPoint(u), fov: lerp(f0, f1, u) };
      };
    }
    return { d, J, S, g, isi, kamFn, tok, waktuKata, chunk: chunkKata(tok, waktuKata), hemi, sun, fog: d.kabut || null, langit: d.langit };
  });

  // satu bola langit untuk semua adegan; warna diganti tiap frame
  const langitMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } },
    vertexShader: 'varying float vy; void main(){ vy = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 a,b,c; varying float vy; void main(){ vec3 col = vy < 0.22 ? mix(c, b, smoothstep(-0.02, 0.22, vy)) : mix(b, a, smoothstep(0.22, 0.8, vy)); gl_FragColor = vec4(col, 1.0);\n#include <colorspace_fragment>\n }',
  });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), langitMat); bola.frustumCulled = false; bola.renderOrder = -10; dunia.add(bola);

  const adegan_di = (t) => { for (let i = sc.length - 1; i >= 0; i--) if (t >= sc[i].J.mulai - 1e-6) return i; return 0; };

  function atur(t) {   // pasang dunia pada waktu t; kembalikan adegan aktif + waktu lokal
    const i = adegan_di(Math.min(t, jad.total - 1e-4)), A = sc[i], lt = t - A.J.mulai, k = clamp(lt / A.J.durasi);
    sc.forEach((s, j) => { s.g.visible = j === i; });
    A.isi.aksi && A.isi.aksi(lt, k);
    const c = A.kamFn(lt, k); kamera.position.copy(c.p); kamera.lookAt(c.l); kamera.fov = c.fov || 55; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(true);
    bola.position.copy(kamera.position);
    const [a, b, cc] = A.langit || [0x4a6fb5, 0xbfd8f0, 0xe9ddc9]; langitMat.uniforms.a.value.set(a); langitMat.uniforms.b.value.set(b); langitMat.uniforms.c.value.set(cc);
    dunia.fog = A.fog ? new THREE.Fog(A.fog[0], A.fog[1], A.fog[2]) : null;
    A.g.updateMatrixWorld(true);
    return { i, A, lt, k };
  }

  // ---------- HUD ----------
  const font = (w, px, fam = 'Montserrat') => `${w} ${Math.round(px)}px "${fam}", "Inter", sans-serif`;
  const kotakBulat = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function gambarTeksBertanda(c, tok, x, y, px, { tinggi = 1, pop = null } = {}) {   // satu baris kata bertanda *…* dengan kotak kuning
    c.font = font(800, px); c.textBaseline = 'alphabetic';
    const sp = px * 0.28, lebar = tok.map((t) => c.measureText(t.w).width);
    let cx = x;
    tok.forEach((t, a) => {
      const age = pop ? pop(a) : 1; if (age <= 0) { cx += lebar[a] + sp; return; }
      const s = 0.78 + 0.22 * backOut(clamp(age / 0.2)), al = clamp(age / 0.07);
      c.save(); c.globalAlpha = al; c.translate(cx + lebar[a] / 2, y - px * 0.3); c.scale(s, s); c.translate(-(cx + lebar[a] / 2), -(y - px * 0.3));
      if (t.hl) { c.fillStyle = tema.kuning; kotakBulat(c, cx - px * 0.2, y - px * 0.95, lebar[a] + px * 0.4, px * 1.28, px * 0.22); c.fill(); c.fillStyle = tema.gelap; c.fillText(t.w, cx, y); }
      else { c.lineJoin = 'round'; c.lineWidth = px * 0.2; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.strokeText(t.w, cx, y); c.fillStyle = tema.putih; c.fillText(t.w, cx, y); }
      c.restore(); cx += lebar[a] + sp;
    });
    return cx - x;
  }
  const ukurBaris = (c, tok, px) => { c.font = font(800, px); const sp = px * 0.28; return tok.reduce((s, t) => s + c.measureText(t.w).width + sp, -sp); };

  function subtitle(c, A, lt) {
    const { chunk, tok, waktuKata, J } = A; if (!tok.length) return;
    let ci = 0; for (let a = 0; a < chunk.length; a++) if (lt >= waktuKata[chunk[a][0]] - 0.02) ci = a;
    if (lt < waktuKata[chunk[0][0]] - 0.02) return;
    const idx = chunk[ci], baris = idx.map((j) => tok[j]);
    let px = 46 * U; const maxW = W * (POTRET ? 0.86 : 0.7); const w0 = ukurBaris(c, baris, px); if (w0 > maxW) px *= maxW / w0;
    const w = ukurBaris(c, baris, px), x = (W - w) / 2, y = H * (POTRET ? 0.585 : 0.86);
    gambarTeksBertanda(c, baris, x, y, px, { pop: (a) => lt - waktuKata[idx[a]] });
  }

  function judul(c, A, lt) {
    if (!A.d.judul) return;
    const age = lt - 0.08; if (age < 0) return;
    const baris = A.d.judul.split('|').map(tokens), x0 = W * 0.06, y0 = H * (POTRET ? 0.105 : 0.16);
    let px = (POTRET ? 64 : 70) * U;   // auto-fit: perkecil font bila baris terpanjang melewati zona aman (banner tidak boleh terpotong tepi)
    const wMaks = Math.max(...baris.map((b) => ukurBaris(c, b, px))), batas = W * 0.88;
    if (wMaks > batas) px *= batas / wMaks;
    const s = 1 + 0.10 * (1 - backOut(clamp(age / 0.3))), al = clamp(age / 0.08);
    c.save(); c.globalAlpha = al; c.translate(x0, y0); c.scale(s, s); c.translate(-x0, -y0);
    baris.forEach((b, i) => gambarTeksBertanda(c, b, x0, y0 + i * px * 1.18, px));
    c.restore();
  }

  const WARNA_LABEL = { oren: [tema.oren, '#121212'], kuning: [tema.kuning, '#121212'], gelap: ['rgba(18,18,18,0.88)', '#FFFFFF'], putih: ['#FFFFFF', '#121212'], hijau: ['#58C860', '#121212'], merah: ['#E23A34', '#FFFFFF'] };
  function label(c, A, lt) {
    (A.d.label || []).forEach((L, n) => {
      const ts = L.saat ? A.S.saat(L.saat, 0.5) : (L.t ?? 0.5), age = lt - ts; if (age < 0) return;
      const [bg, fg] = WARNA_LABEL[L.warna || 'oren'], pop = 0.7 + 0.3 * backOut(clamp(age / 0.28)), al = clamp(age / 0.08);
      c.save(); c.globalAlpha = al;
      if (L.tipe === 'angka') {   // kartu angka tetap di layar (tanpa penunjuk): { nilai, teks, sumber, pos:[0..1,0..1] }
        const cx = W * (L.pos ? L.pos[0] : 0.5), cy = H * (L.pos ? L.pos[1] : 0.2), pn = 60 * U, pt = 26 * U, ps = 17 * U;
        c.font = font(800, pn); const wn = c.measureText(L.nilai).width; c.font = font(700, pt); const wt = L.teks ? c.measureText(L.teks).width : 0;
        c.font = font(400, ps, 'JetBrains Mono'); const wsb = L.sumber ? c.measureText(L.sumber).width : 0;
        const w = Math.max(wn, wt, wsb) + 52 * U, h = pn * 0.95 + (L.teks ? pt * 1.5 : 0) + (L.sumber ? ps * 1.8 : 0) + 30 * U;
        c.translate(cx, cy); c.scale(pop, pop); c.fillStyle = 'rgba(18,18,18,0.86)'; kotakBulat(c, -w / 2, -h / 2, w, h, 20 * U); c.fill();
        c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let y = -h / 2 + 18 * U + pn * 0.8;
        c.font = font(800, pn); c.fillStyle = L.warna === 'kuning' ? tema.kuning : tema.oren; c.fillText(L.nilai, 0, y);
        if (L.teks) { y += pt * 1.35; c.font = font(700, pt); c.fillStyle = '#fff'; c.fillText(L.teks, 0, y); }
        if (L.sumber) { y += ps * 1.6; c.font = font(400, ps, 'JetBrains Mono'); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillText(L.sumber, 0, y); }
      } else {                    // pil yang menempel ke benda 3D
        const j = A.isi.jangkar && A.isi.jangkar[L.jangkar]; if (!j) { console.warn(`label '${L.teks}': jangkar '${L.jangkar}' tidak ada`); c.restore(); return; }
        const p = new THREE.Vector3();
        if (typeof j === 'function') p.copy(j()); else if (j.isObject3D) j.getWorldPosition(p); else p.copy(j.isVector3 ? j : V3(j));
        if (L.geser) p.add(V3(L.geser));
        const q = p.clone().project(kamera); if (q.z > 1) { c.restore(); return; }
        const ax = (q.x * 0.5 + 0.5) * W, ay = (-q.y * 0.5 + 0.5) * H;
        const pt = 30 * U, ps = 18 * U; c.font = font(700, pt); const wt = c.measureText(L.teks).width; c.font = font(400, ps, 'JetBrains Mono'); const wsb = L.sumber ? c.measureText(L.sumber).width : 0;
        const w = Math.max(wt, wsb) + 40 * U, h = pt * 1.15 + (L.sumber ? ps * 1.35 : 0) + 20 * U;
        let px = ax + (L.dx ?? -120) * U, py = ay + (L.dy ?? -150) * U;
        px = clamp(px, w / 2 + 14 * U, W - w / 2 - 14 * U); py = clamp(py, h / 2 + H * 0.12, H * 0.5);   // tetap di zona aman Reels
        const g = clamp(age / 0.3), eg = 1 - Math.pow(1 - g, 3);
        const sx = px, sy = py + (ay > py ? h / 2 : -h / 2), ex = lerp(sx, ax, eg), ey = lerp(sy, ay, eg);   // garis penunjuk tumbuh dari pil ke benda
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 6 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 3 * U; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
        if (g > 0.95) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay, 8 * U, 0, 7); c.fill(); c.strokeStyle = bg.startsWith('rgba') ? tema.oren : bg; c.lineWidth = 4 * U; c.stroke(); }
        c.translate(px, py); c.scale(pop, pop);
        c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 14 * U; c.shadowOffsetY = 4 * U; c.fillStyle = bg; kotakBulat(c, -w / 2, -h / 2, w, h, Math.min(h / 2, 28 * U)); c.fill(); c.shadowColor = 'transparent';
        c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = fg; c.font = font(700, pt);
        const yy = L.sumber ? -h / 2 + 10 * U + pt * 0.95 : pt * 0.36; c.fillText(L.teks, 0, yy);
        if (L.sumber) { c.font = font(400, ps, 'JetBrains Mono'); c.globalAlpha = 0.65; c.fillText(L.sumber, 0, yy + ps * 1.3); }
      }
      c.restore();
    });
  }

  function hud(c, t) {
    const { A, lt } = atur(t);   // kamera tepat di t (tanpa blur) agar label menempel tajam
    A.g.updateMatrixWorld(true);
    judul(c, A, lt); label(c, A, lt); subtitle(c, A, lt);
    if (tema.tanda) { c.save(); c.globalAlpha = 0.6; c.textAlign = 'right'; c.font = font(700, 22 * U); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 6 * U; c.fillText(tema.tanda, W - 34 * U, H * 0.055); c.restore(); }
  }

  window.renderAt = (t, n = 8) => {
    actx.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const ts = clamp(t + (halton(i + 1, 2) - 0.5) * SHUTTER, 0, jad.total - 1e-4);
      atur(ts);
      kamera.setViewOffset(W, H, (halton(i + 1, 3) - 0.5), (halton(i + 1, 5) - 0.5), W, H);   // geser sub-piksel: anti-alias
      renderer.render(dunia, kamera);
      actx.globalAlpha = 1 / (i + 1); actx.drawImage(gl, 0, 0);
    }
    kamera.clearViewOffset();
    out.clearRect(0, 0, W, H); out.drawImage(acc, 0, 0);
    if (tema.vinyet) { const g = out.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${tema.vinyet})`); out.fillStyle = g; out.fillRect(0, 0, W, H); }
    hud(out, clamp(t, 0, jad.total - 1e-4));
  };
  return { jadwal: jad, adegan: sc };
}
