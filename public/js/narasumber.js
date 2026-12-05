/**
 * Narasumber Module - RAKORDA II JABAR 2026
 * Manajemen data Narasumber secara manual + Cetak Sertifikat Narasumber (A4 Landscape, Motif Batik)
 * Penyimpanan permanen di localStorage (tersimpan selama tidak dihapus)
 */

const NARASUMBER_STORAGE_KEY = 'RAKORDA2026_NARASUMBER_LIST';
let narasumberList = [];
let editingNarasumberId = null;
let currentSelectedNarasumber = null;

function loadNarasumberFromStorage() {
  try {
    const raw = localStorage.getItem(NARASUMBER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        narasumberList = parsed;
        return;
      }
    }
  } catch (e) {
    console.error("Gagal membaca data narasumber:", e);
  }
  narasumberList = [];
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
  if (countBadge) countBadge.textContent = `Total: ${narasumberList.length} Data`;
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
  const nama = String(n.nama_lengkap || '-').substring(0, 48);
  const instansi = String(n.instansi || '-').substring(0, 44);
  const peran = String(n.peran || 'Narasumber').substring(0, 24);
  return [
    `${peran.toUpperCase()} RAKORDA II BAN PDM JABAR 2026`,
    `QR: ${n.qr_code || n.kode}`,
    `No: ${n.kode || '-'}`,
    `Nama: ${nama}`,
    `Instansi: ${instansi}`,
    `Peran: ${peran}`,
    "BAN-PDM Prov. Jawa Barat (6-8 Des 2026)"
  ].join("\n");
}

function generateNarasumberCertHTML(n) {
  const peranLabel = n.peran || 'Narasumber';
  const isAward = isPenghargaanRole(peranLabel);
  const certNumber = n.nomor_sertifikat || generateDefaultCertNumber(n.kode, peranLabel);
  const certTheme = "Memperkuat SIGAP Jabar (Bersinergi, Gerak adaptif, Akuntable dan Profesional) guna menjaga Mutu Pendidikan di Provinsi Jawa Barat";
  const signer1Title = "Ketua BAN-PDM Provinsi Jawa Barat";
  const signer1Name = "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.";
  const signer2Title = "Ketua Pelaksana RAKORDA II<br>BAN PDM Prov. Jawa Barat 2026";
  const signer2Name = "Dr. Sandra Taufik Hidayat, M.Ag.";

  const metaLine = [n.jabatan, n.instansi].filter(Boolean).join(' • ');
  const mainHeading = isAward ? 'SERTIFIKAT PENGHARGAAN' : 'SERTIFIKAT';
  const rolePillText = isAward
    ? `${peranLabel.toUpperCase()} • RAKORDA II 2026`
    : `${peranLabel.toUpperCase()} • RAKORDA II 2026`;

  const introLine = isAward
    ? `Atas dedikasi, prestasi, dan kontribusi terbaik sebagai <strong>${peranLabel}</strong> pada kegiatan:`
    : `Atas kontribusi pemikiran dan partisipasi aktif sebagai <strong>${peranLabel}</strong> dalam kegiatan:`;

  const highlightHtml = n.materi
    ? `<div class="cert-vip-highlight-box">${isAward ? 'Kategori Penghargaan' : 'Materi'}: &ldquo;${n.materi}&rdquo;</div>`
    : '';

  return `
    <div class="cert-f4-white-vip" id="cert-nrs-${n.id}">
      <!-- HEADER PUTIH POLOS TANPA GARIS PINGGIR + LOGO RAKORDA -->
      <div class="cert-vip-header">
        <img src="/assets/logo-rakorda-official.png?v=3" alt="Logo RAKORDA II 2026" class="cert-vip-logo">
        <div class="cert-vip-org">BADAN AKREDITASI NASIONAL PENDIDIKAN ANAK USIA DINI, PENDIDIKAN DASAR, DAN PENDIDIKAN MENENGAH • PROVINSI JAWA BARAT</div>
        <div class="cert-vip-title">${mainHeading}</div>
        <div class="cert-vip-role-pill">${rolePillText}</div>
        <div class="cert-vip-divider"></div>
        <div class="cert-vip-number">Nomor : ${certNumber}</div>
      </div>

      <!-- BODY -->
      <div class="cert-vip-body">
        <div class="cert-vip-given">Diberikan dengan hormat kepada :</div>
        <div><span class="cert-vip-name">${n.nama_lengkap}</span></div>
        ${metaLine ? `<div class="cert-vip-meta">${metaLine}</div>` : ''}

        <div class="cert-vip-desc">
          ${introLine}
          <div class="cert-vip-event">RAPAT KOORDINASI DAERAH (RAKORDA) II BAN-PDM PROVINSI JAWA BARAT TAHUN 2026</div>
          ${highlightHtml}
          <div class="cert-vip-theme">Tema: &ldquo;${certTheme}&rdquo;</div>
          <div class="cert-vip-date-loc">
            Diselenggarakan pada tanggal 6 – 8 Desember 2026 di HARRIS Hotel &amp; Conventions Festival Citylink, Bandung.
          </div>
        </div>
      </div>

      <!-- FOOTER / TTD KETUA PELAKSANA + QR + TTD & CAP KETUA BAN-PDM -->
      <div class="cert-vip-footer">
        <div class="cert-sig-block">
          <div class="cert-sig-title">${signer2Title}</div>
          <div class="cert-sig-space">
            <img src="/assets/ttd-ketua-pelaksana.png?v=1" alt="TTD Ketua Pelaksana" class="cert-sig-img-ketua-pelaksana">
          </div>
          <div class="cert-sig-name">${signer2Name}</div>
        </div>

        <div class="cert-security-seal">
          <div class="cert-vip-qr-wrap">
            <canvas class="cert-qr-canvas" width="220" height="220"></canvas>
          </div>
          <div class="cert-verify-code">${n.kode}</div>
          <div class="cert-verify-label">${peranLabel.toUpperCase()} RAKORDA II BAN PDM JABAR 2026</div>
        </div>

        <div class="cert-sig-block">
          <div class="cert-sig-title">Bandung, 8 Desember 2026<br>${signer1Title}</div>
          <div class="cert-sig-space">
            <img src="/assets/ttd-cap-ketua-ban.png?v=1" alt="TTD dan Cap Ketua BAN-PDM Jawa Barat" class="cert-sig-img-ketua-ban">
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
    window.drawQRCode(buildNarasumberQRText(n), canvas, 220, '#3b0813', '#ffffff');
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
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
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

window.printAllNarasumberCerts = function() {
  if (narasumberList.length === 0) {
    if (window.showToast) showToast("Belum ada data narasumber untuk dicetak.", "warning");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Izinkan popup untuk mencetak sertifikat narasumber.");
    return;
  }

  let certsHtml = '';
  const qrPayloads = {};
  narasumberList.forEach(n => {
    certsHtml += generateNarasumberCertHTML(n);
    qrPayloads[n.id] = buildNarasumberQRText(n);
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Seluruh Sertifikat Narasumber (A4 Landscape) - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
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
          const list = ${JSON.stringify(narasumberList)};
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
