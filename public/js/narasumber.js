/**
 * Narasumber Module - RAKORDA II JABAR 2026
 * Manajemen data Narasumber secara manual + Cetak Sertifikat Narasumber (A4 Landscape, Motif Batik)
 * Penyimpanan permanen di localStorage (tersimpan selama tidak dihapus)
 */

const NARASUMBER_STORAGE_KEY = 'RAKORDA2026_NARASUMBER_LIST';
const AWARDS_SEEDED_FLAG = 'RAKORDA2026_AWARDS_SEEDED_V1';
let narasumberList = [];
let editingNarasumberId = null;
let currentSelectedNarasumber = null;

const DESK_PENDAMPINGAN_MANDIRI =
  'Atas komitmen dan peran aktif dalam memberikan pendampingan akreditasi secara mandiri kepada satuan pendidikan, sebagai upaya memperkuat budaya mutu dan meningkatkan kesiapan satuan pendidikan dalam pelaksanaan akreditasi.';

const DESK_KOLABORASI_ORMIT =
  'Atas dukungan, kolaborasi, dan sinergi yang nyata bersama BAN-PDM Provinsi Jawa Barat dalam memperkuat penjaminan dan peningkatan mutu pendidikan.';

const DEFAULT_AWARDS_2026 = [
  {
    id: 'award_2026_01',
    kode: 'RKD-PHG-001',
    qr_code: 'RKD26-RKD-PHG-001',
    nama_lengkap: 'DINAS PENDIDIKAN KABUPATEN BOGOR',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kabupaten Bogor',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/001'
  },
  {
    id: 'award_2026_02',
    kode: 'RKD-PHG-002',
    qr_code: 'RKD26-RKD-PHG-002',
    nama_lengkap: 'DINAS PENDIDIKAN KOTA BEKASI',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kota Bekasi',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/002'
  },
  {
    id: 'award_2026_03',
    kode: 'RKD-PHG-003',
    qr_code: 'RKD26-RKD-PHG-003',
    nama_lengkap: 'DINAS PENDIDIKAN KOTA CIMAHI',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kota Cimahi',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/003'
  },
  {
    id: 'award_2026_04',
    kode: 'RKD-PHG-004',
    qr_code: 'RKD26-RKD-PHG-004',
    nama_lengkap: 'DINAS PENDIDIKAN KABUPATEN SUMEDANG',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kabupaten Sumedang',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/004'
  },
  {
    id: 'award_2026_05',
    kode: 'RKD-PHG-005',
    qr_code: 'RKD26-RKD-PHG-005',
    nama_lengkap: 'DINAS PENDIDIKAN KOTA SUKABUMI',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kota Sukabumi',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/005'
  },
  {
    id: 'award_2026_06',
    kode: 'RKD-PHG-006',
    qr_code: 'RKD26-RKD-PHG-006',
    nama_lengkap: 'DINAS PENDIDIKAN KABUPATEN BANDUNG',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kabupaten Bandung',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/006'
  },
  {
    id: 'award_2026_07',
    kode: 'RKD-PHG-007',
    qr_code: 'RKD26-RKD-PHG-007',
    nama_lengkap: 'DINAS PENDIDIKAN KOTA BANDUNG',
    jabatan: '',
    instansi: 'Dinas Pendidikan Kota Bandung',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'PENDAMPINGAN AKREDITASI MANDIRI',
    deskripsi: DESK_PENDAMPINGAN_MANDIRI,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/007'
  },
  {
    id: 'award_2026_08',
    kode: 'RKD-PHG-008',
    qr_code: 'RKD26-RKD-PHG-008',
    nama_lengkap: 'BBPMP PROVINSI JAWA BARAT',
    jabatan: '',
    instansi: 'BBPMP Provinsi Jawa Barat',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'KOLABORASI DAN SINERGI TERBAIK',
    deskripsi: DESK_KOLABORASI_ORMIT,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/008'
  },
  {
    id: 'award_2026_09',
    kode: 'RKD-PHG-009',
    qr_code: 'RKD26-RKD-PHG-009',
    nama_lengkap: 'PGRI PROVINSI JAWA BARAT',
    jabatan: '',
    instansi: 'PGRI Provinsi Jawa Barat',
    peran: 'Penerima Penghargaan / Anugerah',
    materi: 'ORGANISASI MITRA DENGAN KOLABORASI DAN SINERGI TERBAIK',
    deskripsi: DESK_KOLABORASI_ORMIT,
    nomor_sertifikat: '821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/009'
  }
];

function loadNarasumberFromStorage() {
  narasumberList = [];
  try {
    const raw = localStorage.getItem(NARASUMBER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        narasumberList = parsed;
      }
    }
  } catch (e) {
    console.error("Gagal membaca data narasumber:", e);
  }

  // Seed 9 data resmi Penerima Penghargaan / Anugerah RAKORDA II 2026 otomatis sekali
  try {
    const alreadySeeded = localStorage.getItem(AWARDS_SEEDED_FLAG);
    if (!alreadySeeded || narasumberList.length === 0) {
      const existingIds = new Set(narasumberList.map(x => String(x.id)));
      const existingNames = new Set(narasumberList.map(x => String(x.nama_lengkap || '').trim().toUpperCase()));
      let added = false;
      DEFAULT_AWARDS_2026.forEach(item => {
        if (!existingIds.has(item.id) && !existingNames.has(item.nama_lengkap.toUpperCase())) {
          narasumberList.push({ ...item, created_at: new Date().toISOString() });
          added = true;
        }
      });
      localStorage.setItem(AWARDS_SEEDED_FLAG, '1');
      if (added) saveNarasumberToStorage();
    }
  } catch (e) {
    console.warn("Gagal seed data penghargaan bawaan:", e);
  }
}

function saveNarasumberToStorage() {
  try {
    localStorage.setItem(NARASUMBER_STORAGE_KEY, JSON.stringify(narasumberList));
  } catch (e) {
    console.error("Gagal menyimpan data narasumber:", e);
    if (window.showToast) showToast("Gagal menyimpan ke penyimpanan browser: " + e.message, "danger");
  }
}

function isPenghargaanRole(peran) {
  const p = String(peran || '').toLowerCase();
  return p.includes('penghargaan') || p.includes('anugerah') || p.includes('apresiasi');
}

function generateNextNarasumberCode(peran) {
  const prefix = isPenghargaanRole(peran) ? 'RKD-PHG-' : 'RKD-NRS-';
  let maxNum = 0;
  narasumberList.forEach(item => {
    if (String(item.kode || '').startsWith(prefix)) {
      const m = String(item.kode || '').match(/(\d+)$/);
      if (m) {
        const num = parseInt(m[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
  });
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

function generateDefaultCertNumber(kode, peran) {
  const m = String(kode || '').match(/(\d+)$/);
  const seq = m ? m[1] : String(narasumberList.length + 1).padStart(3, '0');
  const tag = isPenghargaanRole(peran) || String(kode || '').includes('PHG') ? 'PHG' : 'NRS';
  return `821.1/BAN-PDM-JBR/RKD-II/${tag}/XII/2026/${seq}`;
}

window.onNarasumberPeranChange = function() {
  const peran = document.getElementById('nrs-peran')?.value || 'Narasumber';
  const materiLabel = document.getElementById('nrs-materi-label');
  const materiInput = document.getElementById('nrs-materi');
  const noSertInput = document.getElementById('nrs-no-sertifikat');
  if (isPenghargaanRole(peran)) {
    if (materiLabel) materiLabel.textContent = 'Kategori / Bidang Penghargaan (Opsional)';
    if (materiInput) materiInput.placeholder = 'Contoh: Kabupaten/Kota Terbaik Pelaksanaan Akreditasi Tahun 2026';
    if (noSertInput) noSertInput.placeholder = 'Otomatis: 821.1/BAN-PDM-JBR/RKD-II/PHG/XII/2026/001';
  } else {
    if (materiLabel) materiLabel.textContent = 'Materi / Topik Paparan (Opsional)';
    if (materiInput) materiInput.placeholder = 'Contoh: Arah Kebijakan Nasional BSANP dan Persiapan Masa Peralihan Kelembagaan';
    if (noSertInput) noSertInput.placeholder = 'Otomatis: 821.1/BAN-PDM-JBR/RKD-II/NRS/XII/2026/001';
  }
};

window.initNarasumberModule = function() {
  loadNarasumberFromStorage();
  renderNarasumberTable();
  populateNarasumberSelect();
};

window.handleNarasumberFormSubmit = function(event) {
  event.preventDefault();

  const nama = (document.getElementById('nrs-nama')?.value || '').trim();
  const jabatan = (document.getElementById('nrs-jabatan')?.value || '').trim();
  const instansi = (document.getElementById('nrs-instansi')?.value || '').trim();
  const peran = (document.getElementById('nrs-peran')?.value || 'Narasumber').trim();
  const materi = (document.getElementById('nrs-materi')?.value || '').trim();
  const noSertInput = (document.getElementById('nrs-no-sertifikat')?.value || '').trim();

  if (!nama) {
    if (window.showToast) showToast("Nama lengkap narasumber wajib diisi!", "warning");
    return;
  }
  if (!instansi) {
    if (window.showToast) showToast("Instansi / lembaga narasumber wajib diisi!", "warning");
    return;
  }

  if (editingNarasumberId !== null) {
    // Mode Edit
    const idx = narasumberList.findIndex(n => String(n.id) === String(editingNarasumberId));
    if (idx !== -1) {
      const existing = narasumberList[idx];
      narasumberList[idx] = {
        ...existing,
        nama_lengkap: nama,
        jabatan: jabatan,
        instansi: instansi,
        peran: peran || 'Narasumber',
        materi: materi,
        nomor_sertifikat: noSertInput || existing.nomor_sertifikat || generateDefaultCertNumber(existing.kode, peran),
        updated_at: new Date().toISOString()
      };
      saveNarasumberToStorage();
      currentSelectedNarasumber = narasumberList[idx];
      if (window.showToast) showToast(`Data ${nama} berhasil diperbarui & tersimpan permanen!`, "success");
    }
    cancelEditNarasumber();
  } else {
    // Mode Tambah Baru
    const id = 'nrs_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const kode = generateNextNarasumberCode(peran);
    const newItem = {
      id: id,
      kode: kode,
      qr_code: `RKD26-${kode}`,
      nama_lengkap: nama,
      jabatan: jabatan,
      instansi: instansi,
      peran: peran || 'Narasumber',
      materi: materi,
      nomor_sertifikat: noSertInput || generateDefaultCertNumber(kode, peran),
      created_at: new Date().toISOString()
    };
    narasumberList.push(newItem);
    saveNarasumberToStorage();
    currentSelectedNarasumber = newItem;
    resetNarasumberForm();
    if (window.showToast) showToast(`Data ${peran || 'Narasumber'} "${nama}" berhasil disimpan permanen!`, "success");
  }

  renderNarasumberTable();
  populateNarasumberSelect(currentSelectedNarasumber ? currentSelectedNarasumber.id : null);
};

function resetNarasumberForm() {
  const form = document.getElementById('form-narasumber');
  if (form) form.reset();
  const peranEl = document.getElementById('nrs-peran');
  if (peranEl) peranEl.value = 'Narasumber';
  if (window.onNarasumberPeranChange) window.onNarasumberPeranChange();
}

window.editNarasumber = function(id) {
  const item = narasumberList.find(n => String(n.id) === String(id));
  if (!item) return;

  editingNarasumberId = item.id;
  document.getElementById('nrs-nama').value = item.nama_lengkap || '';
  document.getElementById('nrs-jabatan').value = item.jabatan || '';
  document.getElementById('nrs-instansi').value = item.instansi || '';
  document.getElementById('nrs-peran').value = item.peran || 'Narasumber';
  if (window.onNarasumberPeranChange) window.onNarasumberPeranChange();
  document.getElementById('nrs-materi').value = item.materi || '';
  document.getElementById('nrs-no-sertifikat').value = item.nomor_sertifikat || '';

  const formTitle = document.getElementById('nrs-form-title');
  if (formTitle) formTitle.textContent = `✏️ Edit Data: ${item.nama_lengkap}`;

  const submitBtn = document.getElementById('btn-nrs-submit');
  if (submitBtn) submitBtn.textContent = '💾 Simpan Perubahan';

  const cancelBtn = document.getElementById('btn-nrs-cancel-edit');
  if (cancelBtn) cancelBtn.style.display = 'inline-flex';

  document.getElementById('form-narasumber')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

window.cancelEditNarasumber = function() {
  editingNarasumberId = null;
  resetNarasumberForm();

  const formTitle = document.getElementById('nrs-form-title');
  if (formTitle) formTitle.textContent = '➕ Tambah Data Narasumber / Penerima Penghargaan (Manual)';

  const submitBtn = document.getElementById('btn-nrs-submit');
  if (submitBtn) submitBtn.textContent = '💾 Simpan Data';

  const cancelBtn = document.getElementById('btn-nrs-cancel-edit');
  if (cancelBtn) cancelBtn.style.display = 'none';
};

window.deleteNarasumber = function(id) {
  const item = narasumberList.find(n => String(n.id) === String(id));
  if (!item) return;

  if (!confirm(`Hapus data narasumber "${item.nama_lengkap}"?\nData yang dihapus tidak dapat dikembalikan.`)) {
    return;
  }

  narasumberList = narasumberList.filter(n => String(n.id) !== String(id));
  saveNarasumberToStorage();

  if (editingNarasumberId === id) {
    cancelEditNarasumber();
  }
  if (currentSelectedNarasumber && String(currentSelectedNarasumber.id) === String(id)) {
    currentSelectedNarasumber = narasumberList[0] || null;
  }

  renderNarasumberTable();
  populateNarasumberSelect(currentSelectedNarasumber ? currentSelectedNarasumber.id : null);
  if (window.showToast) showToast(`Data "${item.nama_lengkap}" telah dihapus.`, "info");
};

function renderNarasumberTable() {
  const tbody = document.getElementById('narasumber-table-body');
  const countBadge = document.getElementById('narasumber-total-badge');
  const awardCount = narasumberList.filter(n => isPenghargaanRole(n.peran)).length;
  const nrsCount = narasumberList.length - awardCount;
  if (countBadge) countBadge.textContent = `Total: ${narasumberList.length} Data (${awardCount} Penghargaan • ${nrsCount} Narasumber)`;

  const btnPrintAwards = document.getElementById('btn-print-all-awards');
  const btnPrintNrs = document.getElementById('btn-print-all-nrs');
  if (btnPrintAwards) btnPrintAwards.textContent = `🏆 Cetak Semua Penghargaan (${awardCount})`;
  if (btnPrintNrs) btnPrintNrs.textContent = `🎤 Cetak Semua Narasumber (${nrsCount})`;
  if (!tbody) return;

  if (narasumberList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding:28px; color:#64748b;">
          Belum ada data narasumber atau penerima penghargaan. Silakan masukkan pada formulir di atas — data otomatis tersimpan permanen selama tidak dihapus.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = narasumberList.map((n, idx) => {
    const isAward = isPenghargaanRole(n.peran);
    const pillStyle = isAward
      ? 'background:#fef3c7; color:#92400e; border:1px solid #f59e0b;'
      : '';
    return `
      <tr>
        <td style="text-align:center; font-weight:700;">${idx + 1}</td>
        <td>
          <code style="font-weight:800; color:#6b1426;">${n.kode}</code>
          <div style="font-size:0.72rem; color:#64748b; margin-top:2px;">${n.nomor_sertifikat || ''}</div>
        </td>
        <td style="font-weight:800; color:#6b1426;">${n.nama_lengkap}</td>
        <td>
          <div style="font-weight:600; color:#1e293b;">${n.instansi || '-'}</div>
          ${n.jabatan ? `<div style="font-size:0.78rem; color:#64748b;">${n.jabatan}</div>` : ''}
        </td>
        <td style="text-align:center;">
          <span class="cat-pill cat-ban" style="${pillStyle}">${isAward ? '🏆 ' : ''}${n.peran || 'Narasumber'}</span>
        </td>
        <td style="font-size:0.82rem; color:#334155; max-width:220px;">${n.materi || '<span style="color:#94a3b8;">-</span>'}</td>
        <td style="text-align:center;">
          <div style="display:flex; gap:4px; justify-content:center; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-xs" onclick="previewNarasumberCert('${n.id}')" title="Lihat Pratinjau Sertifikat">📜 Lihat</button>
            <button class="btn btn-gold btn-xs" onclick="printSingleNarasumberCert('${n.id}')" title="Cetak Sertifikat F4">🖨️ Cetak</button>
            <button class="btn btn-secondary btn-xs" onclick="editNarasumber('${n.id}')" title="Edit Data">✏️</button>
            <button class="btn btn-danger btn-xs" onclick="deleteNarasumber('${n.id}')" title="Hapus Data">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function populateNarasumberSelect(preferredId) {
  const select = document.getElementById('nrs-cert-select');
  const previewContainer = document.getElementById('single-narasumber-cert-preview');
  if (!select) return;

  if (narasumberList.length === 0) {
    select.innerHTML = '<option value="">-- Belum ada data narasumber --</option>';
    currentSelectedNarasumber = null;
    if (previewContainer) {
      previewContainer.innerHTML = `
        <div style="text-align:center; padding:40px 20px; color:#64748b; background:#ffffff; border:1px dashed #cbd5e1; border-radius:10px; width:100%;">
          <div style="font-size:2.4rem; margin-bottom:8px;">📜</div>
          <div style="font-weight:700; color:#4a0d1a;">Pratinjau Sertifikat Narasumber &amp; Penerima Penghargaan (F4 • Latar Putih Polos Tanpa Pinggiran)</div>
          <div style="font-size:0.85rem; margin-top:4px;">Tambahkan data narasumber atau penerima penghargaan di atas untuk langsung melihat &amp; mencetak sertifikatnya.</div>
        </div>
      `;
    }
    return;
  }

  select.innerHTML = narasumberList.map(n => {
    return `<option value="${n.id}">[${n.kode}] ${n.nama_lengkap} (${n.peran || 'Narasumber'})</option>`;
  }).join('');

  let target = narasumberList.find(n => String(n.id) === String(preferredId));
  if (!target) target = narasumberList[0];

  select.value = target.id;
  renderSingleNarasumberCertificate(target);
}

window.onNarasumberSelectChange = function(selectEl) {
  const id = selectEl.value;
  const item = narasumberList.find(n => String(n.id) === String(id));
  if (item) renderSingleNarasumberCertificate(item);
};

window.previewNarasumberCert = function(id) {
  const item = narasumberList.find(n => String(n.id) === String(id));
  if (!item) return;
  const select = document.getElementById('nrs-cert-select');
  if (select) select.value = item.id;
  renderSingleNarasumberCertificate(item);
  document.getElementById('narasumber-cert-preview-card')?.scrollIntoView({ behavior: 'smooth' });
};

function buildNarasumberQRText(n) {
  const isAward = isPenghargaanRole(n.peran);
  const nama = String(n.nama_lengkap || '-').substring(0, 44);
  const kode = String(n.kode || '-');
  if (isAward) {
    const anugerah = String(n.materi || 'Penghargaan BAN-PDM Jabar').substring(0, 48);
    return [
      `BAN-PDM JABAR 2026`,
      `No: ${kode}`,
      nama,
      `Anugerah: ${anugerah}`
    ].join("\n");
  }
  const instansi = String(n.instansi || '-').substring(0, 40);
  const peran = String(n.peran || 'Narasumber').substring(0, 20);
  return [
    `${peran.toUpperCase()} BAN-PDM JABAR 2026`,
    `No: ${kode}`,
    nama,
    instansi
  ].join("\n");
}

function generateNarasumberCertHTML(n) {
  const peranLabel = n.peran || 'Narasumber';
  const isAward = isPenghargaanRole(peranLabel);
  const certNumber = n.nomor_sertifikat || generateDefaultCertNumber(n.kode, peranLabel);
  const certTheme = "PERKUAT SIGAP JABAR: BERSINERGI, GERAK ADAPTIF, AKUNTABEL DAN PROFESIONAL UNTUK PENJAMINAN MUTU PENDIDIKAN";
  const signer1Title = "Ketua BAN-PDM Provinsi Jawa Barat";
  const signer1Name = "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.";
  const signer2Title = "Ketua Pelaksana RAKORDA II<br>BAN PDM Prov. Jawa Barat 2026";
  const signer2Name = "Dr. Sandra Taufik Hidayat, M.Ag.";

  // Hindari pengulangan instansi jika nama penerima sudah berupa nama instansi
  const namaUpper = String(n.nama_lengkap || '').trim().toUpperCase();
  const instUpper = String(n.instansi || '').trim().toUpperCase();
  const metaParts = [];
  if (n.jabatan) metaParts.push(n.jabatan);
  if (n.instansi && instUpper !== namaUpper) metaParts.push(n.instansi);
  const metaLine = metaParts.join(' • ');

  const mainHeading = 'PENGHARGAAN DAN APRESIASI';
  const rolePillText = isAward
    ? 'MALAM ANUGERAH • RAKORDA II BAN-PDM JABAR 2026'
    : `${peranLabel.toUpperCase()} • RAKORDA II BAN-PDM JABAR 2026`;

  let bodyDescHtml = '';
  if (isAward) {
    const customDesk = n.deskripsi || (
      String(n.materi || '').toLowerCase().includes('kolaborasi')
        ? DESK_KOLABORASI_ORMIT
        : DESK_PENDAMPINGAN_MANDIRI
    );
    const awardTitle = n.materi || 'PENGHARGAAN DAN APRESIASI RAKORDA II 2026';
    bodyDescHtml = `
      <div style="max-width:242mm; margin:0 auto; line-height:1.52;">${customDesk}</div>
      <div style="font-size:9.2pt; font-weight:700; color:#475569; margin-top:2.2mm; letter-spacing:0.6px; text-transform:uppercase;">Dengan Anugerah :</div>
      <div class="cert-vip-highlight-box">${awardTitle}</div>
      <div class="cert-vip-date-loc" style="font-weight:600; color:#334155; margin-top:1.5mm;">
        Dalam rangkaian kegiatan <strong>Rapat Koordinasi Daerah (RAKORDA) II BAN-PDM Provinsi Jawa Barat Tahun 2026</strong>.
      </div>
      <div class="cert-vip-date-loc" style="margin-top:0.8mm;">
        Bandung, 6–8 Desember 2026
      </div>
    `;
  } else {
    const materiBox = n.materi
      ? `<div class="cert-vip-highlight-box">Materi: &ldquo;${n.materi}&rdquo;</div>`
      : '';
    bodyDescHtml = `
      Atas kontribusi, dukungan, dan kesediaannya menjadi <strong>${peranLabel.toUpperCase()}</strong> dalam kegiatan:
      <div class="cert-vip-event">RAPAT KOORDINASI DAERAH (RAKORDA) II BAN-PDM PROVINSI JAWA BARAT TAHUN 2026</div>
      ${materiBox}
      <div class="cert-vip-theme">Tema: &ldquo;${certTheme}&rdquo;</div>
      <div class="cert-vip-date-loc">
        Bandung, 6–8 Desember 2026 • HARRIS Hotel &amp; Conventions Festival Citylink, Bandung
      </div>
    `;
  }

  return `
    <div class="cert-f4-white-vip" id="cert-nrs-${n.id}">
      <!-- HEADER PUTIH POLOS TANPA GARIS PINGGIR + HANYA LOGO BAN-PDM PROVINSI JAWA BARAT -->
      <div class="cert-vip-header">
        <img src="/assets/logo-banpdm-jabar.png?v=1" alt="Logo BAN-PDM Provinsi Jawa Barat" class="cert-vip-logo-ban-only">
        <div class="cert-vip-org">BADAN AKREDITASI NASIONAL PENDIDIKAN ANAK USIA DINI, PENDIDIKAN DASAR, DAN PENDIDIKAN MENENGAH • PROVINSI JAWA BARAT</div>
        <div class="cert-vip-title">${mainHeading}</div>
        <div class="cert-vip-role-pill">${rolePillText}</div>
        <div class="cert-vip-divider"></div>
        <div class="cert-vip-number">Nomor : ${certNumber}</div>
      </div>

      <!-- BODY -->
      <div class="cert-vip-body">
        <div class="cert-vip-given">Diberikan kepada :</div>
        <div><span class="cert-vip-name">${n.nama_lengkap}</span></div>
        ${metaLine ? `<div class="cert-vip-meta">${metaLine}</div>` : ''}

        <div class="cert-vip-desc">
          ${bodyDescHtml}
        </div>
      </div>

      <!-- FOOTER / QR VERIFIKASI JELAS (KIRI) + HANYA TTD & CAP KETUA BAN-PDM JABAR (KANAN) -->
      <div class="cert-vip-footer cert-vip-footer-single">
        <div class="cert-security-seal">
          <div class="cert-vip-qr-wrap">
            ${window.generateQRDataUrl
              ? `<img src="${window.generateQRDataUrl(buildNarasumberQRText(n), 360, '#000000', '#ffffff')}" alt="QR Verifikasi ${n.kode}" class="cert-qr-img">`
              : `<canvas class="cert-qr-canvas" width="360" height="360"></canvas>`}
          </div>
          <div class="cert-verify-code">${n.kode}</div>
          <div class="cert-verify-label">${isAward ? 'PENERIMA ANUGERAH' : peranLabel.toUpperCase()} BAN-PDM JABAR 2026</div>
        </div>

        <div class="cert-sig-block">
          <div class="cert-sig-title">Bandung, 8 Desember 2026<br>${signer1Title}</div>
          <div class="cert-sig-space" ${isAward ? 'style="height:24mm;"' : ''}>
            ${isAward ? '' : '<img src="/assets/ttd-cap-ketua-ban.png?v=1" alt="TTD dan Cap Ketua BAN-PDM Jawa Barat" class="cert-sig-img-ketua-ban">'}
          </div>
          <div class="cert-sig-name">${signer1Name}</div>
        </div>
      </div>
    </div>
  `;
}

function renderSingleNarasumberCertificate(n) {
  currentSelectedNarasumber = n;
  const container = document.getElementById('single-narasumber-cert-preview');
  if (!container) return;

  container.innerHTML = generateNarasumberCertHTML(n);
  const canvas = container.querySelector('.cert-qr-canvas');
  if (canvas && window.drawQRCode) {
    window.drawQRCode(buildNarasumberQRText(n), canvas, 360, '#000000', '#ffffff');
  }
}

window.printSingleNarasumberCert = function(id) {
  let target = currentSelectedNarasumber;
  if (id) {
    target = narasumberList.find(n => String(n.id) === String(id));
  }
  if (!target) {
    if (window.showToast) showToast("Pilih atau tambahkan data narasumber terlebih dahulu.", "warning");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Izinkan popup untuk mencetak sertifikat narasumber.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Sertifikat ${target.peran || 'Narasumber'} - ${target.nama_lengkap} - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css?v=3">
      <script src="/js/qrcode.js?v=2"><\/script>
      <style>
        @page {
          size: 330mm 215mm;
          margin: 0;
        }
        html, body {
          display: block !important;
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          width: 330mm !important;
          height: auto !important;
          min-height: auto !important;
        }
        .cert-f4-landscape, .cert-f4-white-vip {
          flex-shrink: 0 !important;
          width: 330mm !important;
          height: 215mm !important;
          min-height: 215mm !important;
          max-height: 215mm !important;
          margin: 0 !important;
          padding: 20mm 26mm 20mm 26mm !important;
          background: #ffffff !important;
          box-shadow: none !important;
          border: none !important;
          outline: none !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
          page-break-inside: avoid;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cert-f4-landscape:last-of-type, .cert-f4-white-vip:last-of-type {
          break-after: auto !important;
          page-break-after: auto !important;
        }
      </style>
    </head>
    <body>
      ${generateNarasumberCertHTML(target)}
      <script>
        window.onload = function() {
          const canvas = document.querySelector('.cert-qr-canvas');
          if (canvas && window.drawQRCode) {
            window.drawQRCode(${JSON.stringify(buildNarasumberQRText(target))}, canvas, 220, '#3b0813', '#ffffff');
          }
          setTimeout(() => { window.print(); }, 700);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

window.printAllNarasumberCerts = function(filterType) {
  let targetList = narasumberList;
  let docTitle = 'Cetak Seluruh Sertifikat Narasumber & Penghargaan (F4) - RAKORDA II JABAR 2026';

  if (filterType === 'PENGHARGAAN') {
    targetList = narasumberList.filter(n => isPenghargaanRole(n.peran));
    docTitle = 'Cetak Seluruh Sertifikat Penghargaan & Anugerah (F4) - RAKORDA II JABAR 2026';
  } else if (filterType === 'NARASUMBER') {
    targetList = narasumberList.filter(n => !isPenghargaanRole(n.peran));
    docTitle = 'Cetak Seluruh Sertifikat Narasumber (F4) - RAKORDA II JABAR 2026';
  }

  if (targetList.length === 0) {
    const label = filterType === 'NARASUMBER' ? 'narasumber' : (filterType === 'PENGHARGAAN' ? 'penerima penghargaan' : 'data');
    if (window.showToast) showToast(`Belum ada data ${label} untuk dicetak.`, "warning");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Izinkan popup untuk mencetak sertifikat.");
    return;
  }

  let certsHtml = '';
  const qrPayloads = {};
  targetList.forEach(n => {
    certsHtml += generateNarasumberCertHTML(n);
    qrPayloads[n.id] = buildNarasumberQRText(n);
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${docTitle}</title>
      <link rel="stylesheet" href="/css/style.css?v=3">
      <script src="/js/qrcode.js?v=2"><\/script>
      <style>
        @page {
          size: 330mm 215mm;
          margin: 0;
        }
        html, body {
          display: block !important;
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          width: 330mm !important;
          height: auto !important;
          min-height: auto !important;
        }
        .cert-f4-landscape, .cert-f4-white-vip {
          flex-shrink: 0 !important;
          width: 330mm !important;
          height: 215mm !important;
          min-height: 215mm !important;
          max-height: 215mm !important;
          margin: 0 !important;
          padding: 20mm 26mm 20mm 26mm !important;
          background: #ffffff !important;
          box-shadow: none !important;
          border: none !important;
          outline: none !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
          page-break-inside: avoid;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cert-f4-landscape:last-of-type, .cert-f4-white-vip:last-of-type {
          break-after: auto !important;
          page-break-after: auto !important;
        }
      </style>
    </head>
    <body>
      ${certsHtml}
      <script>
        window.onload = function() {
          const list = ${JSON.stringify(targetList)};
          const payloads = ${JSON.stringify(qrPayloads)};
          list.forEach(n => {
            const certEl = document.getElementById('cert-nrs-' + n.id);
            if (certEl) {
              const canvas = certEl.querySelector('.cert-qr-canvas');
              if (canvas && window.drawQRCode) {
                window.drawQRCode(payloads[n.id], canvas, 220, '#3b0813', '#ffffff');
              }
            }
          });
          setTimeout(() => { window.print(); }, 800);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
