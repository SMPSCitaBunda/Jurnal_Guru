/* ==========================================================================
   JURNAL MENGAJAR GURU - APPLICATION LOGIC (JS)
   ========================================================================== */

// --- GLOBAL STATE ---
const STORAGE_KEY_PROFILES = 'jurnal_guru_profile';
const STORAGE_KEY_DATA = 'jurnal_guru_entries';
const STORAGE_KEY_THEME = 'jurnal_guru_theme';

// Default Master Profile
const defaultProfile = {
  nama: 'Budi Santoso, S.Pd.',
  nip: '19850515 201001 1 008',
  mapelUtama: 'Matematika',
  sekolah: 'SMP NEGERI 1 SAMPIT',
  kop1: 'PEMERINTAH KABUPATEN KOTAWARINGIN TIMUR - DINAS PENDIDIKAN',
  alamat: 'Jl. Pendidikan No. 45, Sampit, Kotawaringin Timur | Telp: (0531) 555-0199',
  kota: 'Sampit',
  kepsekNama: 'Drs. H. Ahmad Wijaya, M.Pd.',
  kepsekNip: '19750101 199903 1 002',
  tahunAjaran: '2026/2027',
  semester: 'Ganjil',
  daftarKelas: ['VII-A', 'VII-B', 'VIII-A', 'VIII-B', 'IX-1'],
  daftarMapel: ['Matematika', 'Informatika', 'IPA Terpadu'],
  daftarGuru: ['Budi Santoso, S.Pd.', 'Siti Aminah, M.Pd.', 'Ahmad Fauzi, S.Si.', 'Guru Piket']
};

// Preset Sample Entries (Realistic Indonesian School Data)
const sampleEntries = [
  {
    id: 'jrn-101',
    tanggal: '2026-07-20',
    jamKe: '1 - 2',
    kelas: 'VII-A',
    mapel: 'Matematika',
    mode: 'Tatap Muka (Luring)',
    status: 'Terlaksana',
    tp: 'Peserta didik mampu memahami konsep dasar Bilangan Bulat dan Operasi Hitung Penjumlahan',
    materi: 'Bilangan Bulat: Operasi Penjumlahan & Sifat-Sifat Komutatif',
    hadir: 30,
    sakit: 1,
    izin: 1,
    alpa: 0,
    catatanSiswa: 'Siti (Sakit demam), Rian (Izin acara keluarga)',
    refleksi: 'Siswa antusias mengikuti ice breaking kartu bilangan. Sebagian besar sudah paham aturan penjumlahan tanda positif & negatif.'
  },
  {
    id: 'jrn-102',
    tanggal: '2026-07-21',
    jamKe: '3 - 4',
    kelas: 'VII-B',
    mapel: 'Matematika',
    mode: 'Tatap Muka (Luring)',
    status: 'Terlaksana',
    tp: 'Peserta didik dapat menyelesaikan soal cerita yang berkaitan dengan operasi pengurangan bilangan bulat',
    materi: 'Aplikasi Pengurangan Bilangan Bulat dalam Kehidupan Sehari-hari',
    hadir: 32,
    sakit: 0,
    izin: 0,
    alpa: 0,
    catatanSiswa: '-',
    refleksi: 'Pembelajaran lancar. Kelompok diskusi mampu menyelesaikan 4 dari 5 soal studi kasus dengan tepat.'
  },
  {
    id: 'jrn-103',
    tanggal: '2026-07-22',
    jamKe: '5 - 6',
    kelas: 'VIII-A',
    mapel: 'Matematika',
    mode: 'Praktikum / Laboratorium',
    status: 'Terlaksana',
    tp: 'Peserta didik dapat menentukan koordinat Kartesius titik pada bidang 2D',
    materi: 'Sistem Koordinat Kartesius & Kuadran',
    hadir: 29,
    sakit: 1,
    izin: 0,
    alpa: 1,
    catatanSiswa: 'Doni (Alpa), Maya (Sakit)',
    refleksi: 'Menggunakan Software GeoGebra di Lab Komputer. Siswa sangat aktif saat plot koordinat posisi.'
  },
  {
    id: 'jrn-104',
    tanggal: '2026-07-23',
    jamKe: '1 - 2',
    kelas: 'VIII-B',
    mapel: 'Matematika',
    mode: 'Tatap Muka (Luring)',
    status: 'Terlaksana',
    tp: 'Peserta didik mampu memahami konsep Relasi dan Fungsi',
    materi: 'Relasi & Diagram Panah',
    hadir: 31,
    sakit: 0,
    izin: 1,
    alpa: 0,
    catatanSiswa: 'Fikri (Izin Paskibra)',
    refleksi: 'Perlu pengulangan materi pemetaan domain dan kodomain pada pertemuan berikutnya.'
  },
  {
    id: 'jrn-105',
    tanggal: '2026-07-24',
    jamKe: '3 - 4',
    kelas: 'IX-1',
    mapel: 'Matematika',
    mode: 'Tatap Muka (Luring)',
    status: 'Terlaksana',
    tp: 'Peserta didik mampu menganalisis persamaan kuadrat dengan metode faktorisasi',
    materi: 'Persamaan Kuadrat: Metode Faktorisasi Aljabar',
    hadir: 30,
    sakit: 0,
    izin: 0,
    alpa: 0,
    catatanSiswa: '-',
    refleksi: 'Pembahasan latihan soal berjalan interaktif. 85% siswa sudah tuntas nilai formatif harian.'
  }
];

let appProfile = {};
let journalEntries = [];
let chartJamObj = null;
let chartKehadiranObj = null;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupTheme();
  populateDropdowns();
  setFormDefaultDate();
  renderDashboard();
  renderDaftarTable();
  renderPrintReport();
});

// Load App State
function loadData() {
  const savedProfile = localStorage.getItem(STORAGE_KEY_PROFILES);
  appProfile = savedProfile ? JSON.parse(savedProfile) : defaultProfile;

  const savedEntries = localStorage.getItem(STORAGE_KEY_DATA);
  if (savedEntries) {
    journalEntries = JSON.parse(savedEntries);
  } else {
    journalEntries = sampleEntries;
    saveEntries();
  }

  fillProfileForm();
  document.getElementById('header-school-name').textContent = appProfile.sekolah || 'Aplikasi Jurnal Mengajar';
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(journalEntries));
}

function saveProfileData() {
  localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(appProfile));
}

// --- THEME MANAGEMENT ---
function setupTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem(STORAGE_KEY_THEME, newTheme);
  updateThemeIcon(newTheme);
  renderDashboardCharts(); // Re-render charts for theme contrast
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
}

// --- NAVIGATION & TABS ---
function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

  const targetTab = document.getElementById(`tab-${tabId}`);
  if (targetTab) targetTab.classList.add('active');

  // Activate button
  const navBtns = document.querySelectorAll('.nav-item');
  const indexMap = { 'dashboard': 0, 'form': 1, 'daftar': 2, 'rekap': 3, 'pengaturan': 4 };
  if (navBtns[indexMap[tabId]]) {
    navBtns[indexMap[tabId]].classList.add('active');
  }

  if (tabId === 'dashboard') {
    renderDashboard();
  } else if (tabId === 'daftar') {
    renderDaftarTable();
  } else if (tabId === 'rekap') {
    renderPrintReport();
  }
}

// --- POPULATE DROPDOWNS ---
function populateDropdowns() {
  const selectKelasList = [
    document.getElementById('kelas'),
    document.getElementById('filter-kelas'),
    document.getElementById('rekap-filter-kelas')
  ];

  selectKelasList.forEach(select => {
    if (!select) return;
    const isFilter = select.id.includes('filter');
    select.innerHTML = isFilter ? '<option value="">Semua Kelas</option>' : '<option value="">-- Pilih Kelas --</option>';
    appProfile.daftarKelas.forEach(kls => {
      select.innerHTML += `<option value="${kls}">${kls}</option>`;
    });
  });

  const selectMapel = document.getElementById('mapel');
  if (selectMapel) {
    selectMapel.innerHTML = '<option value="">-- Pilih Mapel --</option>';
    appProfile.daftarMapel.forEach(mpl => {
      selectMapel.innerHTML += `<option value="${mpl}">${mpl}</option>`;
    });
  }

  const selectGuru = document.getElementById('guru_pengajar');
  if (selectGuru) {
    const listGuru = appProfile.daftarGuru && appProfile.daftarGuru.length > 0
      ? appProfile.daftarGuru
      : [appProfile.nama || 'Budi Santoso, S.Pd.'];
    selectGuru.innerHTML = '<option value="">-- Pilih Guru Mengajar --</option>';
    listGuru.forEach(g => {
      selectGuru.innerHTML += `<option value="${g}">${g}</option>`;
    });
  }
}

function setFormDefaultDate() {
  const tglInput = document.getElementById('tanggal');
  if (tglInput && !tglInput.value) {
    const today = new Date().toISOString().split('T')[0];
    tglInput.value = today;
  }
}

// --- DASHBOARD & METRICS ---
function renderDashboard() {
  // Metrics Calculations
  const totalJam = journalEntries.length * 2; // Asumsi 1 sesi = 2 jam pelajaran
  let totalHadir = 0;
  let totalSiswa = 0;

  journalEntries.forEach(item => {
    const h = parseInt(item.hadir) || 0;
    const s = parseInt(item.sakit) || 0;
    const i = parseInt(item.izin) || 0;
    const a = parseInt(item.alpa) || 0;
    totalHadir += h;
    totalSiswa += (h + s + i + a);
  });

  const persenKehadiran = totalSiswa > 0 ? ((totalHadir / totalSiswa) * 100).toFixed(1) : 0;

  document.getElementById('stat-total-jam').textContent = totalJam;
  document.getElementById('stat-persen-kehadiran').textContent = `${persenKehadiran}%`;
  document.getElementById('stat-total-jurnal').textContent = journalEntries.length;
  document.getElementById('stat-total-kelas').textContent = appProfile.daftarKelas.length;

  // Render Activity Feed Table
  const recentTable = document.getElementById('recent-jurnal-table');
  const sorted = [...journalEntries].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 5);

  if (sorted.length === 0) {
    recentTable.innerHTML = `<tr><td colspan="6" class="empty-state"><i class="fa-solid fa-folder-open"></i><p>Belum ada data jurnal mengajar.</p></td></tr>`;
  } else {
    recentTable.innerHTML = sorted.map(item => `
      <tr>
        <td>
          <strong>${formatTanggalIndo(item.tanggal)}</strong><br>
          <small class="text-muted"><i class="fa-regular fa-clock"></i> Jam Ke: ${item.jamKe}</small>
        </td>
        <td>
          <span class="badge badge-info">${item.kelas}</span><br>
          <small>${item.mapel}</small>
        </td>
        <td style="max-width: 250px;">
          <strong>${escapeHtml(item.materi)}</strong><br>
          <small class="text-muted" style="font-size: 0.75rem;">TP: ${escapeHtml(item.tp)}</small>
        </td>
        <td>
          <small><i class="fa-solid fa-check text-success"></i> ${item.hadir} Hadir</small><br>
          <small class="text-muted">S:${item.sakit} | I:${item.izin} | A:${item.alpa}</small>
        </td>
        <td>
          <span class="badge ${item.status === 'Terlaksana' ? 'badge-success' : 'badge-warning'}">${item.status}</span>
        </td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="viewDetail('${item.id}')" title="Lihat Detail"><i class="fa-solid fa-eye"></i></button>
        </td>
      </tr>
    `).join('');
  }

  renderDashboardCharts();
}

function renderDashboardCharts() {
  if (typeof Chart === 'undefined') return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#f1f5f9' : '#334155';
  const gridColor = isDark ? '#232d42' : '#e2e8f0';

  // 1. Chart Jam Mengajar per Kelas
  const classCountMap = {};
  appProfile.daftarKelas.forEach(k => classCountMap[k] = 0);
  journalEntries.forEach(item => {
    if (classCountMap[item.kelas] !== undefined) {
      classCountMap[item.kelas] += 2; // 2 jam pelajaran per sesi
    }
  });

  const ctxJam = document.getElementById('chartJamMengajar').getContext('2d');
  if (chartJamObj) chartJamObj.destroy();
  chartJamObj = new Chart(ctxJam, {
    type: 'bar',
    data: {
      labels: Object.keys(classCountMap),
      datasets: [{
        label: 'Jumlah Jam Pelajaran',
        data: Object.values(classCountMap),
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        borderColor: '#059669',
        borderWidth: 1.5,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true }
      }
    }
  });

  // 2. Chart Rekap Kehadiran Siswa
  let sumHadir = 0, sumSakit = 0, sumIzin = 0, sumAlpa = 0;
  journalEntries.forEach(item => {
    sumHadir += parseInt(item.hadir) || 0;
    sumSakit += parseInt(item.sakit) || 0;
    sumIzin += parseInt(item.izin) || 0;
    sumAlpa += parseInt(item.alpa) || 0;
  });

  const ctxKehadiran = document.getElementById('chartKehadiran').getContext('2d');
  if (chartKehadiranObj) chartKehadiranObj.destroy();
  chartKehadiranObj = new Chart(ctxKehadiran, {
    type: 'doughnut',
    data: {
      labels: ['Hadir', 'Sakit', 'Izin', 'Alpa'],
      datasets: [{
        data: [sumHadir, sumSakit, sumIzin, sumAlpa],
        backgroundColor: ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'],
        borderWidth: 2,
        borderColor: isDark ? '#151c2c' : '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Plus Jakarta Sans' } } }
      }
    }
  });
}

// --- FORM HANDLING (ADD & EDIT) ---
function handleFormSubmit(event) {
  event.preventDefault();

  const entryId = document.getElementById('entry-id').value;
  const newEntry = {
    id: entryId || 'jrn-' + Date.now(),
    tanggal: document.getElementById('tanggal').value,
    jamKe: document.getElementById('jam_ke').value,
    kelas: document.getElementById('kelas').value,
    mapel: document.getElementById('mapel').value,
    guruPengajar: document.getElementById('guru_pengajar').value || appProfile.nama,
    mode: document.getElementById('mode').value,
    status: document.getElementById('status').value,
    tp: document.getElementById('tp').value.trim(),
    materi: document.getElementById('materi').value.trim(),
    hadir: parseInt(document.getElementById('hadir').value) || 0,
    sakit: parseInt(document.getElementById('sakit').value) || 0,
    izin: parseInt(document.getElementById('izin').value) || 0,
    alpa: parseInt(document.getElementById('alpa').value) || 0,
    catatanSiswa: document.getElementById('catatan_siswa').value.trim() || '-',
    refleksi: document.getElementById('refleksi').value.trim() || '-'
  };

  if (entryId) {
    const idx = journalEntries.findIndex(e => e.id === entryId);
    if (idx !== -1) journalEntries[idx] = newEntry;
    showToast('Jurnal mengajar berhasil diperbarui!', 'success');
  } else {
    journalEntries.unshift(newEntry);
    showToast('Jurnal mengajar baru berhasil disimpan!', 'success');
  }

  saveEntries();
  resetForm();
  switchTab('daftar');
}

function editEntry(id) {
  const item = journalEntries.find(e => e.id === id);
  if (!item) return;

  document.getElementById('entry-id').value = item.id;
  document.getElementById('tanggal').value = item.tanggal;
  document.getElementById('jam_ke').value = item.jamKe;
  document.getElementById('kelas').value = item.kelas;
  document.getElementById('mapel').value = item.mapel;
  if (document.getElementById('guru_pengajar')) {
    document.getElementById('guru_pengajar').value = item.guruPengajar || appProfile.nama;
  }
  document.getElementById('mode').value = item.mode;
  document.getElementById('status').value = item.status;
  document.getElementById('tp').value = item.tp;
  document.getElementById('materi').value = item.materi;
  document.getElementById('hadir').value = item.hadir;
  document.getElementById('sakit').value = item.sakit;
  document.getElementById('izin').value = item.izin;
  document.getElementById('alpa').value = item.alpa;
  document.getElementById('catatan_siswa').value = item.catatanSiswa;
  document.getElementById('refleksi').value = item.refleksi;

  document.getElementById('form-title').innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit Jurnal Mengajar`;
  switchTab('form');
}

function duplicateEntry(id) {
  const item = journalEntries.find(e => e.id === id);
  if (!item) return;

  document.getElementById('entry-id').value = '';
  document.getElementById('tanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('jam_ke').value = item.jamKe;
  document.getElementById('kelas').value = item.kelas;
  document.getElementById('mapel').value = item.mapel;
  if (document.getElementById('guru_pengajar')) {
    document.getElementById('guru_pengajar').value = item.guruPengajar || appProfile.nama;
  }
  document.getElementById('mode').value = item.mode;
  document.getElementById('status').value = item.status;
  document.getElementById('tp').value = item.tp;
  document.getElementById('materi').value = item.materi;
  document.getElementById('hadir').value = item.hadir;
  document.getElementById('sakit').value = item.sakit;
  document.getElementById('izin').value = item.izin;
  document.getElementById('alpa').value = item.alpa;
  document.getElementById('catatan_siswa').value = item.catatanSiswa;
  document.getElementById('refleksi').value = item.refleksi;

  document.getElementById('form-title').innerHTML = `<i class="fa-solid fa-copy"></i> Duplikat Jurnal Mengajar`;
  switchTab('form');
  showToast('Form telah diisi dari data duplikat.', 'info');
}

function deleteEntry(id) {
  if (confirm('Apakah Anda yakin ingin menghapus catatan jurnal ini?')) {
    journalEntries = journalEntries.filter(e => e.id !== id);
    saveEntries();
    renderDaftarTable();
    showToast('Jurnal mengajar berhasil dihapus.', 'danger');
  }
}

function resetForm() {
  document.getElementById('jurnal-form').reset();
  document.getElementById('entry-id').value = '';
  document.getElementById('form-title').innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Input Jurnal Mengajar Harian`;
  setFormDefaultDate();
}

// --- TABLE & FILTERING ---
function renderDaftarTable() {
  const searchQuery = (document.getElementById('filter-search').value || '').toLowerCase();
  const kelasFilter = document.getElementById('filter-kelas').value;
  const bulanFilter = document.getElementById('filter-bulan').value;

  const filtered = journalEntries.filter(item => {
    const matchSearch = item.materi.toLowerCase().includes(searchQuery) ||
                        item.tp.toLowerCase().includes(searchQuery) ||
                        item.kelas.toLowerCase().includes(searchQuery) ||
                        item.mapel.toLowerCase().includes(searchQuery);

    const matchKelas = !kelasFilter || item.kelas === kelasFilter;

    let matchBulan = true;
    if (bulanFilter) {
      const month = item.tanggal.split('-')[1];
      matchBulan = month === bulanFilter;
    }

    return matchSearch && matchKelas && matchBulan;
  }).sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const tbody = document.getElementById('all-jurnal-table');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-state"><i class="fa-solid fa-folder-open"></i><p>Tidak ada data jurnal yang sesuai dengan filter.</p></td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>
        <strong>${formatTanggalIndo(item.tanggal)}</strong><br>
        <small class="text-muted"><i class="fa-regular fa-clock"></i> Jam: ${item.jamKe}</small>
      </td>
      <td><span class="badge badge-info">${item.kelas}</span></td>
      <td>
        <strong>${item.mapel}</strong><br>
        <small class="text-muted"><i class="fa-solid fa-user-tie"></i> ${item.guruPengajar || appProfile.nama}</small>
      </td>
      <td style="max-width: 280px;">
        <strong>${escapeHtml(item.materi)}</strong><br>
        <small class="text-muted" style="font-size: 0.75rem;">TP: ${escapeHtml(item.tp)}</small>
      </td>
      <td>
        <small>H:${item.hadir} | S:${item.sakit} | I:${item.izin} | A:${item.alpa}</small>
      </td>
      <td>
        <span class="badge ${item.status === 'Terlaksana' ? 'badge-success' : 'badge-warning'}">${item.status}</span>
      </td>
      <td style="text-align: center; white-space: nowrap;">
        <button class="btn btn-sm btn-outline" onclick="viewDetail('${item.id}')" title="Detail"><i class="fa-solid fa-eye"></i></button>
        <button class="btn btn-sm btn-outline" onclick="editEntry('${item.id}')" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
        <button class="btn btn-sm btn-outline" onclick="duplicateEntry('${item.id}')" title="Duplikat"><i class="fa-solid fa-copy"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteEntry('${item.id}')" title="Hapus"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

// --- MODAL DETAIL VIEW ---
function viewDetail(id) {
  const item = journalEntries.find(e => e.id === id);
  if (!item) return;

  const contentHtml = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem;">
      <div>
        <small class="text-muted">Tanggal Mengajar</small>
        <p><strong>${formatTanggalIndo(item.tanggal)}</strong> (Jam Ke: ${item.jamKe})</p>
      </div>
      <div>
        <small class="text-muted">Kelas & Mata Pelajaran</small>
        <p><strong>${item.kelas}</strong> - ${item.mapel}</p>
      </div>
      <div>
        <small class="text-muted">Guru Mengajar</small>
        <p><strong><i class="fa-solid fa-user-tie"></i> ${item.guruPengajar || appProfile.nama}</strong></p>
      </div>
      <div>
        <small class="text-muted">Mode Pembelajaran</small>
        <p>${item.mode}</p>
      </div>
      <div>
        <small class="text-muted">Status</small>
        <p><span class="badge ${item.status === 'Terlaksana' ? 'badge-success' : 'badge-warning'}">${item.status}</span></p>
      </div>
    </div>
    
    <div style="margin-bottom: 1rem;">
      <small class="text-muted">Tujuan Pembelajaran (TP / KD)</small>
      <p style="background: var(--slate-100); padding: 0.75rem; border-radius: var(--radius-md); font-weight: 600;">${escapeHtml(item.tp)}</p>
    </div>

    <div style="margin-bottom: 1rem;">
      <small class="text-muted">Materi / Sub-Topik</small>
      <p style="background: var(--slate-100); padding: 0.75rem; border-radius: var(--radius-md);">${escapeHtml(item.materi)}</p>
    </div>

    <div style="margin-bottom: 1rem;">
      <small class="text-muted">Rekap Kehadiran Siswa</small>
      <div style="display: flex; gap: 1rem; margin-top: 0.25rem;">
        <span class="badge badge-success">Hadir: ${item.hadir}</span>
        <span class="badge badge-warning">Sakit: ${item.sakit}</span>
        <span class="badge badge-info">Izin: ${item.izin}</span>
        <span class="badge badge-danger">Alpa: ${item.alpa}</span>
      </div>
      <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.5rem;">Catatan Siswa: ${escapeHtml(item.catatanSiswa)}</p>
    </div>

    <div>
      <small class="text-muted">Refleksi / Kendala & Solusi Pembelajaran</small>
      <p style="background: var(--slate-100); padding: 0.75rem; border-radius: var(--radius-md); font-style: italic;">"${escapeHtml(item.refleksi)}"</p>
    </div>
  `;

  document.getElementById('modal-detail-content').innerHTML = contentHtml;
  document.getElementById('modal-detail').classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// --- PRINT & REKAP REPORT ---
function renderPrintReport() {
  // Update Kop & Metadata Profile in Print Area
  document.getElementById('print-kop-line1').textContent = appProfile.kop1 || 'DINAS PENDIDIKAN';
  document.getElementById('print-school-name').textContent = appProfile.sekolah || 'NAMA SEKOLAH';
  document.getElementById('print-kop-address').textContent = appProfile.alamat || '';
  
  document.getElementById('print-guru-nama').textContent = appProfile.nama;
  document.getElementById('print-guru-nip').textContent = appProfile.nip;
  document.getElementById('print-mapel-utama').textContent = appProfile.mapelUtama;
  document.getElementById('print-tahun-ajaran').textContent = appProfile.tahunAjaran;
  document.getElementById('print-semester').textContent = appProfile.semester;
  
  document.getElementById('print-kepsek-nama').textContent = appProfile.kepsekNama;
  document.getElementById('print-kepsek-nip').textContent = appProfile.kepsekNip;
  document.getElementById('print-guru-nama-sig').textContent = appProfile.nama;
  document.getElementById('print-guru-nip-sig').textContent = appProfile.nip;

  // Tanggal Cetak
  const now = new Date();
  const kotaCetak = appProfile.kota || 'Sampit';
  document.getElementById('print-tgl-cetak').textContent = `${kotaCetak}, ${formatTanggalIndo(now.toISOString().split('T')[0])}`;

  // Filtering for Print Table
  const filterKelas = document.getElementById('rekap-filter-kelas').value;
  const filterBulan = document.getElementById('rekap-filter-bulan').value;

  const bulanNames = {
    '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
    '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
    '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
  };

  document.getElementById('print-bulan-label').textContent = filterBulan ? bulanNames[filterBulan] : 'Semua Bulan';

  const reportItems = journalEntries.filter(item => {
    const matchKelas = !filterKelas || item.kelas === filterKelas;
    let matchBulan = true;
    if (filterBulan) {
      matchBulan = item.tanggal.split('-')[1] === filterBulan;
    }
    return matchKelas && matchBulan;
  }).sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

  const printBody = document.getElementById('print-table-body');
  if (reportItems.length === 0) {
    printBody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 20px;">Tidak ada data jurnal untuk periode ini.</td></tr>`;
    return;
  }

  printBody.innerHTML = reportItems.map((item, idx) => `
    <tr>
      <td style="text-align: center;">${idx + 1}</td>
      <td>${formatTanggalSimple(item.tanggal)}</td>
      <td style="text-align: center;">${item.jamKe}</td>
      <td style="text-align: center;">${item.kelas}</td>
      <td>
        <strong>${escapeHtml(item.guruPengajar || appProfile.nama)}</strong><br>
        <small style="color: #444;">(${escapeHtml(item.mapel)})</small>
      </td>
      <td>
        <strong>TP:</strong> ${escapeHtml(item.tp)}<br>
        <strong>Materi:</strong> ${escapeHtml(item.materi)}
      </td>
      <td style="text-align: center;">
        H:${item.hadir} S:${item.sakit}<br>I:${item.izin} A:${item.alpa}
      </td>
      <td>${escapeHtml(item.refleksi)}</td>
      <td style="text-align: center;">${item.status}</td>
    </tr>
  `).join('');
}

// --- PROFILE SETTINGS ---
function fillProfileForm() {
  document.getElementById('prof-nama').value = appProfile.nama || '';
  document.getElementById('prof-nip').value = appProfile.nip || '';
  document.getElementById('prof-mapel').value = appProfile.mapelUtama || '';
  document.getElementById('prof-sekolah').value = appProfile.sekolah || '';
  document.getElementById('prof-kop1').value = appProfile.kop1 || '';
  document.getElementById('prof-alamat').value = appProfile.alamat || '';
  document.getElementById('prof-kepsek').value = appProfile.kepsekNama || '';
  document.getElementById('prof-kepsek-nip').value = appProfile.kepsekNip || '';
  document.getElementById('prof-ta').value = appProfile.tahunAjaran || '2026/2027';
  document.getElementById('prof-semester').value = appProfile.semester || 'Ganjil';
  if (document.getElementById('prof-daftar-guru')) {
    const listG = appProfile.daftarGuru && appProfile.daftarGuru.length > 0
      ? appProfile.daftarGuru
      : [appProfile.nama || 'Budi Santoso, S.Pd.'];
    document.getElementById('prof-daftar-guru').value = listG.join(', ');
  }
}

function saveProfile(e) {
  e.preventDefault();
  appProfile.nama = document.getElementById('prof-nama').value;
  appProfile.nip = document.getElementById('prof-nip').value;
  appProfile.mapelUtama = document.getElementById('prof-mapel').value;
  appProfile.sekolah = document.getElementById('prof-sekolah').value;
  appProfile.kop1 = document.getElementById('prof-kop1').value;
  appProfile.alamat = document.getElementById('prof-alamat').value;
  appProfile.kepsekNama = document.getElementById('prof-kepsek').value;
  appProfile.kepsekNip = document.getElementById('prof-kepsek-nip').value;
  appProfile.tahunAjaran = document.getElementById('prof-ta').value;
  appProfile.semester = document.getElementById('prof-semester').value;

  const guruStr = document.getElementById('prof-daftar-guru') ? document.getElementById('prof-daftar-guru').value : '';
  if (guruStr) {
    appProfile.daftarGuru = guruStr.split(',').map(s => s.trim()).filter(Boolean);
  }

  saveProfileData();
  populateDropdowns();
  document.getElementById('header-school-name').textContent = appProfile.sekolah;
  showToast('Pengaturan profil guru berhasil diperbarui!', 'success');
}

// --- EXPORT TO EXCEL / CSV ---
function exportCSV() {
  if (journalEntries.length === 0) {
    showToast('Tidak ada data jurnal untuk di-export!', 'warning');
    return;
  }

  const headers = ['No', 'Tanggal', 'Jam Ke', 'Kelas', 'Mata Pelajaran', 'Guru Mengajar', 'Mode', 'Tujuan Pembelajaran (TP)', 'Materi', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Catatan Siswa', 'Refleksi / Kendala', 'Status'];
  
  let csvContent = '\uFEFF'; // UTF-8 BOM for Excel
  csvContent += headers.join(';') + '\n';

  journalEntries.forEach((item, index) => {
    const row = [
      index + 1,
      `"${item.tanggal}"`,
      `"${item.jamKe}"`,
      `"${item.kelas}"`,
      `"${item.mapel}"`,
      `"${(item.guruPengajar || appProfile.nama).replace(/"/g, '""')}"`,
      `"${item.mode}"`,
      `"${item.tp.replace(/"/g, '""')}"`,
      `"${item.materi.replace(/"/g, '""')}"`,
      item.hadir,
      item.sakit,
      item.izin,
      item.alpa,
      `"${item.catatanSiswa.replace(/"/g, '""')}"`,
      `"${item.refleksi.replace(/"/g, '""')}"`,
      `"${item.status}"`
    ];
    csvContent += row.join(';') + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `Jurnal_Mengajar_${appProfile.nama.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('File CSV/Excel berhasil terunduh!', 'success');
}

// --- BACKUP & RESTORE JSON ---
function downloadBackup() {
  const dataPackage = {
    profile: appProfile,
    entries: journalEntries,
    exportedAt: new Date().toISOString()
  };

  const jsonStr = JSON.stringify(dataPackage, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `Backup_JurnalGuru_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Backup data JSON terunduh!', 'success');
}

function importBackup(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(event.target.result);
      if (parsed.profile && parsed.entries) {
        appProfile = parsed.profile;
        journalEntries = parsed.entries;
        saveProfileData();
        saveEntries();
        fillProfileForm();
        populateDropdowns();
        renderDashboard();
        renderDaftarTable();
        showToast('Data berhasil dipulihkan dari backup JSON!', 'success');
      } else {
        alert('Format file JSON backup tidak valid!');
      }
    } catch (err) {
      alert('Gagal membaca file JSON backup.');
    }
  };
  reader.readAsText(file);
}

function confirmResetAll() {
  if (confirm('RESET DATA: Semua data jurnal akan dikembalikan ke data contoh bawaan. Lanjutkan?')) {
    journalEntries = sampleEntries;
    appProfile = defaultProfile;
    saveEntries();
    saveProfileData();
    fillProfileForm();
    populateDropdowns();
    renderDashboard();
    renderDaftarTable();
    showToast('Data berhasil di-reset ke data contoh bawaan.', 'info');
  }
}

// --- HELPER UTILITIES ---
function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  const bulanIndo = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const day = parseInt(parts[2]);
  const month = bulanIndo[parseInt(parts[1]) - 1];
  const year = parts[0];

  return `${day} ${month} ${year}`;
}

function formatTanggalSimple(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = {
    success: 'fa-circle-check',
    danger: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> <span>${msg}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
