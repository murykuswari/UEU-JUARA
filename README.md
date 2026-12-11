# UEU JUARA – Jurnal Unggul Akselerasi Raga Atlet

Monitoring atlet UKM Universitas Esa Unggul.

Dasbor profil dan pendampingan atlet UKM olahraga Universitas Esa Unggul. Satu halaman web (HTML + JavaScript tanpa build) yang menggabungkan:

- **Gizi (ADIME)**: asesmen, diagnosis, intervensi dan monitoring gizi atlet
- **Mental**: check-in harian, mood mingguan, kesiapan tanding, skrining PHQ-9/GAD-7
- **Risiko cedera**: wellness Hooper, beban sRPE, OSTRC-H2, penilaian fisioterapis
- **Program latihan** mingguan per UKM dari pelatih
- Peran: admin, pelatih, nutrisionis/dietisien, psikolog, fisioterapis, atlet
- Verifikasi email OTP dan ringkasan lewat Gmail, ekspor ke Google Drive, kartu profil media sosial

## Menjalankan

Buka `index.html` lewat server statis apa pun, misalnya:

    python3 -m http.server 8000

Tanpa database (mode lokal) aplikasi memuat data contoh fiktif: 8 UKM, 48 atlet dan akun contoh tiap peran, tersimpan di `localStorage`. Fitur database, Gmail dan Drive berjalan saat dibuka sebagai artifact Claude.

## Struktur berkas

Urutan muat skrip: `core.js`, `adime.js`, `prog.js`, `gizi.js`, `hub.js`, `views.js`, `mental.js`, `cedera.js`, `drive.js`, `mail.js`, `boot.js`.

Hasil pemantauan bukan diagnosis medis atau psikologis.
