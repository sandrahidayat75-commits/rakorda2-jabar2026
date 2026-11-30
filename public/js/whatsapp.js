/**
 * WhatsApp Messaging & Notification Module
 * RAKORDA II JABAR 2026 - BAN-PDM PROVINSI JAWA BARAT
 *
 * Sesuai Jadwal Resmi RAKORDA 2 (6 - 7 Desember 2026 di HARRIS Hotel Bandung):
 * - Minggu, 6 Des:
 *   * 12:00 - 17:00: Kedatangan, Makan Siang, Registrasi Peserta, SPPD, Check-in Kamar & Lanyard (H1_REG)
 *   * 18:00 - 19:00: Makan Malam di Convention 1 & Pemutaran Video Ucapan
 *   * 19:15 - 20:00: UPACARA PEMBUKAAN RAKORDA 2 (H1_S1)
 *   * 20:00 - 21:00: Pleno I: Kebijakan Nasional BSANP & Persiapan Masa Peralihan Kelembagaan (H1_S2)
 * - Senin, 7 Des:
 *   * 08:10 - 09:45: Pleno II: Hasil Akreditasi 2026 & Pemetaan per Kab/Kota (H2_S1)
 *   * 10:00 - 12:00: Pleno III & IV Panel: Pemanfaatan Hasil Akreditasi & Kebijakan Pembinaan (H2_S2)
 *   * 13:00 - 17:00: Kerja Kelompok / Desk Wilayah RTL & Presentasi (H2_S3)
 *   * 19:30 - 21:30: MALAM ANUGERAH & APRESIASI RAKORDA II 2026 (H2_S4)
 *   * Catatan Khusus: Kegiatan Penutupan TIDAK DISEBUTKAN dalam chat WhatsApp sesuai instruksi.
 */

const SESSIONS_RUNDOWN = {
  "H1_REG": {
    name: "Registrasi, SPPD, Lanyard & Check-in Kamar",
    shortName: "Registrasi & Check-in",
    time: "12:00 – 17:00 WIB",
    date: "Minggu, 6 Desember 2026",
    currentAgenda: "Registrasi Peserta, Penyerahan Administrasi (Surat Tugas, SPPD, Bukti Transport), dan Check-in Kamar.",
    nextAgenda: "" // SAAT CHECK-IN: JANGAN SEBUTKAN RINCIAN ACARA SESUAI PERINTAH
  },
  "H1_S1": {
    name: "Upacara Pembukaan RAKORDA 2",
    shortName: "Upacara Pembukaan",
    time: "19:15 – 20:00 WIB",
    date: "Minggu, 6 Desember 2026",
    currentAgenda: "Upacara Pembukaan Resmi RAKORDA 2 oleh BSANP, Laporan Ketua Panitia Pelaksana, Film Pendek BAN-PDM Jabar, dan Pemukulan Gong Pembukaan.",
    nextAgenda: "Pleno I: Arah Kebijakan Nasional BSANP dan Persiapan Masa Peralihan Kelembagaan (20:00 – 21:00 WIB di Grand Ballroom)."
  },
  "H1_S2": {
    name: "Pleno I: Kebijakan Nasional BSANP & Masa Peralihan",
    shortName: "Pleno I",
    time: "20:00 – 21:00 WIB",
    date: "Minggu, 6 Desember 2026",
    currentAgenda: "Arah Kebijakan Nasional BSANP dan Persiapan Masa Peralihan Kelembagaan (KAN PF & KAN PNF Provinsi) serta Diskusi Tanya Jawab.",
    nextAgenda: "Istirahat malam, dilanjutkan Pleno II: Hasil Akreditasi Tahun 2026 dan Pemetaannya per Kabupaten/Kota (Senin Pagi pukul 08:10 WIB)."
  },
  "H2_S1": {
    name: "Pleno II: Hasil Akreditasi 2026 & Pemetaan Kab/Kota",
    shortName: "Pleno II",
    time: "08:10 – 09:45 WIB",
    date: "Senin, 7 Desember 2026",
    currentAgenda: "Hasil Akreditasi dan/atau Visitasi Tahun 2026 serta Pemetaannya per Kabupaten/Kota, Evaluasi Sasaran, dan Kinerja Pelaksanaan.",
    nextAgenda: "Coffee Break Pagi, dilanjutkan Pleno III & IV (Panel): Pemanfaatan Hasil Akreditasi oleh BBPMP Jabar dan Kebijakan Pembinaan (10:00 – 12:00 WIB)."
  },
  "H2_S2": {
    name: "Pleno III & IV (Panel): BBPMP, Disdik & Kemenag",
    shortName: "Pleno Panel III & IV",
    time: "10:00 – 12:00 WIB",
    date: "Senin, 7 Desember 2026",
    currentAgenda: "Pemanfaatan Hasil Akreditasi untuk Peningkatan Mutu Satuan Pendidikan serta Kebijakan Pembinaan dan Tindak Lanjut Hasil Akreditasi.",
    nextAgenda: "ISHOMA (12:00 – 13:00 WIB), dilanjutkan Kerja Kelompok / Desk Wilayah per Kabupaten/Kota (13:00 – 17:00 WIB)."
  },
  "H2_S3": {
    name: "Kerja Kelompok / Desk Wilayah & Penyusunan RTL",
    shortName: "Kerja Kelompok Desk Wilayah",
    time: "13:00 – 17:00 WIB",
    date: "Senin, 7 Desember 2026",
    currentAgenda: "Identifikasi Permasalahan, Perumusan Solusi per Kabupaten/Kota, Penyusunan Matriks Rencana Tindak Lanjut (RTL) 2026, dan Presentasi.",
    nextAgenda: "ISHOMA & Makan Malam (17:00 – 19:15 WIB), dilanjutkan MALAM ANUGERAH & APRESIASI RAKORDA II 2026 (19:30 – 21:30 WIB di Grand Ballroom)."
  },
  "H2_S4": {
    name: "Malam Anugerah & Apresiasi RAKORDA II 2026",
    shortName: "Malam Anugerah & Apresiasi",
    time: "19:30 – 21:30 WIB",
    date: "Senin, 7 Desember 2026",
    currentAgenda: "Penandatanganan Komitmen Bersama, Persembahan Medley Lagu Nusantara Asesor, Penganugerahan Penghargaan kepada Kabupaten/Kota Teraktif, dan Ramah Tamah.",
    nextAgenda: "Penyelesaian administrasi SPPD dan pengunduhan E-Sertifikat Resmi Kegiatan." // PENUTUPAN TIDAK DISEBUTKAN SESUAI PERINTAH
  }
};

/**
 * Format nomor HP Indonesia menjadi format WhatsApp internasional (628...)
 */
function formatWhatsAppNumber(phone) {
  if (!phone) return "";
  let clean = String(phone).replace(/[^0-9]/g, "");
  if (clean.startsWith("0")) {
    clean = "62" + clean.substring(1);
  } else if (clean.startsWith("8")) {
    clean = "628" + clean.substring(1);
  }
  return clean;
}

/**
 * Menghasilkan teks pesan WhatsApp resmi & sopan sesuai status kehadiran dan sesi kegiatan
 */
window.generateWhatsAppMessage = function(participant, statusType, sessionId, customTime) {
  const p = participant || {};
  const sId = sessionId ? sessionId.toUpperCase() : "H1_REG";
  const sessionInfo = SESSIONS_RUNDOWN[sId] || SESSIONS_RUNDOWN["H1_REG"];
  const nama = p.nama_lengkap || "Bapak/Ibu Peserta";
  const jabatan = p.jabatan ? `*${p.jabatan}*` : "";
  const instansi = p.instansi ? ` - ${p.instansi}` : "";
  const identitas = `${jabatan}${instansi}`.trim();
  const identitasLine = identitas ? `\n${identitas}` : "";
  const waktuPresensi = customTime || "saat ini";

  // =========================================================================
  // KASUS 1: PESERTA HADIR
  // =========================================================================
  if (statusType === "HADIR") {
    // KHUSUS SESI CHECK-IN: UCAPAN SAMBUTAN SAJA (JANGAN SEBUTKAN RINCIAN ACARA)
    if (sId === "H1_REG") {
      return `Yth. Bapak/Ibu *${nama}*${identitasLine}

*SELAMAT DATANG DI KEGIATAN RAKORDA II 2026*
*SELAMAT MENGIKUTI ACARA INI.*

Terima kasih telah melakukan check-in dan registrasi kehadiran RAKORDA II BAN-PDM Jawa Barat di HARRIS Hotel & Conventions Festival Citylink, Bandung.

Mohon mengenakan Kartu Tanda Peserta (ID Card) selama kegiatan berlangsung.

Salam hangat dan hormat,
*Panitia Pelaksana RAKORDA II BAN-PDM Jawa Barat 2026*`;
    }

    // SESI REGULER MASUK PER SESI (SEBUTKAN INFORMASI SESUAI RUNDOWN, KECUALI PENUTUPAN)
    let nextAgendaLine = "";
    if (sessionInfo.nextAgenda) {
      nextAgendaLine = `\n\n📌 *Informasi Rundown Selanjutnya:*\nSesaat lagi Anda akan menerima informasi dan mengikuti agenda:\n*${sessionInfo.nextAgenda}*`;
    }

    return `Yth. Bapak/Ibu *${nama}*${identitasLine}

Terima kasih atas kehadiran dan partisipasi aktif Bapak/Ibu pada *${sessionInfo.name}* dalam rangkaian RAKORDA II BAN-PDM Jawa Barat 2026.

Presensi kehadiran Anda telah berhasil tercatat dalam sistem panitia pada pukul ${waktuPresensi} WIB.${nextAgendaLine}

Terima kasih atas dedikasi dan kerja sama Bapak/Ibu dalam memajukan mutu pendidikan di Jawa Barat.

Salam hormat,
*Panitia Pelaksana RAKORDA II BAN-PDM Jawa Barat 2026*`;
  }

  // =========================================================================
  // KASUS 2: PESERTA BELUM HADIR / TIDAK HADIR (PENGINGAT SOPAN)
  // =========================================================================
  if (sId === "H1_REG") {
    return `Yth. Bapak/Ibu *${nama}*${identitasLine}

*Pemberitahuan Registrasi & Check-in RAKORDA II BAN-PDM JAWA BARAT 2026*

Panitia menginformasikan bahwa proses Registrasi, Penyerahan SPPD, dan Check-in Kamar saat ini sedang berlangsung di Meja Registrasi HARRIS Hotel & Conventions Festival Citylink Bandung (${sessionInfo.time}).

Kehadiran Bapak/Ibu sangat kami harapkan. Mohon kesediaannya untuk segera menuju meja registrasi kegiatan.

Salam hormat,
*Panitia Pelaksana RAKORDA II BAN-PDM Jawa Barat 2026*`;
  }

  return `Yth. Bapak/Ibu *${nama}*${identitasLine}

*Pengingat Kehadiran Sesi RAKORDA II BAN-PDM Jawa Barat 2026*

Panitia menginformasikan bahwa *${sessionInfo.name}* saat ini sedang berlangsung di Grand Ballroom HARRIS Hotel & Conventions Festival Citylink Bandung.

Berdasarkan sistem presensi, kehadiran Bapak/Ibu pada sesi ini belum tercatat. Kami mohon kesediaan Bapak/Ibu untuk segera memasuki ruangan kegiatan dan melakukan pemindaian barcode presensi pada panitia di pintu masuk.

📌 *Agenda Sesi Ini:*
${sessionInfo.currentAgenda}

Kehadiran Bapak/Ibu sangat penting untuk kelengkapan administrasi dan syarat penerbitan Sertifikat Resmi Kegiatan.

Salam hormat,
*Panitia Pelaksana RAKORDA II BAN-PDM Jawa Barat 2026*`;
};

/**
 * Buka WhatsApp Web / App untuk satu nomor peserta dengan pesan otomatis
 */
window.openWhatsAppChat = function(phone, message) {
  const waNum = formatWhatsAppNumber(phone);
  if (!waNum) {
    if (window.showToast) {
      window.showToast("Nomor WhatsApp/HP peserta tidak tersedia atau tidak valid.", "warning");
    } else {
      alert("Nomor WhatsApp/HP peserta tidak tersedia atau tidak valid.");
    }
    return;
  }

  const encoded = encodeURIComponent(message);
  const waUrl = `https://wa.me/${waNum}?text=${encoded}`;
  window.open(waUrl, "_blank");
};

/**
 * Kirim WA dari tombol pada baris tabel di Tab Laporan
 */
window.sendParticipantWhatsApp = function(participantId, statusType, sessionKey) {
  let p = null;
  if (window.reportData && window.reportData.length > 0) {
    p = window.reportData.find(r => String(r.id) === String(participantId));
  }
  if (!p && window.allParticipants) {
    p = window.allParticipants.find(r => String(r.id) === String(participantId));
  }

  if (!p) {
    alert("Data peserta tidak ditemukan.");
    return;
  }

  const sFilter = sessionKey || (document.getElementById("report-session-filter")?.value || "h1_reg");
  const sId = sFilter.toUpperCase();
  const rawTime = p[sFilter.toLowerCase()];
  const jam = rawTime ? (rawTime.split(" ")[1] || rawTime) : "";

  const msg = window.generateWhatsAppMessage(p, statusType, sId, jam);
  window.openWhatsAppChat(p.no_hp, msg);
};

/**
 * Kirim WA langsung dari Scanner begitu scan berhasil
 */
window.sendWhatsAppFromScanner = function() {
  const p = window.lastScannedParticipant;
  if (!p) {
    alert("Belum ada data peserta yang dipindai.");
    return;
  }

  const selectedSession = window.selectedSessionId || "H1_REG";
  const now = new Date();
  const jam = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const msg = window.generateWhatsAppMessage(p, "HADIR", selectedSession, jam);
  window.openWhatsAppChat(p.no_hp, msg);
};

/**
 * =========================================================================
 * MODAL BROADCAST WHATSAPP SESI
 * =========================================================================
 */
let currentBroadcastTab = "hadir"; // 'hadir' | 'absen'

window.openWhatsAppBroadcastModal = function() {
  const modal = document.getElementById("modal-wa-broadcast");
  if (!modal) return;

  // Set default sesi dari filter laporan jika ada
  const reportSessionFilter = document.getElementById("report-session-filter")?.value;
  const select = document.getElementById("wa-broadcast-session-select");
  if (select && reportSessionFilter) {
    select.value = reportSessionFilter.toUpperCase();
  }

  modal.classList.add("active");
  modal.style.display = "flex";
  renderBroadcastModalContent();
};

window.closeWhatsAppBroadcastModal = function() {
  const modal = document.getElementById("modal-wa-broadcast");
  if (modal) {
    modal.classList.remove("active");
    modal.style.display = "none";
  }
};

window.switchBroadcastTab = function(tab) {
  currentBroadcastTab = tab;
  document.getElementById("tab-btn-wa-hadir")?.classList.toggle("active", tab === "hadir");
  document.getElementById("tab-btn-wa-absen")?.classList.toggle("active", tab === "absen");
  renderBroadcastModalContent();
};

window.renderBroadcastModalContent = function() {
  const select = document.getElementById("wa-broadcast-session-select");
  const sessionId = select ? select.value : "H1_REG";
  const sessionKey = sessionId.toLowerCase();

  // Ambil list peserta dari reportData atau allParticipants
  const participants = window.reportData && window.reportData.length > 0 
    ? window.reportData 
    : (window.allParticipants || []);

  const hadirList = participants.filter(p => !!p[sessionKey]);
  const absenList = participants.filter(p => !p[sessionKey]);

  // Update badge counter pada tab
  const badgeHadir = document.getElementById("badge-count-hadir");
  const badgeAbsen = document.getElementById("badge-count-absen");
  if (badgeHadir) badgeHadir.textContent = hadirList.length;
  if (badgeAbsen) badgeAbsen.textContent = absenList.length;

  const currentList = currentBroadcastTab === "hadir" ? hadirList : absenList;
  const statusLabel = currentBroadcastTab === "hadir" ? "HADIR" : "ABSEN";

  // Update preview pesan contoh
  const previewBox = document.getElementById("wa-message-preview");
  if (previewBox) {
    const sampleP = currentList[0] || {
      nama_lengkap: "Drs. H. Ahmad Fauzi, M.Pd.",
      jabatan: "Kasi Kurikulum",
      instansi: "Dinas Pendidikan Kab. Bandung"
    };
    previewBox.textContent = window.generateWhatsAppMessage(sampleP, statusLabel, sessionId, "19:20");
  }

  // Render daftar peserta dengan tombol kirim
  const listContainer = document.getElementById("wa-participant-list-items");
  if (!listContainer) return;

  if (currentList.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align:center; padding:30px; color:#64748b;">
        <span style="font-size:2rem">📭</span>
        <div style="margin-top:8px; font-weight:700;">Tidak ada peserta pada kategori ini (${statusLabel}).</div>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = currentList.map((p, idx) => {
    const noHp = p.no_hp || "-";
    const hasPhone = !!formatWhatsAppNumber(noHp);
    const timeStr = p[sessionKey] ? (p[sessionKey].split(" ")[1] || p[sessionKey]) : "-";

    return `
      <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0; gap:12px;">
        <div style="flex:1; min-width:0;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:0.75rem; font-weight:800; color:#64748b; background:#e2e8f0; padding:1px 6px; border-radius:4px;">#${idx + 1}</span>
            <span style="font-weight:800; color:#1e293b; font-size:0.92rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.nama_lengkap}</span>
            <span class="cat-pill ${p.kategori === 'Peserta Rakorda' ? 'cat-peserta' : (p.kategori?.includes('BAN') ? 'cat-ban' : 'cat-sek')}" style="font-size:0.68rem; padding:1px 6px;">${p.kategori || ''}</span>
          </div>
          <div style="font-size:0.78rem; color:#64748b; margin-top:3px;">
            ${p.jabatan ? p.jabatan + ' • ' : ''}${p.instansi || ''} 
            ${currentBroadcastTab === 'hadir' ? '<span style="color:#166534; font-weight:700; margin-left:6px;">(Hadir: ' + timeStr + ')</span>' : '<span style="color:#dc2626; font-weight:700; margin-left:6px;">(Belum Hadir)</span>'}
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
          <span style="font-size:0.8rem; font-family:monospace; color:#475569; font-weight:600;">${noHp}</span>
          ${hasPhone ? `
            <button class="btn btn-sm" style="background:${currentBroadcastTab === 'hadir' ? '#16a34a' : '#d97706'}; color:#fff; font-weight:800; font-size:0.8rem; padding:6px 12px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px;"
              onclick="sendParticipantWhatsApp('${p.id}', '${statusLabel}', '${sessionId}')">
              <span>📲</span> <span>Buka Chat WA</span>
            </button>
          ` : `
            <span style="font-size:0.75rem; color:#94a3b8; font-style:italic;">No WA Kosong</span>
          `}
        </div>
      </div>
    `;
  }).join("");
};

/**
 * Filter pencarian di dalam modal broadcast
 */
window.filterBroadcastParticipants = function() {
  const query = (document.getElementById("wa-search-input")?.value || "").toLowerCase();
  const items = document.querySelectorAll("#wa-participant-list-items > div");
  items.forEach(el => {
    const text = el.textContent.toLowerCase();
    el.style.display = text.includes(query) ? "flex" : "none";
  });
};
