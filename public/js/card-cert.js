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
let duplicateFlagsMap = {}; // { [participantId]: { type: 'DUPLIKAT'|'NAMA_SAMA', label: string, reason: string, matchWith: string[] } }

// Status Cetak Kartu & Proteksi Password Cetak Ulang
const PRINTED_CARDS_STORAGE_KEY = 'RAKORDA2026_PRINTED_CARDS_V1';
const INITIAL_PRINTED_MAX_ID = 188; // Seluruh 188 peserta yang sudah ada saat ini berstatus SUDAH TERCETAK
const CARD_REPRINT_PASSWORD = '2705';
let printedCardsSet = new Set();
let pendingReprintCallback = null;

function getPrintedCardKey(p) {
  return String(p.nomor_peserta || p.id || '').trim();
}

function loadPrintedCardsSet(participants) {
  const set = new Set();
  try {
    const raw = localStorage.getItem(PRINTED_CARDS_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        arr.forEach(k => set.add(String(k)));
      }
    }
  } catch (e) {
    console.warn("Gagal membaca status cetak kartu:", e);
  }

  // Seluruh data peserta yang sudah ada saat ini (ID 1 s.d. 188) otomatis ditandai SUDAH TERCETAK
  (participants || []).forEach(p => {
    const pid = Number(p.id);
    if (!isNaN(pid) && pid >= 1 && pid <= INITIAL_PRINTED_MAX_ID) {
      set.add(getPrintedCardKey(p));
    }
  });

  printedCardsSet = set;
  savePrintedCardsSet();
}

function savePrintedCardsSet() {
  try {
    localStorage.setItem(PRINTED_CARDS_STORAGE_KEY, JSON.stringify(Array.from(printedCardsSet)));
  } catch (e) {
    console.warn("Gagal menyimpan status cetak kartu:", e);
  }
}

function isCardPrinted(p) {
  if (!p) return false;
  return printedCardsSet.has(getPrintedCardKey(p));
}

function markCardsAsPrinted(list) {
  let changed = false;
  (list || []).forEach(p => {
    const key = getPrintedCardKey(p);
    if (key && !printedCardsSet.has(key)) {
      printedCardsSet.add(key);
      changed = true;
    }
  });
  if (changed) {
    savePrintedCardsSet();
    updateCardPrintStatusUI();
  }
}

function updateCardPrintStatusUI() {
  const printedCount = allParticipants.filter(p => isCardPrinted(p)).length;
  const unprintedCount = allParticipants.length - printedCount;

  const elPrinted = document.getElementById('count-cards-printed');
  const elUnprinted = document.getElementById('count-cards-unprinted');
  const btnUnprinted = document.getElementById('btn-print-unprinted-cards');
  if (elPrinted) elPrinted.textContent = printedCount;
  if (elUnprinted) elUnprinted.textContent = unprintedCount;
  if (btnUnprinted) {
    btnUnprinted.textContent = `🆕 Cetak Belum Dicetak (${unprintedCount})`;
  }

  // Perbarui label status cetak pada dropdown Pilih Peserta di Menu Kartu
  const cardSelect = document.getElementById('card-participant-select');
  if (cardSelect && allParticipants.length > 0) {
    const prevVal = cardSelect.value;
    cardSelect.innerHTML = '<option value="">-- Pilih Peserta --</option>';
    allParticipants.forEach(p => {
      const dup = duplicateFlagsMap[p.id];
      const dupPrefix = dup ? `[${dup.label}] ` : '';
      const printedTag = isCardPrinted(p) ? '✅ SUDAH CETAK' : '🆕 BELUM CETAK';

      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `[${printedTag}] ${dupPrefix}[${p.nomor_peserta}] ${p.nama_lengkap} (${p.kategori})`;
      cardSelect.appendChild(opt);
    });
    if (prevVal) cardSelect.value = prevVal;
  }

  updateSingleCardPrintBadge(currentCardParticipant);
}

function updateSingleCardPrintBadge(p) {
  const badgeBox = document.getElementById('single-card-print-badge');
  const singleBtn = document.getElementById('btn-print-single-card');
  if (!p) return;

  const printed = isCardPrinted(p);
  if (badgeBox) {
    if (printed) {
      badgeBox.innerHTML = `
        <span style="display:inline-flex; align-items:center; gap:6px; background:#dcfce7; color:#166534; border:1px solid #86efac; padding:5px 14px; border-radius:999px; font-size:0.82rem; font-weight:800;">
          ✅ KARTU SUDAH TERCETAK <span style="font-weight:600; color:#15803d;">(Cetak ulang butuh password)</span>
        </span>
      `;
    } else {
      badgeBox.innerHTML = `
        <span style="display:inline-flex; align-items:center; gap:6px; background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; padding:5px 14px; border-radius:999px; font-size:0.82rem; font-weight:800;">
          🆕 BELUM DICETAK <span style="font-weight:600; color:#0284c7;">(Siap cetak langsung)</span>
        </span>
      `;
    }
  }

  if (singleBtn) {
    singleBtn.textContent = printed
      ? '🔒 Cetak Ulang Kartu Ini (Password)'
      : '🖨️ Cetak Kartu Ini (5,4 × 8,56 cm)';
  }
}

function requestReprintPassword(descText, onApproved) {
  const modal = document.getElementById('modal-reprint-password');
  const descEl = document.getElementById('reprint-password-desc');
  const inputEl = document.getElementById('reprint-password-input');
  const errEl = document.getElementById('reprint-password-error');

  if (!modal || !inputEl) {
    // Fallback prompt jika modal belum ada di DOM
    const entered = prompt(descText + "\n\nMasukkan password cetak ulang:");
    if (entered === null) return;
    if (entered.trim() === CARD_REPRINT_PASSWORD) {
      onApproved();
    } else if (window.showToast) {
      showToast("Password salah! Cetak ulang dibatalkan.", "danger");
    }
    return;
  }

  pendingReprintCallback = onApproved;
  if (descEl) descEl.innerHTML = descText;
  if (errEl) errEl.style.display = 'none';
  inputEl.value = '';
  modal.style.display = 'flex';
  modal.classList.add('active');
  setTimeout(() => inputEl.focus(), 80);
}

window.closeReprintPasswordModal = function() {
  const modal = document.getElementById('modal-reprint-password');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
  pendingReprintCallback = null;
};

window.submitReprintPassword = function(event) {
  event.preventDefault();
  const inputEl = document.getElementById('reprint-password-input');
  const errEl = document.getElementById('reprint-password-error');
  const val = (inputEl ? inputEl.value : '').trim();

  if (val !== CARD_REPRINT_PASSWORD) {
    if (errEl) errEl.style.display = 'block';
    if (inputEl) {
      inputEl.value = '';
      inputEl.focus();
    }
    if (window.showToast) showToast("Password salah! Cetak ulang dibatalkan.", "danger");
    return;
  }

  const cb = pendingReprintCallback;
  window.closeReprintPasswordModal();
  if (typeof cb === 'function') {
    cb();
  }
};

function normalizeParticipantName(name) {
  let s = String(name || '').toLowerCase();
  s = s.replace(/\b(prof|dr|drs|dra|ir|h|hj|kh|ny|tn|bpk|ibu|ust|ustadz|ustadzah)\.?\b/g, ' ');
  s = s.split(',')[0];
  s = s.replace(/\b(s\.?pd\.?i?|m\.?pd\.?i?|m\.?m\.?|m\.?ag\.?|m\.?si\.?|m\.?mgt\.?|s\.?ag\.?|s\.?si\.?|s\.?sgt\.?|s\.?e\.?|s\.?h\.?|s\.?sos\.?|s\.?kom\.?|s\.?t\.?|m\.?t\.?|m\.?h\.?|m\.?a\.?|m\.?b\.?a\.?|ph\.?d\.?|s\.?ip\.?|m\.?ap\.?|m\.?kes\.?|s\.?psi\.?|m\.?psi\.?|gr)\b/g, ' ');
  s = s.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

function nameSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return 1 - dp[m][n] / Math.max(m, n);
}

window.detectDuplicateParticipants = function(list) {
  const flags = {};
  const arr = list || [];

  const normNames = arr.map(p => normalizeParticipantName(p.nama_lengkap));
  const cleanPhones = arr.map(p => {
    const d = String(p.no_hp || '').replace(/[^0-9]/g, '');
    return d.length >= 9 && !d.includes('xxxx') ? d : '';
  });

  // 1. Cek Nama Sama Persis (setelah menghilangkan gelar)
  const byNorm = {};
  arr.forEach((p, i) => {
    const k = normNames[i];
    if (!k) return;
    if (!byNorm[k]) byNorm[k] = [];
    byNorm[k].push({ p, idx: i });
  });

  Object.values(byNorm).forEach(group => {
    if (group.length > 1) {
      group.forEach(({ p, idx }) => {
        const others = group.filter(g => g.p.id !== p.id);
        const sameInstOrPhone = others.some(g =>
          (cleanPhones[idx] && cleanPhones[idx] === cleanPhones[g.idx]) ||
          (String(p.instansi || '').toLowerCase().trim() === String(g.p.instansi || '').toLowerCase().trim())
        );
        flags[p.id] = {
          type: sameInstOrPhone ? 'DUPLIKAT' : 'NAMA_SAMA',
          label: sameInstOrPhone ? '⚠ DUPLIKAT' : '⚠ NAMA SAMA',
          reason: sameInstOrPhone ? 'Nama & Instansi/HP sama' : 'Nama sama (beda instansi)',
          matchWith: others.map(g => `${g.p.nomor_peserta} (${g.p.nama_lengkap})`)
        };
      });
    }
  });

  // 2. Cek Duplikat Orang Sama (No. HP sama persis ATAU nama sangat mirip >= 90% di instansi yang sama, mis. salah ketik 1 huruf)
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const p1 = arr[i], p2 = arr[j];
      const samePhone = cleanPhones[i] && cleanPhones[i] === cleanPhones[j];
      const sim = nameSimilarity(normNames[i], normNames[j]);
      const sameInst = String(p1.instansi || '').toLowerCase().trim() === String(p2.instansi || '').toLowerCase().trim();

      if ((samePhone && sim >= 0.7) || (sameInst && sim >= 0.90)) {
        flags[p1.id] = {
          type: 'DUPLIKAT',
          label: '⚠ DUPLIKAT',
          reason: samePhone ? 'No. HP & nama hampir identik (duplikat)' : 'Nama sangat mirip di instansi sama',
          matchWith: [`${p2.nomor_peserta} (${p2.nama_lengkap})`]
        };
        flags[p2.id] = {
          type: 'DUPLIKAT',
          label: '⚠ DUPLIKAT',
          reason: samePhone ? 'No. HP & nama hampir identik (duplikat)' : 'Nama sangat mirip di instansi sama',
          matchWith: [`${p1.nomor_peserta} (${p1.nama_lengkap})`]
        };
      }
    }
  }

  return flags;
};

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
    loadPrintedCardsSet(allParticipants);
    duplicateFlagsMap = window.detectDuplicateParticipants(allParticipants);
    renderCardDuplicateAlert();

    const cardSelect = document.getElementById('card-participant-select');
    const certSelect = document.getElementById('cert-participant-select');

    if (cardSelect && certSelect) {
      cardSelect.innerHTML = '<option value="">-- Pilih Peserta --</option>';
      certSelect.innerHTML = '<option value="">-- Pilih Peserta --</option>';

      allParticipants.forEach(p => {
        const dup = duplicateFlagsMap[p.id];
        const dupPrefix = dup ? `[${dup.label}] ` : '';
        const printedTag = isCardPrinted(p) ? '✅ SUDAH CETAK' : '🆕 BELUM CETAK';

        const opt1 = document.createElement('option');
        opt1.value = p.id;
        opt1.textContent = `[${printedTag}] ${dupPrefix}[${p.nomor_peserta}] ${p.nama_lengkap} (${p.kategori})`;
        cardSelect.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = p.id;
        opt2.textContent = `${dupPrefix}[${p.nomor_peserta}] ${p.nama_lengkap} (${p.kategori})`;
        certSelect.appendChild(opt2);
      });

      if (allParticipants.length > 0) {
        cardSelect.value = allParticipants[0].id;
        certSelect.value = allParticipants[0].id;
        renderSinglePortraitCard(allParticipants[0]);
        renderSingleCertificate(allParticipants[0]);
      }
      updateCardPrintStatusUI();
    }
  } catch (e) {
    console.error("Error loading participants:", e);
  }
}

function renderCardDuplicateAlert() {
  const alertBox = document.getElementById('card-duplicate-alert');
  if (!alertBox) return;

  const flaggedIds = Object.keys(duplicateFlagsMap);
  if (flaggedIds.length === 0) {
    alertBox.style.display = 'none';
    return;
  }

  const flaggedParticipants = allParticipants.filter(p => duplicateFlagsMap[p.id]);
  const buttonsHtml = flaggedParticipants.map(p => {
    const f = duplicateFlagsMap[p.id];
    const bg = f.type === 'DUPLIKAT' ? '#dc2626' : '#d97706';
    return `<button type="button" class="btn btn-xs" style="background:${bg}; color:#fff; border:none; font-weight:700; cursor:pointer;" onclick="jumpToParticipantCard(${p.id})" title="${f.reason} — cocok dengan: ${f.matchWith.join(', ')}">${f.label}: ${p.nama_lengkap} (${p.nomor_peserta})</button>`;
  }).join(' ');

  alertBox.style.display = 'block';
  alertBox.innerHTML = `
    <div style="font-weight:800; color:#991b1b; margin-bottom:6px; font-size:0.86rem;">
      ⚠️ Terdeteksi ${flaggedParticipants.length} Kartu dengan Nama Sama / Duplikat (Kartu otomatis ditandai merah/oranye):
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:6px;">
      ${buttonsHtml}
    </div>
  `;
}

window.jumpToParticipantCard = function(pId) {
  const select = document.getElementById('card-participant-select');
  const p = allParticipants.find(item => item.id == pId);
  if (p) {
    if (select) select.value = p.id;
    renderSinglePortraitCard(p);
  }
};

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

  updateSingleCardPrintBadge(p);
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
  const dup = duplicateFlagsMap[p.id];
  const dupClass = dup ? (dup.type === 'DUPLIKAT' ? ' is-duplicate' : ' is-same-name') : '';
  const cardClass = (hasPhoto ? `${baseClass} has-photo` : `${baseClass} no-photo`) + dupClass;

  const dupBadgeHtml = dup
    ? `<div class="card-dup-badge ${dup.type === 'DUPLIKAT' ? 'dup-exact' : 'dup-same'}" title="${dup.reason}: ${dup.matchWith.join(', ')}">${dup.label}</div>`
    : '';

  const photoHtml = hasPhoto ? `
    <!-- PARTICIPANT PHOTO CONTAINER (HANYA MUNCUL JIKA MELAMPIRKAN FOTO) -->
    <div class="card-portrait-photo-container">
      <img src="${p.foto_url}" class="card-portrait-photo" alt="${p.nama_lengkap}" onerror="this.parentElement.style.display='none'; const c = this.closest('.${baseClass}'); if(c){ c.classList.remove('has-photo'); c.classList.add('no-photo'); }">
    </div>
  ` : '';

  return `
    <div class="${cardClass}" id="card-${p.id}">
      <!-- PENANDA NAMA SAMA / DUPLIKAT -->
      ${dupBadgeHtml}

      <!-- LANYARD PUNCH HOLE GUIDE -->
      <div class="card-lanyard-slot"></div>

      <!-- BIG OFFICIAL RAKORDA BRAND LOGO -->
      <img src="/assets/logo-rakorda-official.png?v=3" alt="RAKORDA II 2026 BAN-PDM" class="card-top-official-logo">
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

// Print single portrait card (5,4 x 8,56 cm on A4) dengan proteksi password cetak ulang (2705)
window.printCurrentCard = function() {
  if (!currentCardParticipant) return;
  const p = currentCardParticipant;

  if (isCardPrinted(p)) {
    requestReprintPassword(
      `Kartu atas nama <strong>${p.nama_lengkap}</strong> (<code>${p.nomor_peserta}</code>) <strong>SUDAH TERCETAK</strong> sebelumnya.<br>Masukkan password untuk mencetak ulang:`,
      () => executePrintSingleCard(p)
    );
    return;
  }

  executePrintSingleCard(p);
};

function executePrintSingleCard(p) {
  markCardsAsPrinted([p]);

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
}

// Batch Print Portrait Cards: UKURAN 5,4 x 8,56 CM (CR80), TEPAT 9 KARTU PER LEMBAR A4 (3x3 GRID)
window.printBatchCards = function(category) {
  let list = [];
  if (category === 'UNPRINTED') {
    list = allParticipants.filter(p => !isCardPrinted(p));
    if (list.length === 0) {
      if (window.showToast) showToast("Semua kartu peserta sudah tercetak! Gunakan tombol Cetak Semua / Kategori untuk cetak ulang dengan password.", "info");
      return;
    }
    executePrintBatchCards(list);
    return;
  }

  list = category && category !== 'ALL' 
    ? allParticipants.filter(p => p.kategori === category)
    : allParticipants;

  if (list.length === 0) {
    if (window.showToast) showToast("Tidak ada peserta untuk kategori ini", "warning");
    return;
  }

  const alreadyPrintedCount = list.filter(p => isCardPrinted(p)).length;
  if (alreadyPrintedCount > 0) {
    const labelKat = category && category !== 'ALL' ? `kategori <strong>${category}</strong>` : `<strong>Seluruh Peserta</strong>`;
    requestReprintPassword(
      `Terdapat <strong>${alreadyPrintedCount} dari ${list.length} kartu</strong> pada ${labelKat} yang <strong>SUDAH TERCETAK</strong>.<br>Masukkan password untuk mencetak ulang:`,
      () => executePrintBatchCards(list)
    );
    return;
  }

  executePrintBatchCards(list);
};

function executePrintBatchCards(list) {
  markCardsAsPrinted(list);

  // Tepat 9 kartu per lembar A4 (3 kolom x 54mm, 3 baris x 85.6mm)
  const pageSize = 9;
  const pages = [];
  for (let i = 0; i < list.length; i += pageSize) {
    pages.push(list.slice(i, i + pageSize));
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Popup diblokir browser. Izinkan popup untuk mencetak kartu.");
    return;
  }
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
        .a4-sheet-9cards .id-card-cr80-portrait.is-duplicate {
          border: 1.6px solid #dc2626 !important;
        }
        .a4-sheet-9cards .id-card-cr80-portrait.is-same-name {
          border: 1.6px solid #d97706 !important;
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
  return `
    <!-- LAYOUT RESMI SERTIFIKAT RAKORDA II 2026 -->
    <img src="/assets/cert-layout-official.jpg?v=2" class="cert-layout-bg-img" alt="">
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
          <img src="/assets/logo-rakorda-official.png?v=3" alt="RAKORDA II 2026" class="cert-logo-official">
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

      <!-- FOOTER / TANDA TANGAN & CAP RESMI (TANPA NIP) + QR IDENTITAS -->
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
          <div class="cert-verify-code">${p.nomor_peserta}</div>
          <div class="cert-verify-label">${certRole.toUpperCase()} RAKORDA II BAN PDM JABAR 2026</div>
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
