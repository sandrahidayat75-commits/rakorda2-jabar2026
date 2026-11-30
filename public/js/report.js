/**
 * Report Module - RAKORDA II JABAR 2026
 * Attendance report broken down by the scanning sessions
 * Hari 1: 14:00 (Check-in), 16:00 (Pembukaan), 19:30 (Malam)
 * Hari 2: 08:00 (Pagi), 13:00 (Siang), 16:00 (Sore), 19:30 (Malam)
 * Hari 3: Tidak di-scan
 */

let reportData = [];

window.loadAttendanceReport = async function() {
  const searchInput = document.getElementById('report-search');
  const catSelect = document.getElementById('report-cat-filter');
  const sessionSelect = document.getElementById('report-session-filter');

  const search = searchInput ? searchInput.value.trim() : "";
  const cat = catSelect ? catSelect.value : "";
  const sessionFilter = sessionSelect ? sessionSelect.value : "";

  try {
    const res = await fetch(`/api/attendance/report?kategori=${encodeURIComponent(cat)}&search=${encodeURIComponent(search)}`);
    const data = await res.json();
    let rows = data.report || [];

    if (sessionFilter) {
      rows = rows.filter(r => !!r[sessionFilter.toLowerCase()]);
    }

    reportData = rows;
    renderReportTable(rows);
    updateReportSummary(rows);
  } catch (err) {
    console.error("Error loading report:", err);
  }
};

function renderReportTable(rows) {
  const tbody = document.getElementById('report-table-body');
  if (!tbody) return;

  const sessionFilter = document.getElementById('report-session-filter')?.value || '';

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="15" style="text-align:center; padding:30px; color:#64748b;">Tidak ada data presensi yang sesuai kriteria.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r, index) => {
    const fmt = ts => ts ? `<span class="status-badge hadir" title="${ts}">✓ ${ts.split(' ')[1] || 'Hadir'}</span>` : `<span class="status-badge absen">✗ Absen</span>`;

    const h1_reg = fmt(r.h1_reg);
    const h1_1 = fmt(r.h1_s1);
    const h1_2 = fmt(r.h1_s2);
    const h2_1 = fmt(r.h2_s1);
    const h2_2 = fmt(r.h2_s2);
    const h2_3 = fmt(r.h2_s3);
    const h2_4 = fmt(r.h2_s4);

    let statusBadge = '';
    if (r.total_sesi === 7) {
      statusBadge = `<span class="status-badge hadir" style="background:#bbf7d0; font-weight:900; color:#166534;">🌟 LENGKAP 7 SESI</span>`;
    } else if (r.total_sesi >= 5) {
      statusBadge = `<span class="status-badge hadir" style="background:#e0f2fe; color:#0369a1; font-weight:800;">HADIR (${r.total_sesi}/7 SESI)</span>`;
    } else if (r.total_sesi > 0) {
      statusBadge = `<span class="status-badge absen" style="background:#fef3c7; color:#92400e; font-weight:700;">KURANG (${r.total_sesi}/7 SESI)</span>`;
    } else {
      statusBadge = `<span class="status-badge absen">TIDAK HADIR</span>`;
    }

    // Tombol WhatsApp Hadir / Pengingat Sesuai Status
    let isAttendedSession = false;
    let sKey = sessionFilter ? sessionFilter.toLowerCase() : 'h1_reg';
    if (sessionFilter) {
      isAttendedSession = !!r[sKey];
    } else {
      isAttendedSession = r.total_sesi > 0;
    }

    const waActionBtn = isAttendedSession 
      ? `<button class="btn btn-xs" style="background:#16a34a; color:#fff; font-size:0.75rem; font-weight:800; padding:4px 8px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:4px; white-space:nowrap;" onclick="sendParticipantWhatsApp('${r.id}', 'HADIR', '${sKey}')" title="Kirim WA Ucapan Terima Kasih & Info Rundown">📲 WA Hadir</button>`
      : `<button class="btn btn-xs" style="background:#d97706; color:#fff; font-size:0.75rem; font-weight:800; padding:4px 8px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:4px; white-space:nowrap;" onclick="sendParticipantWhatsApp('${r.id}', 'ABSEN', '${sKey}')" title="Kirim WA Pengingat Kehadiran">📲 WA Ingatkan</button>`;

    return `
      <tr>
        <td style="font-weight:700; text-align:center;">${index + 1}</td>
        <td><code>${r.nomor_peserta}</code></td>
        <td style="font-weight:800; color:#6b1426;">${r.nama_lengkap}</td>
        <td>${r.instansi}</td>
        <td><span class="cat-pill ${r.kategori === 'Peserta Rakorda' ? 'cat-peserta' : (r.kategori.includes('BAN') ? 'cat-ban' : 'cat-sek')}">${r.kategori}</span></td>
        <td style="text-align:center;">${h1_reg}</td>
        <td style="text-align:center;">${h1_1}</td>
        <td style="text-align:center;">${h1_2}</td>
        <td style="text-align:center;">${h2_1}</td>
        <td style="text-align:center;">${h2_2}</td>
        <td style="text-align:center;">${h2_3}</td>
        <td style="text-align:center;">${h2_4}</td>
        <td style="text-align:center; font-weight:900; font-size:1rem; color:#6b1426;">${r.total_sesi}/7</td>
        <td style="text-align:center;">${statusBadge}</td>
        <td style="text-align:center;">${waActionBtn}</td>
      </tr>
    `;
  }).join('');
}

function updateReportSummary(rows) {
  const sumTotal = document.getElementById('rep-sum-total');
  const sumLengkap = document.getElementById('rep-sum-lengkap');
  const sumSebagian = document.getElementById('rep-sum-sebagian');
  const sumAbsen = document.getElementById('rep-sum-absen');

  if (!sumTotal) return;

  const total = rows.length;
  const lengkap = rows.filter(r => r.total_sesi === 7).length;
  const sebagian = rows.filter(r => r.total_sesi > 0 && r.total_sesi < 7).length;
  const absen = rows.filter(r => r.total_sesi === 0).length;

  sumTotal.textContent = total;
  if (sumLengkap) sumLengkap.textContent = lengkap;
  if (sumSebagian) sumSebagian.textContent = sebagian;
  if (sumAbsen) sumAbsen.textContent = absen;
}

// Export Excel Functionality (Native Excel .xls with Burgundy & Gold Styling)
window.exportReportExcel = function() {
  if (!reportData || reportData.length === 0) {
    if (window.showToast) showToast("Tidak ada data untuk diekspor", "warning");
    else alert("Tidak ada data untuk diekspor");
    return;
  }

  const headers = ["NO", "NOMOR PESERTA", "NAMA LENGKAP", "INSTANSI", "JABATAN", "KATEGORI", "NO HP", "EMAIL", "H1 CHECK-IN (14:00-16:00)", "H1 SESI 1 (16:00)", "H1 SESI 2 (19:30)", "H2 SESI 1 (08:00)", "H2 SESI 2 (13:00)", "H2 SESI 3 (16:00)", "H2 SESI 4 (19:30)", "TOTAL SESI", "STATUS KEHADIRAN"];
  const thHtml = headers.map(h => `<th style="background-color:#6B1426; color:#ffffff; font-weight:bold; font-size:10pt; border:1px solid #4a0d1a; padding:8px 12px; text-align:center; vertical-align:middle;">${h}</th>`).join("");
  
  let trHtml = "";
  reportData.forEach((r, idx) => {
    const bg = idx % 2 === 1 ? "#f8fafc" : "#ffffff";
    const f = val => val ? `<span style="color:#166534; font-weight:bold;">✓ ${val}</span>` : '<span style="color:#94a3b8;">-</span>';
    const statusBg = r.total_sesi === 7 ? '#dcfce7; color:#166534;' : (r.total_sesi > 0 ? '#fef9c3; color:#854d0e;' : '#f1f5f9; color:#64748b;');

    trHtml += `<tr style="background-color:${bg};">
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center; mso-number-format:'0';">${idx + 1}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center; font-weight:bold; color:#6B1426; mso-number-format:'\\@';">${r.nomor_peserta || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; font-weight:bold; mso-number-format:'\\@';">${r.nama_lengkap || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; mso-number-format:'\\@';">${r.instansi || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; mso-number-format:'\\@';">${r.jabatan || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; mso-number-format:'\\@';">${r.kategori || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center; mso-number-format:'\\@';">${r.no_hp || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; mso-number-format:'\\@';">${r.email || ''}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h1_reg)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h1_s1)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h1_s2)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h2_s1)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h2_s2)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h2_s3)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center;">${f(r.h2_s4)}</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center; font-weight:bold; mso-number-format:'0';">${r.total_sesi}/7</td>
      <td style="border:1px solid #cbd5e1; padding:6px 10px; text-align:center; font-weight:bold; background-color:${statusBg};">${r.status || ''}</td>
    </tr>`;
  });

  const excelDoc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="application/vnd.ms-excel; charset=UTF-8">
<!--[if gte mso 9]>
<xml>
 <x:ExcelWorkbook>
  <x:ExcelWorksheets>
   <x:ExcelWorksheet>
    <x:Name>REKAP_PRESENSI_7_SESI</x:Name>
    <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
   </x:ExcelWorksheet>
  </x:ExcelWorksheets>
 </x:ExcelWorkbook>
</xml>
<![endif]-->
<style>
  body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; }
  table { border-collapse: collapse; width: 100%; }
</style>
</head>
<body>
<div style="padding:10px 0 16px 0;">
  <h2 style="color:#6B1426; margin:0 0 4px 0;">REKAPITULASI PRESENSI - RAKORDA II JABAR 2026</h2>
  <div style="color:#475569; font-size:10.5pt;">BAN-PDM PROVINSI JAWA BARAT | 6, 7, dan 8 Desember 2026 | HARRIS Hotel Bandung</div>
</div>
<table border="1">
  <thead><tr>${thHtml}</tr></thead>
  <tbody>${trHtml}</tbody>
</table>
</body>
</html>`;

  const blob = new Blob([excelDoc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `REKAP_PRESENSI_RAKORDA2026_${new Date().toISOString().slice(0,10)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (window.showToast) showToast("Laporan presensi berhasil diunduh dalam format Excel (.xls) rapi!", "success");
};

/**
 * Cetak Laporan Global Rekap 7 Sesi
 */
window.printReport = function() {
  document.body.className = 'print-mode-report';
  window.print();
  document.body.className = '';
};

/**
 * Cetak Rekap Peserta yang HADIR SAJA pada Sesi Tertentu
 * PERMINTAAN: Format cetak resmi TANPA kolom tanda tangan.
 */
window.printSessionRecap = function() {
  const sessionSelect = document.getElementById('report-session-filter');
  let sessionKey = sessionSelect ? sessionSelect.value : '';
  
  if (!sessionKey) {
    const choice = prompt(
      "Pilih Sesi yang ingin dicetak rekap hadirnya:\n" +
      "1. H1_REG (Hari 1: Check-in, SPPD & Kamar, 12:00 – 17:00)\n" +
      "2. H1_S1 (Hari 1 - Sesi 1: Upacara Pembukaan, 19:15 – 20:00)\n" +
      "3. H1_S2 (Hari 1 - Sesi 2: Pleno I Kebijakan BSANP, 20:00 – 21:00)\n" +
      "4. H2_S1 (Hari 2 - Sesi 1: Pleno II Hasil 2026, 08:10 – 09:45)\n" +
      "5. H2_S2 (Hari 2 - Sesi 2: Pleno Panel III & IV, 10:00 – 12:00)\n" +
      "6. H2_S3 (Hari 2 - Sesi 3: Desk Wilayah / RTL, 13:00 – 17:00)\n" +
      "7. H2_S4 (Hari 2 - Sesi 4: Malam Anugerah & Apresiasi, 19:30 – 21:30)\n\n" +
      "Ketik nomor (1-7) atau kode sesi:", 
      "1"
    );
    if (!choice) return;
    const map = {
      "1": "h1_reg", "2": "h1_s1", "3": "h1_s2",
      "4": "h2_s1", "5": "h2_s2", "6": "h2_s3", "7": "h2_s4"
    };
    sessionKey = map[choice.trim()] || choice.trim().toLowerCase();
  }

  const sUpper = sessionKey.toUpperCase();
  const sessionMeta = (window.SESSIONS_RUNDOWN && window.SESSIONS_RUNDOWN[sUpper]) || {
    name: "Sesi RAKORDA II JABAR 2026",
    time: "Sesuai Jadwal",
    date: "6-8 Desember 2026"
  };

  // Ambil daftar peserta dari reportData atau allParticipants
  const allRows = window.reportData && window.reportData.length > 0 
    ? window.reportData 
    : (window.allParticipants || []);
  
  // Filter HANYA peserta yang HADIR pada sesi ini
  const attendees = allRows.filter(r => !!r[sessionKey.toLowerCase()]);

  if (attendees.length === 0) {
    if (window.showToast) window.showToast("Belum ada peserta yang tercatat hadir pada sesi ini.", "warning");
    else alert("Belum ada peserta yang tercatat hadir pada sesi ini.");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Mohon izinkan popup di browser Anda untuk mencetak rekap.");
    return;
  }

  const rowsHtml = attendees.map((p, idx) => {
    const rawTime = p[sessionKey.toLowerCase()] || '-';
    const jamScan = rawTime.split(' ')[1] || rawTime;

    return `
      <tr>
        <td style="text-align:center; padding:5px 4px; font-weight:bold;">${idx + 1}</td>
        <td style="text-align:center; padding:5px 4px; font-family:monospace; font-weight:bold; color:#6b1426;">${p.nomor_peserta || '-'}</td>
        <td style="padding:5px 8px; font-weight:bold; color:#0f172a;">${p.nama_lengkap || '-'}</td>
        <td style="padding:5px 8px;">${p.instansi || '-'}</td>
        <td style="padding:5px 8px;">${p.jabatan || '-'}</td>
        <td style="text-align:center; padding:5px 4px; font-size:8.5pt;">${p.kategori || '-'}</td>
        <td style="text-align:center; padding:5px 4px; font-weight:bold; color:#166534;">✓ ${jamScan}</td>
        <td style="text-align:center; padding:5px 4px; font-weight:bold; color:#166534; background:#f0fdf4;">HADIR</td>
      </tr>
    `;
  }).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Rekap Kehadiran - ${sessionMeta.name}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 14mm 15mm 14mm; }
        body { font-family: 'Times New Roman', Times, serif; color: #000; margin: 0; padding: 0; font-size: 9.5pt; line-height: 1.25; }
        .kop-header { text-align: center; border-bottom: 2.5px solid #000; padding-bottom: 8px; margin-bottom: 10px; }
        .kop-header h2 { margin: 0; font-size: 12.5pt; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px; }
        .kop-header h3 { margin: 3px 0; font-size: 11pt; text-transform: uppercase; font-weight: bold; }
        .kop-header p { margin: 2px 0 0; font-size: 8.5pt; font-style: italic; }
        .title-box { text-align: center; margin: 10px 0 14px; }
        .title-box h1 { margin: 0; font-size: 11.5pt; text-decoration: underline; font-weight: bold; text-transform: uppercase; }
        .session-info-table { width: 100%; margin-bottom: 10px; font-size: 9pt; }
        .session-info-table td { padding: 2px 3px; vertical-align: top; }
        table.attendance-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
        table.attendance-table th, table.attendance-table td { border: 1px solid #000; font-size: 8.5pt; }
        table.attendance-table th { background-color: #f1f5f9; padding: 5px 3px; text-align: center; font-weight: bold; text-transform: uppercase; }
        .sign-section { margin-top: 24px; width: 100%; page-break-inside: avoid; }
        .sign-table { width: 100%; text-align: center; font-size: 9.5pt; }
        .sign-space { height: 55px; }
        @media print {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      </style>
    </head>
    <body>
      <div class="kop-header">
        <h2>BADAN AKREDITASI NASIONAL PENDIDIKAN ANAK USIA DINI, PENDIDIKAN DASAR, DAN PENDIDIKAN MENENGAH (BAN-PDM)</h2>
        <h3>PROVINSI JAWA BARAT</h3>
        <p>Sekretariat: Jl. Dr. Rajiman No. 6 Bandung 40171 • Email: banpdm.jabar@kemdikbud.go.id</p>
      </div>

      <div class="title-box">
        <h1>DAFTAR REKAPITULASI KEHADIRAN PESERTA RAKORDA II TAHUN 2026</h1>
        <div style="font-size:9.5pt; font-weight:bold; margin-top:3px;">TEMA: TRANSFORMASI AKREDITASI MENUJU PENDIDIKAN BERMUTU DAN BERKEADILAN DI JAWA BARAT</div>
      </div>

      <table class="session-info-table">
        <tr>
          <td style="width:16%; font-weight:bold;">Sesi / Acara</td>
          <td style="width:2%;">:</td>
          <td style="width:52%; font-weight:bold; color:#6b1426;">${sessionMeta.name}</td>
          <td style="width:14%; font-weight:bold;">Total Hadir</td>
          <td style="width:2%;">:</td>
          <td style="width:14%; font-weight:bold; color:#166534;">${attendees.length} Orang</td>
        </tr>
        <tr>
          <td style="font-weight:bold;">Hari / Tanggal</td>
          <td>:</td>
          <td>${sessionMeta.date} (${sessionMeta.time})</td>
          <td style="font-weight:bold;">Status Rekap</td>
          <td>:</td>
          <td style="font-weight:bold; color:#166534;">TERVALIDASI HADIR</td>
        </tr>
        <tr>
          <td style="font-weight:bold;">Tempat</td>
          <td>:</td>
          <td colspan="4">Grand Ballroom HARRIS Hotel & Conventions Festival Citylink, Bandung</td>
        </tr>
      </table>

      <!-- TABEL REKAP KEHADIRAN (TANPA KOLOM TANDA TANGAN) -->
      <table class="attendance-table">
        <thead>
          <tr>
            <th style="width:4%;">NO</th>
            <th style="width:13%;">NO. PESERTA</th>
            <th style="width:28%;">NAMA LENGKAP</th>
            <th style="width:24%;">INSTANSI</th>
            <th style="width:15%;">JABATAN</th>
            <th style="width:8%;">WAKTU</th>
            <th style="width:8%;">STATUS</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <!-- TANDA TANGAN PENGESAHAN KETUA & SEKRETARIS -->
      <div class="sign-section">
        <table class="sign-table">
          <tr>
            <td style="width:50%;">
              Mengetahui,<br>
              <strong>Ketua BAN-PDM Provinsi Jawa Barat</strong>
              <div class="sign-space"></div>
              <strong><u>Tata Sumitra Wirasasmita, S.Si., M.Mgt.</u></strong><br>
              NIP. 19680512 199303 1 004
            </td>
            <td style="width:50%;">
              Bandung, ${sessionMeta.date.split(',')[1] || 'Desember 2026'}<br>
              <strong>Sekretaris BAN-PDM Provinsi Jawa Barat</strong>
              <div class="sign-space"></div>
              <strong><u>Dr. Sandra Taufik Hidayat, M.Ag.</u></strong><br>
              NIP. 19740921 199903 2 002
            </td>
          </tr>
        </table>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 600);
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
