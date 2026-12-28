# Render Video NS Story — GitHub Account 1

Repo pipeline render video NS Story gaya **diorama cutout 2.5D**
(three.js + Puppeteer/Chromium + FFmpeg), format **1080x1920, 30 fps,
kualitas penuh `n=8` sub-frame, tanpa logo dan tanpa ajakan subscribe**.

Repo ini adalah jalur build **GitHub account 1** (`testis12`). Sesi
Video 1 dan Video 2 tetap render di VM masing-masing; repo ini tidak
mengubah jalur itu.

> **Status: terpasang, belum diuji jalan.** Workflow dan kit diorama
> sudah lengkap di repo, tetapi run pertama di GitHub adalah uji teknis
> (benchmark/preview bahan pertama), bukan produksi yang sudah terbukti.

> **Repo ini publik.** File yang di-commit ke sini — film, jadwal
> subtitle, VO — bisa dilihat dan diunduh siapa saja, dan artifact hasil
> render bisa diunduh siapa pun yang bisa membaca repo. Bahan yang belum
> tayang bisa bocor sebelum diposting. Jangan menaruh token, kredensial,
> atau rahasia apa pun di repo ini.

## Workflow

Semua workflow hanya jalan manual (`workflow_dispatch`), tidak ada
pemicu otomatis dari push, dan izinnya hanya membaca repo
(`permissions: contents: read`).

| Workflow | Gunanya |
|---|---|
| `.github/workflows/preview.yml` | Stills 540x960 (`n=8`) + klip hook 540x960 (`n=4`) dengan VO, untuk gerbang persetujuan. Artifact `preview-<part>`, retensi 3 hari. |
| `.github/workflows/render-final.yml` | Final ter-shard: plan matrix → render segmen bisu paralel → merge + VO + verifikasi ffprobe + frame cek. Artifact `final-<part>`, retensi sesuai input (bawaan 3 hari). |
| `.github/workflows/benchmark.yml` | Render satu rentang scene dan ukur detik/frame + baris `GPU:` di log. Artifact retensi 1 hari. |

Runner-nya standar repo publik, `ubuntu-latest` (4 vCPU / 16 GB RAM).
Paralelisme datang dari shard: render final bawaan 8 shard berarti
8 runner 4 vCPU bekerja bersamaan, masing-masing me-render potongan
frame-nya sendiri. Renderer tidak diubah untuk ini — `kit/render.mjs`
sudah mendukung `--from=<detik> --to=<detik>`, dan batas shard dihitung
dari frame (`start_frame/fps`) supaya tidak ada frame hilang atau dobel
di sambungan.

## Struktur repo

```text
.
├── .github/workflows/
│   ├── preview.yml
│   ├── render-final.yml
│   └── benchmark.yml
├── kit/                       # mesin diorama
│   ├── dunia.js  props.js  lib.js  index.html  render.mjs
│   ├── film_preview_kantor.js # contoh film 2 adegan yang sudah terbukti render
│   ├── fonts/                 # font dipasang workflow, lihat fonts/README.md
│   ├── package.json           # puppeteer + three
│   └── package-lock.json
├── parts/
│   ├── _contoh/               # contoh manifest saja, bukan bahan asli
│   └── <slug>/                # satu folder per part, contoh nabi-yusuf-31/
│       ├── part.json          # manifest (wajib)
│       ├── film.js            # file film (wajib)
│       ├── jadwal.json        # jadwal VO mode --semua (wajib)
│       ├── vo.mp3             # voice-over final (wajib)
│       ├── final.srt          # opsional, ikut artifact final bila ada
│       └── thumbnail.jpg      # opsional, ikut artifact final bila ada
├── scripts/
│   ├── plan-shards.mjs        # validasi manifest + hitung matrix shard
│   ├── manifest-env.mjs       # manifest -> kunci=nilai untuk workflow
│   ├── merge-segments.sh      # gabung segmen + mux VO + verifikasi ffprobe
│   └── fetch-fonts.sh         # pasang font kit di runner
└── .gitignore
```

Catatan soal `kit/`:

- File film harus berada di dalam folder kit saat render
  (`index.html` mengimpor `./<film>.js`). Workflow menanganinya:
  menyalin `parts/<slug>/film.js` menjadi `kit/film_<slug>.js`,
  menjalankan render dari folder `kit/`, dan merujuk jadwal sebagai
  `../parts/<slug>/jadwal.json`.
- Jadwal JSON mode `--semua` berbentuk `{ "adegan": [...], "durasi": ... }`
  dengan waktu kata **relatif terhadap awal adegan**. Workflow tidak
  mengubahnya; timing subtitle tetap dipasangkan ke jeda suara asli
  sebelum bahan masuk repo.
- Font biner tidak disimpan di repo. `scripts/fetch-fonts.sh` memasang
  paket Ubuntu `fonts-montserrat` + `fonts-jetbrains-mono` di runner
  dan menyalin tiga file yang dicari `kit/dunia.js` ke `kit/fonts/`.
- Dependensi Node dipasang dari `kit/package-lock.json` (`npm ci`),
  memakai Chrome sistem runner (`PUPPETEER_SKIP_DOWNLOAD=true`).

## Cara pakai per video

1. Siapkan bahan seperti biasa: naskah, VO, jadwal subtitle yang
   dipasangkan ke jeda suara asli, file film. Buat folder
   `parts/<slug>/` dan isi `part.json` (salin dari `parts/_contoh/`).
   Ingat repo ini publik — bahan yang di-commit terlihat siapa saja.
2. Jalankan workflow **Preview (stills + hook)**: isi `part`, runner
   `ubuntu-latest`, mode `cpu`. Unduh artifact `preview-<part>`:
   stills, `preview-hook.mp4`, dan log render.
3. **Gerbang persetujuan tetap berlaku.** Cek stills, hook, dan sinkron
   subtitle per frasa. Final tidak jalan otomatis dari preview.
4. Setelah disetujui, jalankan **Render final (shard + merge)**:
   `shards` bawaan 8, `subframes` 8 untuk kualitas penuh,
   `retention_days` pendek saja (bawaan 3).
5. Unduh artifact `final-<part>`: file final, frame cek, `merge.log`,
   dan SRT/thumbnail bila ada di folder part. Cek frame penutup bersih
   tanpa logo dan tanpa ajakan subscribe, lalu buat caption package
   seperti biasa (tidak dibuat workflow ini).
6. Biarkan artifact kedaluwarsa sesuai retensi. Artifact GitHub bukan
   arsip dan bukan tempat menyimpan hasil akhir.

## Cara shard dan merge bekerja

Contoh manifest: 2.112 frame, 30 fps, 70,4 detik, 8 shard → tiap shard
tepat 264 frame (8,8 detik): frame 0–264, 264–528, …, 1848–2112. Bila
frame tidak habis dibagi, shard awal mendapat satu frame ekstra;
rentangnya selalu menutup `0..total_frames` tanpa celah dan tanpa
tumpang tindih (`scripts/plan-shards.mjs`).

Tiap shard me-render segmen **bisu** 1080x1920 dengan
`--from=start_frame/fps --to=end_frame/fps` (presisi 9 desimal). Job
merge mengurutkan segmen, menggabungkannya dengan concat demuxer
stream-copy, lalu memasang VO utuh sekali jalan. Audio di-`apad`
sampai durasi manifest dan dibatasi `-t <durasi>`, **bukan**
`-shortest`, supaya closing card tidak terpotong bila VO lebih pendek
dari video. Merge gagal (exit bukan 0) bila ffprobe menunjukkan
dimensi, fps, durasi, atau codec audio (harus AAC) tidak sesuai
manifest.

## Benchmark

Sebelum mengandalkan repo ini untuk produksi, ukur dulu:

1. Pilih satu rentang scene yang sama persis dengan yang pernah diukur
   di VM (film, jadwal, rentang detik, 1080x1920, `n=8`).
2. Jalankan workflow **Benchmark satu scene** dengan rentang itu.
3. Catat dari ringkasan job: detik/frame, waktu render, baris `GPU:`.
   Overhead setup (checkout + install + font) tidak termasuk waktu
   render, tetapi termasuk durasi job utuh.
4. Mode `gpu` di runner standar tidak punya GPU sungguhan; bila baris
   `GPU:` menyebut SwiftShader/llvmpipe, renderer-nya software dan
   angka itu bukan benchmark GPU. Mode bawaan dan yang dipakai
   produksi adalah `cpu` (SwiftShader).

## Pengaman yang sudah dipasang

- Semua workflow hanya jalan manual; tidak ada pemicu dari push.
- `permissions: contents: read` — workflow tidak bisa menulis ke repo.
- Input diteruskan lewat `env:`, bukan interpolasi langsung di `run:`,
  dan slug part divalidasi `^[a-z0-9-]+$` (anti script injection).
- `timeout-minutes` di tiap job (plan 10, preview 120, benchmark 180,
  shard 350, merge 60) supaya job macet tidak jalan tanpa batas.
- `concurrency` per part dengan `cancel-in-progress: false`: render
  yang sama tidak jalan dobel, dan run yang sedang jalan tidak
  dibatalkan paksa.
- Retensi artifact pendek: preview/segmen 3 hari, benchmark 1 hari,
  final sesuai input (bawaan 3 hari).

## Risiko yang disadari

- **CI bukan render farm.** Ketentuan GitHub melarang runner hosted
  dipakai untuk aktivitas yang tidak terkait produksi/publikasi
  project software di repo tersebut, dan pemakaian berlebihan di repo
  publik bisa dibatasi, repo dinonaktifkan, atau akun disuspend.
  Batas "berlebihan" tidak dipublikasikan. Repo ini adalah project
  pipeline render-nya sendiri, tetapi risiko interpretasi tetap ada.
- **Kebocoran bahan di repo publik**, seperti peringatan di atas.
- **Belum diuji jalan.** Workflow divalidasi secara statis (YAML,
  sintaks script, hitungan shard), tetapi belum pernah dijalankan di
  GitHub. Perbedaan image runner (Chrome/FFmpeg/font yang tersedia)
  baru ketahuan pada run uji pertama.
