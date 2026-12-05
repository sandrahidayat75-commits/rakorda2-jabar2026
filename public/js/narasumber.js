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

function generateNextNarasumberCode() {
  let maxNum = 0;
  narasumberList.forEach(item => {
    const m = String(item.kode || '').match(/(\d+)$/);
    if (m) {
      const num = parseInt(m[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return `RKD-NRS-${String(maxNum + 1).padStart(3, '0')}`;
}

function generateDefaultCertNumber(kode) {
  const m = String(kode || '').match(/(\d+)$/);
  const seq = m ? m[1] : String(narasumberList.length + 1).padStart(3, '0');
  return `821.1/BAN-PDM-JBR/RKD-II/NRS/XII/2026/${seq}`;
}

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
        nomor_sertifikat: noSertInput || existing.nomor_sertifikat || generateDefaultCertNumber(existing.kode),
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
    const kode = generateNextNarasumberCode();
    const newItem = {
      id: id,
      kode: kode,
      qr_code: `RKD26-${kode}`,
      nama_lengkap: nama,
      jabatan: jabatan,
      instansi: instansi,
      peran: peran || 'Narasumber',
      materi: materi,
      nomor_sertifikat: noSertInput || generateDefaultCertNumber(kode),
      created_at: new Date().toISOString()
    };
    narasumberList.push(newItem);
    saveNarasumberToStorage();
    currentSelectedNarasumber = newItem;
    resetNarasumberForm();
    if (window.showToast) showToast(`Narasumber "${nama}" berhasil disimpan permanen!`, "success");
  }

  renderNarasumberTable();
  populateNarasumberSelect(currentSelectedNarasumber ? currentSelectedNarasumber.id : null);
};

function resetNarasumberForm() {
  const form = document.getElementById('form-narasumber');
  if (form) form.reset();
  const peranEl = document.getElementById('nrs-peran');
  if (peranEl) peranEl.value = 'Narasumber';
}

window.editNarasumber = function(id) {
  const item = narasumberList.find(n => String(n.id) === String(id));
  if (!item) return;

  editingNarasumberId = item.id;
  document.getElementById('nrs-nama').value = item.nama_lengkap || '';
  document.getElementById('nrs-jabatan').value = item.jabatan || '';
  document.getElementById('nrs-instansi').value = item.instansi || '';
  document.getElementById('nrs-peran').value = item.peran || 'Narasumber';
  document.getElementById('nrs-materi').value = item.materi || '';
  document.getElementById('nrs-no-sertifikat').value = item.nomor_sertifikat || '';

  const formTitle = document.getElementById('nrs-form-title');
  if (formTitle) formTitle.textContent = `✏️ Edit Data Narasumber: ${item.nama_lengkap}`;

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
  if (formTitle) formTitle.textContent = '➕ Tambah Data Narasumber Baru (Manual)';

  const submitBtn = document.getElementById('btn-nrs-submit');
  if (submitBtn) submitBtn.textContent = '💾 Simpan Narasumber';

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
  if (countBadge) countBadge.textContent = `Total: ${narasumberList.length} Narasumber`;
  if (!tbody) return;

  if (narasumberList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding:28px; color:#64748b;">
          Belum ada data narasumber. Silakan masukkan data narasumber pada formulir di atas — data otomatis tersimpan permanen selama tidak dihapus.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = narasumberList.map((n, idx) => {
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
          <span class="cat-pill cat-ban">${n.peran || 'Narasumber'}</span>
        </td>
        <td style="font-size:0.82rem; color:#334155; max-width:220px;">${n.materi || '<span style="color:#94a3b8;">-</span>'}</td>
        <td style="text-align:center;">
          <div style="display:flex; gap:4px; justify-content:center; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-xs" onclick="previewNarasumberCert('${n.id}')" title="Lihat Pratinjau Sertifikat">📜 Lihat</button>
            <button class="btn btn-gold btn-xs" onclick="printSingleNarasumberCert('${n.id}')" title="Cetak Sertifikat A4">🖨️ Cetak</button>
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
        <div style="text-align:center; padding:40px 20px; color:#64748b; background:#fffdf7; border:1px dashed #d4af37; border-radius:10px; width:100%;">
          <div style="font-size:2.4rem; margin-bottom:8px;">📜</div>
          <div style="font-weight:700; color:#6b1426;">Pratinjau Sertifikat Narasumber (A4 Landscape)</div>
          <div style="font-size:0.85rem; margin-top:4px;">Tambahkan data narasumber di atas untuk langsung melihat & mencetak sertifikatnya.</div>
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
  const certNumber = n.nomor_sertifikat || generateDefaultCertNumber(n.kode);
  const certTheme = "Memperkuat SIGAP Jabar (Bersinergi, Gerak adaptif, Akuntable dan Profesional) guna menjaga Mutu Pendidikan di Provinsi Jawa Barat";
  const signer1Title = "Ketua BAN-PDM Provinsi Jawa Barat";
  const signer1Name = "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.";
  const signer2Title = "Ketua Pelaksana RAKORDA II<br>BAN PDM Prov. Jawa Barat 2026";
  const signer2Name = "Dr. Sandra Taufik Hidayat, M.Ag.";

  const metaLine = [n.jabatan, n.instansi].filter(Boolean).join(' • ');
  const peranLabel = n.peran || 'Narasumber';
  const materiHtml = n.materi
    ? `<div style="font-weight:700; color:#4a0d1a; font-size:9.8pt; margin-top:1.2mm;">Materi: "${n.materi}"</div>`
    : '';

  const batikSvg = typeof window.generateBatikCertSVG === 'function'
    ? window.generateBatikCertSVG(String(n.id).replace(/[^a-zA-Z0-9_-]/g, ''))
    : '';

  return `
    <div class="cert-f4-landscape" id="cert-nrs-${n.id}">
      <!-- HIASAN MOTIF BATIK KREM/GOLD + SEDIKIT BURGUNDY (TANPA GARIS PINGGIR) -->
      ${batikSvg}

      <!-- HEADER -->
      <div class="cert-header">
        <div class="cert-logos-line" style="justify-content:center;">
          <img src="/assets/logo-rakorda-official.png?v=3" alt="RAKORDA II 2026" class="cert-logo-official">
        </div>
        <div class="cert-title-main">SERTIFIKAT</div>
        <div class="cert-number">Nomor : ${certNumber}</div>
      </div>

      <!-- BODY -->
      <div class="cert-body">
        <div class="cert-given-to">Diberikan kepada :</div>
        <div class="cert-participant-name">${n.nama_lengkap}</div>
        ${metaLine ? `<div class="cert-participant-meta">${metaLine}</div>` : ''}

        <div class="cert-description">
          Atas partisipasi aktif dan kontribusinya sebagai <strong>${peranLabel}</strong> dalam kegiatan:
          <div class="cert-event-name">RAPAT KOORDINASI DAERAH II TAHUN 2026</div>
          <div class="cert-event-name" style="font-size:11pt; color:#6b1426;">BAN-PDM PROVINSI JAWA BARAT</div>
          ${materiHtml}
          <div class="cert-event-theme">Tema: "${certTheme}"</div>
          <div class="cert-event-meta">
            Diselenggarakan pada tanggal <strong>6 – 8 Desember 2026</strong> di HARRIS Hotel & Conventions Festival Citylink, Bandung.
          </div>
        </div>
      </div>

      <!-- FOOTER / TANDA TANGAN & CAP RESMI (TANPA NIP) + QR IDENTITAS NARASUMBER -->
      <div class="cert-footer">
        <div class="cert-sig-block">
          <div class="cert-sig-title">${signer2Title}</div>
          <div class="cert-sig-space">
            <img src="/assets/ttd-ketua-pelaksana.png?v=1" alt="TTD Ketua Pelaksana" class="cert-sig-img-ketua-pelaksana">
          </div>
          <div class="cert-sig-name">${signer2Name}</div>
        </div>

        <div class="cert-security-seal">
          <div class="cert-qr-verify">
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
        .cert-f4-landscape {
          flex-shrink: 0 !important;
          width: 330mm !important;
          height: 215mm !important;
          min-height: 215mm !important;
          max-height: 215mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: none !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
          page-break-inside: avoid;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cert-f4-landscape:last-of-type {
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
        .cert-f4-landscape {
          flex-shrink: 0 !important;
          width: 330mm !important;
          height: 215mm !important;
          min-height: 215mm !important;
          max-height: 215mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: none !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
          page-break-inside: avoid;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cert-f4-landscape:last-of-type {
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
