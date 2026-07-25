/* ==========================================================================
   SAMPLE INITIAL DATA
   Pre-populates the app with realistic Indonesian teacher teaching logs.
   Updated for SMP Negeri 1 Sampit (Kota: Sampit).
   ========================================================================== */

const sampleProfileData = {
  namaSekolah: "SMP Negeri 1 Sampit",
  alamatSekolah: "Jl. Ahmad Yani No. 12, Sampit, Kabupaten Kotawaringin Timur, Kalimantan Tengah",
  kotaSekolah: "Sampit",
  namaGuru: "Drs. Budi Santoso, M.Pd.",
  nipGuru: "19750812 200003 1 002",
  mataPelajaran: "Bahasa Indonesia, Sastra Indonesia",
  kelasDefault: "VII-A",
  tahunAjaran: "2025/2026",
  semester: "Ganjil",
  namaKepalaSekolah: "Hj. Endang Rahayu, S.Pd., M.M.",
  nipKepalaSekolah: "19680315 199412 2 001",
  ttdGuruDefault: "",
  ttdKepalaSekolahDefault: ""
};

// DIRECTORY WALI KELAS PER KELAS (SMP FORMAT: VII-A, VII-B, VIII-A, VIII-B, IX)
const sampleWaliKelasList = [
  {
    id: "wali-1",
    kelas: "VII-A",
    namaWaliKelas: "Anita Wijaya, S.Pd., M.Si.",
    nipWaliKelas: "19820410 200604 2 005"
  },
  {
    id: "wali-2",
    kelas: "VII-B",
    namaWaliKelas: "Dra. Ratna Dewi, M.Si.",
    nipWaliKelas: "19790615 200501 2 004"
  },
  {
    id: "wali-3",
    kelas: "VIII-A",
    namaWaliKelas: "Hendra Kurniawan, S.Pd.",
    nipWaliKelas: "19881105 201402 1 003"
  },
  {
    id: "wali-4",
    kelas: "VIII-B",
    namaWaliKelas: "Ahmad Fauzi, S.Pd.",
    nipWaliKelas: "19910320 201903 1 008"
  },
  {
    id: "wali-5",
    kelas: "IX",
    namaWaliKelas: "Drs. Budi Santoso, M.Pd.",
    nipWaliKelas: "19750812 200003 1 002"
  }
];

// Generate realistic dummy signature SVG Data URL for clean initial visual presentation
function generateMockSignatureDataUrl(nameText) {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');
  
  ctx.strokeStyle = '#1e4ed8';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  ctx.beginPath();
  ctx.moveTo(30, 70);
  ctx.bezierCurveTo(70, 20, 110, 110, 150, 40);
  ctx.bezierCurveTo(180, 10, 210, 90, 260, 65);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(20, 95);
  ctx.quadraticCurveTo(150, 115, 270, 90);
  ctx.stroke();

  return canvas.toDataURL();
}

const mockGuruSig1 = generateMockSignatureDataUrl("Budi Santoso");
const mockGuruSig2 = generateMockSignatureDataUrl("Anita Wijaya");
const mockGuruSig3 = generateMockSignatureDataUrl("Hendra Kurniawan");
const mockGuruSig4 = generateMockSignatureDataUrl("Ratna Dewi");
const mockKepsekSig = generateMockSignatureDataUrl("Endang Rahayu");

sampleProfileData.ttdGuruDefault = mockGuruSig1;
sampleProfileData.ttdKepalaSekolahDefault = mockKepsekSig;

// MASTER DATABASE GURU DENGAN DUKUNGAN MULTI-MAPEL
const sampleTeachersList = [
  {
    id: "guru-1",
    namaGuru: "Drs. Budi Santoso, M.Pd.",
    nipGuru: "19750812 200003 1 002",
    mataPelajaran: "Bahasa Indonesia, Sastra Indonesia",
    ttdGuru: mockGuruSig1
  },
  {
    id: "guru-2",
    namaGuru: "Anita Wijaya, S.Pd., M.Si.",
    nipGuru: "19820410 200604 2 005",
    mataPelajaran: "Matematika",
    ttdGuru: mockGuruSig2
  },
  {
    id: "guru-3",
    namaGuru: "Hendra Kurniawan, S.Pd.",
    nipGuru: "19881105 201402 1 003",
    mataPelajaran: "Bahasa Inggris",
    ttdGuru: mockGuruSig3
  },
  {
    id: "guru-4",
    namaGuru: "Dra. Ratna Dewi, M.Si.",
    nipGuru: "19790615 200501 2 004",
    mataPelajaran: "IPA Terpadu",
    ttdGuru: mockGuruSig4
  },
  {
    id: "guru-5",
    namaGuru: "Ahmad Fauzi, S.Pd.",
    nipGuru: "19910320 201903 1 008",
    mataPelajaran: "IPS Terpadu",
    ttdGuru: ""
  }
];

const sampleJournalEntries = [
  {
    id: "jurnal-201",
    tanggal: "2026-07-25",
    pertemuanKe: 1,
    jamKe: "Jam 1 - 2 (07.00 - 08.30)",
    kelas: "VII-A",
    mataPelajaran: "Bahasa Indonesia",
    namaGuru: "Drs. Budi Santoso, M.Pd.",
    nipGuru: "19750812 200003 1 002",
    materi: "Menulis Teks Deskripsi Lingkungan Sekolah",
    tujuanPembelajaran: "Siswa mampu mengidentifikasi struktur teks deskripsi dan menyusun paragraf deskriptif.",
    hadir: 32,
    sakit: 1,
    izin: 1,
    alpa: 0,
    absenSiswaList: "Sakit: Andi Pratama (Demam)\nIzin: Siti Nurhaliza (Lomba O2SN)",
    catatanKegiatan: "Diskusi kelompok berjalan sangat aktif. Beberapa siswa perlu pendampingan lebih lanjut.",
    penugasan: "Mencari 1 artikel deskripsi untuk dianalisis strukturnya.",
    ttdGuru: mockGuruSig1,
    ttdKepalaSekolah: mockKepsekSig,
    status: "Verified"
  },
  {
    id: "jurnal-202",
    tanggal: "2026-07-25",
    pertemuanKe: 2,
    jamKe: "Jam 3 - 4 (08.45 - 10.15)",
    kelas: "VII-A",
    mataPelajaran: "Matematika",
    namaGuru: "Anita Wijaya, S.Pd., M.Si.",
    nipGuru: "19820410 200604 2 005",
    materi: "Bilangan Bulat: Operasi Penjumlahan & Pengurangan Bilangan Bulat",
    tujuanPembelajaran: "Siswa memahami konsep garis bilangan dan menyelesaikan penjumlahan bilangan negatif.",
    hadir: 32,
    sakit: 1,
    izin: 1,
    alpa: 0,
    absenSiswaList: "Sakit: Andi Pratama\nIzin: Siti Nurhaliza",
    catatanKegiatan: "Siswa mengerjakan soal latihan di papan tulis dengan sangat antusias.",
    penugasan: "Latihan Soal LKS Halaman 15 No. 1-10.",
    ttdGuru: mockGuruSig2,
    ttdKepalaSekolah: mockKepsekSig,
    status: "Verified"
  },
  {
    id: "jurnal-203",
    tanggal: "2026-07-25",
    pertemuanKe: 3,
    jamKe: "Jam 5 - 6 (10.30 - 12.00)",
    kelas: "IX",
    mataPelajaran: "Bahasa Inggris",
    namaGuru: "Hendra Kurniawan, S.Pd.",
    nipGuru: "19881105 201402 1 003",
    materi: "Report Text: Natural Phenomena and Animals",
    tujuanPembelajaran: "Siswa dapat menyusun teks report sederhana secara rinci.",
    hadir: 32,
    sakit: 1,
    izin: 1,
    alpa: 0,
    absenSiswaList: "Sakit: Andi Pratama\nIzin: Siti Nurhaliza",
    catatanKegiatan: "Siswa berpasangan menyusun draf teks report di kelas.",
    penugasan: "Membuat teks Report Singkat 4 paragraf.",
    ttdGuru: mockGuruSig3,
    ttdKepalaSekolah: mockKepsekSig,
    status: "Verified"
  },
  {
    id: "jurnal-102",
    tanggal: "2026-07-22",
    pertemuanKe: 1,
    jamKe: "Jam 3 - 4 (08.45 - 10.15)",
    kelas: "VIII-A",
    mataPelajaran: "Bahasa Indonesia",
    namaGuru: "Drs. Budi Santoso, M.Pd.",
    nipGuru: "19750812 200003 1 002",
    materi: "Analisis Unsur-Unsur Berita",
    tujuanPembelajaran: "Siswa dapat menganalisis unsur 5W+1H dalam teks berita.",
    hadir: 34,
    sakit: 0,
    izin: 0,
    alpa: 0,
    absenSiswaList: "Nihil (Hadir Semua)",
    catatanKegiatan: "Pembelajaran menggunakan media Quizizz interaktif.",
    penugasan: "Mengerjakan latihan LKPD Halaman 20.",
    ttdGuru: mockGuruSig1,
    ttdKepalaSekolah: mockKepsekSig,
    status: "Verified"
  }
];
