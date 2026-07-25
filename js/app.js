/* ==========================================================================
   MAIN APPLICATION ENGINE (app.js)
   Handles state management, Class-First Workflow, Multi-Mapel Teacher Auto-Fill,
   Master Directory Wali Kelas Per-Kelas, Full CRUD for Teachers & Wali Kelas,
   Chronological Time Sorting, Paper Size Selection (A4, F4/Folio, Letter, Legal),
   Print Location City ("Sampit"), Parent Portal View (Link Shareable for Parents).
   ========================================================================== */

let appProfile = {};
let journalEntries = [];
let teachersList = [];
let waliKelasList = [];
let selectedClassForInput = null;
let editingJournalId = null;
let editingTeacherId = null;
let editingWaliId = null;
let attendanceChart = null;
let isParentPortalMode = false;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadAppData();
  initNavigation();
  initFormEvents();
  initTeacherAutoFill();
  initFilterEvents();
  checkParentPortalMode();
  renderDashboard();
  renderJournalTable();
  renderTeachersTable();
  renderWaliKelasTable();
  renderClassSelectionCards();
  renderParentPortalView();
  populateProfileForm();
  populateClassDropdowns();
  populateTeacherDatalist();
  setDefaultFormValues();
});

// Load Data from LocalStorage or Fallback to Sample Data
function loadAppData() {
  const savedProfile = localStorage.getItem('jurnal_profile_v1');
  const savedEntries = localStorage.getItem('jurnal_entries_v1');
  const savedTeachers = localStorage.getItem('jurnal_teachers_v1');
  const savedWaliKelas = localStorage.getItem('jurnal_walikelas_v1');

  if (savedProfile) {
    appProfile = JSON.parse(savedProfile);
  } else {
    appProfile = { ...sampleProfileData };
    saveProfileData();
  }

  if (savedEntries) {
    journalEntries = JSON.parse(savedEntries);
  } else {
    journalEntries = [...sampleJournalEntries];
    saveJournalData();
  }

  if (savedTeachers) {
    teachersList = JSON.parse(savedTeachers);
  } else {
    teachersList = [...sampleTeachersList];
    saveTeachersData();
  }

  if (savedWaliKelas) {
    waliKelasList = JSON.parse(savedWaliKelas);
  } else {
    waliKelasList = [...sampleWaliKelasList];
    saveWaliKelasData();
  }
}

function saveProfileData() {
  localStorage.setItem('jurnal_profile_v1', JSON.stringify(appProfile));
}

function saveJournalData() {
  localStorage.setItem('jurnal_entries_v1', JSON.stringify(journalEntries));
}

function saveTeachersData() {
  localStorage.setItem('jurnal_teachers_v1', JSON.stringify(teachersList));
}

function saveWaliKelasData() {
  localStorage.setItem('jurnal_walikelas_v1', JSON.stringify(waliKelasList));
}

// CHECK PARENT PORTAL URL PARAMETERS (?mode=orangtua or ?view=orangtua)
function checkParentPortalMode() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('mode') === 'orangtua' || urlParams.get('view') === 'orangtua' || window.location.hash === '#portal-orangtua') {
    isParentPortalMode = true;
    document.body.classList.add('parent-portal-active');
    
    // Auto switch to Parent Portal Tab
    const portalBtn = document.querySelector('[data-tab="parentPortalTab"]');
    if (portalBtn) portalBtn.click();

    showToast('Selamat datang di Portal Pemantauan Jurnal Orang Tua Siswa', 'info');
  }
}

// COPY SHAREABLE LINK FOR PARENTS
function copyParentPortalLink() {
  const baseUrl = window.location.origin + window.location.pathname;
  const parentUrl = baseUrl + '?mode=orangtua#portal-orangtua';

  navigator.clipboard.writeText(parentUrl).then(() => {
    showToast('🔗 Link Portal Orang Tua berhasil disalin ke clipboard! Siap dibagikan ke WhatsApp.', 'success');
  }).catch(() => {
    prompt('Salin Link Portal Orang Tua di bawah ini:', parentUrl);
  });
}

// Navigation Tabs Handler
function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      navBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetElem = document.getElementById(targetTab);
      if (targetElem) targetElem.classList.add('active');

      if (targetTab === 'dashboardTab') {
        renderDashboard();
      } else if (targetTab === 'formTab') {
        renderClassSelectionCards();
        if (!selectedClassForInput && !editingJournalId) {
          backToClassSelection();
        }
      } else if (targetTab === 'historyTab') {
        renderJournalTable();
        populateClassDropdowns();
      } else if (targetTab === 'settingsTab') {
        renderTeachersTable();
        renderWaliKelasTable();
      } else if (targetTab === 'parentPortalTab') {
        renderParentPortalView();
      }
    });
  });
}

// RENDER PARENT PORTAL VIEW (READ-ONLY FOR PARENTS)
function renderParentPortalView() {
  const container = document.getElementById('parentPortalContent');
  if (!container) return;

  const filterKelasElem = document.getElementById('parentClassFilter');
  const selectedKelas = filterKelasElem ? filterKelasElem.value : '';

  // Populate Class Filter
  if (filterKelasElem) {
    const presetClasses = ["VII-A", "VII-B", "VIII-A", "VIII-B", "IX"];
    const uniqueClasses = [...new Set([...presetClasses, ...journalEntries.map(j => j.kelas)])];
    let options = '<option value="">-- Pilih Kelas Siswa --</option>';
    uniqueClasses.forEach(k => {
      options += `<option value="${k}" ${selectedKelas === k ? 'selected' : ''}>${k}</option>`;
    });
    filterKelasElem.innerHTML = options;
  }

  let filtered = [...journalEntries];
  if (selectedKelas) {
    filtered = filtered.filter(j => j.kelas === selectedKelas);
  }

  // Sort Chronologically (Newest first for parents timeline view)
  filtered.sort((a, b) => sortEntriesChronologically(a, b, false));

  const schoolTitle = appProfile.namaSekolah || 'SMP Negeri 1 Sampit';
  document.getElementById('parentSchoolTitle').textContent = schoolTitle;
  document.getElementById('parentSchoolAddress').textContent = appProfile.alamatSekolah || '';

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:3rem; color:var(--text-muted);">
        <i class="fas fa-folder-open" style="font-size:3rem; margin-bottom:1rem; color:var(--border-color);"></i>
        <p>Belum ada data jurnal mengajar tercatat untuk pilihan kelas ini.</p>
      </div>
    `;
    return;
  }

  let html = '';
  filtered.forEach(item => {
    const guruNama = item.namaGuru || appProfile.namaGuru;
    const dateIndo = formatDateIndo(item.tanggal);
    const matchedWali = waliKelasList.find(w => w.kelas.toLowerCase() === item.kelas.toLowerCase());
    const waliNama = matchedWali ? matchedWali.namaWaliKelas : '-';

    html += `
      <div class="parent-journal-card" style="background:#fff; border-radius:var(--radius-lg); border:1px solid var(--border-color); padding:1.25rem; margin-bottom:1.25rem; box-shadow:var(--shadow-sm);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.5rem; border-bottom:1px solid var(--border-color); padding-bottom:0.75rem; margin-bottom:0.75rem;">
          <div>
            <span class="badge badge-info" style="font-size:0.85rem; padding:0.3rem 0.6rem;">${item.kelas}</span>
            <span style="font-size:0.85rem; color:var(--text-muted); margin-left:0.5rem;"><i class="fas fa-user-shield"></i> Wali Kelas: ${waliNama}</span>
            <h3 style="margin-top:0.35rem; color:var(--primary); font-size:1.1rem; font-weight:700;">${item.materi}</h3>
          </div>
          <div style="text-align:right;">
            <span style="font-weight:700; color:var(--text-main); font-size:0.9rem;"><i class="fas fa-calendar-day"></i> ${dateIndo}</span>
            <div style="font-size:0.8rem; color:var(--text-muted);">${item.jamKe || 'Pertemuan ' + item.pertemuanKe}</div>
          </div>
        </div>

        <div class="grid-2" style="gap:1rem; font-size:0.9rem;">
          <div>
            <p style="margin-bottom:0.35rem;"><strong><i class="fas fa-book"></i> Mata Pelajaran:</strong> ${item.mataPelajaran}</p>
            <p style="margin-bottom:0.35rem;"><strong><i class="fas fa-user-tie"></i> Guru Pengajar:</strong> ${guruNama}</p>
            ${item.tujuanPembelajaran ? `<p style="margin-bottom:0.35rem; color:var(--text-muted);"><strong><i class="fas fa-bullseye"></i> Indikator TP:</strong> ${item.tujuanPembelajaran}</p>` : ''}
          </div>

          <div style="background:var(--bg-main); padding:0.75rem; border-radius:var(--radius-md);">
            <p style="font-weight:700; color:var(--text-main); margin-bottom:0.25rem;"><i class="fas fa-chart-user"></i> Rekapitulasi Kehadiran Kelas:</p>
            <div style="display:flex; gap:0.75rem; font-size:0.85rem; margin-bottom:0.35rem;">
              <span style="color:var(--success); font-weight:700;">Hadir: ${item.hadir}</span>
              <span style="color:var(--warning); font-weight:700;">Sakit: ${item.sakit}</span>
              <span style="color:var(--info); font-weight:700;">Izin: ${item.izin}</span>
              <span style="color:var(--danger); font-weight:700;">Alpa: ${item.alpa}</span>
            </div>
            ${item.absenSiswaList ? `<div style="font-size:0.75rem; color:var(--danger); white-space:pre-line;">${item.absenSiswaList}</div>` : ''}
          </div>
        </div>

        ${item.penugasan ? `
          <div style="margin-top:0.75rem; background:var(--warning-bg); border:1px solid #fde68a; padding:0.6rem 0.85rem; border-radius:var(--radius-md); font-size:0.85rem; color:#92400e;">
            <strong><i class="fas fa-pen-ruler"></i> Tugas / PR Siswa:</strong> ${item.penugasan}
          </div>
        ` : ''}

        ${item.catatanKegiatan ? `
          <div style="margin-top:0.5rem; font-size:0.85rem; color:var(--text-muted); font-style:italic;">
            <i class="fas fa-comment-dots"></i> Catatan Pembelajaran: "${item.catatanKegiatan}"
          </div>
        ` : ''}
      </div>
    `;
  });

  container.innerHTML = html;
}

// RENDER STEP 1: CLASS SELECTION CARDS
function renderClassSelectionCards() {
  const gridContainer = document.getElementById('classSelectionGrid');
  if (!gridContainer) return;

  const presetClasses = ["VII-A", "VII-B", "VIII-A", "VIII-B", "IX"];
  const historyClasses = journalEntries.map(j => j.kelas);
  if (appProfile.kelasDefault) historyClasses.push(appProfile.kelasDefault);

  const allUniqueClasses = [...new Set([...presetClasses, ...historyClasses])].filter(Boolean);

  gridContainer.innerHTML = '';

  allUniqueClasses.forEach(kelasName => {
    const classEntries = journalEntries.filter(j => j.kelas === kelasName);
    const count = classEntries.length;
    
    // Find designated Wali Kelas for this class
    const waliObj = waliKelasList.find(w => w.kelas.toLowerCase() === kelasName.toLowerCase());
    const waliName = waliObj ? waliObj.namaWaliKelas : 'Belum diatur';

    let lastDateText = 'Belum ada jurnal';
    if (count > 0) {
      const sorted = [...classEntries].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      lastDateText = `Terakhir: ${formatDateIndo(sorted[0].tanggal)}`;
    }

    const card = document.createElement('div');
    card.className = 'class-card';
    card.onclick = () => selectClassForJournal(kelasName);
    card.innerHTML = `
      <div>
        <div class="class-card-header">
          <div class="class-card-title">${kelasName}</div>
          <div class="class-card-icon"><i class="fas fa-chalkboard-user"></i></div>
        </div>
        <div class="class-card-meta">
          <span><i class="fas fa-user-shield"></i> Wali Kelas: ${waliName}</span>
          <span><i class="fas fa-file-signature"></i> ${count} Pertemuan Tercatat</span>
          <span><i class="fas fa-clock"></i> ${lastDateText}</span>
        </div>
      </div>
      <div class="class-card-action">
        <span>Isi Jurnal Kelas Ini</span>
        <i class="fas fa-arrow-right"></i>
      </div>
    `;
    gridContainer.appendChild(card);
  });
}

// SELECT CLASS & TRANSITION TO STEP 2 (FORM INPUT)
function selectClassForJournal(kelasName) {
  selectedClassForInput = kelasName;

  document.getElementById('classSelectionStep').style.display = 'none';
  document.getElementById('journalFormStep').style.display = 'block';

  document.getElementById('activeClassName').textContent = kelasName;
  document.getElementById('entryKelas').value = kelasName;

  const classEntries = journalEntries.filter(j => j.kelas === kelasName);
  let nextPertemuan = 1;
  if (classEntries.length > 0) {
    const maxP = Math.max(...classEntries.map(e => parseInt(e.pertemuanKe) || 0));
    nextPertemuan = maxP + 1;
  }
  document.getElementById('entryPertemuan').value = nextPertemuan;

  showToast(`Kelas ${kelasName} dipilih! Silakan isi jurnal mengajar.`, 'info');
}

function handleCustomClassSelect() {
  const customInput = document.getElementById('customClassNameInput').value.trim();
  if (!customInput) {
    showToast('Harap masukkan nama kelas terlebih dahulu!', 'warning');
    return;
  }
  selectClassForJournal(customInput);
}

function backToClassSelection() {
  selectedClassForInput = null;
  editingJournalId = null;
  document.getElementById('journalFormStep').style.display = 'none';
  document.getElementById('classSelectionStep').style.display = 'block';
  document.getElementById('journalForm').reset();
  setDefaultFormValues();
}

// Populate Teacher Datalist for Auto-Complete & Auto-Fill
function populateTeacherDatalist() {
  const datalist = document.getElementById('teachersDatalist');
  if (!datalist) return;

  let optionsHtml = '';
  teachersList.forEach(t => {
    optionsHtml += `<option value="${t.namaGuru}">${t.mataPelajaran ? t.mataPelajaran + ' - ' : ''}NIP: ${t.nipGuru || '-'}</option>`;
  });
  datalist.innerHTML = optionsHtml;
}

// AUTO-FILL ENGINE WITH MULTI-MAPEL SUPPORT (1 GURU BISA BANYAK MAPEL)
function initTeacherAutoFill() {
  const inputNamaGuru = document.getElementById('entryNamaGuru');
  if (!inputNamaGuru) return;

  const handleAutoFill = () => {
    const enteredName = inputNamaGuru.value.trim();
    if (!enteredName) return;

    // Find teacher in master database
    const matchedTeacher = teachersList.find(t => t.namaGuru.toLowerCase() === enteredName.toLowerCase());

    if (matchedTeacher) {
      const inputNip = document.getElementById('entryNipGuru');
      const inputMapel = document.getElementById('entryMapel');
      const mapelDatalist = document.getElementById('mapelDatalist');

      if (matchedTeacher.nipGuru) inputNip.value = matchedTeacher.nipGuru;

      // Handle Multi-Mapel (split by comma if multiple subjects exist)
      if (matchedTeacher.mataPelajaran) {
        const mapelArray = matchedTeacher.mataPelajaran.split(',').map(m => m.trim()).filter(Boolean);
        
        if (mapelDatalist) {
          let mapelOptions = '';
          mapelArray.forEach(m => {
            mapelOptions += `<option value="${m}">`;
          });
          mapelDatalist.innerHTML = mapelOptions;
        }

        if (mapelArray.length > 1) {
          inputMapel.value = mapelArray[0]; // Set first as default
          showToast(`Guru mengampu ${mapelArray.length} Mapel: [${mapelArray.join(' | ')}]. Silakan pilih yang diajar hari ini.`, 'info');
        } else {
          inputMapel.value = matchedTeacher.mataPelajaran;
          showToast(`Auto-fill: NIP & Mapel ${matchedTeacher.namaGuru} dimuat!`, 'success');
        }
      }

      if (matchedTeacher.ttdGuru) {
        document.getElementById('entryTtdGuru').value = matchedTeacher.ttdGuru;
        const imgPreview = document.getElementById('previewTtdGuruForm');
        imgPreview.src = matchedTeacher.ttdGuru;
        imgPreview.style.display = 'block';
        const placeholder = imgPreview.parentElement.querySelector('.signature-placeholder');
        if (placeholder) placeholder.style.display = 'none';
      }
    }
  };

  inputNamaGuru.addEventListener('change', handleAutoFill);
  inputNamaGuru.addEventListener('input', (e) => {
    const matched = teachersList.some(t => t.namaGuru === e.target.value);
    if (matched) handleAutoFill();
  });
}

// Populate Class Dropdowns dynamically
function populateClassDropdowns() {
  const presetClasses = ["VII-A", "VII-B", "VIII-A", "VIII-B", "IX"];
  const uniqueClasses = [...new Set([...presetClasses, ...journalEntries.map(j => j.kelas)])];

  const printClassSelect = document.getElementById('printClassSelect');
  if (printClassSelect) {
    let options = '<option value="">-- Pilih Kelas --</option>';
    uniqueClasses.forEach(k => {
      options += `<option value="${k}">${k}</option>`;
    });
    printClassSelect.innerHTML = options;
  }
}

// Set Default Values for Form Entry
function setDefaultFormValues() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('entryTanggal').value = today;
  document.getElementById('entryPertemuan').value = getNextPertemuanNumber();
  
  if (appProfile.namaGuru) {
    document.getElementById('entryNamaGuru').value = appProfile.namaGuru;
  }
  if (appProfile.nipGuru) {
    document.getElementById('entryNipGuru').value = appProfile.nipGuru;
  }
  if (appProfile.kelasDefault) {
    document.getElementById('entryKelas').value = appProfile.kelasDefault;
  }
  if (appProfile.mataPelajaran) {
    document.getElementById('entryMapel').value = appProfile.mataPelajaran;
  }
  
  // Set default teacher signature if available
  if (appProfile.ttdGuruDefault) {
    document.getElementById('entryTtdGuru').value = appProfile.ttdGuruDefault;
    const imgPreview = document.getElementById('previewTtdGuruForm');
    imgPreview.src = appProfile.ttdGuruDefault;
    imgPreview.style.display = 'block';
    const placeholder = imgPreview.parentElement.querySelector('.signature-placeholder');
    if (placeholder) placeholder.style.display = 'none';
  }

  // Set default headmaster signature if available
  if (appProfile.ttdKepalaSekolahDefault) {
    document.getElementById('entryTtdKepsek').value = appProfile.ttdKepalaSekolahDefault;
    const imgPreview = document.getElementById('previewTtdKepsekForm');
    imgPreview.src = appProfile.ttdKepalaSekolahDefault;
    imgPreview.style.display = 'block';
    const placeholder = imgPreview.parentElement.querySelector('.signature-placeholder');
    if (placeholder) placeholder.style.display = 'none';
  }
}

function getNextPertemuanNumber() {
  if (journalEntries.length === 0) return 1;
  const maxPertemuan = Math.max(...journalEntries.map(e => parseInt(e.pertemuanKe) || 0));
  return maxPertemuan + 1;
}

// Populate Profile Settings Form
function populateProfileForm() {
  document.getElementById('settingNamaSekolah').value = appProfile.namaSekolah || '';
  document.getElementById('settingAlamatSekolah').value = appProfile.alamatSekolah || '';
  document.getElementById('settingKotaSekolah').value = appProfile.kotaSekolah || 'Sampit';
  document.getElementById('settingNamaGuru').value = appProfile.namaGuru || '';
  document.getElementById('settingNipGuru').value = appProfile.nipGuru || '';
  document.getElementById('settingMapel').value = appProfile.mataPelajaran || '';
  document.getElementById('settingKelasDefault').value = appProfile.kelasDefault || '';
  document.getElementById('settingTahunAjaran').value = appProfile.tahunAjaran || '';
  document.getElementById('settingSemester').value = appProfile.semester || '';
  document.getElementById('settingNamaKepsek').value = appProfile.namaKepalaSekolah || '';
  document.getElementById('settingNipKepsek').value = appProfile.nipKepalaSekolah || '';

  if (appProfile.ttdGuruDefault) {
    document.getElementById('settingTtdGuru').value = appProfile.ttdGuruDefault;
    const img = document.getElementById('previewTtdGuruSetting');
    img.src = appProfile.ttdGuruDefault;
    img.style.display = 'block';
    img.parentElement.querySelector('.signature-placeholder').style.display = 'none';
  }

  if (appProfile.ttdKepalaSekolahDefault) {
    document.getElementById('settingTtdKepsek').value = appProfile.ttdKepalaSekolahDefault;
    const img = document.getElementById('previewTtdKepsekSetting');
    img.src = appProfile.ttdKepalaSekolahDefault;
    img.style.display = 'block';
    img.parentElement.querySelector('.signature-placeholder').style.display = 'none';
  }
}

// Form Submission & Event Registrations
function initFormEvents() {
  const journalForm = document.getElementById('journalForm');
  journalForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const namaGuruVal = document.getElementById('entryNamaGuru').value.trim();
    const nipGuruVal = document.getElementById('entryNipGuru').value.trim();
    const mapelVal = document.getElementById('entryMapel').value.trim();
    const ttdGuruVal = document.getElementById('entryTtdGuru').value || appProfile.ttdGuruDefault || '';

    const entryData = {
      id: editingJournalId || 'jurnal-' + Date.now(),
      tanggal: document.getElementById('entryTanggal').value,
      pertemuanKe: parseInt(document.getElementById('entryPertemuan').value) || 1,
      jamKe: document.getElementById('entryJam').value,
      kelas: document.getElementById('entryKelas').value,
      mataPelajaran: mapelVal,
      namaGuru: namaGuruVal || appProfile.namaGuru,
      nipGuru: nipGuruVal || appProfile.nipGuru,
      materi: document.getElementById('entryMateri').value,
      tujuanPembelajaran: document.getElementById('entryTujuan').value,
      hadir: parseInt(document.getElementById('entryHadir').value) || 0,
      sakit: parseInt(document.getElementById('entrySakit').value) || 0,
      izin: parseInt(document.getElementById('entryIzin').value) || 0,
      alpa: parseInt(document.getElementById('entryAlpa').value) || 0,
      absenSiswaList: document.getElementById('entryAbsenList').value,
      catatanKegiatan: document.getElementById('entryCatatan').value,
      penugasan: document.getElementById('entryPenugasan').value,
      ttdGuru: ttdGuruVal,
      ttdKepalaSekolah: document.getElementById('entryTtdKepsek').value || appProfile.ttdKepalaSekolahDefault || '',
      status: 'Verified'
    };

    if (namaGuruVal) {
      registerOrUpdateTeacher(namaGuruVal, nipGuruVal, mapelVal, ttdGuruVal);
    }

    if (editingJournalId) {
      const idx = journalEntries.findIndex(j => j.id === editingJournalId);
      if (idx !== -1) {
        journalEntries[idx] = entryData;
      }
      showToast('Jurnal mengajar berhasil diperbarui!', 'success');
      editingJournalId = null;
      document.getElementById('formSubmitBtnText').textContent = 'Simpan Jurnal Mengajar';
    } else {
      journalEntries.unshift(entryData);
      showToast('Jurnal mengajar baru berhasil ditambahkan!', 'success');
    }

    saveJournalData();
    journalForm.reset();
    setDefaultFormValues();
    populateClassDropdowns();
    populateTeacherDatalist();
    renderClassSelectionCards();
    renderParentPortalView();
    
    document.querySelector('[data-tab="historyTab"]').click();
  });

  // Profile Settings Form Save
  const profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();

    appProfile = {
      namaSekolah: document.getElementById('settingNamaSekolah').value,
      alamatSekolah: document.getElementById('settingAlamatSekolah').value,
      kotaSekolah: document.getElementById('settingKotaSekolah').value || 'Sampit',
      namaGuru: document.getElementById('settingNamaGuru').value,
      nipGuru: document.getElementById('settingNipGuru').value,
      mataPelajaran: document.getElementById('settingMapel').value,
      kelasDefault: document.getElementById('settingKelasDefault').value,
      tahunAjaran: document.getElementById('settingTahunAjaran').value,
      semester: document.getElementById('settingSemester').value,
      namaKepalaSekolah: document.getElementById('settingNamaKepsek').value,
      nipKepalaSekolah: document.getElementById('settingNipKepsek').value,
      ttdGuruDefault: document.getElementById('settingTtdGuru').value,
      ttdKepalaSekolahDefault: document.getElementById('settingTtdKepsek').value
    };

    if (appProfile.namaGuru) {
      registerOrUpdateTeacher(appProfile.namaGuru, appProfile.nipGuru, appProfile.mataPelajaran, appProfile.ttdGuruDefault);
    }

    saveProfileData();
    populateClassDropdowns();
    populateTeacherDatalist();
    renderClassSelectionCards();
    renderParentPortalView();
    showToast('Identitas sekolah & profil berhasil disimpan!', 'success');
  });

  // Add / Edit Teacher Form Submission in Settings
  const addTeacherForm = document.getElementById('addTeacherForm');
  if (addTeacherForm) {
    addTeacherForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = document.getElementById('newTeacherName').value.trim();
      const nip = document.getElementById('newTeacherNip').value.trim();
      const mapel = document.getElementById('newTeacherMapel').value.trim();

      if (nama) {
        if (editingTeacherId) {
          const idx = teachersList.findIndex(t => t.id === editingTeacherId);
          if (idx !== -1) {
            teachersList[idx].namaGuru = nama;
            teachersList[idx].nipGuru = nip;
            teachersList[idx].mataPelajaran = mapel;
          }
          showToast(`Data Guru ${nama} berhasil diperbarui!`, 'success');
          cancelEditTeacher();
        } else {
          registerOrUpdateTeacher(nama, nip, mapel, '');
          showToast(`Guru ${nama} berhasil ditambahkan ke Database Master!`, 'success');
        }
        addTeacherForm.reset();
        saveTeachersData();
        renderTeachersTable();
        populateTeacherDatalist();
      }
    });
  }

  // Add / Edit Wali Kelas Form Submission in Settings
  const addWaliForm = document.getElementById('addWaliForm');
  if (addWaliForm) {
    addWaliForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const kelas = document.getElementById('newWaliKelasName').value.trim();
      const nama = document.getElementById('newWaliNama').value.trim();
      const nip = document.getElementById('newWaliNip').value.trim();

      if (kelas && nama) {
        if (editingWaliId) {
          const idx = waliKelasList.findIndex(w => w.id === editingWaliId);
          if (idx !== -1) {
            waliKelasList[idx].kelas = kelas;
            waliKelasList[idx].namaWaliKelas = nama;
            waliKelasList[idx].nipWaliKelas = nip;
          }
          showToast(`Data Wali Kelas ${kelas} berhasil diperbarui!`, 'success');
          cancelEditWaliKelas();
        } else {
          registerOrUpdateWaliKelas(kelas, nama, nip);
          showToast(`Wali Kelas untuk ${kelas} berhasil disimpan!`, 'success');
        }
        addWaliForm.reset();
        saveWaliKelasData();
        renderWaliKelasTable();
        renderClassSelectionCards();
      }
    });
  }
}

// EDIT & DELETE HANDLERS FOR MASTER TEACHERS
function editTeacher(id) {
  const teacher = teachersList.find(t => t.id === id);
  if (!teacher) return;

  editingTeacherId = id;
  document.getElementById('newTeacherName').value = teacher.namaGuru;
  document.getElementById('newTeacherNip').value = teacher.nipGuru || '';
  document.getElementById('newTeacherMapel').value = teacher.mataPelajaran || '';

  document.getElementById('teacherFormTitle').textContent = '✏️ Edit Data Guru';
  document.getElementById('teacherSubmitBtnText').textContent = 'Perbarui Data Guru';
  document.getElementById('cancelTeacherEditBtn').style.display = 'inline-block';

  showToast(`Memuat data guru ${teacher.namaGuru} untuk diedit`, 'info');
}

function cancelEditTeacher() {
  editingTeacherId = null;
  const addTeacherForm = document.getElementById('addTeacherForm');
  if (addTeacherForm) addTeacherForm.reset();

  document.getElementById('teacherFormTitle').textContent = '+ Tambah Data Guru Baru (Multi-Mapel)';
  document.getElementById('teacherSubmitBtnText').textContent = 'Simpan Guru ke Database';
  document.getElementById('cancelTeacherEditBtn').style.display = 'none';
}

function deleteTeacher(id) {
  if (confirm('Apakah Anda yakin ingin menghapus data guru ini dari Master Database?')) {
    teachersList = teachersList.filter(t => t.id !== id);
    saveTeachersData();
    renderTeachersTable();
    populateTeacherDatalist();
    showToast('Data guru dihapus dari Master Database', 'info');
  }
}

// EDIT & DELETE HANDLERS FOR MASTER WALI KELAS
function editWaliKelas(id) {
  const wali = waliKelasList.find(w => w.id === id);
  if (!wali) return;

  editingWaliId = id;
  document.getElementById('newWaliKelasName').value = wali.kelas;
  document.getElementById('newWaliNama').value = wali.namaWaliKelas;
  document.getElementById('newWaliNip').value = wali.nipWaliKelas || '';

  document.getElementById('waliFormTitle').textContent = '✏️ Edit Data Wali Kelas';
  document.getElementById('waliSubmitBtnText').textContent = 'Perbarui Wali Kelas';
  document.getElementById('cancelWaliEditBtn').style.display = 'inline-block';

  showToast(`Memuat data Wali Kelas ${wali.kelas} untuk diedit`, 'info');
}

function cancelEditWaliKelas() {
  editingWaliId = null;
  const addWaliForm = document.getElementById('addWaliForm');
  if (addWaliForm) addWaliForm.reset();

  document.getElementById('waliFormTitle').textContent = '+ Tambah / Atur Wali Kelas';
  document.getElementById('waliSubmitBtnText').textContent = 'Simpan Wali Kelas';
  document.getElementById('cancelWaliEditBtn').style.display = 'none';
}

function deleteWaliKelas(id) {
  if (confirm('Apakah Anda yakin ingin menghapus data Wali Kelas ini?')) {
    waliKelasList = waliKelasList.filter(w => w.id !== id);
    saveWaliKelasData();
    renderWaliKelasTable();
    renderClassSelectionCards();
    showToast('Data Wali Kelas berhasil dihapus', 'info');
  }
}

// Auto-Register or Update Teacher in Master Directory (Supports Multi-Mapel)
function registerOrUpdateTeacher(nama, nip, mapel, ttd) {
  const existingIdx = teachersList.findIndex(t => t.namaGuru.toLowerCase() === nama.toLowerCase());
  if (existingIdx !== -1) {
    if (nip) teachersList[existingIdx].nipGuru = nip;
    if (mapel) {
      const existingMapel = teachersList[existingIdx].mataPelajaran ? teachersList[existingIdx].mataPelajaran.split(',').map(m => m.trim()) : [];
      const newMapel = mapel.split(',').map(m => m.trim());
      const combined = [...new Set([...existingMapel, ...newMapel])].filter(Boolean).join(', ');
      teachersList[existingIdx].mataPelajaran = combined;
    }
    if (ttd) teachersList[existingIdx].ttdGuru = ttd;
  } else {
    teachersList.push({
      id: 'guru-' + Date.now(),
      namaGuru: nama,
      nipGuru: nip || '',
      mataPelajaran: mapel || '',
      ttdGuru: ttd || ''
    });
  }
  saveTeachersData();
}

// REGISTER OR UPDATE WALI KELAS DIRECTORY
function registerOrUpdateWaliKelas(kelas, nama, nip) {
  const existingIdx = waliKelasList.findIndex(w => w.kelas.toLowerCase() === kelas.toLowerCase());
  if (existingIdx !== -1) {
    waliKelasList[existingIdx].namaWaliKelas = nama;
    waliKelasList[existingIdx].nipWaliKelas = nip || '';
  } else {
    waliKelasList.push({
      id: 'wali-' + Date.now(),
      kelas: kelas,
      namaWaliKelas: nama,
      nipWaliKelas: nip || ''
    });
  }
  saveWaliKelasData();
}

// Render Master Database Teachers Table in Settings Tab
function renderTeachersTable() {
  const tbody = document.getElementById('teachersTableTbody');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (teachersList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Belum ada data guru tersimpan.</td></tr>`;
    return;
  }

  teachersList.forEach((t, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align:center;">${index + 1}</td>
      <td><strong>${t.namaGuru}</strong></td>
      <td>${t.nipGuru || '-'}</td>
      <td><span class="badge badge-info">${t.mataPelajaran || '-'}</span></td>
      <td>
        <div style="display:flex; gap:0.35rem;">
          <button onclick="editTeacher('${t.id}')" class="btn btn-secondary btn-sm" title="Edit Guru"><i class="fas fa-edit"></i></button>
          <button onclick="deleteTeacher('${t.id}')" class="btn btn-danger btn-sm" title="Hapus Guru"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// RENDER MASTER DATABASE WALI KELAS TABLE IN SETTINGS TAB
function renderWaliKelasTable() {
  const tbody = document.getElementById('waliKelasTableTbody');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (waliKelasList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Belum ada data wali kelas tersimpan.</td></tr>`;
    return;
  }

  waliKelasList.forEach((w, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align:center;">${index + 1}</td>
      <td><span class="badge badge-info" style="font-size:0.85rem;">${w.kelas}</span></td>
      <td><strong>${w.namaWaliKelas}</strong></td>
      <td>${w.nipWaliKelas || '-'}</td>
      <td>
        <div style="display:flex; gap:0.35rem;">
          <button onclick="editWaliKelas('${w.id}')" class="btn btn-secondary btn-sm" title="Edit Wali Kelas"><i class="fas fa-edit"></i></button>
          <button onclick="deleteWaliKelas('${w.id}')" class="btn btn-danger btn-sm" title="Hapus Wali Kelas"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render Dashboard & Chart Analytics
function renderDashboard() {
  const totalEntries = journalEntries.length;
  document.getElementById('statTotalJurnal').textContent = totalEntries;

  let totalHadir = 0, totalSakit = 0, totalIzin = 0, totalAlpa = 0;
  journalEntries.forEach(j => {
    totalHadir += (j.hadir || 0);
    totalSakit += (j.sakit || 0);
    totalIzin += (j.izin || 0);
    totalAlpa += (j.alpa || 0);
  });

  const totalSiswaSession = totalHadir + totalSakit + totalIzin + totalAlpa;
  const attendanceRate = totalSiswaSession > 0 ? ((totalHadir / totalSiswaSession) * 100).toFixed(1) : 100;
  
  document.getElementById('statPersentaseHadir').textContent = attendanceRate + '%';
  document.getElementById('statTotalAbsen').textContent = (totalSakit + totalIzin + totalAlpa);

  // Render Attendance Pie Chart
  const ctx = document.getElementById('attendanceChart').getContext('2d');
  
  if (attendanceChart) {
    attendanceChart.destroy();
  }

  attendanceChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Hadir', 'Sakit', 'Izin', 'Alpa'],
      datasets: [{
        data: [totalHadir, totalSakit, totalIzin, totalAlpa],
        backgroundColor: ['#10b981', '#f59e0b', '#06b6d4', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { family: 'Plus Jakarta Sans', size: 13, weight: 600 } }
        }
      },
      cutout: '70%'
    }
  });

  // Recent Activity Table on Dashboard
  const recentTbody = document.getElementById('recentActivityTbody');
  recentTbody.innerHTML = '';

  const recentList = [...journalEntries].sort((a, b) => sortEntriesChronologically(a, b, false)).slice(0, 5);
  if (recentList.length === 0) {
    recentTbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding:2rem; color:var(--text-muted);">Belum ada data jurnal mengajar.</td></tr>`;
    return;
  }

  recentList.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${formatDateIndo(item.tanggal)}</strong><br><small style="color:var(--text-muted);">${item.jamKe || 'Pertemuan ' + item.pertemuanKe}</small></td>
      <td><span class="badge badge-info">${item.kelas}</span></td>
      <td>
        <strong>${item.materi}</strong><br>
        <small style="color:var(--text-muted);"><i class="fas fa-user-tie"></i> ${item.namaGuru || appProfile.namaGuru}</small>
      </td>
      <td>H: ${item.hadir} | S: ${item.sakit} | I: ${item.izin} | A: ${item.alpa}</td>
      <td>${item.ttdGuru ? '<span class="badge badge-success"><i class="fas fa-check"></i> Ada TTD</span>' : '<span class="badge badge-warning">Belum TTD</span>'}</td>
    `;
    recentTbody.appendChild(tr);
  });
}

// HELPER: CHRONOLOGICAL TIME SORTING (TANGGAL + JAM MENGAJAR / PERTEMUAN KE)
function sortEntriesChronologically(a, b, ascending = true) {
  // Primary sort by Tanggal
  if (a.tanggal !== b.tanggal) {
    return ascending ? a.tanggal.localeCompare(b.tanggal) : b.tanggal.localeCompare(a.tanggal);
  }

  // Secondary sort by Jam Mengajar / Pertemuan Ke
  const getJamOrder = (item) => {
    if (item.jamKe) {
      const match = item.jamKe.match(/\d+/);
      if (match) return parseInt(match[0]);
    }
    return parseInt(item.pertemuanKe) || 0;
  };

  return ascending ? getJamOrder(a) - getJamOrder(b) : getJamOrder(b) - getJamOrder(a);
}

// Render History Journal Table with Search & Filters
function renderJournalTable() {
  const tbody = document.getElementById('journalTableTbody');
  const searchInput = document.getElementById('searchJournal').value.toLowerCase();
  const filterKelas = document.getElementById('filterKelas').value;
  const filterTanggal = document.getElementById('filterTanggal').value;

  tbody.innerHTML = '';

  let filtered = journalEntries.filter(item => {
    const matchSearch = item.materi.toLowerCase().includes(searchInput) ||
                        item.mataPelajaran.toLowerCase().includes(searchInput) ||
                        (item.namaGuru && item.namaGuru.toLowerCase().includes(searchInput)) ||
                        (item.catatanKegiatan && item.catatanKegiatan.toLowerCase().includes(searchInput));
    
    const matchKelas = filterKelas === '' || item.kelas === filterKelas;
    const matchTanggal = filterTanggal === '' || item.tanggal === filterTanggal;

    return matchSearch && matchKelas && matchTanggal;
  });

  // Sort Chronologically (by Date & Time)
  filtered.sort((a, b) => sortEntriesChronologically(a, b, true));

  // Populate Unique Class Filter Dropdown
  const kelasSelect = document.getElementById('filterKelas');
  const presetClasses = ["VII-A", "VII-B", "VIII-A", "VIII-B", "IX"];
  const uniqueClasses = [...new Set([...presetClasses, ...journalEntries.map(j => j.kelas)])];
  let kelasOptions = `<option value="">Semua Kelas</option>`;
  uniqueClasses.forEach(k => {
    kelasOptions += `<option value="${k}" ${filterKelas === k ? 'selected' : ''}>${k}</option>`;
  });
  kelasSelect.innerHTML = kelasOptions;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:3rem; color:var(--text-muted);">Data jurnal tidak ditemukan.</td></tr>`;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <strong>${formatDateIndo(item.tanggal)}</strong>
        <div style="font-size:0.8rem; color:var(--text-muted);">${item.jamKe || 'Pertemuan ' + item.pertemuanKe}</div>
      </td>
      <td><span class="badge badge-info">${item.kelas}</span></td>
      <td>
        <strong style="color:var(--primary);">${item.materi}</strong>
        <div style="font-size:0.8rem; color:var(--text-main);"><i class="fas fa-book"></i> ${item.mataPelajaran} &bull; <i class="fas fa-user-tie"></i> ${item.namaGuru || appProfile.namaGuru}</div>
      </td>
      <td>
        <div style="font-size:0.85rem;">
          <span style="color:var(--success); font-weight:700;">H:${item.hadir}</span> | 
          <span style="color:var(--warning); font-weight:700;">S:${item.sakit}</span> | 
          <span style="color:var(--info); font-weight:700;">I:${item.izin}</span> | 
          <span style="color:var(--danger); font-weight:700;">A:${item.alpa}</span>
        </div>
        ${item.absenSiswaList ? `<div style="font-size:0.75rem; color:var(--danger); white-space:pre-line;">${item.absenSiswaList}</div>` : ''}
      </td>
      <td style="max-width:200px; font-size:0.85rem;">${item.catatanKegiatan || '-'}</td>
      <td style="text-align:center;">
        ${item.ttdGuru ? `<img src="${item.ttdGuru}" style="height:36px; border:1px solid var(--border-color); border-radius:4px; padding:2px; background:#fff;">` : '<span class="badge badge-secondary" style="font-size:0.7rem;">Tanda Tangan Basah</span>'}
      </td>
      <td>
        <div style="display:flex; gap:0.35rem;">
          <button onclick="editJournalEntry('${item.id}')" class="btn btn-secondary btn-sm" title="Edit Jurnal"><i class="fas fa-edit"></i></button>
          <button onclick="printSingleEntry('${item.id}')" class="btn btn-outline btn-sm" title="Cetak Entri Ini"><i class="fas fa-print"></i></button>
          <button onclick="deleteJournalEntry('${item.id}')" class="btn btn-danger btn-sm" title="Hapus"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function initFilterEvents() {
  document.getElementById('searchJournal').addEventListener('input', renderJournalTable);
  document.getElementById('filterKelas').addEventListener('change', renderJournalTable);
  document.getElementById('filterTanggal').addEventListener('change', renderJournalTable);
}

// DYNAMIC DOKUMEN CETAK PAPER SIZE INJECTOR (A4, F4/Folio, Letter, Legal)
function applyDynamicPrintPaperSize(paperSizeVal = 'A4') {
  let existingStyle = document.getElementById('dynamic-paper-style');
  if (existingStyle) existingStyle.remove();

  let pageCss = `@page { size: A4 landscape; margin: 10mm 12mm; }`;
  if (paperSizeVal === 'F4') {
    pageCss = `@page { size: 215mm 330mm landscape; margin: 10mm 12mm; }`;
  } else if (paperSizeVal === 'Letter') {
    pageCss = `@page { size: letter landscape; margin: 10mm 12mm; }`;
  } else if (paperSizeVal === 'Legal') {
    pageCss = `@page { size: legal landscape; margin: 10mm 12mm; }`;
  }

  const styleElem = document.createElement('style');
  styleElem.id = 'dynamic-paper-style';
  styleElem.innerHTML = pageCss;
  document.head.appendChild(styleElem);
}

// Edit Entry Handler
function editJournalEntry(id) {
  const item = journalEntries.find(j => j.id === id);
  if (!item) return;

  editingJournalId = id;
  selectClassForJournal(item.kelas);
  
  document.getElementById('entryTanggal').value = item.tanggal;
  document.getElementById('entryPertemuan').value = item.pertemuanKe;
  document.getElementById('entryJam').value = item.jamKe;
  document.getElementById('entryKelas').value = item.kelas;
  document.getElementById('entryMapel').value = item.mataPelajaran;
  document.getElementById('entryNamaGuru').value = item.namaGuru || appProfile.namaGuru;
  document.getElementById('entryNipGuru').value = item.nipGuru || appProfile.nipGuru;
  document.getElementById('entryMateri').value = item.materi;
  document.getElementById('entryTujuan').value = item.tujuanPembelajaran || '';
  document.getElementById('entryHadir').value = item.hadir;
  document.getElementById('entrySakit').value = item.sakit;
  document.getElementById('entryIzin').value = item.izin;
  document.getElementById('entryAlpa').value = item.alpa;
  document.getElementById('entryAbsenList').value = item.absenSiswaList || '';
  document.getElementById('entryCatatan').value = item.catatanKegiatan || '';
  document.getElementById('entryPenugasan').value = item.penugasan || '';

  if (item.ttdGuru) {
    document.getElementById('entryTtdGuru').value = item.ttdGuru;
    const img = document.getElementById('previewTtdGuruForm');
    img.src = item.ttdGuru;
    img.style.display = 'block';
    img.parentElement.querySelector('.signature-placeholder').style.display = 'none';
  }

  if (item.ttdKepalaSekolah) {
    document.getElementById('entryTtdKepsek').value = item.ttdKepalaSekolah;
    const img = document.getElementById('previewTtdKepsekForm');
    img.src = item.ttdKepalaSekolah;
    img.style.display = 'block';
    img.parentElement.querySelector('.signature-placeholder').style.display = 'none';
  }

  document.getElementById('formSubmitBtnText').textContent = 'Perbarui Jurnal Mengajar';
  document.querySelector('[data-tab="formTab"]').click();
  showToast('Memuat data jurnal untuk diedit', 'info');
}

// Delete Entry Handler
function deleteJournalEntry(id) {
  if (confirm('Apakah Anda yakin ingin menghapus jurnal mengajar ini?')) {
    journalEntries = journalEntries.filter(j => j.id !== id);
    saveJournalData();
    renderJournalTable();
    renderDashboard();
    renderClassSelectionCards();
    populateClassDropdowns();
    renderParentPortalView();
    showToast('Jurnal mengajar berhasil dihapus.', 'info');
  }
}

// Image File Signature Upload Handler
function handleSignatureFileUpload(event, targetFieldId, previewImgId) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Harap pilih file gambar (PNG/JPG)', 'danger');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    document.getElementById(targetFieldId).value = dataUrl;

    const imgElem = document.getElementById(previewImgId);
    imgElem.src = dataUrl;
    imgElem.style.display = 'block';

    const placeholder = imgElem.parentElement.querySelector('.signature-placeholder');
    if (placeholder) placeholder.style.display = 'none';

    showToast('File tanda tangan berhasil diunggah', 'success');
  };
  reader.readAsDataURL(file);
}

// Modal Cetak Jurnal Kelas Controls
function openClassPrintModal() {
  populateClassDropdowns();
  const modal = document.getElementById('classPrintModal');
  modal.classList.add('active');
  
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('printDateStart').value = today;
  document.getElementById('printDateEnd').value = today;
}

function closeClassPrintModal() {
  const modal = document.getElementById('classPrintModal');
  modal.classList.remove('active');
}

// CONSOLIDATED CLASS JOURNAL PRINT (CHRONOLOGICAL TIME SORTED + CUSTOM CITY & PAPER SIZE)
function printConsolidatedClassJournal() {
  const targetKelas = document.getElementById('printClassSelect').value;
  const dateStart = document.getElementById('printDateStart').value;
  const dateEnd = document.getElementById('printDateEnd').value;
  const printMode = document.getElementById('printDateMode').value;
  const signatureType = document.getElementById('printSignatureType').value;
  const paperSizeVal = document.getElementById('printPaperSize') ? document.getElementById('printPaperSize').value : 'A4';

  if (!targetKelas) {
    showToast('Harap pilih kelas terlebih dahulu!', 'warning');
    return;
  }

  let matchingEntries = journalEntries.filter(j => {
    if (j.kelas !== targetKelas) return false;
    if (printMode === 'daily') {
      return j.tanggal === dateStart;
    } else {
      return (!dateStart || j.tanggal >= dateStart) && (!dateEnd || j.tanggal <= dateEnd);
    }
  });

  if (matchingEntries.length === 0) {
    showToast(`Tidak ada data mengajar untuk Kelas ${targetKelas} pada tanggal tersebut!`, 'warning');
    return;
  }

  // Dynamic Lookup of Wali Kelas for Target Class from Master Directory
  const matchedWali = waliKelasList.find(w => w.kelas.toLowerCase() === targetKelas.toLowerCase());
  const namaWaliTarget = matchedWali ? matchedWali.namaWaliKelas : (appProfile.namaWaliKelas || '...........................................');
  const nipWaliTarget = matchedWali ? matchedWali.nipWaliKelas : (appProfile.nipWaliKelas || '................................');

  // SORT CHRONOLOGICALLY BY DATE AND JAM MENGAJAR
  matchingEntries.sort((a, b) => sortEntriesChronologically(a, b, true));

  closeClassPrintModal();
  applyDynamicPrintPaperSize(paperSizeVal);

  const printArea = document.getElementById('print-area');
  const kotaCetakText = appProfile.kotaSekolah || 'Sampit';
  
  let periodText = '';
  if (printMode === 'daily' || dateStart === dateEnd) {
    periodText = `Hari / Tanggal: ${formatDateIndo(dateStart)}`;
  } else {
    periodText = `Periode: ${formatDateIndo(dateStart)} s.d. ${formatDateIndo(dateEnd)}`;
  }

  let tableRowsHtml = '';
  matchingEntries.forEach((item, idx) => {
    const guruNama = item.namaGuru || appProfile.namaGuru;
    const guruNip = item.nipGuru ? ` (NIP. ${item.nipGuru})` : '';

    let signatureCell = `<div style="height:45px; border-bottom:1px dotted #888; width:70px; margin:0 auto; font-size:7pt; color:#666; text-align:center; padding-top:28px;">( TTD Basah )</div>`;
    if (signatureType === 'digital' && item.ttdGuru) {
      signatureCell = `<img src="${item.ttdGuru}" style="max-height:50px; max-width:80px;">`;
    }

    tableRowsHtml += `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td style="text-align:center; white-space:nowrap;">
          <strong>${formatDateIndo(item.tanggal)}</strong><br>
          <small>${item.jamKe || 'Pert. ' + item.pertemuanKe}</small>
        </td>
        <td><strong>${item.mataPelajaran}</strong></td>
        <td>
          <strong>${guruNama}</strong>
          <div style="font-size:8.5pt; color:#444;">${guruNip}</div>
        </td>
        <td>
          <strong>${item.materi}</strong>
          ${item.tujuanPembelajaran ? `<div style="font-size:8.5pt; color:#444; margin-top:2px;">TP: ${item.tujuanPembelajaran}</div>` : ''}
        </td>
        <td style="text-align:center; font-size:8.5pt;">
          <strong>H:${item.hadir}</strong> | S:${item.sakit} | I:${item.izin} | A:${item.alpa}
          ${item.absenSiswaList ? `<div style="color:#b91c1c; margin-top:3px; text-align:left; font-size:8pt;">${item.absenSiswaList}</div>` : ''}
        </td>
        <td style="font-size:8.5pt;">${item.catatanKegiatan || '-'}</td>
        <td style="text-align:center; vertical-align:middle;">
          ${signatureCell}
        </td>
      </tr>
    `;
  });

  let kepsekSigArea = `<div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>`;
  let waliKelasSigArea = `<div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>`;

  if (signatureType === 'digital' && appProfile.ttdKepalaSekolahDefault) {
    kepsekSigArea = `<div class="sig-img-container"><img src="${appProfile.ttdKepalaSekolahDefault}"></div>`;
  }

  printArea.innerHTML = `
    <div class="print-header">
      <h2>JURNAL AGENDA MENGAJAR KELAS</h2>
      <h3>${appProfile.namaSekolah || 'SEKOLAH MENENGAH PERTAMA'}</h3>
      <p>${appProfile.alamatSekolah || ''}</p>
    </div>

    <table class="print-meta-table">
      <tr>
        <td width="15%"><strong>Kelas / Rombel</strong></td>
        <td width="2%">:</td>
        <td width="33%"><strong>${targetKelas}</strong></td>
        <td width="15%"><strong>Tahun Ajaran</strong></td>
        <td width="2%">:</td>
        <td width="33%">${appProfile.tahunAjaran || '-'} (${appProfile.semester || 'Ganjil'})</td>
      </tr>
      <tr>
        <td><strong>Wali Kelas</strong></td>
        <td>:</td>
        <td>${namaWaliTarget} ${nipWaliTarget ? '(NIP. ' + nipWaliTarget + ')' : ''}</td>
        <td><strong>Keterangan</strong></td>
        <td>:</td>
        <td>${periodText}</td>
      </tr>
    </table>

    <table class="print-table">
      <thead>
        <tr>
          <th width="4%">No</th>
          <th width="13%">Tanggal / Jam</th>
          <th width="14%">Mata Pelajaran</th>
          <th width="18%">Guru Pengajar</th>
          <th width="24%">Materi & Indikator Pembelajaran</th>
          <th width="12%">Presensi Siswa</th>
          <th width="10%">Catatan Kelas</th>
          <th width="5%">Paraf Basah</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
      </tbody>
    </table>

    <div class="print-signatures">
      <div class="sig-box">
        <p>Mengetahui,</p>
        <p><strong>Kepala Sekolah</strong></p>
        ${kepsekSigArea}
        <p class="sig-name">${appProfile.namaKepalaSekolah || '...........................................'}</p>
        <p class="sig-nip">NIP. ${appProfile.nipKepalaSekolah || '................................'}</p>
      </div>

      <div class="sig-box">
        <p>${kotaCetakText}, ${formatDateIndo(new Date().toISOString().split('T')[0])}</p>
        <p><strong>Wali Kelas ${targetKelas}</strong></p>
        ${waliKelasSigArea}
        <p class="sig-name">${namaWaliTarget}</p>
        <p class="sig-nip">NIP. ${nipWaliTarget || '................................'}</p>
      </div>
    </div>
  `;

  window.print();
}

// Standard Single Journal Report Print
function printFullJournalReport(paperSizeVal = 'A4') {
  applyDynamicPrintPaperSize(paperSizeVal);
  const printArea = document.getElementById('print-area');
  const todayIndo = formatDateIndo(new Date().toISOString().split('T')[0]);
  const kotaCetakText = appProfile.kotaSekolah || 'Sampit';

  // SORT CHRONOLOGICALLY BY DATE AND JAM MENGAJAR
  const sortedList = [...journalEntries].sort((a, b) => sortEntriesChronologically(a, b, true));

  let rowsHtml = '';
  sortedList.forEach((item, index) => {
    const guruNama = item.namaGuru || appProfile.namaGuru;

    rowsHtml += `
      <tr>
        <td style="text-align:center;">${index + 1}</td>
        <td style="text-align:center;">${formatDateIndo(item.tanggal)}</td>
        <td style="text-align:center;">${item.jamKe || 'Pert. ' + item.pertemuanKe}</td>
        <td style="text-align:center;">${item.kelas}</td>
        <td>
          <strong>${item.materi}</strong><br>
          <small style="color:#555;">Mapel: ${item.mataPelajaran} &bull; Guru: ${guruNama}</small>
        </td>
        <td style="text-align:center;">
          H:${item.hadir}<br>S:${item.sakit}<br>I:${item.izin}<br>A:${item.alpa}
        </td>
        <td>${item.catatanKegiatan || '-'}</td>
        <td style="text-align:center; vertical-align:bottom;">
          <div style="height:35px; border-bottom:1px dotted #888; width:60px; margin:0 auto; font-size:7pt; color:#666;">( TTD Basah )</div>
        </td>
      </tr>
    `;
  });

  printArea.innerHTML = `
    <div class="print-header">
      <h2>JURNAL HARIAN MENGAJAR GURU</h2>
      <h3>${appProfile.namaSekolah || 'SEKOLAH MENENGAH PERTAMA'}</h3>
      <p>${appProfile.alamatSekolah || ''}</p>
    </div>

    <table class="print-meta-table">
      <tr>
        <td width="18%"><strong>Nama Guru</strong></td>
        <td width="2%">:</td>
        <td width="30%">${appProfile.namaGuru || '-'}</td>
        <td width="18%"><strong>Tahun Ajaran</strong></td>
        <td width="2%">:</td>
        <td width="30%">${appProfile.tahunAjaran || '-'}</td>
      </tr>
      <tr>
        <td><strong>NIP</strong></td>
        <td>:</td>
        <td>${appProfile.nipGuru || '-'}</td>
        <td><strong>Semester</strong></td>
        <td>:</td>
        <td>${appProfile.semester || '-'}</td>
      </tr>
      <tr>
        <td><strong>Mata Pelajaran</strong></td>
        <td>:</td>
        <td>${appProfile.mataPelajaran || '-'}</td>
        <td><strong>Kelas / Rombel</strong></td>
        <td>:</td>
        <td>${appProfile.kelasDefault || 'Semua Kelas'}</td>
      </tr>
    </table>

    <table class="print-table">
      <thead>
        <tr>
          <th width="4%">No</th>
          <th width="12%">Hari / Tanggal</th>
          <th width="8%">Jam / Pert.</th>
          <th width="8%">Kelas</th>
          <th width="32%">Materi Pembelajaran & Pengajar</th>
          <th width="10%">Presensi</th>
          <th width="16%">Catatan & Kendala</th>
          <th width="10%">Paraf Basah</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="print-signatures">
      <div class="sig-box">
        <p>Mengetahui,</p>
        <p><strong>Kepala ${appProfile.namaSekolah || 'Sekolah'}</strong></p>
        <div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>
        <p class="sig-name">${appProfile.namaKepalaSekolah || '...........................................'}</p>
        <p class="sig-nip">NIP. ${appProfile.nipKepalaSekolah || '................................'}</p>
      </div>

      <div class="sig-box">
        <p>${kotaCetakText}, ${todayIndo}</p>
        <p><strong>Guru Mata Pelajaran</strong></p>
        <div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>
        <p class="sig-name">${appProfile.namaGuru || '...........................................'}</p>
        <p class="sig-nip">NIP. ${appProfile.nipGuru || '................................'}</p>
      </div>
    </div>
  `;

  window.print();
}

function printSingleEntry(id, paperSizeVal = 'A4') {
  applyDynamicPrintPaperSize(paperSizeVal);
  const item = journalEntries.find(j => j.id === id);
  if (!item) return;

  const printArea = document.getElementById('print-area');
  const dateIndo = formatDateIndo(item.tanggal);
  const guruNama = item.namaGuru || appProfile.namaGuru;
  const guruNip = item.nipGuru || appProfile.nipGuru;
  const kotaCetakText = appProfile.kotaSekolah || 'Sampit';

  printArea.innerHTML = `
    <div class="print-header">
      <h2>LEMBAR JURNAL MENGAJAR HARIAN</h2>
      <h3>${appProfile.namaSekolah || 'SEKOLAH'}</h3>
    </div>

    <table class="print-meta-table">
      <tr>
        <td width="20%"><strong>Hari / Tanggal</strong></td>
        <td width="2%">:</td>
        <td width="28%">${dateIndo}</td>
        <td width="20%"><strong>Pertemuan Ke-</strong></td>
        <td width="2%">:</td>
        <td width="28%">${item.pertemuanKe} (${item.jamKe || '-'})</td>
      </tr>
      <tr>
        <td><strong>Mata Pelajaran</strong></td>
        <td>:</td>
        <td>${item.mataPelajaran}</td>
        <td><strong>Kelas / Rombel</strong></td>
        <td>:</td>
        <td>${item.kelas}</td>
      </tr>
      <tr>
        <td><strong>Nama Guru</strong></td>
        <td>:</td>
        <td>${guruNama}</td>
        <td><strong>NIP Guru</strong></td>
        <td>:</td>
        <td>${guruNip}</td>
      </tr>
    </table>

    <table class="print-table" style="margin-top:15px;">
      <tr>
        <th width="30%">Materi Pembelajaran</th>
        <td>${item.materi}</td>
      </tr>
      <tr>
        <th>Tujuan Pembelajaran</th>
        <td>${item.tujuanPembelajaran || '-'}</td>
      </tr>
      <tr>
        <th>Rekapitulasi Presensi</th>
        <td>
          <strong>Hadir:</strong> ${item.hadir} orang | 
          <strong>Sakit:</strong> ${item.sakit} orang | 
          <strong>Izin:</strong> ${item.izin} orang | 
          <strong>Alpa:</strong> ${item.alpa} orang
          ${item.absenSiswaList ? `<div style="margin-top:5px; color:#c53030;"><strong>Daftar Absen:</strong><br>${item.absenSiswaList}</div>` : ''}
        </td>
      </tr>
      <tr>
        <th>Catatan & Refleksi</th>
        <td>${item.catatanKegiatan || '-'}</td>
      </tr>
      <tr>
        <th>Tugas / PR Siswa</th>
        <td>${item.penugasan || '-'}</td>
      </tr>
    </table>

    <div class="print-signatures">
      <div class="sig-box">
        <p>Mengetahui,</p>
        <p><strong>Kepala Sekolah</strong></p>
        <div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>
        <p class="sig-name">${appProfile.namaKepalaSekolah}</p>
        <p class="sig-nip">NIP. ${appProfile.nipKepalaSekolah}</p>
      </div>

      <div class="sig-box">
        <p>${kotaCetakText}, ${dateIndo}</p>
        <p><strong>Guru Mata Pelajaran</strong></p>
        <div style="height:70px; border-bottom:1px solid #000; width:190px; margin:10px auto 4px auto;"></div>
        <p class="sig-name">${guruNama}</p>
        <p class="sig-nip">NIP. ${guruNip}</p>
      </div>
    </div>
  `;

  window.print();
}

// Backup Data JSON Export & Import
function exportBackupJSON() {
  const backup = {
    profile: appProfile,
    teachers: teachersList,
    waliKelas: waliKelasList,
    journals: journalEntries,
    exportedAt: new Date().toISOString()
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Backup_Jurnal_Mengajar_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();

  showToast('File cadangan JSON berhasil diunduh!', 'success');
}

function importBackupJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.profile && data.journals) {
        appProfile = data.profile;
        journalEntries = data.journals;
        if (data.teachers) teachersList = data.teachers;
        if (data.waliKelas) waliKelasList = data.waliKelas;

        saveProfileData();
        saveJournalData();
        saveTeachersData();
        saveWaliKelasData();

        renderDashboard();
        renderJournalTable();
        renderTeachersTable();
        renderWaliKelasTable();
        renderClassSelectionCards();
        renderParentPortalView();
        populateProfileForm();
        populateClassDropdowns();
        populateTeacherDatalist();

        showToast('Data berhasil dipulihkan dari cadangan!', 'success');
      } else {
        showToast('Format file JSON cadangan tidak valid!', 'danger');
      }
    } catch (err) {
      showToast('Gagal membaca file JSON!', 'danger');
    }
  };
  reader.readAsText(file);
}

// Helper Utilities
function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('id-ID', options);
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-check-circle';
  if (type === 'warning') icon = 'fa-exclamation-triangle';
  if (type === 'danger') icon = 'fa-times-circle';

  toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
