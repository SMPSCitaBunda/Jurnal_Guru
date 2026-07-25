# 📘 Jurnal Mengajar Guru Modern

Aplikasi Web **Jurnal Mengajar Guru** Single-Page Application (SPA) berbasis HTML5, CSS3, dan Vanilla JavaScript modern untuk mempermudah guru di Indonesia dalam mencatat, mengelola, merekap, dan mencetak agenda jurnal mengajar harian (Kurikulum Merdeka & K13).

---

## 🌟 Fitur Utama

1. **Dashboard Analytics & Chart**:
   - Ringkasan total jam mengajar, persentase kehadiran siswa, dan sesi pembelajaran.
   - Grafik batang jam pelajaran per kelas & doughnut chart rekapitulasi kehadiran (Chart.js).
2. **Form Input Jurnal Harian**:
   - Tanggal, Jam Ke- (1-2, 3-4, dst.), Kelas, Mapel, Mode Pembelajaran.
   - Tujuan Pembelajaran (TP / KD) & Sub-Materi.
   - Counter Kehadiran Siswa (Hadir, Sakit, Izin, Alpa) + Catatan Nama Siswa.
   - Catatan Refleksi, Kendala, & Tindak Lanjut Pembelajaran.
3. **Daftar & Filter Jurnal Interaktif**:
   - Tabel riwayat dengan pencarian cepat (search bar) & filter per kelas/bulan.
   - Fitur **Edit**, **Duplikat**, **Lihat Detail Modal**, dan **Hapus**.
4. **Rekap & Cetak Laporan Resmi (Print-Ready)**:
   - Format KOP Sekolah Resmi & Lembar Pengesahan Tanda Tangan Guru & Kepala Sekolah.
   - Siap dicetak langsung via browser (`Ctrl + P` / `Cmd + P`) atau disimpan dalam bentuk PDF.
5. **Export Excel / CSV**:
   - Mendukung ekspor data jurnal ke CSV dengan encoding BOM UTF-8 (dapat langsung dibuka di Microsoft Excel).
6. **Backup & Restore JSON**:
   - Simpan dan pulihkan seluruh data jurnal serta profil guru ke file JSON secara aman.
7. **Offline-First (LocalStorage)**:
   - Data disimpan secara otomatis di browser lokal tanpa memerlukan koneksi internet atau server backend.
8. **Dark Mode & Responsive UI**:
   - Beralih tema gelap (dark mode) & terang (light mode) dengan satu klik.

---

## 📁 Struktur Berkas

```
jurnal-mengajar-guru/
├── index.html        # Struktur utama UI tabbed dashboard & print report
├── styles.css        # Design System (Emerald Theme, Dark Mode, Glassmorphism, Print CSS)
├── app.js            # Logic & State Management, LocalStorage CRUD, Filter, Export
└── README.md         # Dokumentasi petunjuk penggunaan
```

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi ini dapat dijalankan langsung tanpa instalasi backend atau build step:

1. Buka folder `C:\Users\User\.gemini\antigravity\scratch\jurnal-mengajar-guru`.
2. Klik ganda file `index.html` untuk membuka aplikasi di browser pilihan Anda (Google Chrome, Microsoft Edge, Firefox, dll.).
3. Atau jalankan dev server lokal (misal: Live Server atau `npx serve .`).

---

## 📝 Lisensi & Penggunaan
Dikembangkan untuk mendukung efisiensi administrasi mengajar para guru dan pendidik di Indonesia.
