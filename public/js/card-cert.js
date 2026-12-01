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
        opt2.textContent = `[${p.nomor_peserta}] ${p.nama_lengkap} - Hadir: ${p.total_hadir || 0}/6 sesi`;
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

  container.innerHTML = generatePortraitCardHTML(p, '7x10');
  const canvas = container.querySelector('.card-portrait-qr-canvas');
  if (canvas && window.drawQRCode) {
    window.drawQRCode(p.qr_code, canvas, 150, '#520c1c', '#ffffff');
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

function generatePortraitCardHTML(p, cardSize = '7x10') {
  const hasPhoto = !!(p.foto_url && String(p.foto_url).trim().length > 5);
  const baseClass = 'id-card-7x10';
  const cardClass = hasPhoto ? `${baseClass} has-photo` : `${baseClass} no-photo`;

  const photoHtml = hasPhoto ? `
    <!-- PARTICIPANT PHOTO CONTAINER (HANYA MUNCUL JIKA MELAMPIRKAN FOTO) -->
    <div class="card-portrait-photo-container">
      <img src="${p.foto_url}" class="card-portrait-photo" alt="${p.nama_lengkap}" onerror="this.parentElement.style.display='none'; const c = this.closest('.${baseClass}'); if(c){ c.classList.remove('has-photo'); c.classList.add('no-photo'); }">
    </div>
  ` : '';

  const qrCanvasSize = 150;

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

      <!-- QR CODE SECTION (LEGA & TIDAK PERNAH TERPOTONG) -->
      <div class="card-portrait-qr-section">
        <canvas class="card-portrait-qr-canvas" width="${qrCanvasSize}" height="${qrCanvasSize}"></canvas>
        <div class="card-portrait-nomor">${p.nomor_peserta}</div>
      </div>

      <!-- BOTTOM ACCENT STRIP -->
      <div class="card-portrait-footer-strip"></div>
    </div>
  `;
}

// Print single portrait card (7 x 10 cm on A4)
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
      <title>Cetak Kartu Peserta (7 x 10 cm) - ${p.nama_lengkap}</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page { size: 210mm 297mm portrait; margin: 10mm; }
        body { margin: 0; padding: 10mm; background: #e2e8f0; display: flex; justify-content: center; }
        .id-card-7x10 {
          width: 70mm !important;
          height: 100mm !important;
          border: 0.6px dashed rgba(107, 20, 38, 0.5) !important;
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
      ${generatePortraitCardHTML(p, '7x10')}
      <script>
        window.onload = function() {
          const canvas = document.querySelector('.card-portrait-qr-canvas');
          if (canvas && window.drawQRCode) {
            window.drawQRCode(${JSON.stringify(p.qr_code)}, canvas, 150, '#520c1c', '#ffffff');
          }
          setTimeout(() => { window.print(); }, 600);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// Batch Print Portrait Cards: UKURAN 7 x 10 CM, TEPAT 9 KARTU PER LEMBAR A4 (3x3 GRID)
window.printBatchCards = function(category) {
  const list = category && category !== 'ALL' 
    ? allParticipants.filter(p => p.kategori === category)
    : allParticipants;

  if (list.length === 0) {
    showToast("Tidak ada peserta untuk kategori ini", "warning");
    return;
  }

  // Tepat 9 kartu per lembar A4 (3 kolom x 70mm = 210mm, 3 baris x 99mm = 297mm)
  const pageSize = 9;
  const pages = [];
  for (let i = 0; i < list.length; i += pageSize) {
    pages.push(list.slice(i, i + pageSize));
  }

  const printWindow = window.open('', '_blank');
  let pagesHtml = '';

  pages.forEach((pageList, pageIdx) => {
    pagesHtml += `<div class="a4-sheet-9cards-7x10" id="a4-page-${pageIdx + 1}">`;
    pageList.forEach(p => {
      pagesHtml += generatePortraitCardHTML(p, '7x10');
    });
    pagesHtml += `</div>`;
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Kartu Peserta 7 x 10 cm (9 Kartu per Lembar A4) - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page {
          size: 210mm 297mm portrait;
          margin: 0;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          background: #e2e8f0;
          margin: 0;
          padding: 6mm 0;
        }
        /* A4 SHEET TEPAT 9 KARTU UKURAN 7 x 10 CM (3 KOLOM x 70mm = 210mm, 3 BARIS x 99mm = 297mm) */
        .a4-sheet-9cards-7x10 {
          width: 210mm;
          height: 297mm;
          margin: 0 auto 10mm auto;
          background: white;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, 70mm);
          grid-template-rows: repeat(3, 99mm);
          gap: 0;
          justify-content: center;
          align-content: center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.15);
          page-break-after: always;
          page-break-inside: avoid;
          overflow: hidden;
        }
        .a4-sheet-9cards-7x10 .id-card-7x10 {
          width: 70mm !important;
          height: 99mm !important;
          min-height: 99mm !important;
          max-height: 99mm !important;
          border-radius: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: 0.5px dashed rgba(107, 20, 38, 0.35) !important;
          page-break-inside: avoid;
        }
        @media print {
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .a4-sheet-9cards-7x10 {
            margin: 0 !important;
            box-shadow: none !important;
            page-break-after: always !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .id-card-7x10 {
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
                window.drawQRCode(p.qr_code, canvas, 150, '#520c1c', '#ffffff');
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
// F4 CERTIFICATE FUNCTIONS (21.5 cm x 33 cm)
// TANPA GARIS PINGGIR + MOTIF BATIK + TTD & CAP KOSONG + QR IDENTITAS PESERTA
// -------------------------------------------------------------
function buildCertQRText(p) {
  return [
    "IDENTITAS PESERTA RAKORDA II JABAR 2026",
    `Kode QR: ${p.qr_code || p.nomor_peserta}`,
    `No. Peserta: ${p.nomor_peserta || '-'}`,
    `Nama: ${p.nama_lengkap || '-'}`,
    `Jabatan: ${p.jabatan || '-'}`,
    `Instansi: ${p.instansi || '-'}`,
    `Unsur: ${p.kategori || 'Peserta'}`,
    "Kegiatan: RAKORDA II BAN-PDM Prov. Jawa Barat (6-8 Des 2026)",
    "Status: PESERTA RESMI TERVERIFIKASI"
  ].join("\n");
}

function generateBatikCertSVG(uid) {
  const patId = `batik-kawung-${uid}`;
  const gradGold = `batik-gold-${uid}`;
  const gradMaroon = `batik-maroon-${uid}`;

  return `
    <svg class="cert-batik-bg-layer" viewBox="0 0 1100 716" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradGold}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f3da84"/>
          <stop offset="50%" stop-color="#d4af37"/>
          <stop offset="100%" stop-color="#9e7614"/>
        </linearGradient>
        <linearGradient id="${gradMaroon}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8c1d35"/>
          <stop offset="55%" stop-color="#6b1426"/>
          <stop offset="100%" stop-color="#420a16"/>
        </linearGradient>

        <!-- MOTIF BATIK KAWUNG HALUS (WATERMARK LATAR) -->
        <pattern id="${patId}" width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#c59b27" stroke-width="0.9" opacity="0.22">
            <ellipse cx="28" cy="14" rx="7" ry="13"/>
            <ellipse cx="28" cy="42" rx="7" ry="13"/>
            <ellipse cx="14" cy="28" rx="13" ry="7"/>
            <ellipse cx="42" cy="28" rx="13" ry="7"/>
            <circle cx="28" cy="28" r="2.2" fill="#c59b27"/>
            <circle cx="0" cy="0" r="2.2" fill="#c59b27"/>
            <circle cx="56" cy="0" r="2.2" fill="#c59b27"/>
            <circle cx="0" cy="56" r="2.2" fill="#c59b27"/>
            <circle cx="56" cy="56" r="2.2" fill="#c59b27"/>
            <circle cx="28" cy="14" r="1.1" fill="#6b1426"/>
            <circle cx="28" cy="42" r="1.1" fill="#6b1426"/>
            <circle cx="14" cy="28" r="1.1" fill="#6b1426"/>
            <circle cx="42" cy="28" r="1.1" fill="#6b1426"/>
          </g>
        </pattern>
      </defs>

      <!-- Latar Halus Motif Batik Kawung -->
      <rect x="0" y="0" width="1100" height="716" fill="url(#${patId})" opacity="0.34"/>

      <!-- POJOK KIRI ATAS: MOTIF BATIK MEGA MENDUNG KHAS JAWA BARAT -->
      <g opacity="0.92">
        <!-- Layer 1: Latar Awan Emas Lebar -->
        <path d="M-10,-10 L360,-10 C325,25 275,20 245,48 C215,75 170,62 135,98 C100,132 72,128 45,172 C22,208 18,245 -10,275 Z" fill="url(#${gradGold})" opacity="0.26"/>
        <!-- Layer 2: Awan Maroon Mega Mendung -->
        <path d="M-10,-10 L295,-10 C268,18 228,16 202,42 C176,68 138,58 108,88 C78,118 52,116 32,155 C14,188 10,218 -10,242 Z" fill="url(#${gradMaroon})" opacity="0.88"/>
        <!-- Layer 3: Garis Lekuk Emas Mega Mendung -->
        <path d="M-10,-10 L250,-10 C226,14 192,12 168,36 C144,60 112,50 86,76 C60,102 38,100 20,134 C6,162 4,186 -10,206 Z" fill="none" stroke="url(#${gradGold})" stroke-width="2.6"/>
        <!-- Layer 4: Awan Dalam Maroon Tua -->
        <path d="M-10,-10 L205,-10 C184,12 155,10 134,30 C114,50 86,44 64,66 C42,88 26,88 12,114 C2,134 0,152 -10,168 Z" fill="#4a0d1a" opacity="0.92"/>
        <!-- Layer 5: Inti Awan Emas -->
        <path d="M-10,-10 L155,-10 C138,8 115,8 98,24 C82,40 60,36 44,52 C28,68 18,70 6,90 C0,104 -2,118 -10,130 Z" fill="url(#${gradGold})" opacity="0.9"/>
        <!-- Motif Cecek & Kembang Batik -->
        <g fill="#f6e095" opacity="0.85">
          <circle cx="178" cy="22" r="2.2"/><circle cx="152" cy="36" r="2"/><circle cx="122" cy="48" r="2.2"/>
          <circle cx="94" cy="68" r="2"/><circle cx="68" cy="88" r="2.2"/><circle cx="44" cy="112" r="2"/>
          <circle cx="24" cy="142" r="2.2"/>
        </g>
        <!-- Sulur Batik Halus Menjalar -->
        <path d="M235,38 C265,24 295,46 318,32 C336,20 358,28 378,16" fill="none" stroke="url(#${gradGold})" stroke-width="1.8" opacity="0.75"/>
        <path d="M40,168 C26,198 46,225 32,250 C20,270 26,294 14,316" fill="none" stroke="url(#${gradGold})" stroke-width="1.8" opacity="0.75"/>
      </g>

      <!-- POJOK KANAN BAWAH: MOTIF BATIK MEGA MENDUNG SIMETRIS -->
      <g transform="translate(1100,716) rotate(180)" opacity="0.92">
        <path d="M-10,-10 L360,-10 C325,25 275,20 245,48 C215,75 170,62 135,98 C100,132 72,128 45,172 C22,208 18,245 -10,275 Z" fill="url(#${gradGold})" opacity="0.26"/>
        <path d="M-10,-10 L295,-10 C268,18 228,16 202,42 C176,68 138,58 108,88 C78,118 52,116 32,155 C14,188 10,218 -10,242 Z" fill="url(#${gradMaroon})" opacity="0.88"/>
        <path d="M-10,-10 L250,-10 C226,14 192,12 168,36 C144,60 112,50 86,76 C60,102 38,100 20,134 C6,162 4,186 -10,206 Z" fill="none" stroke="url(#${gradGold})" stroke-width="2.6"/>
        <path d="M-10,-10 L205,-10 C184,12 155,10 134,30 C114,50 86,44 64,66 C42,88 26,88 12,114 C2,134 0,152 -10,168 Z" fill="#4a0d1a" opacity="0.92"/>
        <path d="M-10,-10 L155,-10 C138,8 115,8 98,24 C82,40 60,36 44,52 C28,68 18,70 6,90 C0,104 -2,118 -10,130 Z" fill="url(#${gradGold})" opacity="0.9"/>
        <g fill="#f6e095" opacity="0.85">
          <circle cx="178" cy="22" r="2.2"/><circle cx="152" cy="36" r="2"/><circle cx="122" cy="48" r="2.2"/>
          <circle cx="94" cy="68" r="2"/><circle cx="68" cy="88" r="2.2"/><circle cx="44" cy="112" r="2"/>
          <circle cx="24" cy="142" r="2.2"/>
        </g>
        <path d="M235,38 C265,24 295,46 318,32 C336,20 358,28 378,16" fill="none" stroke="url(#${gradGold})" stroke-width="1.8" opacity="0.75"/>
        <path d="M40,168 C26,198 46,225 32,250 C20,270 26,294 14,316" fill="none" stroke="url(#${gradGold})" stroke-width="1.8" opacity="0.75"/>
      </g>

      <!-- POJOK KANAN ATAS: AKSEN AWAN BATIK EMAS & KAWUNG HALUS -->
      <g transform="translate(1100,0) scale(-1,1)" opacity="0.52">
        <path d="M-10,-10 L215,-10 C192,16 158,14 136,36 C114,58 84,52 62,76 C40,100 22,102 8,132 C0,152 -2,172 -10,190 Z" fill="url(#${gradGold})" opacity="0.45"/>
        <path d="M-10,-10 L160,-10 C142,10 116,10 98,28 C80,46 58,42 42,60 C26,78 14,82 4,106 C-2,120 -4,136 -10,148 Z" fill="url(#${gradMaroon})" opacity="0.65"/>
        <path d="M-10,-10 L118,-10 C104,6 84,6 70,20 C56,34 40,32 28,46 C16,60 8,64 0,82 Z" fill="none" stroke="url(#${gradGold})" stroke-width="2"/>
      </g>

      <!-- POJOK KIRI BAWAH: AKSEN AWAN BATIK EMAS & KAWUNG HALUS -->
      <g transform="translate(0,716) scale(1,-1)" opacity="0.52">
        <path d="M-10,-10 L215,-10 C192,16 158,14 136,36 C114,58 84,52 62,76 C40,100 22,102 8,132 C0,152 -2,172 -10,190 Z" fill="url(#${gradGold})" opacity="0.45"/>
        <path d="M-10,-10 L160,-10 C142,10 116,10 98,28 C80,46 58,42 42,60 C26,78 14,82 4,106 C-2,120 -4,136 -10,148 Z" fill="url(#${gradMaroon})" opacity="0.65"/>
        <path d="M-10,-10 L118,-10 C104,6 84,6 70,20 C56,34 40,32 28,46 C16,60 8,64 0,82 Z" fill="none" stroke="url(#${gradGold})" stroke-width="2"/>
      </g>

      <!-- ORNAMEN MEDALION KAWUNG HALUS ATAS & BAWAH (TANPA GARIS PINGGIR KOTAK) -->
      <g transform="translate(550,24)" opacity="0.5">
        <ellipse cx="0" cy="-7" rx="4" ry="8" fill="url(#${gradGold})"/>
        <ellipse cx="0" cy="7" rx="4" ry="8" fill="url(#${gradGold})"/>
        <ellipse cx="-8" cy="0" rx="8" ry="4" fill="url(#${gradGold})"/>
        <ellipse cx="8" cy="0" rx="8" ry="4" fill="url(#${gradGold})"/>
        <circle cx="0" cy="0" r="2.6" fill="#6b1426"/>
        <circle cx="-32" cy="0" r="2.2" fill="#d4af37"/>
        <circle cx="32" cy="0" r="2.2" fill="#d4af37"/>
        <circle cx="-54" cy="0" r="1.5" fill="#6b1426"/>
        <circle cx="54" cy="0" r="1.5" fill="#6b1426"/>
      </g>
      <g transform="translate(550,692)" opacity="0.5">
        <ellipse cx="0" cy="-7" rx="4" ry="8" fill="url(#${gradGold})"/>
        <ellipse cx="0" cy="7" rx="4" ry="8" fill="url(#${gradGold})"/>
        <ellipse cx="-8" cy="0" rx="8" ry="4" fill="url(#${gradGold})"/>
        <ellipse cx="8" cy="0" rx="8" ry="4" fill="url(#${gradGold})"/>
        <circle cx="0" cy="0" r="2.6" fill="#6b1426"/>
        <circle cx="-32" cy="0" r="2.2" fill="#d4af37"/>
        <circle cx="32" cy="0" r="2.2" fill="#d4af37"/>
        <circle cx="-54" cy="0" r="1.5" fill="#6b1426"/>
        <circle cx="54" cy="0" r="1.5" fill="#6b1426"/>
      </g>
    </svg>
  `;
}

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

  const minSessions = parseInt(currentSettings.cert_min_sessions || '4', 10);
  const totalSesi = p.total_hadir || 0;
  const isEligible = totalSesi >= minSessions;

  if (eligibilityAlert) {
    if (!isEligible) {
      eligibilityAlert.style.display = 'flex';
      eligibilityAlert.innerHTML = `
        <span style="font-size:1.4rem">⚠️</span>
        <div>
          <strong>Syarat Belum Terpenuhi:</strong> Peserta ini baru hadir <strong>${totalSesi} dari 6 sesi</strong>. 
          Syarat minimal penerbitan sertifikat adalah <strong>${minSessions} sesi kehadiran</strong>.
        </div>
      `;
    } else {
      eligibilityAlert.style.display = 'none';
    }
  }

  container.innerHTML = generateCertHTML(p);
  const canvas = container.querySelector('.cert-qr-canvas');
  if (canvas && window.drawQRCode) {
    const certVerifyText = buildCertQRText(p);
    window.drawQRCode(certVerifyText, canvas, 220, '#6b1426', '#ffffff');
  }
}

function generateCertHTML(p) {
  const certNumber = `${currentSettings.cert_number_prefix || '821.1/BAN-PDM-JBR/RKD-II/XII/2026'}/${String(p.id).padStart(3, '0')}`;
  const signer1Title = currentSettings.signer1_title || "Ketua BAN-PDM Provinsi Jawa Barat";
  const signer1Name = currentSettings.signer1_name || "Tata Sumitra Wirasasmita, S.Si., M.Mgt.";
  const signer1Nip = currentSettings.signer1_nip || "NIP. 19680512 199303 1 004";

  const signer2Title = currentSettings.signer2_title || "Sekretaris BAN-PDM Provinsi Jawa Barat";
  const signer2Name = currentSettings.signer2_name || "Dr. Sandra Taufik Hidayat, M.Ag.";
  const signer2Nip = currentSettings.signer2_nip || "NIP. 19740921 199903 2 002";

  const metaLine = [p.jabatan, p.instansi].filter(Boolean).join(' • ');

  return `
    <div class="cert-f4-landscape" id="cert-${p.id}">
      <!-- HIASAN MOTIF BATIK MEGA MENDUNG & KAWUNG (TANPA GARIS PINGGIR) -->
      ${generateBatikCertSVG(p.id)}

      <!-- HEADER -->
      <div class="cert-header">
        <div class="cert-logos-line" style="justify-content:center;">
          <img src="/assets/logo-rakorda-official.png?v=2" alt="RAKORDA II 2026" class="cert-logo-official" style="height:22mm;">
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
          Atas partisipasinya aktif sebagai <strong>${p.kategori || 'Peserta'}</strong> dalam kegiatan:
          <div class="cert-event-name">RAPAT KOORDINASI DAERAH II TAHUN 2026</div>
          <div class="cert-event-name" style="font-size:11pt; color:#6b1426;">BAN-PDM PROVINSI JAWA BARAT</div>
          <div class="cert-event-theme">Tema: "${currentSettings.event_theme || 'Transformasi Akreditasi Menuju Pendidikan Bermutu dan Berkeadilan di Jawa Barat'}"</div>
          <div class="cert-event-meta">
            Diselenggarakan pada tanggal <strong>6 – 8 Desember 2026</strong> di ${currentSettings.event_location || 'HARRIS Hotel & Conventions Festival Citylink, Bandung'}.
          </div>
        </div>
      </div>

      <!-- FOOTER / TANDA TANGAN & CAP KOSONG + QR IDENTITAS PESERTA -->
      <div class="cert-footer">
        <div class="cert-sig-block">
          <div class="cert-sig-title">${signer2Title}</div>
          <div class="cert-sig-space"></div>
          <div class="cert-sig-name">${signer2Name}</div>
          <div class="cert-sig-nip">${signer2Nip}</div>
        </div>

        <div class="cert-security-seal">
          <div class="cert-qr-verify">
            <canvas class="cert-qr-canvas" width="220" height="220"></canvas>
          </div>
          <div class="cert-verify-code">${p.nomor_peserta}</div>
          <div class="cert-verify-label">IDENTITAS PESERTA RAKORDA II 2026</div>
        </div>

        <div class="cert-sig-block">
          <div class="cert-sig-title">Bandung, 8 Desember 2026<br>${signer1Title}</div>
          <div class="cert-sig-space"></div>
          <div class="cert-sig-name">${signer1Name}</div>
          <div class="cert-sig-nip">${signer1Nip}</div>
        </div>
      </div>
    </div>
  `;
}

// Print single certificate (F4 Landscape, Batik, Tanpa Garis Pinggir)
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
      <title>Sertifikat - ${p.nama_lengkap} - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page { size: 330mm 215mm landscape; margin: 0; }
        body { margin: 0; padding: 0; background: white; }
        .cert-f4-landscape {
          page-break-after: always;
          margin: 0 auto;
          box-shadow: none !important;
          border: none !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      </style>
    </head>
    <body>
      ${generateCertHTML(p)}
      <script>
        window.onload = function() {
          const canvas = document.querySelector('.cert-qr-canvas');
          if (canvas && window.drawQRCode) {
            window.drawQRCode(${JSON.stringify(buildCertQRText(p))}, canvas, 220, '#6b1426', '#ffffff');
          }
          setTimeout(() => { window.print(); }, 700);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// Batch Print Certificates
window.printBatchCertificates = function() {
  const minSessions = parseInt(currentSettings.cert_min_sessions || '4', 10);
  const eligibleList = allParticipants.filter(p => (p.total_hadir || 0) >= minSessions);

  if (eligibleList.length === 0) {
    showToast(`Tidak ada peserta yang memenuhi syarat minimal ${minSessions} sesi kehadiran`, "warning");
    return;
  }

  const printWindow = window.open('', '_blank');
  let certsHtml = '';

  eligibleList.forEach(p => {
    certsHtml += generateCertHTML(p);
  });

  const qrPayloads = {};
  eligibleList.forEach(p => {
    qrPayloads[p.id] = buildCertQRText(p);
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Seluruh Sertifikat (F4 Landscape) - RAKORDA II JABAR 2026</title>
      <link rel="stylesheet" href="/css/style.css">
      <script src="/js/qrcode.js"><\/script>
      <style>
        @page { size: 330mm 215mm landscape; margin: 0; }
        body { margin: 0; padding: 0; background: white; }
        .cert-f4-landscape {
          page-break-after: always;
          margin: 0 auto;
          box-shadow: none !important;
          border: none !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      </style>
    </head>
    <body>
      ${certsHtml}
      <script>
        window.onload = function() {
          const list = ${JSON.stringify(eligibleList)};
          const payloads = ${JSON.stringify(qrPayloads)};
          list.forEach(p => {
            const certEl = document.getElementById('cert-' + p.id);
            if (certEl) {
              const canvas = certEl.querySelector('.cert-qr-canvas');
              if (canvas && window.drawQRCode) {
                window.drawQRCode(payloads[p.id], canvas, 220, '#6b1426', '#ffffff');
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
