# ESA JUARA – Pemantauan atlet dan program UKM

## Panduan pengguna bergambar

Pilih panduan sesuai kebutuhan. Setiap topik dilengkapi tangkapan layar, langkah penggunaan, contoh isian dan cara memeriksa hasilnya. Semua contoh memakai data simulasi.

| Panduan | Isi |
| --- | --- |
| [Semua peran · PDF](docs/panduan/Panduan-ESA-JUARA.pdf) | 61 halaman dengan daftar isi yang dapat diklik dan 57 tangkapan layar |
| [Khusus atlet · PDF](docs/panduan/Panduan-ESA-JUARA-Atlet.pdf) | 31 halaman dari pendaftaran, foto profil dan asesmen hingga jurnal latihan dan umpan balik |
| [Panduan interaktif · HTML](docs/panduan/Panduan-ESA-JUARA.html?raw=1) | Unduh dan buka di peramban untuk memilih peran, mencari topik dan memperbesar gambar |
| [Paket 11 panduan · ZIP](docs/panduan/ESA-JUARA-per-peran.zip?raw=1) | Satu PDF per peran, termasuk panduan khusus Admin utama |

Lihat [sumber panduan](docs/panduan/sumber/) untuk menyunting materi dan membuat ulang berkas unduhan.

## Pembaruan dasbor

- **Rekap per UKM** menampilkan latihan Senin–Minggu. Pilih jumlah sesi untuk membuka jam, jenis dan lokasi. Tanggal kompetisi ditampilkan terpisah. Admin dan pelatih UKM dapat memilih **Isi jadwal / alasan**. Jika tidak ada latihan, pilih **Tidak ada sesi latihan** dan tulis alasan yang dapat dibaca anggota UKM. Untuk menambah sesi pada minggu yang sama, ubah program yang ada.
- **Atlet** menampilkan direktori ringkas. Pilih nama untuk melihat ringkasan, lalu pilih tab yang tersedia sesuai peran. Ganti nama di bagian atas untuk meninjau atlet lain. Tombol kembali mempertahankan posisi daftar. Di **Gizi**, pilih **Input nutrisionis** untuk membuka formulir ADIME atau pilih fitur lain dari menu **Gizi per atlet**.
- **Kartu pendamping** memakai foto dan data profil. Di **Profil saya**, unggah foto, atur komposisi, lengkapi gelar, lisensi pelatih, keahlian dan deskripsi, lalu simpan. Pilih **Tampilkan** jika Instagram boleh dicantumkan pada profil dan PNG. Kartu memakai siluet jika foto belum tersedia. Total atlet aktif dan UKM berasal dari penugasan akun. Nama UKM di luar cakupan pembaca disembunyikan. **Pendamping** menyediakan tombol unduh kartu masing-masing.
- **Uji coba dengan data contoh** dapat dilakukan melalui pilihan **Lihat sebagai → Pelatih** di demo lokal. Pilih nama pelatih di baris pratinjau, lalu buka **Profil saya**. Data contoh bersifat fiktif. Gunakan foto uji yang diizinkan.


## Dua cara mencoba
- **Demo lokal**. Buka index.html atau ESA-JUARA.html di peramban modern. Pendaftaran demo disimpan di localStorage per alamat peramban. Gunakan identitas fiktif. Siapa pun dengan akses ke peramban tersebut dapat membuka demo admin. Mode ini tidak memiliki batas keamanan antarperan.
- **Versi multiakun**. Gunakan server.py untuk login, penyimpanan SQLite bersama, persetujuan, dan pembatasan data di server. Server dimulai dengan delapan UKM dan satu admin utama. Nama dan data demo lokal tidak diimpor.

## Menjalankan versi multiakun
Gunakan Python 3.11 atau 3.12. Dari direktori hasil ekstraksi yang memuat server.py, buat lingkungan virtual dan pasang dependensi.

```sh
python -m venv .venv
```

Di Linux atau macOS gunakan `source .venv/bin/activate`. Di Windows PowerShell gunakan `.venv\Scripts\Activate.ps1`. Lanjutkan dengan perintah berikut.

```sh
python -m pip install -r requirements.txt
python -m unittest test_roles
python server.py
```

Saat pertama kali dijalankan, masukkan email dan kata sandi admin utama di terminal. Buka http://127.0.0.1:4173/ di peramban. Gunakan jendela privat atau profil peramban terpisah untuk mencoba akun kedua. Tekan Ctrl+C di terminal untuk menghentikan server. Basis data esa.sqlite3 tetap ada saat server dijalankan kembali. Lokasi bisa diatur melalui variabel lingkungan ESA_DATABASE. Jangan menyertakan basis data atau file cadangannya saat berbagi kode.

## Pendaftaran atlet
1. Pilih **Daftar atlet**, isi identitas, NIM, UKM, jenis kelamin dan email. Versi server memerlukan kata sandi minimal 10 karakter. Email dan NIM unik.
2. Pada Profil saya, lengkapi informasi akademik, posisi, ukuran tubuh dan kontak. Untuk mengubah UKM atau NIM yang terdaftar di server, hubungi admin utama.
3. Unggah JPG, PNG atau WebP hingga 8 MB. Geser dengan mouse, sentuhan atau tombol panah. Sesuaikan perbesaran atau putar 90°. Tekan **Gunakan foto**, lalu **Simpan & lanjut ke kuesioner**. Versi terkompresi disimpan untuk penyesuaian ulang.
4. Buka **Kuesioner**. Isi asesmen gizi awal, check-in mental, mood, skrining, riwayat cedera, keluhan mingguan dan wellness. Halaman beranda juga memiliki pintasan jurnal harian. Perhatikan indikator penyimpanan sebelum keluar.
5. Masuk kembali melalui **Masuk**. Dalam demo lokal, pilih nama akun terdaftar. Versi multiakun menggunakan email dan kata sandi.

## Admin utama
Di server, staf mengajukan akun dari halaman Masuk. Di demo lokal, pilih **Masuk → Ajukan akun pendamping atau kemahasiswaan**, lalu gunakan **Jelajahi demo admin & peran lain** untuk mencoba persetujuan.

1. Buka **Kelola akses**. Muat ulang akun untuk melihat pendaftaran terbaru dari perangkat atau sesi lain. Cari nama, NIM, email atau UKM, atau pilih filter status dan peran.
2. Pilih **Tinjau** atau **Atur peran**. Periksa identitas dan penugasan pengguna secara terpisah sebelum menyetujui. Email pendaftaran belum diverifikasi oleh layanan eksternal.
3. Pilih satu peran aktif. Untuk petugas, pilih satu atau beberapa UKM, atau Semua UKM bila memang ditugaskan lintas unit. Jika pengguna dijadikan atlet, lengkapi NIM, UKM dan jenis kelaminnya.
4. Tinjau ringkasan lalu simpan. Nonaktifkan akun untuk menghentikan akses tanpa menghapus riwayat. Perubahan peran membatalkan sesi server pengguna tersebut. Halaman lama yang sudah terbuka dapat tetap menampilkan data yang sebelumnya dimuat sampai dimuat ulang.
5. Hanya akun admin utama hasil penyiapan awal yang dapat mengelola akses. Peran akun ini dikunci untuk menjaga akses administrasi.

| Peran | Cakupan |
| --- | --- |
| Atlet | Profil dan jurnal sendiri serta program UKM terkait |
| Pelatih | Atlet dan program latihan UKM penugasan |
| Nutrisionis/Dietisien | Atlet dan catatan gizi UKM penugasan |
| Psikolog | Atlet dan catatan mental UKM penugasan |
| Fisioterapis | Atlet dan catatan cedera UKM penugasan |
| Pengurus UKM | Direktori dan program UKM penugasan, tanpa jawaban kesehatan |
| Biro Kemahasiswaan, Kabag Prestasi, Admin Kemahasiswaan | Direktori seluruh atlet dan UKM, tanpa jawaban kesehatan |
| Admin | Seluruh UKM, atlet, dan data pemantauan, tanpa pengelolaan hak akses |
| Admin utama | Cakupan admin beserta persetujuan dan pengaturan peran |

## Batas uji coba
Versi server berjalan pada localhost. Tidak ada publikasi, integrasi SSO, pengiriman OTP, pemulihan kata sandi, atau sinkronisasi langsung. Muat ulang halaman untuk mengambil perubahan dari pengguna lain. Pembaruan dokumen yang sama secara bersamaan belum memiliki resolusi konflik penuh. Gunakan data fiktif selama pengujian.

Sebelum memakai data kesehatan nyata, lakukan kajian privasi, validasi klinis, pengujian keamanan dan peninjauan izin akses. Siapkan infrastruktur HTTPS, autentikasi kampus dan verifikasi identitas, pencadangan terenkripsi, pengelolaan persetujuan, audit akses dan kebijakan retensi. Penyimpanan basis data lokal belum terenkripsi. Jangan sajikan folder sumber yang berisi basis data lewat server berkas statis.

## Keterbacaan dan tema

Tampilan mengikuti tema perangkat. Jika penampil HTML menetapkan atribut `data-theme="dark"` atau `data-theme="light"` pada elemen `html`, seluruh palet mengikuti tema tersebut. Peramban lama tanpa dukungan CSS `light-dark()` menggunakan palet terang.

Untuk memeriksa kontras, jalankan `python build.py` lalu `python tests/contrast.py` dengan Playwright Python dan Chromium terpasang. Pengujian menggunakan data demo di peramban sementara, mencakup tampilan desktop, ponsel, tema yang dipaksakan penampil, dan menu sesuai peran. Target pengujian teks pada warna latar solid adalah 4,5 banding 1. Periksa pula teks di atas foto dan gradasi secara visual.

## Pengembangan
- portal.js, portal.css dan photo.js menangani pendaftaran dan foto. access.js dan server.py mengatur akun dan izin. test_roles.py menguji cakupan tiap peran dengan data sementara.
- Gunakan `python build.py` untuk membuat berkas demo tunggal dan arsip sumber di folder dist sejajar dengan direktori sumber.
- Logo berasal dari arsip pengguna. Ilustrasi pelari dibuat dengan AI. Font Plus Jakarta Sans dan ikon Lucide disertakan dengan lisensinya.
