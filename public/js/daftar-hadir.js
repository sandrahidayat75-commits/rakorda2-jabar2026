/**
 * Daftar Hadir Manual (Kosong TTD 3 Kali) - RAKORDA II JABAR 2026
 * 5 Unsur Resmi:
 * 1. Panitia (Ketua, Sekretaris, Anggota, Sekretariat BAN-PDM Provinsi Jawa Barat)
 * 2. Dinas (Disdik Provinsi/Kab/Kota, Dinas Sosial, KCD 1 s.d. 13, Pengawas & unsur Disdik)
 * 3. Kemenag (Kanwil Prov. Jabar, Kemenag Kab/Kota, Pengawas & unsur Kemenag)
 * 4. Ormit / Organisasi Mitra (BBPMP, BBGTK, BBPPMPV, Majelis Dikdasmen, MKKS, KKMA, IGTKI, KKRA, PGRA, dll.)
 * 5. Daftar Hadir Narasumber
 */

const DH_UNSUR_CONFIG = [
  {
    key: 'PANITIA',
    no: 1,
    icon: '🏛️',
    shortLabel: '1. Panitia',
    title: 'DAFTAR HADIR PANITIA',
    subtitle: 'Ketua, Sekretaris, Anggota, dan Sekretariat BAN-PDM Provinsi Jawa Barat',
    badgeColor: '#6b1426',
    badgeBg: '#fdf2f4',
    borderColor: '#f3d0d7'
  },
  {
    key: 'DINAS',
    no: 2,
    icon: '🏢',
    shortLabel: '2. Dinas',
    title: 'DAFTAR HADIR UNSUR DINAS',
    subtitle: 'Dinas Pendidikan Provinsi, Kota/Kabupaten, Dinas Sosial, KCD Wilayah I s.d. XIII se-Jawa Barat, Unsur Pengawas & Lainnya di Bawah Dinas Pendidikan',
    badgeColor: '#1e40af',
    badgeBg: '#eff6ff',
    borderColor: '#bfdbfe'
  },
  {
    key: 'KEMENAG',
    no: 3,
    icon: '🕌',
    shortLabel: '3. Kemenag',
    title: 'DAFTAR HADIR UNSUR KEMENTERIAN AGAMA',
    subtitle: 'Kanwil Kemenag Provinsi Jawa Barat, Kemenag Kota/Kabupaten, Unsur Pengawas & Lainnya di Bawah Kementerian Agama',
    badgeColor: '#166534',
    badgeBg: '#f0fdf4',
    borderColor: '#bbf7d0'
  },
  {
    key: 'ORMIT',
    no: 4,
    icon: '🤝',
    shortLabel: '4. Ormit / Mitra',
    title: 'DAFTAR HADIR UNSUR ORMIT / ORGANISASI MITRA',
    subtitle: 'BBPMP, BBGTK, BBPPMPV, Majelis Dikdasmen Muhammadiyah, Aisyiyah, MKKS, KKMA, IGTKI, KKRA, PGRA, dan Unsur Organisasi Mitra Lainnya',
    badgeColor: '#92400e',
    badgeBg: '#fffbeb',
    borderColor: '#fde68a'
  },
  {
    key: 'NARASUMBER',
    no: 5,
    icon: '🎤',
    shortLabel: '5. Narasumber',
    title: 'DAFTAR HADIR NARASUMBER',
    subtitle: 'Narasumber / Pemateri / Moderator Kegiatan RAKORDA II BAN-PDM Provinsi Jawa Barat Tahun 2026',
    badgeColor: '#6b21a8',
    badgeBg: '#faf5ff',
    borderColor: '#e9d5ff'
  }
];

let dhAllParticipants = [];
let dhActiveUnsur = 'PANITIA';

function dhEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Klasifikasikan 1 peserta ke tepat salah satu dari 4 unsur peserta:
 * PANITIA | DINAS | KEMENAG | ORMIT
 */
window.classifyParticipantUnsur = function(p) {
  const kat = String(p.kategori || '').trim().toLowerCase();
  const inst = String(p.instansi || '').trim().toLowerCase();

  // 1. PANITIA: Anggota BAN-PDM (Ketua, Sekretaris, Anggota) & Sekretariat BAN-PDM
  if (kat.includes('ban-pdm') || kat.includes('ban pdm') || kat.includes('sekretariat') || kat === 'panitia') {
    return 'PANITIA';
  }

  // 2. DINAS: Dinas Pendidikan Provinsi/Kota/Kab, Dinas Sosial, KCD 1-13, Pengawas & lainnya di bawah Disdik
  if (kat === 'dinas pendidikan' || kat === 'dinas sosial' || kat.includes('dinas')) {
    return 'DINAS';
  }

  // 3. KEMENAG: Kanwil Jabar, Kemenag Kota/Kab, Madrasah Negeri/Swasta (bukan Ormit), Balai Diklat Keagamaan
  if (kat === 'kemenag' || kat.includes('kementerian agama')) {
    return 'KEMENAG';
  }
  if (kat !== 'ormit' && (
    /\b(man|mts|mtsn|mi|min|ra)\b/.test(inst) ||
    inst.includes('madrasah') ||
    inst.includes('balai diklat keagamaan') ||
    inst.includes('kemenag') ||
    inst.includes('kementerian agama')
  )) {
    return 'KEMENAG';
  }

  // 4. ORMIT / ORGANISASI MITRA: BBPMP, BBGTK, BBPPMPV, MKKS, KKMA, IGTKI, KKRA, PGRA, Muhammadiyah, dll.
  return 'ORMIT';
};

function getNarasumberListForDH() {
  try {
    const raw = localStorage.getItem('RAKORDA2026_NARASUMBER_LIST');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Gagal membaca narasumber untuk daftar hadir:", e);
  }
  return [];
}

function getParticipantsByUnsur(unsurKey) {
  if (unsurKey === 'NARASUMBER') {
    const list = getNarasumberListForDH().filter(n => {
      const peran = String(n.peran || 'Narasumber').toLowerCase();
      return !peran.includes('penghargaan') && !peran.includes('anugerah') && !peran.includes('apresiasi');
    });
    return list.map((n, i) => ({
      nomor_peserta: n.kode || `RKD-NRS-${String(i + 1).padStart(3, '0')}`,
      nama_lengkap: n.nama_lengkap || n.nama || '',
      instansi: n.instansi || '',
      jabatan: n.jabatan || n.peran || 'Narasumber',
      kategori: n.peran || 'Narasumber'
    }));
  }

  const filtered = dhAllParticipants.filter(p => window.classifyParticipantUnsur(p) === unsurKey);

  if (unsurKey === 'PANITIA') {
    // Urutkan: Anggota BAN-PDM dulu (ID 1-11), lalu Sekretariat (ID 12-27)
    return filtered.slice().sort((a, b) => (Number(a.id) || 9999) - (Number(b.id) || 9999));
  }

  if (unsurKey === 'ORMIT') {
    // BBPMP/BBGTK/BBPPMPV di bagian atas, lalu Ormit urut Instansi & Nama
    return filtered.slice().sort((a, b) => {
      const aBalai = String(a.kategori || '').toLowerCase().includes('bbpmp') ? 0 : 1;
      const bBalai = String(b.kategori || '').toLowerCase().includes('bbpmp') ? 0 : 1;
      if (aBalai !== bBalai) return aBalai - bBalai;
      const instCmp = String(a.instansi || '').localeCompare(String(b.instansi || ''), 'id');
      if (instCmp !== 0) return instCmp;
      return String(a.nama_lengkap || '').localeCompare(String(b.nama_lengkap || ''), 'id');
    });
  }

  // DINAS & KEMENAG: Urut berdasarkan Instansi/Kab-Kota (A-Z), lalu Nama Lengkap (A-Z)
  return filtered.slice().sort((a, b) => {
    const instCmp = String(a.instansi || '').localeCompare(String(b.instansi || ''), 'id');
    if (instCmp !== 0) return instCmp;
    return String(a.nama_lengkap || '').localeCompare(String(b.nama_lengkap || ''), 'id');
  });
}

async function ensureDaftarHadirData() {
  if (window.allParticipants && window.allParticipants.length > 0) {
    dhAllParticipants = window.allParticipants;
    return;
  }
  try {
    const res = await fetch('/api/participants');
    if (!res.ok) throw new Error("API status " + res.status);
    const data = await res.json();
    dhAllParticipants = data.participants || [];
    if (dhAllParticipants.length === 0) throw new Error("Empty API");
  } catch (err) {
    try {
      const fb = await fetch('/participants_fallback.json');
      if (fb.ok) {
        dhAllParticipants = await fb.json();
      }
    } catch (e2) {
      console.error("Gagal memuat fallback daftar hadir:", e2);
    }
  }
}

window.initDaftarHadirModule = async function() {
  await ensureDaftarHadirData();
  renderDaftarHadirCards();
  renderDaftarHadirPreview(dhActiveUnsur);
};

window.selectDaftarHadirUnsur = function(unsurKey) {
  dhActiveUnsur = unsurKey;
  renderDaftarHadirCards();
  renderDaftarHadirPreview(unsurKey);
};

function renderDaftarHadirCards() {
  const container = document.getElementById('dh-unsur-cards');
  if (!container) return;

  let totalPeserta = 0;
  const counts = {};
  DH_UNSUR_CONFIG.forEach(u => {
    const list = getParticipantsByUnsur(u.key);
    counts[u.key] = list.length;
    if (u.key !== 'NARASUMBER') totalPeserta += list.length;
  });

  const totalBadge = document.getElementById('dh-total-peserta-badge');
  if (totalBadge) {
    totalBadge.textContent = `Total 4 Unsur Peserta: ${totalPeserta} Orang • Narasumber Terdaftar: ${counts['NARASUMBER']} Orang`;
  }

  container.innerHTML = DH_UNSUR_CONFIG.map(u => {
    const isActive = dhActiveUnsur === u.key;
    const count = counts[u.key];
    const countLabel = u.key === 'NARASUMBER'
      ? (count > 0 ? `${count} Terdaftar + Blanko` : `Blanko Siap Cetak`)
      : `${count} Orang`;

    return `
      <div class="dh-unsur-card ${isActive ? 'active' : ''}"
           onclick="selectDaftarHadirUnsur('${u.key}')"
           style="cursor:pointer; background:${isActive ? u.badgeBg : '#ffffff'}; border:2px solid ${isActive ? u.badgeColor : '#e2e8f0'}; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px; transition:all 0.15s ease; box-shadow:${isActive ? '0 4px 12px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)'};">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
            <span style="font-weight:900; font-size:0.95rem; color:${u.badgeColor};">${u.icon} ${u.shortLabel}</span>
            <span style="background:${u.badgeBg}; color:${u.badgeColor}; border:1px solid ${u.borderColor}; font-size:0.75rem; font-weight:800; padding:2px 8px; border-radius:999px; white-space:nowrap;">${countLabel}</span>
          </div>
          <p style="margin:0; font-size:0.77rem; color:#475569; line-height:1.4;">${u.subtitle}</p>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; padding-top:4px; border-top:1px dashed #e2e8f0;">
          <button type="button" class="btn btn-sm"
                  style="flex:1; background:${u.badgeColor}; color:#fff; font-weight:700; font-size:0.76rem; padding:6px 8px;"
                  onclick="event.stopPropagation(); printDaftarHadirUnsur('${u.key}')">
            🖨️ Cetak Unsur ${u.no}
          </button>
          <button type="button" class="btn btn-secondary btn-sm"
                  style="font-size:0.74rem; padding:6px 8px;"
                  onclick="event.stopPropagation(); selectDaftarHadirUnsur('${u.key}')">
            👁️ Preview
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function getDaftarHadirOptions() {
  const modeEl = document.getElementById('dh-mode-select');
  const extraEl = document.getElementById('dh-extra-rows');
  const paperEl = document.getElementById('dh-paper-size');
  const col1El = document.getElementById('dh-col1-label');
  const col2El = document.getElementById('dh-col2-label');
  const col3El = document.getElementById('dh-col3-label');

  return {
    mode: modeEl ? modeEl.value : 'PREFILLED', // 'PREFILLED' or 'BLANK_ONLY'
    extraRows: extraEl ? Math.max(0, parseInt(extraEl.value, 10) || 0) : 5,
    paperSize: paperEl ? paperEl.value : 'F4_LANDSCAPE',
    col1: (col1El && col1El.value.trim()) || 'Hari 1 (6 Des)',
    col2: (col2El && col2El.value.trim()) || 'Hari 2 (7 Des)',
    col3: (col3El && col3El.value.trim()) || 'Hari 3 (8 Des)'
  };
}

window.onDaftarHadirOptionChange = function() {
  renderDaftarHadirPreview(dhActiveUnsur);
};

function renderDaftarHadirPreview(unsurKey) {
  const cfg = DH_UNSUR_CONFIG.find(u => u.key === unsurKey) || DH_UNSUR_CONFIG[0];
  const opts = getDaftarHadirOptions();
  const searchInput = document.getElementById('dh-preview-search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  const titleEl = document.getElementById('dh-preview-title');
  const subtitleEl = document.getElementById('dh-preview-subtitle');
  const countEl = document.getElementById('dh-preview-count');
  const theadEl = document.getElementById('dh-preview-thead');
  const tbodyEl = document.getElementById('dh-preview-tbody');
  const printBtn = document.getElementById('dh-btn-print-active');

  if (!tbodyEl) return;

  let list = getParticipantsByUnsur(unsurKey);
  if (query) {
    list = list.filter(p =>
      String(p.nama_lengkap || '').toLowerCase().includes(query) ||
      String(p.instansi || '').toLowerCase().includes(query) ||
      String(p.jabatan || '').toLowerCase().includes(query) ||
      String(p.nomor_peserta || '').toLowerCase().includes(query)
    );
  }

  if (titleEl) titleEl.textContent = `${cfg.icon} ${cfg.title}`;
  if (subtitleEl) subtitleEl.textContent = cfg.subtitle;
  if (printBtn) {
    printBtn.textContent = `🖨️ Cetak ${cfg.shortLabel}`;
    printBtn.onclick = () => printDaftarHadirUnsur(cfg.key);
  }

  const extraCount = opts.mode === 'BLANK_ONLY'
    ? Math.max(opts.extraRows, 20)
    : (unsurKey === 'NARASUMBER' && list.length === 0 ? Math.max(opts.extraRows, 15) : opts.extraRows);

  const displayedRows = opts.mode === 'BLANK_ONLY' ? [] : list;
  const totalRowCount = displayedRows.length + extraCount;

  if (countEl) {
    countEl.textContent = opts.mode === 'BLANK_ONLY'
      ? `Mode Blanko Kosong: ${totalRowCount} baris tanda tangan (3× TTD)`
      : `${displayedRows.length} terisi + ${extraCount} baris kosong cadangan = ${totalRowCount} baris (3× TTD)`;
  }

  if (theadEl) {
    theadEl.innerHTML = `
      <tr>
        <th rowspan="2" style="width:4%; text-align:center;">NO</th>
        <th rowspan="2" style="width:24%;">NAMA LENGKAP</th>
        <th rowspan="2" style="width:22%;">INSTANSI / LEMBAGA</th>
        <th rowspan="2" style="width:14%;">JABATAN</th>
        <th colspan="3" style="text-align:center;">TANDA TANGAN (3 KALI)</th>
      </tr>
      <tr>
        <th style="width:12%; text-align:center; font-size:0.75rem;">${dhEscapeHtml(opts.col1)}</th>
        <th style="width:12%; text-align:center; font-size:0.75rem;">${dhEscapeHtml(opts.col2)}</th>
        <th style="width:12%; text-align:center; font-size:0.75rem;">${dhEscapeHtml(opts.col3)}</th>
      </tr>
    `;
  }

  const rowsHtml = [];
  displayedRows.forEach((p, idx) => {
    const no = idx + 1;
    const align = no % 2 === 1 ? 'left' : 'right';
    rowsHtml.push(`
      <tr>
        <td style="text-align:center; font-weight:700;">${no}</td>
        <td style="font-weight:700; color:#0f172a;">${dhEscapeHtml(p.nama_lengkap)}</td>
        <td>${dhEscapeHtml(p.instansi)}</td>
        <td style="font-size:0.82rem; color:#334155;">${dhEscapeHtml(p.jabatan)}</td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
      </tr>
    `);
  });

  for (let i = 0; i < extraCount; i++) {
    const no = displayedRows.length + i + 1;
    const align = no % 2 === 1 ? 'left' : 'right';
    rowsHtml.push(`
      <tr style="background:#f8fafc;">
        <td style="text-align:center; font-weight:700; color:#64748b;">${no}</td>
        <td style="color:#cbd5e1; font-style:italic; font-size:0.76rem;">(baris kosong)</td>
        <td></td>
        <td></td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
        <td style="text-align:${align}; color:#94a3b8; font-size:0.78rem; padding:10px 8px;">${no}. ...........</td>
      </tr>
    `);
  }

  tbodyEl.innerHTML = rowsHtml.join('');
}

function buildSingleUnsurPrintSection(cfg, opts, isFirstSection) {
  const list = opts.mode === 'BLANK_ONLY' ? [] : getParticipantsByUnsur(cfg.key);
  const extraCount = opts.mode === 'BLANK_ONLY'
    ? Math.max(opts.extraRows, 20)
    : (cfg.key === 'NARASUMBER' && list.length === 0 ? Math.max(opts.extraRows, 15) : opts.extraRows);

  const rowsHtml = [];
  list.forEach((p, idx) => {
    const no = idx + 1;
    const isOdd = no % 2 === 1;
    const sigCell = `<td class="sig-cell ${isOdd ? 'sig-odd' : 'sig-even'}"><span class="sig-num">${no}.</span></td>`;
    rowsHtml.push(`
      <tr>
        <td class="col-no">${no}</td>
        <td class="col-nama">${dhEscapeHtml(p.nama_lengkap)}</td>
        <td class="col-inst">${dhEscapeHtml(p.instansi)}</td>
        <td class="col-jab">${dhEscapeHtml(p.jabatan)}</td>
        ${sigCell}
        ${sigCell}
        ${sigCell}
      </tr>
    `);
  });

  for (let i = 0; i < extraCount; i++) {
    const no = list.length + i + 1;
    const isOdd = no % 2 === 1;
    const sigCell = `<td class="sig-cell ${isOdd ? 'sig-odd' : 'sig-even'}"><span class="sig-num">${no}.</span></td>`;
    rowsHtml.push(`
      <tr class="blank-row">
        <td class="col-no">${no}</td>
        <td class="col-nama"></td>
        <td class="col-inst"></td>
        <td class="col-jab"></td>
        ${sigCell}
        ${sigCell}
        ${sigCell}
      </tr>
    `);
  }

  const totalBaris = list.length + extraCount;
  const jumlahInfo = opts.mode === 'BLANK_ONLY'
    ? `Blanko Kosong (${totalBaris} Baris)`
    : (list.length > 0 ? `${list.length} Orang (+ ${extraCount} baris cadangan)` : `Blanko Kosong (${totalBaris} Baris)`);

  return `
    <section class="dh-section ${isFirstSection ? '' : 'page-break'}">
      <div class="kop-header">
        <img src="${window.location.origin}/assets/logo-rakorda-official.png?v=4" alt="Logo RAKORDA II" class="kop-logo">
        <div class="kop-text">
          <h2>BADAN AKREDITASI NASIONAL PENDIDIKAN ANAK USIA DINI, PENDIDIKAN DASAR, DAN PENDIDIKAN MENENGAH (BAN-PDM)</h2>
          <h3>PROVINSI JAWA BARAT</h3>
          <p>Rapat Koordinasi Daerah (RAKORDA) II Tahun 2026 • "Memperkuat SIGAP Jabar (Bersinergi, Gerak adaptif, Akuntable dan Profesional) guna menjaga Mutu Pendidikan di Provinsi Jawa Barat"</p>
        </div>
      </div>

      <div class="doc-title-box">
        <h1>${dhEscapeHtml(cfg.title)}</h1>
        <div class="doc-subtitle">${dhEscapeHtml(cfg.subtitle)}</div>
      </div>

      <table class="meta-table">
        <tr>
          <td style="width:12%; font-weight:bold;">Kegiatan</td>
          <td style="width:1.5%;">:</td>
          <td style="width:48.5%; font-weight:bold;">RAKORDA II BAN-PDM Provinsi Jawa Barat Tahun 2026</td>
          <td style="width:13%; font-weight:bold;">Unsur</td>
          <td style="width:1.5%;">:</td>
          <td style="width:23.5%; font-weight:bold; color:#6b1426;">${dhEscapeHtml(cfg.shortLabel)}</td>
        </tr>
        <tr>
          <td style="font-weight:bold;">Tanggal</td>
          <td>:</td>
          <td>6 s.d. 8 Desember 2026</td>
          <td style="font-weight:bold;">Jumlah</td>
          <td>:</td>
          <td>${dhEscapeHtml(jumlahInfo)}</td>
        </tr>
        <tr>
          <td style="font-weight:bold;">Tempat</td>
          <td>:</td>
          <td colspan="4">HARRIS Hotel &amp; Conventions Festival Citylink, Bandung</td>
        </tr>
      </table>

      <table class="dh-table">
        <thead>
          <tr>
            <th rowspan="2" style="width:4%;">NO</th>
            <th rowspan="2" style="width:24%;">NAMA LENGKAP</th>
            <th rowspan="2" style="width:21%;">INSTANSI / LEMBAGA</th>
            <th rowspan="2" style="width:15%;">JABATAN</th>
            <th colspan="3" style="width:36%;">TANDA TANGAN</th>
          </tr>
          <tr>
            <th style="width:12%;">${dhEscapeHtml(opts.col1)}</th>
            <th style="width:12%;">${dhEscapeHtml(opts.col2)}</th>
            <th style="width:12%;">${dhEscapeHtml(opts.col3)}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml.join('')}
        </tbody>
      </table>

      <div class="sign-section">
        <table class="sign-table">
          <tr>
            <td style="width:50%;">
              &nbsp;<br>
              <strong>Ketua Pelaksana RAKORDA II<br>BAN PDM Prov. Jawa Barat 2026</strong>
              <div class="sign-space"></div>
              <strong><u>Dr. Sandra Taufik Hidayat, M.Ag.</u></strong>
            </td>
            <td style="width:50%;">
              Bandung, 8 Desember 2026<br>
              <strong>Ketua BAN-PDM Provinsi Jawa Barat</strong><br>&nbsp;
              <div class="sign-space"></div>
              <strong><u>Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.</u></strong>
            </td>
          </tr>
        </table>
      </div>
    </section>
  `;
}

function getPageCssSize(paperSize) {
  switch (paperSize) {
    case 'A4_LANDSCAPE': return '297mm 210mm';
    case 'F4_PORTRAIT':  return '215mm 330mm';
    case 'A4_PORTRAIT':  return '210mm 297mm';
    case 'F4_LANDSCAPE':
    default:             return '330mm 215mm';
  }
}

function openDaftarHadirPrintWindow(unsurConfigs, docTitle) {
  const opts = getDaftarHadirOptions();
  const pageSize = getPageCssSize(opts.paperSize);
  const isPortrait = opts.paperSize.includes('PORTRAIT');

  const printWin = window.open('', '_blank');
  if (!printWin) {
    if (window.showToast) showToast("Popup diblokir browser. Izinkan popup untuk mencetak Daftar Hadir.", "warning");
    else alert("Popup diblokir browser. Mohon izinkan popup di browser Anda.");
    return;
  }

  const sectionsHtml = unsurConfigs.map((cfg, idx) =>
    buildSingleUnsurPrintSection(cfg, opts, idx === 0)
  ).join('');

  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>${dhEscapeHtml(docTitle)}</title>
      <style>
        @page {
          size: ${pageSize};
          margin: 10mm 12mm 12mm 12mm;
        }
        * { box-sizing: border-box; }
        body {
          font-family: 'Times New Roman', Times, serif;
          color: #000;
          margin: 0;
          padding: 0;
          font-size: ${isPortrait ? '8.5pt' : '9.5pt'};
          line-height: 1.25;
        }
        .page-break {
          page-break-before: always;
          break-before: page;
        }
        .kop-header {
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 2.5px solid #6b1426;
          padding-bottom: 6px;
          margin-bottom: 8px;
        }
        .kop-logo {
          height: ${isPortrait ? '40px' : '46px'};
          width: auto;
          object-fit: contain;
          flex-shrink: 0;
        }
        .kop-text {
          flex: 1;
          text-align: center;
        }
        .kop-text h2 {
          margin: 0;
          font-size: ${isPortrait ? '10.5pt' : '12pt'};
          font-weight: bold;
          color: #6b1426;
          letter-spacing: 0.3px;
        }
        .kop-text h3 {
          margin: 2px 0;
          font-size: ${isPortrait ? '10pt' : '11pt'};
          font-weight: bold;
          color: #0f172a;
        }
        .kop-text p {
          margin: 2px 0 0;
          font-size: ${isPortrait ? '7.5pt' : '8.2pt'};
          font-style: italic;
          color: #334155;
        }
        .doc-title-box {
          text-align: center;
          margin: 8px 0 8px;
        }
        .doc-title-box h1 {
          margin: 0;
          font-size: ${isPortrait ? '11pt' : '12.5pt'};
          font-weight: bold;
          text-decoration: underline;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }
        .doc-subtitle {
          font-size: ${isPortrait ? '8pt' : '9pt'};
          font-weight: bold;
          color: #334155;
          margin-top: 3px;
        }
        .meta-table {
          width: 100%;
          margin-bottom: 8px;
          font-size: ${isPortrait ? '8.2pt' : '9pt'};
          border-collapse: collapse;
        }
        .meta-table td {
          padding: 1.5px 3px;
          vertical-align: top;
        }
        table.dh-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }
        table.dh-table thead {
          display: table-header-group;
        }
        table.dh-table tr {
          page-break-inside: avoid;
          break-inside: avoid;
        }
        table.dh-table th,
        table.dh-table td {
          border: 1px solid #000;
          word-wrap: break-word;
          overflow-wrap: break-word;
        }
        table.dh-table th {
          background-color: #f3e8ea;
          color: #3b0813;
          font-weight: bold;
          text-align: center;
          padding: 5px 4px;
          font-size: ${isPortrait ? '8pt' : '8.8pt'};
          text-transform: uppercase;
        }
        table.dh-table td {
          padding: 5px 6px;
          vertical-align: middle;
          font-size: ${isPortrait ? '8pt' : '8.8pt'};
        }
        table.dh-table tbody tr {
          height: ${isPortrait ? '34px' : '36px'};
        }
        .col-no {
          text-align: center;
          font-weight: bold;
        }
        .col-nama {
          font-weight: bold;
          color: #000;
        }
        .col-inst {
          color: #111;
        }
        .col-jab {
          color: #222;
          font-size: ${isPortrait ? '7.5pt' : '8.2pt'};
        }
        .sig-cell {
          vertical-align: top !important;
          padding: 3px 5px !important;
          position: relative;
        }
        .sig-odd {
          text-align: left;
        }
        .sig-even {
          text-align: center;
          padding-left: 28% !important;
        }
        .sig-num {
          font-size: 7.5pt;
          color: #334155;
          font-weight: normal;
        }
        .sign-section {
          margin-top: 18px;
          width: 100%;
          page-break-inside: avoid;
          break-inside: avoid;
        }
        .sign-table {
          width: 100%;
          text-align: center;
          font-size: ${isPortrait ? '9pt' : '9.5pt'};
          border-collapse: collapse;
        }
        .sign-space {
          height: 54px;
        }
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      ${sectionsHtml}
      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 500);
        };
      </script>
    </body>
    </html>
  `);
  printWin.document.close();
}

window.printDaftarHadirUnsur = async function(unsurKey) {
  await ensureDaftarHadirData();
  const cfg = DH_UNSUR_CONFIG.find(u => u.key === unsurKey);
  if (!cfg) return;
  openDaftarHadirPrintWindow([cfg], `${cfg.title} - RAKORDA II JABAR 2026`);
};

window.printAllDaftarHadir = async function() {
  await ensureDaftarHadirData();
  openDaftarHadirPrintWindow(DH_UNSUR_CONFIG, 'DAFTAR HADIR LENGKAP 5 UNSUR (TTD 3X) - RAKORDA II JABAR 2026');
};
