# Contoh folder part — bukan bahan asli

Folder ini hanya contoh bentuk manifest. Isinya bukan naskah, VO, atau film
asli, dan workflow tidak bisa dijalankan dari folder `_contoh` ini.

Untuk part sungguhan, buat folder baru `parts/<slug>/` (slug hanya huruf
kecil, angka, tanda hubung, contoh `nabi-yusuf-29`) lalu isi:

| File | Wajib | Keterangan |
|---|---|---|
| `part.json` | ya | Manifest, salin dari contoh ini lalu sesuaikan semua field. `slug` harus sama dengan nama folder. |
| `film.js` | ya | File film diorama; mengimpor `./dunia.js` dan `./props.js`. Workflow menyalinnya ke `kit/film_<slug>.js` sebelum render. |
| `jadwal.json` | ya | Jadwal VO mode `--semua`: `{ "adegan": [...], "durasi": <detik> }`. Waktu kata relatif terhadap awal adegan — jangan diubah. |
| `vo.mp3` | ya | Voice-over final. |
| `final.srt` | tidak | Bila disebut di manifest dan file ada, ikut masuk artifact final. |
| `thumbnail.jpg` | tidak | Bila disebut di manifest dan file ada, ikut masuk artifact final. |

Field manifest yang sering salah:

- `total_frames` = `duration_sec` × `fps` (contoh: 70,4 × 30 = 2112 frame).
  Script plan menolak bila keduanya tidak cocok.
- `hook_to_sec` = akhir klip hook preview, dihitung dari detik 0.
- `stills_sec` = detik stills cek komposisi pada preview.
- `check_times_sec` = detik frame cek yang diekstrak dari final (termasuk
  dekat akhir, untuk memastikan closing card bersih tanpa logo/subscribe).
- `output_name` = nama file final, contoh `2026-12-28_nabi-yusuf-29_v01.mp4`.

**Jangan commit VO, naskah, atau film yang belum tayang ke repo publik.**
Di repo publik semua file itu bisa dilihat dan diunduh siapa saja, dan
artifact hasil render pun bisa diunduh siapa pun yang bisa membaca repo.
Bahan belum tayang hanya aman di repo privat.
