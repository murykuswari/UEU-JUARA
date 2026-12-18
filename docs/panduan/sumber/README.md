# Menyunting panduan ESA JUARA

Panduan ini mendokumentasikan [versi 72c5be2](https://github.com/murykuswari/UEU-JUARA/commit/72c5be2). Gambar berasal dari sesi uji dengan akun fiktif. Gunakan data simulasi saat memperbarui gambar.

## Materi

- `pages` dan `extra.pages` berisi teks. Setiap topik dimulai dengan `id|peran|judul|jalur menu`, diikuti tiga atau empat langkah, satu baris contoh, dan satu baris pemeriksaan.
- `img/<id>.jpg` menyimpan tangkapan layar untuk setiap topik. Gunakan nama yang sama saat mengganti gambar.
- `make.py` menyusun urutan halaman, daftar peran dan templat. Sesuaikan urutan dan cakupan peran saat menambah topik.
- `style.css` dan `reader.js` mengatur tampilan, filter, pencarian dan pembesaran gambar. Logo, ilustrasi dan font diambil dari direktori utama repositori.

## Membuat dan memeriksa panduan

Gunakan Python 3.11 atau 3.12 di lingkungan virtual. Jalankan dari direktori utama repositori.

```sh
cd docs/panduan/sumber
python -m pip install playwright pymupdf
python -m playwright install chromium
python build.py
python test.py
```

Skrip menggunakan Chromium sistem jika tersedia. Jika Chromium sistem sudah terpasang, langkah instalasi peramban dapat dilewati.

`build.py` menulis ulang HTML, kedua PDF dan ZIP di [folder panduan](../). Periksa hasil cetak apabila muncul pesan `need fix`. Jalankan `test.py` untuk memeriksa tautan PDF, isi arsip, filter peran, pencarian dan navigasi pada beberapa ukuran layar. Pembuatan panduan tidak memerlukan basis data atau akun ESA JUARA.
