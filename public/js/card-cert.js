/**
 * Card & Certificate Module - RAKORDA II JABAR 2026
 * - Portrait CR80 ID Card (54 mm x 85.6 mm / 5.4 cm x 8.56 cm)
 * - Formal F4 Landscape Certificate (330 mm x 215 mm)
 * - Dates: 6, 7, 8 Desember 2026
 */

let allParticipants = [];
let currentCardParticipant = null;
let currentCertParticipant = null;
let currentSettings = {};

window.initCardCertModule = async function() {
  await loadParticipantsForCardCert();
  await loadSettingsForCert();
};

async function loadSettingsForCert() {
  try {
    const res = await fetch('/api/settings');
    currentSettings = await res.json();
  } catch (e) {
    console.error("Error loading settings:", e);
  }
}

async function loadParticipantsForCardCert() {
  try {
    let data = null;
    try {
      const res = await fetch('/api/participants');
      if (res.ok) data = await res.json();
    } catch(e) {}

    if (!data || !data.participants || data.participants.length === 0) {
      const fbRes = await fetch('/participants_fallback.json');
      data = await fbRes.json();
    }

    allParticipants = data.participants || [];

    const cardSelect = document.getElementById('card-participant-select');
    const certSelect = document.getElementById('cert-participant-select');

    if (cardSelect && certSelect) {
      cardSelect.innerHTML = '<option value="">-- Pilih Peserta --</option>';
      certSelect.innerHTML = '<option value="">-- Pilih Peserta --</option>';

      allParticipants.forEach(p => {
        const opt1 = document.createElement('option');
        opt1.value = p.id;
        opt1.textContent = `[${p.nomor_peserta}] ${p.nama_lengkap} (${p.kategori})`;
        cardSelect.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = p.id;
        opt2.textContent = `[${p.nomor_peserta}] ${p.nama_lengkap} (${p.kategori})`;
        certSelect.appendChild(opt2);
      });

      if (allParticipants.length > 0) {
        cardSelect.value = allParticipants[0].id;
        certSelect.value = allParticipants[0].id;
        renderSinglePortraitCard(allParticipants[0]);
        renderSingleCertificate(allParticipants[0]);
      }
    }
  } catch (e) {
    console.error("Error loading participants:", e);
  }
}

// -------------------------------------------------------------
// PORTRAIT CR80 ID CARD (5.4 cm x 8.56 cm)
// -------------------------------------------------------------
window.onCardParticipantChange = function(selectEl) {
  const pId = selectEl.value;
  const p = allParticipants.find(item => item.id == pId);
  if (p) renderSinglePortraitCard(p);
};

function renderSinglePortraitCard(p) {
  currentCardParticipant = p;
  const container = document.getElementById('single-card-preview');
  if (!container) return;

  container.innerHTML = generatePortraitCardHTML(p);
  const canvas = container.querySelector('.card-portrait-qr-canvas');
  if (canvas && window.drawQRCode) {
    window.drawQRCode(p.qr_code, canvas, 200, '#3b0813', '#ffffff');
  }
}

function getParticipantInitials(name) {
  if (!name) return "RKD";
  const clean = name.replace(/^(Dr\.|Drs\.|Dra\.|H\.|Hj\.|Prof\.)\s+/gi, '')
                    .replace(/,\s*[A-Z\.\s]+$/gi, '');
  const words = clean.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  } else if (words.length === 1 && words[0].length >= 2) {
    return words[0].substring(0, 2).toUpperCase();
  }
  return "RKD";
}

function generatePortraitCardHTML(p) {
  const hasPhoto = !!(p.foto_url && String(p.foto_url).trim().length > 5);
  const baseClass = 'id-card-cr80-portrait';
  const cardClass = hasPhoto ? `${baseClass} has-photo` : `${baseClass} no-photo`;

  const photoHtml = hasPhoto ? `
    <!-- PARTICIPANT PHOTO CONTAINER (HANYA MUNCUL JIKA MELAMPIRKAN FOTO) -->
    <div class="card-portrait-photo-container">
      <img src="${p.foto_url}" class="card-portrait-photo" alt="${p.nama_lengkap}" onerror="this.parentElement.style.display='none'; const c = this.closest('.${baseClass}'); if(c){ c.classList.remove('has-photo'); c.classList.add('no-photo'); }">
    </div>
  ` : '';

  return `
    <div class="${cardClass}" id="card-${p.id}">
      <!-- LANYARD PUNCH HOLE GUIDE -->
      <div class="card-lanyard-slot"></div>

      <!-- BIG OFFICIAL RAKORDA BRAND LOGO -->
      <img src="/assets/logo-rakorda-official.png?v=2" alt="RAKORDA II 2026 BAN-PDM" class="card-top-official-logo">
      <div class="card-ban-text-line">PROVINSI JAWA BARAT</div>
      <div class="card-gold-divider"></div>

      <!-- AREA FOTO: HANYA TAMPIL JIKA PESERTA MELAMPIRKAN FOTO -->
      ${photoHtml}

      <!-- PARTICIPANT INFORMATION -->
      <div class="card-portrait-body">
        <div>
          <span class="card-portrait-category">${p.kategori || 'PESERTA'}</span>
        </div>
        <div class="card-portrait-name" title="${p.nama_lengkap}">${p.nama_lengkap}</div>
        <div class="card-portrait-jabatan">${p.jabatan || ''}</div>
        <div class="card-portrait-instansi">${p.instansi || ''}</div>
      </div>

      <!-- QR CODE SECTION (BESAR, TAJAM, MUDAH TERSCAN & TIDAK TERPOTONG) -->
      <div class="card-portrait-qr-section">
        <canvas class="card-portrait-qr-canvas" width="200" height="200"></canvas>
        <div class="card-portrait-nomor">${p.nomor_peserta}</div>
      </div>

      <!-- BOTTOM ACCENT STRIP -->
      <div class="card-portrait-footer-strip"></div>
    </div>
  `;
}

// Print single portrait card (5,4 x 8,56 cm on A4)
window.printCurrentCard = function() {
  if (!currentCardParticipant) return;
  const p = currentCardParticipant;
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    document.body.className = 'print-mode-cards';
    window.print();
    document.body.className = '';
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Kartu Peserta (5,4 x 8,56 cm) - ${p.nama_lengkap}</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { margin: 0; padding: 10mm; background: #e2e8f0; display: flex; justify-content: center; }
        .id-card-cr80-portrait {
          width: 54mm !important;
          height: 85.6mm !important;
          border: 0.7px dashed rgba(107, 20, 38, 0.5) !important;
          box-shadow: none !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        @media print {
          body { background: white !important; padding: 0 !important; }
        }
      </style>
    </head>
    <body>
      ${generatePortraitCardHTML(p)}
      <script>
        window.onload = function() {
          const canvas = document.querySelector('.card-portrait-qr-canvas');
          if (canvas && window.drawQRCode) {
            window.drawQRCode(${JSON.stringify(p.qr_code)}, canvas, 200, '#3b0813', '#ffffff');
          }
          setTimeout(() => { window.print(); }, 600);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// Batch Print Portrait Cards: UKURAN 5,4 x 8,56 CM (CR80), TEPAT 9 KARTU PER LEMBAR A4 (3x3 GRID)
window.printBatchCards = function(category) {
  const list = category && category !== 'ALL' 
    ? allParticipants.filter(p => p.kategori === category)
    : allParticipants;

  if (list.length === 0) {
    showToast("Tidak ada peserta untuk kategori ini", "warning");
    return;
  }

  // Tepat 9 kartu per lembar A4 (3 kolom x 54mm, 3 baris x 85.6mm)
  const pageSize = 9;
  const pages = [];
  for (let i = 0; i < list.length; i += pageSize) {
    pages.push(list.slice(i, i + pageSize));
  }

  const printWindow = window.open('', '_blank');
  let pagesHtml = '';

  pages.forEach((pageList, pageIdx) => {
    pagesHtml += `<div class="a4-sheet-9cards" id="a4-page-${pageIdx + 1}">`;
    pageList.forEach(p => {
      pagesHtml += generatePortraitCardHTML(p);
    });
    pagesHtml += `</div>`;
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Kartu Peserta 5,4 x 8,56 cm (9 Kartu per Lembar A4) - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page {
          size: A4 portrait;
          margin: 0;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        html, body {
          display: block !important;
          height: auto !important;
          min-height: auto !important;
          background: #e2e8f0;
          margin: 0;
          padding: 6mm 0;
        }
        /* A4 SHEET TEPAT 9 KARTU UKURAN 5,4 x 8,56 CM (3 KOLOM x 54mm, 3 BARIS x 85.6mm) */
        .a4-sheet-9cards {
          width: 210mm;
          height: 297mm;
          margin: 0 auto 10mm auto;
          background: white;
          padding: 12mm 12mm;
          display: grid;
          grid-template-columns: repeat(3, 54mm);
          grid-template-rows: repeat(3, 85.6mm);
          gap: 8mm 12mm;
          justify-content: center;
          align-content: center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.15);
          page-break-after: always;
          page-break-inside: avoid;
          overflow: hidden;
        }
        .a4-sheet-9cards .id-card-cr80-portrait {
          width: 54mm !important;
          height: 85.6mm !important;
          min-height: 85.6mm !important;
          max-height: 85.6mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: 0.7px dashed rgba(107, 20, 38, 0.45) !important;
          page-break-inside: avoid;
        }
        @media print {
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .a4-sheet-9cards {
            margin: 0 !important;
            box-shadow: none !important;
            page-break-after: always !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .id-card-cr80-portrait {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      ${pagesHtml}
      <script>
        window.onload = function() {
          const cards = ${JSON.stringify(list)};
          cards.forEach(p => {
            const cardEls = document.querySelectorAll('#card-' + p.id);
            cardEls.forEach(cardEl => {
              const canvas = cardEl.querySelector('.card-portrait-qr-canvas');
              if (canvas && window.drawQRCode) {
                window.drawQRCode(p.qr_code, canvas, 200, '#3b0813', '#ffffff');
              }
            });
          });
          setTimeout(() => { window.print(); }, 900);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// -------------------------------------------------------------
// A4 CERTIFICATE FUNCTIONS (29.7 cm x 21 cm Landscape)
// TANPA GARIS PINGGIR + MOTIF BATIK + TTD & CAP KOSONG + QR IDENTITAS PESERTA
// -------------------------------------------------------------
function getCertRole(p) {
  const nama = String(p.nama_lengkap || '').toLowerCase();
  if (nama.includes('sandra taufik hidayat')) {
    return 'Ketua Pelaksana';
  }
  const kat = String(p.kategori || '').toLowerCase();
  if (kat.includes('anggota ban') || kat.includes('ban-pdm') || kat.includes('sekretariat') || kat.includes('panitia')) {
    return 'Panitia';
  }
  return 'Peserta';
}

function buildCertQRText(p) {
  const role = getCertRole(p);
  const nama = String(p.nama_lengkap || '-').substring(0, 48);
  const instansi = String(p.instansi || '-').substring(0, 44);
  const kat = String(p.kategori || role).substring(0, 24);
  return [
    `${role.toUpperCase()} RAKORDA II BAN PDM JABAR 2026`,
    `QR: ${p.qr_code || p.nomor_peserta}`,
    `No: ${p.nomor_peserta || '-'}`,
    `Nama: ${nama}`,
    `Instansi: ${instansi}`,
    `Unsur: ${kat}`,
    "BAN-PDM Prov. Jawa Barat (6-8 Des 2026)"
  ].join("\n");
}

window.generateBatikCertSVG = function(uid) {
  const patId = `batik-kawung-${uid}`;
  const glowId = `batik-glow-${uid}`;

  return `
    <svg class="cert-batik-bg-layer" viewBox="0 0 1100 716" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- MOTIF BATIK KAWUNG & CECEK ELEGAN (KREM/GOLD + SEDIKIT BURGUNDY DI BELAKANG TULISAN, TANPA HIASAN PINGGIR) -->
        <pattern id="${patId}" width="64" height="64" patternUnits="userSpaceOnUse">
          <!-- Kelopak Batik Kawung Emas Lembut -->
          <g fill="none" stroke="#cfa952" stroke-width="0.95" opacity="0.34">
            <ellipse cx="32" cy="16" rx="8" ry="15" fill="#f6e7c1" fill-opacity="0.28"/>
            <ellipse cx="32" cy="48" rx="8" ry="15" fill="#f6e7c1" fill-opacity="0.28"/>
            <ellipse cx="16" cy="32" rx="15" ry="8" fill="#f6e7c1" fill-opacity="0.28"/>
            <ellipse cx="48" cy="32" rx="15" ry="8" fill="#f6e7c1" fill-opacity="0.28"/>
            <!-- Inti belah ketupat halus -->
            <path d="M32,25 L39,32 L32,39 L25,32 Z" stroke="#c49a38" stroke-width="0.7" fill="#ebd396" fill-opacity="0.25"/>
          </g>
          <!-- Titik Cecek Batik Emas & Sedikit Aksen Burgundy -->
          <circle cx="32" cy="32" r="2.2" fill="#6b1426" opacity="0.28"/>
          <circle cx="0" cy="0" r="2" fill="#d4af37" opacity="0.4"/>
          <circle cx="64" cy="0" r="2" fill="#d4af37" opacity="0.4"/>
          <circle cx="0" cy="64" r="2" fill="#d4af37" opacity="0.4"/>
          <circle cx="64" cy="64" r="2" fill="#d4af37" opacity="0.4"/>
          <circle cx="32" cy="16" r="1.2" fill="#6b1426" opacity="0.22"/>
          <circle cx="32" cy="48" r="1.2" fill="#6b1426" opacity="0.22"/>
          <circle cx="16" cy="32" r="1.2" fill="#6b1426" opacity="0.22"/>
          <circle cx="48" cy="32" r="1.2" fill="#6b1426" opacity="0.22"/>
        </pattern>

        <!-- Gradasi krem lembut di belakang teks agar teks tetap sangat tajam & elegan -->
        <radialGradient id="${glowId}" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#fffdf8" stop-opacity="0.52"/>
          <stop offset="65%" stop-color="#fffdf7" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#f7ebd2" stop-opacity="0.12"/>
        </radialGradient>
      </defs>

      <!-- Latar Penuh Motif Batik di Belakang Tulisan (Tanpa Garis & Tanpa Hiasan Pinggir) -->
      <rect x="0" y="0" width="1100" height="716" fill="url(#${patId})"/>
      <rect x="0" y="0" width="1100" height="716" fill="url(#${glowId})"/>
    </svg>
  `;
};

window.onCertParticipantChange = function(selectEl) {
  const pId = selectEl.value;
  const p = allParticipants.find(item => item.id == pId);
  if (p) renderSingleCertificate(p);
};

function renderSingleCertificate(p) {
  currentCertParticipant = p;
  const container = document.getElementById('single-cert-preview');
  const eligibilityAlert = document.getElementById('cert-eligibility-warning');
  if (!container) return;

  // Syarat minimal kehadiran dihapus — semua peserta dapat langsung mencetak sertifikat
  if (eligibilityAlert) {
    eligibilityAlert.style.display = 'none';
  }

  container.innerHTML = generateCertHTML(p);
  const canvas = container.querySelector('.cert-qr-canvas');
  if (canvas && window.drawQRCode) {
    const certVerifyText = buildCertQRText(p);
    window.drawQRCode(certVerifyText, canvas, 220, '#3b0813', '#ffffff');
  }
}

function generateCertHTML(p) {
  const certNumber = `${currentSettings.cert_number_prefix || '821.1/BAN-PDM-JBR/RKD-II/XII/2026'}/${String(p.id).padStart(3, '0')}`;
  const defaultTheme = "Memperkuat SIGAP Jabar (Bersinergi, Gerak adaptif, Akuntable dan Profesional) guna menjaga Mutu Pendidikan di Provinsi Jawa Barat";
  const rawTheme = currentSettings.event_theme || "";
  const certTheme = (!rawTheme || rawTheme.includes("Transformasi Akreditasi")) ? defaultTheme : rawTheme;

  const signer1Title = currentSettings.signer1_title || "Ketua BAN-PDM Provinsi Jawa Barat";
  const rawSigner1 = currentSettings.signer1_name || "";
  const signer1Name = (!rawSigner1 || rawSigner1.includes("S.Si.")) ? "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt." : rawSigner1;

  const rawSigner2Title = currentSettings.signer2_title || "";
  const signer2Title = (!rawSigner2Title || rawSigner2Title.includes("Sekretaris"))
    ? "Ketua Pelaksana RAKORDA II<br>BAN PDM Prov. Jawa Barat 2026"
    : rawSigner2Title;
  const signer2Name = currentSettings.signer2_name || "Dr. Sandra Taufik Hidayat, M.Ag.";

  const metaLine = [p.jabatan, p.instansi].filter(Boolean).join(' • ');
  const certRole = getCertRole(p);

  return `
    <div class="cert-f4-landscape" id="cert-${p.id}">
      <!-- HIASAN MOTIF BATIK MEGA MENDUNG & KAWUNG KREM/GOLD + SEDIKIT BURGUNDY (TANPA GARIS PINGGIR) -->
      ${generateBatikCertSVG(p.id)}

      <!-- HEADER -->
      <div class="cert-header">
        <div class="cert-logos-line" style="justify-content:center;">
          <img src="/assets/logo-rakorda-official.png?v=2" alt="RAKORDA II 2026" class="cert-logo-official" style="height:21mm;">
        </div>
        <div class="cert-title-main">SERTIFIKAT</div>
        <div class="cert-number">Nomor : ${certNumber}</div>
      </div>

      <!-- BODY -->
      <div class="cert-body">
        <div class="cert-given-to">Diberikan kepada :</div>
        <div class="cert-participant-name">${p.nama_lengkap}</div>
        ${metaLine ? `<div class="cert-participant-meta">${metaLine}</div>` : ''}

        <div class="cert-description">
          Atas partisipasinya aktif sebagai <strong>${certRole}</strong> dalam kegiatan:
          <div class="cert-event-name">RAPAT KOORDINASI DAERAH II TAHUN 2026</div>
          <div class="cert-event-name" style="font-size:11pt; color:#6b1426;">BAN-PDM PROVINSI JAWA BARAT</div>
          <div class="cert-event-theme">Tema: "${certTheme}"</div>
          <div class="cert-event-meta">
            Diselenggarakan pada tanggal <strong>6 – 8 Desember 2026</strong> di ${currentSettings.event_location || 'HARRIS Hotel & Conventions Festival Citylink, Bandung'}.
          </div>
        </div>
      </div>

      <!-- FOOTER / TANDA TANGAN & CAP KOSONG (TANPA NIP) + QR IDENTITAS -->
      <div class="cert-footer">
        <div class="cert-sig-block">
          <div class="cert-sig-title">${signer2Title}</div>
          <div class="cert-sig-space"></div>
          <div class="cert-sig-name">${signer2Name}</div>
        </div>

        <div class="cert-security-seal">
          <div class="cert-qr-verify">
            <canvas class="cert-qr-canvas" width="220" height="220"></canvas>
          </div>
          <div class="cert-verify-code">${p.nomor_peserta}</div>
          <div class="cert-verify-label">${certRole.toUpperCase()} RAKORDA II BAN PDM JABAR 2026</div>
        </div>

        <div class="cert-sig-block">
          <div class="cert-sig-title">Bandung, 8 Desember 2026<br>${signer1Title}</div>
          <div class="cert-sig-space"></div>
          <div class="cert-sig-name">${signer1Name}</div>
        </div>
      </div>
    </div>
  `;
}

// Print single certificate (A4 Landscape 297 x 210 mm, Batik, Tanpa Garis Pinggir)
window.printCurrentCertificate = function() {
  if (!currentCertParticipant) return;
  const p = currentCertParticipant;
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    document.body.className = 'print-mode-cert';
    window.print();
    document.body.className = '';
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Sertifikat A4 - ${p.nama_lengkap} - RAKORDA II JABAR 2026</title>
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
      ${generateCertHTML(p)}
      <script>
        window.onload = function() {
          const canvas = document.querySelector('.cert-qr-canvas');
          if (canvas && window.drawQRCode) {
            window.drawQRCode(${JSON.stringify(buildCertQRText(p))}, canvas, 220, '#3b0813', '#ffffff');
          }
          setTimeout(() => { window.print(); }, 700);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// Batch Print Certificates (A4 Landscape 297 x 210 mm) — TANPA SYARAT KEHADIRAN
window.printBatchCertificates = function(category) {
  const targetList = category && category !== 'ALL'
    ? allParticipants.filter(p => p.kategori === category)
    : allParticipants;

  if (targetList.length === 0) {
    showToast("Tidak ada data peserta untuk dicetak sertifikatnya.", "warning");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Izinkan popup untuk mencetak sertifikat.");
    return;
  }

  let certsHtml = '';
  const qrPayloads = {};
  targetList.forEach(p => {
    certsHtml += generateCertHTML(p);
    qrPayloads[p.id] = buildCertQRText(p);
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Seluruh Sertifikat (A4 Landscape) - RAKORDA II JABAR 2026</title>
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
          const list = ${JSON.stringify(targetList)};
          const payloads = ${JSON.stringify(qrPayloads)};
          list.forEach(p => {
            const certEl = document.getElementById('cert-' + p.id);
            if (certEl) {
              const canvas = certEl.querySelector('.cert-qr-canvas');
              if (canvas && window.drawQRCode) {
                window.drawQRCode(payloads[p.id], canvas, 220, '#3b0813', '#ffffff');
              }
            }
          });
          setTimeout(() => { window.print(); }, 900);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
