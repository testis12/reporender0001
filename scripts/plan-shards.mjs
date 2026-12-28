// Membaca manifest part, memvalidasinya, dan membagi total_frames menjadi
// shard seimbang untuk matrix GitHub Actions.
//
// Pakai: node scripts/plan-shards.mjs parts/<slug>/part.json <jumlah-shard>
// Keluaran stdout: JSON {"include":[{index,start_frame,end_frame,frames,from_sec,to_sec}]}
// from_sec/to_sec berupa string 9 desimal agar batas frame persis (start_frame/fps).

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const WAJIB = ['slug', 'film', 'jadwal', 'vo', 'total_frames', 'fps', 'width',
  'height', 'duration_sec', 'hook_to_sec', 'stills_sec', 'check_times_sec',
  'output_name'];

function gagal(pesan) { throw new Error(`manifest tidak valid: ${pesan}`); }
function namaFile(v, field, ekstensi) {
  if (typeof v !== 'string' || !v || v !== v.split(/[\\/]/).pop() || v.includes('..')) {
    gagal(`${field} harus nama file polos tanpa path, dapat: ${JSON.stringify(v)}`);
  }
  if (ekstensi && !v.toLowerCase().endsWith(ekstensi)) gagal(`${field} harus berakhiran ${ekstensi}`);
}
function angka(v, field, { bulat = false, min = 0 } = {}) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= min) gagal(`${field} harus angka > ${min}`);
  if (bulat && !Number.isInteger(v)) gagal(`${field} harus bilangan bulat`);
}
function daftarWaktu(v, field, durasi) {
  if (!Array.isArray(v) || v.length === 0) gagal(`${field} harus array detik tidak kosong`);
  for (const t of v) {
    if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t >= durasi) {
      gagal(`${field} berisi waktu di luar 0..duration_sec: ${t}`);
    }
  }
}

export function validasiManifest(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) gagal('isi JSON harus objek');
  for (const f of WAJIB) if (!(f in m)) gagal(`field wajib hilang: ${f}`);
  if (typeof m.slug !== 'string' || !/^[a-z0-9-]+$/.test(m.slug)) {
    gagal('slug hanya boleh huruf kecil, angka, dan tanda hubung');
  }
  namaFile(m.film, 'film', '.js');
  namaFile(m.jadwal, 'jadwal', '.json');
  namaFile(m.vo, 'vo');
  namaFile(m.output_name, 'output_name', '.mp4');
  if (m.srt !== undefined) namaFile(m.srt, 'srt', '.srt');
  if (m.thumbnail !== undefined) namaFile(m.thumbnail, 'thumbnail');
  angka(m.total_frames, 'total_frames', { bulat: true });
  angka(m.fps, 'fps', { bulat: true });
  angka(m.width, 'width', { bulat: true });
  angka(m.height, 'height', { bulat: true });
  if (m.width % 2 || m.height % 2) gagal('width/height harus genap (yuv420p)');
  angka(m.duration_sec, 'duration_sec');
  angka(m.hook_to_sec, 'hook_to_sec');
  if (m.hook_to_sec > m.duration_sec) gagal('hook_to_sec melebihi duration_sec');
  const dariFrame = m.total_frames / m.fps;
  if (Math.abs(dariFrame - m.duration_sec) > 0.05) {
    gagal(`duration_sec ${m.duration_sec} tidak cocok dengan total_frames/fps = ${dariFrame.toFixed(3)}`);
  }
  daftarWaktu(m.stills_sec, 'stills_sec', m.duration_sec);
  daftarWaktu(m.check_times_sec, 'check_times_sec', m.duration_sec);
  return m;
}

export function bacaManifest(path) {
  let mentah;
  try { mentah = fs.readFileSync(path, 'utf8'); }
  catch { throw new Error(`manifest tidak ditemukan: ${path}`); }
  let m;
  try { m = JSON.parse(mentah); }
  catch (e) { throw new Error(`manifest bukan JSON valid (${path}): ${e.message}`); }
  return validasiManifest(m);
}

export function rencanaShard(m, jumlah) {
  if (!Number.isInteger(jumlah) || jumlah < 1) throw new Error('jumlah shard harus bilangan bulat >= 1');
  if (jumlah > m.total_frames) throw new Error(`jumlah shard ${jumlah} melebihi total_frames ${m.total_frames}`);
  const dasar = Math.floor(m.total_frames / jumlah);
  const sisa = m.total_frames % jumlah;
  const include = [];
  let mulai = 0;
  for (let i = 0; i < jumlah; i++) {
    const frames = dasar + (i < sisa ? 1 : 0);
    const selesai = mulai + frames;
    include.push({
      index: i,
      start_frame: mulai,
      end_frame: selesai,
      frames,
      from_sec: (mulai / m.fps).toFixed(9),
      to_sec: (selesai / m.fps).toFixed(9),
    });
    mulai = selesai;
  }
  return { include };
}

const dijalankanLangsung = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;
if (dijalankanLangsung) {
  const [, , manifestPath, shardArg] = process.argv;
  if (!manifestPath || shardArg === undefined) {
    console.error('Pakai: node scripts/plan-shards.mjs <part.json> <jumlah-shard>');
    process.exit(2);
  }
  try {
    const m = bacaManifest(manifestPath);
    console.log(JSON.stringify(rencanaShard(m, Number(shardArg))));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
