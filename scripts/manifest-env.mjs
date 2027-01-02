// Mencetak isi manifest sebagai baris kunci=nilai untuk $GITHUB_ENV / $GITHUB_OUTPUT,
// supaya workflow tidak perlu jq dan tidak menginterpolasi input ke dalam run:.
//
// Pakai: node scripts/manifest-env.mjs parts/<slug>/part.json >> "$GITHUB_ENV"
// Kunci yang dicetak: slug, film, jadwal, vo, srt, thumbnail, total_frames, fps,
// width, height, duration_sec, hook_to_sec, stills_csv, check_times_csv, output_name.

import { bacaManifest } from './plan-shards.mjs';

const path = process.argv[2];
if (!path) {
  console.error('Pakai: node scripts/manifest-env.mjs <part.json>');
  process.exit(2);
}

try {
  const m = bacaManifest(path);
  const baris = {
    slug: m.slug,
    film: m.film,
    jadwal: m.jadwal,
    vo: m.vo,
    srt: m.srt ?? '',
    thumbnail: m.thumbnail ?? '',
    total_frames: m.total_frames,
    fps: m.fps,
    width: m.width,
    height: m.height,
    duration_sec: m.duration_sec,
    hook_to_sec: m.hook_to_sec,
    thumbnail_sec: m.thumbnail_sec ?? '',
    stills_csv: m.stills_sec.join(','),
    check_times_csv: m.check_times_sec.join(','),
    output_name: m.output_name,
  };
  for (const [k, v] of Object.entries(baris)) {
    const s = String(v);
    if (/[\r\n]/.test(s)) throw new Error(`nilai ${k} mengandung baris baru`);
    console.log(`${k}=${s}`);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
