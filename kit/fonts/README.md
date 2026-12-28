# Font kit

Folder ini sengaja tidak menyimpan file font biner di repo.

Saat workflow GitHub Actions berjalan, `scripts/fetch-fonts.sh` memasang
paket Ubuntu `fonts-montserrat` dan `fonts-jetbrains-mono`, lalu menyalin
tiga file yang dicari `kit/dunia.js` ke folder ini:

- `Montserrat-Bold.ttf`
- `Montserrat-ExtraBold.ttf`
- `JetBrainsMono-Regular.ttf`

Untuk render lokal di luar GitHub Actions, taruh tiga file font itu di
folder ini dengan nama yang sama sebelum menjalankan `kit/render.mjs`.
