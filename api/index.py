import os
import json
import urllib.parse
import urllib.request
import hashlib
from datetime import datetime
from http.server import BaseHTTPRequestHandler

SESSION_DICT = {
    "H1_REG": {"day": "Hari Ke-1", "date": "2026-12-06", "time": "12:00 - 17:00", "title": "Hari 1: Check-in, SPPD & Kamar (12:00 - 17:00)"},
    "H1_S1": {"day": "Hari Ke-1", "date": "2026-12-06", "time": "19:15 - 20:00", "title": "Hari 1 - Sesi 1: Upacara Pembukaan RAKORDA 2 (19:15)"},
    "H1_S2": {"day": "Hari Ke-1", "date": "2026-12-06", "time": "20:00 - 21:00", "title": "Hari 1 - Sesi 2: Pleno I Kebijakan BSANP (20:00)"},
    "H2_S1": {"day": "Hari Ke-2", "date": "2026-12-07", "time": "08:10 - 09:45", "title": "Hari 2 - Sesi 1: Pleno II Hasil Akreditasi 2026 (08:10)"},
    "H2_S2": {"day": "Hari Ke-2", "date": "2026-12-07", "time": "10:00 - 12:00", "title": "Hari 2 - Sesi 2: Pleno III & IV Panel BBPMP & Disdik (10:00)"},
    "H2_S3": {"day": "Hari Ke-2", "date": "2026-12-07", "time": "13:00 - 17:00", "title": "Hari 2 - Sesi 3: Kerja Kelompok / Desk Wilayah RTL (13:00)"},
    "H2_S4": {"day": "Hari Ke-2", "date": "2026-12-07", "time": "19:30 - 21:30", "title": "Hari 2 - Sesi 4: Malam Anugerah & Apresiasi (19:30)"}
}

DEFAULT_PARTICIPANTS = [
    {
        "id": 1,
        "nomor_peserta": "RKD-BAN-001",
        "nama_lengkap": "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Ketua/Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "tata.sumitra.wirasasmita@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-001-BBDB4A",
        "foto_url": ""
    },
    {
        "id": 2,
        "nomor_peserta": "RKD-BAN-002",
        "nama_lengkap": "Dr. Sandra Taufik Hidayat, M.Ag.",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretaris/Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "sandra.taufik.hidayat@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-002-B2E7D1",
        "foto_url": ""
    },
    {
        "id": 3,
        "nomor_peserta": "RKD-BAN-003",
        "nama_lengkap": "Dr. Asep Saepudin, M.Pd",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "asep.saepudin.mpd@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-003-206112",
        "foto_url": ""
    },
    {
        "id": 4,
        "nomor_peserta": "RKD-BAN-004",
        "nama_lengkap": "Dr. Budi Santoso, S.T., M.Pd",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "budi.santoso..mpd@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-004-EE51E8",
        "foto_url": ""
    },
    {
        "id": 5,
        "nomor_peserta": "RKD-BAN-005",
        "nama_lengkap": "Dadang Setiawan, S.Pd",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "dadang.setiawan.spd@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-005-C85E07",
        "foto_url": ""
    },
    {
        "id": 6,
        "nomor_peserta": "RKD-BAN-006",
        "nama_lengkap": "Dr. Dini Irawati, M.Pd.",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "dini.irawati@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-006-03A899",
        "foto_url": ""
    },
    {
        "id": 7,
        "nomor_peserta": "RKD-BAN-007",
        "nama_lengkap": "Dr. Eko Sulistiono, S.Pd., M.Pd",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "eko.sulistiono..mpd@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-007-E1B811",
        "foto_url": ""
    },
    {
        "id": 8,
        "nomor_peserta": "RKD-BAN-008",
        "nama_lengkap": "Dr. Nurul Fahimah., S.Pd., M.Si",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "nurul.fahima..msi@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-008-1E8255",
        "foto_url": ""
    },
    {
        "id": 9,
        "nomor_peserta": "RKD-BAN-009",
        "nama_lengkap": "Dr. Saripudin, M.Pd.",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "saripudin@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-009-475EE3",
        "foto_url": ""
    },
    {
        "id": 10,
        "nomor_peserta": "RKD-BAN-010",
        "nama_lengkap": "Dr. H. Ujang Syarip Hidayat, M.Pd.",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "ujang.syarip.hidayat@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-010-F3CF0B",
        "foto_url": ""
    },
    {
        "id": 11,
        "nomor_peserta": "RKD-BAN-011",
        "nama_lengkap": "Dra. Yayah Kusbudiah, M.M.Pd",
        "instansi": "BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Anggota",
        "kategori": "Anggota BAN-PDM",
        "no_hp": "0812xxxxxxxx",
        "email": "yayah.kusbudiah@banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-BAN-011-996BDD",
        "foto_url": ""
    },
    {
        "id": 12,
        "nomor_peserta": "RKD-SEK-001",
        "nama_lengkap": "Susan Susanto, S.E",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "KPKK",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "susan.susanto@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-001-2C98BB",
        "foto_url": ""
    },
    {
        "id": 13,
        "nomor_peserta": "RKD-SEK-002",
        "nama_lengkap": "Iwan Suherman, S.H.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "iwan.suherman@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-002-7F5E5B",
        "foto_url": ""
    },
    {
        "id": 14,
        "nomor_peserta": "RKD-SEK-003",
        "nama_lengkap": "Rosi Siti Nurjanah, S.T.P.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "rosi.siti.nurjanah@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-003-99B589",
        "foto_url": ""
    },
    {
        "id": 15,
        "nomor_peserta": "RKD-SEK-004",
        "nama_lengkap": "Mokhamad Taufiq Hidayatullah, S.S.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "mokhamad.taufiq.hidayatullah@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-004-9B6B77",
        "foto_url": ""
    },
    {
        "id": 16,
        "nomor_peserta": "RKD-SEK-005",
        "nama_lengkap": "Aji Fazlurrahman, S.H.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "aji.fazlurrahman@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-005-60C5BE",
        "foto_url": ""
    },
    {
        "id": 17,
        "nomor_peserta": "RKD-SEK-006",
        "nama_lengkap": "Ariz Rizaludin, S.H.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "ariz.rizaludin@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-006-CF5FA1",
        "foto_url": ""
    },
    {
        "id": 18,
        "nomor_peserta": "RKD-SEK-007",
        "nama_lengkap": "Asep Zamaludin, S.Sos",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "asep.zamaludin.os@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-007-F8A56A",
        "foto_url": ""
    },
    {
        "id": 19,
        "nomor_peserta": "RKD-SEK-008",
        "nama_lengkap": "Lisma Ula Yanuardi, S.Pd.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "lisma.ula.yanuardi@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-008-DCE0CB",
        "foto_url": ""
    },
    {
        "id": 20,
        "nomor_peserta": "RKD-SEK-009",
        "nama_lengkap": "Mohamad Heri Hadian, S.Pd.I.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "mohamad.heri.hadian.i@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-009-E57663",
        "foto_url": ""
    },
    {
        "id": 21,
        "nomor_peserta": "RKD-SEK-010",
        "nama_lengkap": "Saraswati, S.Pt.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "saraswati@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-010-7D3D4A",
        "foto_url": ""
    },
    {
        "id": 22,
        "nomor_peserta": "RKD-SEK-011",
        "nama_lengkap": "Wahidah Safinatunnajah Yusuf",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "wahidah.safinatunnajah.yusuf@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-011-8BAA14",
        "foto_url": ""
    },
    {
        "id": 23,
        "nomor_peserta": "RKD-SEK-012",
        "nama_lengkap": "Abdul Roup, S.T.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "abdul.roup@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-012-EA97AE",
        "foto_url": ""
    },
    {
        "id": 24,
        "nomor_peserta": "RKD-SEK-013",
        "nama_lengkap": "Dadan Ramdani, S.Sos.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "dadan.ramdani.os@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-013-282CB2",
        "foto_url": ""
    },
    {
        "id": 25,
        "nomor_peserta": "RKD-SEK-014",
        "nama_lengkap": "Hilmi Haidar NS, S.E.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "hilmi.haidar.ns@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-014-8FF825",
        "foto_url": ""
    },
    {
        "id": 26,
        "nomor_peserta": "RKD-SEK-015",
        "nama_lengkap": "Kankan Yudistira, S.ST.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "kankan.yudistira.t@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-015-0EF5C3",
        "foto_url": ""
    },
    {
        "id": 27,
        "nomor_peserta": "RKD-SEK-016",
        "nama_lengkap": "Yusup Taptajani, S.E.",
        "instansi": "Sekretariat BAN-PDM Provinsi Jawa Barat",
        "jabatan": "Sekretariat",
        "kategori": "Sekretariat",
        "no_hp": "0813xxxxxxxx",
        "email": "yusup.taptajani@sekretariat.banpdm-jabar.or.id",
        "qr_code": "RKD26-RKD-SEK-016-855EFE",
        "foto_url": ""
    },
    {
        "id": 28,
        "nomor_peserta": "RKD-DIS-001",
        "nama_lengkap": "Dadan Rachmayana,M.Pd",
        "instansi": "Cabang Dinas Pendidikan XII",
        "jabatan": "Analis kebijakan ahli muda",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081317048617",
        "email": "euismjlk@gmail.com",
        "qr_code": "RKD26-RKD-DIS-001-C5C902",
        "foto_url": "https://lh3.googleusercontent.com/d/1q59cQoqjdHk_R953OBENT53jvvSaIdWj"
    },
    {
        "id": 29,
        "nomor_peserta": "RKD-ORM-001",
        "nama_lengkap": "ADE DAYAT HENDRIANA, S.H.",
        "instansi": "FKSS JABAR",
        "jabatan": "KETUA UMUM",
        "kategori": "Ormit",
        "no_hp": "081931260777",
        "email": "ade.hendriana77@gmail.com",
        "qr_code": "RKD26-RKD-ORM-001-2E90DC",
        "foto_url": "https://lh3.googleusercontent.com/d/1uSWEcyiqYhs2KlDH7qp_kbAN22UypIBm"
    },
    {
        "id": 30,
        "nomor_peserta": "RKD-ORM-002",
        "nama_lengkap": "Neti Arimurti,S,Pd",
        "instansi": "IGTKI - PGRI Jabar",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "081322261170",
        "email": "netiarimurti99@admin.paud.belajar.id",
        "qr_code": "RKD26-RKD-ORM-002-C5354E",
        "foto_url": "https://lh3.googleusercontent.com/d/1VRLwzj-oLpUER2lDnEBZPrApOqOPm5Pb"
    },
    {
        "id": 31,
        "nomor_peserta": "RKD-KMN-001",
        "nama_lengkap": "NOVIANA NUR ALAMSYAH, S.T",
        "instansi": "Kemenag Kota Bandung",
        "jabatan": "PRANATA KOMPUTER",
        "kategori": "Kemenag",
        "no_hp": "089609418805",
        "email": "nuralamsyahnoviana@gmail.com",
        "qr_code": "RKD26-RKD-KMN-001-333CD5",
        "foto_url": "https://lh3.googleusercontent.com/d/1ry0nQKtnsHXGoJ6EvJemRH0Z0evi25X1"
    },
    {
        "id": 32,
        "nomor_peserta": "RKD-ORM-003",
        "nama_lengkap": "Dr.Muhammad Damiri, M.Pd.",
        "instansi": "JSIT Jawa Barat",
        "jabatan": "Ketua Umum",
        "kategori": "Ormit",
        "no_hp": "082125268322",
        "email": "muhdamiri77@gmail.com",
        "qr_code": "RKD26-RKD-ORM-003-00B1A4",
        "foto_url": "https://lh3.googleusercontent.com/d/1DO0XReOtA0kHdWjmEg0c5jdEjUyN2aVL"
    },
    {
        "id": 33,
        "nomor_peserta": "RKD-ORM-004",
        "nama_lengkap": "Mustapeng, S.Pd., M.Pd",
        "instansi": "FG SLB ( IGPKHI JAWA BARAT)",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "08122180612",
        "email": "Mustapeng26@guru.slb.belajar.id",
        "qr_code": "RKD26-RKD-ORM-004-14544A",
        "foto_url": "https://lh3.googleusercontent.com/d/1Mgi68WrF1hr00Pi-5tFovMrbv4978Z-6"
    },
    {
        "id": 34,
        "nomor_peserta": "RKD-ORM-005",
        "nama_lengkap": "Drs. Aris Mujiraharjo, M.Pd.I",
        "instansi": "MAN 2 Ciamis",
        "jabatan": "Ketua KKMA Prop Jawa Barat",
        "kategori": "Ormit",
        "no_hp": "081320131187",
        "email": "mujiraharjoaris@gmail.com",
        "qr_code": "RKD26-RKD-ORM-005-AF033F",
        "foto_url": "https://lh3.googleusercontent.com/d/1szTc5xoWh6Hz21TwS5tr8sh5r7ajR7qd"
    },
    {
        "id": 35,
        "nomor_peserta": "RKD-ORM-006",
        "nama_lengkap": "Dr. Rina Heliawati",
        "instansi": "PW APPAUDI Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "082127361020",
        "email": "rheliawati65@mail.com",
        "qr_code": "RKD26-RKD-ORM-006-7305E2",
        "foto_url": "https://lh3.googleusercontent.com/d/1X4Iqd5CWArZYArsov44Y5yBcegk7lXPq"
    },
    {
        "id": 36,
        "nomor_peserta": "RKD-ORM-007",
        "nama_lengkap": "Oba Badriatul Adawiyah",
        "instansi": "BKPRMI Jawa Barat",
        "jabatan": "Dirwil LPKS",
        "kategori": "Ormit",
        "no_hp": "085223053258",
        "email": "alnabazsanafat@gmail.com",
        "qr_code": "RKD26-RKD-ORM-007-925C70",
        "foto_url": "https://lh3.googleusercontent.com/d/1KdduLv_dsj54zLOTXmD4NdD3cWIWcy9z"
    },
    {
        "id": 37,
        "nomor_peserta": "RKD-KMN-002",
        "nama_lengkap": "Andriyani S.Pd",
        "instansi": "Kemenag Kota Depok",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Kemenag",
        "no_hp": "087784043098",
        "email": "andrianimapenda@gmail.com",
        "qr_code": "RKD26-RKD-KMN-002-60B1C2",
        "foto_url": "https://lh3.googleusercontent.com/d/1YFeuCQCD2oQliRRLgB9af9nsgwkZtpLD"
    },
    {
        "id": 38,
        "nomor_peserta": "RKD-ORM-008",
        "nama_lengkap": "Santi Nirwani, S.E., M.Pd.",
        "instansi": "P3DI",
        "jabatan": "Sekretaris",
        "kategori": "Ormit",
        "no_hp": "081315433302",
        "email": "santi.nirwani@gmail.com",
        "qr_code": "RKD26-RKD-ORM-008-DB886C",
        "foto_url": "https://lh3.googleusercontent.com/d/1QzzUtCv_3gWhFYttEAdaU2HxTaIfOix4"
    },
    {
        "id": 39,
        "nomor_peserta": "RKD-KMN-003",
        "nama_lengkap": "Herleni Istri Astuti, S.AP",
        "instansi": "Kemenag Kementerian agama kota bandung",
        "jabatan": "Penata kelola madrasah , pendidikan agama dan keagamaan",
        "kategori": "Kemenag",
        "no_hp": "08156294394",
        "email": "leni02intan@gmail.com",
        "qr_code": "RKD26-RKD-KMN-003-1F25A9",
        "foto_url": "https://lh3.googleusercontent.com/d/1Lg5kdGk1tu_V2dJbo_OEWAql9u5RzF-K"
    },
    {
        "id": 40,
        "nomor_peserta": "RKD-KMN-004",
        "nama_lengkap": "TEZA ALFIAN, S.T.",
        "instansi": "Kemenag Kementerian Agama Kota Sukabumi",
        "jabatan": "Perwakilan Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "089631902592",
        "email": "tezaalfian2916@gmail.com",
        "qr_code": "RKD26-RKD-KMN-004-ACFF22",
        "foto_url": "https://lh3.googleusercontent.com/d/1BYbzaube6__zub_zq9ZRgpzfnTlki130"
    },
    {
        "id": 41,
        "nomor_peserta": "RKD-KMN-005",
        "nama_lengkap": "Ika Kulsumiati",
        "instansi": "Kemenag Kementerian Agama Kota Sukabumi",
        "jabatan": "Perwakilan Pendidikan Pondok Pesantren",
        "kategori": "Kemenag",
        "no_hp": "085624633655",
        "email": "ikakulsumiati7@gmail.com",
        "qr_code": "RKD26-RKD-KMN-005-78E62D",
        "foto_url": "https://lh3.googleusercontent.com/d/1wgednJzSwESbjgm64aFVleEtlnssk4Eo"
    },
    {
        "id": 42,
        "nomor_peserta": "RKD-KMN-006",
        "nama_lengkap": "Suripto,M.P Mat",
        "instansi": "Kemenag Kabupaten Karawang",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081315578478",
        "email": "riptohs@gmail.com",
        "qr_code": "RKD26-RKD-KMN-006-57D31B",
        "foto_url": "https://lh3.googleusercontent.com/d/1RzLNAUUArF1SzL8VSYxur7PVj7Z1hzYB"
    },
    {
        "id": 43,
        "nomor_peserta": "RKD-DIS-002",
        "nama_lengkap": "DANI RISDIANA,S.Pd.I",
        "instansi": "Dinas Pendidikan Kabupaten Tasikmalaya",
        "jabatan": "Pengadministrasi Perkantoran",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081224602628",
        "email": "danirisdiana@gmail.com",
        "qr_code": "RKD26-RKD-DIS-002-BF33F4",
        "foto_url": "https://lh3.googleusercontent.com/d/1ORsRhMq6wr8HSL7xW_hMnpq3bGIDXKxh"
    },
    {
        "id": 44,
        "nomor_peserta": "RKD-DIS-003",
        "nama_lengkap": "dr. H. Asmadi, M.Si.",
        "instansi": "Cabang Dinas Pendidikan IX",
        "jabatan": "Pengawas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08122197854",
        "email": "asmadiibrahim213@gmail.com",
        "qr_code": "RKD26-RKD-DIS-003-BDC91E",
        "foto_url": "https://lh3.googleusercontent.com/d/1N3eUjp5t04xyq7knYhsvCWXNJLeOpOFS"
    },
    {
        "id": 45,
        "nomor_peserta": "RKD-KMN-007",
        "nama_lengkap": "Itoh Masitoh",
        "instansi": "Kemenag Kabupaten Karawang",
        "jabatan": "Pengadminstrasi Perkantoran PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "081211393765",
        "email": "itoh2978@gmail.com",
        "qr_code": "RKD26-RKD-KMN-007-14140C",
        "foto_url": "https://lh3.googleusercontent.com/d/1_88KEfAZ5_p4ZcjGgRC9gVxfAMWwEAFE"
    },
    {
        "id": 46,
        "nomor_peserta": "RKD-DIS-004",
        "nama_lengkap": "Hamdani, S. Pd., M. Si., MM",
        "instansi": "Dinas Pendidikan Kabupaten Sukabumi",
        "jabatan": "Kabid KPML",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081809687985",
        "email": "hamdani.1970@gmail.com",
        "qr_code": "RKD26-RKD-DIS-004-2FE2B4",
        "foto_url": "https://lh3.googleusercontent.com/d/1yqCyKMdJwIKqRGQU--tWpZxJsoMvhn3t"
    },
    {
        "id": 47,
        "nomor_peserta": "RKD-DIS-005",
        "nama_lengkap": "Dr. SUPRIYANTO",
        "instansi": "Dinas Pendidikan Kabupaten Indramayu",
        "jabatan": "Pengawas SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08156400279",
        "email": "hujandikm97@gmail.com",
        "qr_code": "RKD26-RKD-DIS-005-7CC0E5",
        "foto_url": "https://lh3.googleusercontent.com/d/1zjODQopCj-NVLoSOzr7i10e_YxOBeoyM"
    },
    {
        "id": 48,
        "nomor_peserta": "RKD-KMN-008",
        "nama_lengkap": "Samrotul Fuadah",
        "instansi": "Kemenag Kementerian Agama Kabupaten Tasikmalaya",
        "jabatan": "Staf Seksi Penmad",
        "kategori": "Kemenag",
        "no_hp": "081111119570",
        "email": "sanisamrotul181191",
        "qr_code": "RKD26-RKD-KMN-008-B7AAC4",
        "foto_url": "https://lh3.googleusercontent.com/d/1cnf00HiTpBu2XOe0GZEHYDn1Ne8aS_zR"
    },
    {
        "id": 49,
        "nomor_peserta": "RKD-DIS-006",
        "nama_lengkap": "Junjun Ade Permana, S.Pd., M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Tasikmalaya",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085223645668",
        "email": "adepermanajunjun@gmail.com",
        "qr_code": "RKD26-RKD-DIS-006-DB5C2F",
        "foto_url": "https://lh3.googleusercontent.com/d/1fNgpW4wU_aFvzi41-p_OjjW34W8S26Ws"
    },
    {
        "id": 50,
        "nomor_peserta": "RKD-KMN-009",
        "nama_lengkap": "Hani Nur Halimah",
        "instansi": "Kemenag Kementerian Agama Kabupaten Tasikmalaya",
        "jabatan": "Staff Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "08975591088",
        "email": "haninurhalimah996@gmail.com",
        "qr_code": "RKD26-RKD-KMN-009-011DDC",
        "foto_url": "https://lh3.googleusercontent.com/d/1nJkQPWoD9_QEFAgKFtKFwMYvfgZb46Js"
    },
    {
        "id": 51,
        "nomor_peserta": "RKD-KMN-010",
        "nama_lengkap": "Rustandi, S.Sy., M.H.",
        "instansi": "Kemenag Kementerian Agama Kota Sukabumi",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085720025932",
        "email": "rus.rustandi1979@gmail.com",
        "qr_code": "RKD26-RKD-KMN-010-E3FC55",
        "foto_url": "https://lh3.googleusercontent.com/d/1scDAHMQs36JZkJNCG7cFv4FgOE6siqzd"
    },
    {
        "id": 52,
        "nomor_peserta": "RKD-DIS-007",
        "nama_lengkap": "Naning Marliani, S.Si., M.Pd.",
        "instansi": "Cabang Dinas Pendidikan I",
        "jabatan": "Pengawas Ahli Madya",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085317930046",
        "email": "naningmarliani33@gmail.com",
        "qr_code": "RKD26-RKD-DIS-007-34FFF7",
        "foto_url": "https://lh3.googleusercontent.com/d/1fJystS_HwLJekOjDnPi_kEyClFc_W-7j"
    },
    {
        "id": 53,
        "nomor_peserta": "RKD-DIS-008",
        "nama_lengkap": "Drs. Nur Komarudin, M.M.Pd",
        "instansi": "Majelis Dikdasmen dan PNF PWM Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081320145961",
        "email": "majelisdikdasmenpnfpwmjawabara@gmail.com",
        "qr_code": "RKD26-RKD-DIS-008-7F5618",
        "foto_url": "https://lh3.googleusercontent.com/d/1Bhd4nS5ks-0vysQXral-IPREoRUae_Ts"
    },
    {
        "id": 54,
        "nomor_peserta": "RKD-DIS-009",
        "nama_lengkap": "Nurmada Sangadji, S,Pd, MM",
        "instansi": "Cabang Dinas Pendidikan I",
        "jabatan": "Penata Layanan Operasional",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081287629432",
        "email": "waemale10@gmail.com",
        "qr_code": "RKD26-RKD-DIS-009-CA6FFF",
        "foto_url": "https://lh3.googleusercontent.com/d/1q9W3tCEB4GpRPt5rLOPZtUOPO98hcsMd"
    },
    {
        "id": 55,
        "nomor_peserta": "RKD-KMN-011",
        "nama_lengkap": "Selly Siti Salsyah,S.pd.I",
        "instansi": "Kemenag Kabupaten Sukabumi",
        "jabatan": "Penata layanan operasional",
        "kategori": "Kemenag",
        "no_hp": "085794313200",
        "email": "nengoshin1709@gmail.com",
        "qr_code": "RKD26-RKD-KMN-011-3A39EC",
        "foto_url": "https://lh3.googleusercontent.com/d/1DmDfMak-XE0Hy-QhAkXQ6IBCgyqozdRz"
    },
    {
        "id": 56,
        "nomor_peserta": "RKD-KMN-012",
        "nama_lengkap": "Sheilla Saskia, S.Sy",
        "instansi": "Kemenag Kementerian Agama Kabupaten Karawang",
        "jabatan": "JFT - Pengelola Pengadaan Barang/Jasa",
        "kategori": "Kemenag",
        "no_hp": "082214211573",
        "email": "sheilla.saskia41@gmail.com",
        "qr_code": "RKD26-RKD-KMN-012-414C51",
        "foto_url": "https://lh3.googleusercontent.com/d/1gNZoA5ephiEmsACYNdtqrLv9k_nFCfZx"
    },
    {
        "id": 57,
        "nomor_peserta": "RKD-DIS-010",
        "nama_lengkap": "INDRIYANI, S.H.",
        "instansi": "DINAS PENDIDIKAN KOTA CIREBON",
        "jabatan": "STAFF",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082318977219",
        "email": "indriyani.1590i@gmail.com",
        "qr_code": "RKD26-RKD-DIS-010-26CEFD",
        "foto_url": "https://lh3.googleusercontent.com/d/1I91opcVdORw0NUreg9dPI8bLAc8clMyK"
    },
    {
        "id": 58,
        "nomor_peserta": "RKD-KMN-013",
        "nama_lengkap": "H.Deddy wijaya,Lc,MH",
        "instansi": "Kemenag Kabupaten Sukabumi",
        "jabatan": "kepala seksi pendidikan madrasah",
        "kategori": "Kemenag",
        "no_hp": "085603031978",
        "email": "nengoshin1709@gmail.com",
        "qr_code": "RKD26-RKD-KMN-013-B04E86",
        "foto_url": "https://lh3.googleusercontent.com/d/1h1ZUIFNKfGMJRIjbOJEJTvhQXVAkoJhP"
    },
    {
        "id": 59,
        "nomor_peserta": "RKD-DIS-011",
        "nama_lengkap": "Deny Ahdiat, S.Sos",
        "instansi": "Dinas Pendidikan Kota Cimahi",
        "jabatan": "Pengembang Teknologi Pembelajaran",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081222945890",
        "email": "denyahdiat8161@gmail.com",
        "qr_code": "RKD26-RKD-DIS-011-D7F287",
        "foto_url": "https://lh3.googleusercontent.com/d/1HdV_XfZHaqD7Avrk6cClkzLybkM4Ul-V"
    },
    {
        "id": 60,
        "nomor_peserta": "RKD-DIS-012",
        "nama_lengkap": "SIGIT PERMANA, SS",
        "instansi": "Dinas Pendidikan Kota Cimahi",
        "jabatan": "Penelaah teknis",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08138194026",
        "email": "sigitpermana.ossa@gmail.com",
        "qr_code": "RKD26-RKD-DIS-012-C12C81",
        "foto_url": "https://lh3.googleusercontent.com/d/1CwCDbNZswk2ynf1kDQ_3KkpwmmoC5eZM"
    },
    {
        "id": 61,
        "nomor_peserta": "RKD-DIS-013",
        "nama_lengkap": "Astri Rejeki, M.Pd.",
        "instansi": "Bidang Paud dan Dikmas Dinas Pendidikan Kabupaten Sumedang.",
        "jabatan": "Kasi Kurikulum dan Kesiswaan Paud dan Dikmas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081320414949",
        "email": "astrirejeki9@gmail.com",
        "qr_code": "RKD26-RKD-DIS-013-93A2D7",
        "foto_url": "https://lh3.googleusercontent.com/d/1B5mY64O-rlq5BWrl_03dDpak0m8LETQ8"
    },
    {
        "id": 62,
        "nomor_peserta": "RKD-DIS-014",
        "nama_lengkap": "DRS. DADANG HIDAYAT, MM.PD",
        "instansi": "Cabang Dinas Pendidikan I",
        "jabatan": "PENGAWAS SMK",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081321224145",
        "email": "dadanghidayat21@dinas.belajar.id",
        "qr_code": "RKD26-RKD-DIS-014-B628AF",
        "foto_url": "https://lh3.googleusercontent.com/d/18LSV7-GFToOVCruaErW8wWy8dbmPs_3o"
    },
    {
        "id": 63,
        "nomor_peserta": "RKD-KMN-014",
        "nama_lengkap": "JUJU JUNANDAR, S.Pd.I",
        "instansi": "Kemenag Kabupaten Ciamis",
        "jabatan": "Staff Penmad",
        "kategori": "Kemenag",
        "no_hp": "081222887461",
        "email": "jujujunandar@gmail.com",
        "qr_code": "RKD26-RKD-KMN-014-24D8C3",
        "foto_url": "https://lh3.googleusercontent.com/d/1oxx9fBi3CK11z5yIT11dr6k8FEar8pHS"
    },
    {
        "id": 64,
        "nomor_peserta": "RKD-DIS-015",
        "nama_lengkap": "Krisna Mukti Purwoto, S.Pd,  M.M",
        "instansi": "Dinas Pendidikan Kabupaten Purwakarta",
        "jabatan": "Analis Mutu Pendidikan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087733571153",
        "email": "krisnastuff@gmail.com",
        "qr_code": "RKD26-RKD-DIS-015-A62F60",
        "foto_url": "https://lh3.googleusercontent.com/d/1xLlulC31oy8-S8sctZ9eso6iwdviqKqo"
    },
    {
        "id": 65,
        "nomor_peserta": "RKD-DIS-016",
        "nama_lengkap": "ABDUL GANI",
        "instansi": "Kemeneterian Agama",
        "jabatan": "Kepala Seksi PAKIS",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081222088066",
        "email": "abdulganibbkn@gmail.com",
        "qr_code": "RKD26-RKD-DIS-016-D3C5E1",
        "foto_url": "https://lh3.googleusercontent.com/d/1yi1HEI17fxpIwrEyjtaipy4SBZ5kn8GQ"
    },
    {
        "id": 66,
        "nomor_peserta": "RKD-KMN-015",
        "nama_lengkap": "H Asep Marpudin, M.Pd.I",
        "instansi": "Kemenag Kota Tasikmalaya",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081296275629",
        "email": "asmarpengawas@gmail.com",
        "qr_code": "RKD26-RKD-KMN-015-14048A",
        "foto_url": "https://lh3.googleusercontent.com/d/13SqvsFUN7g9lvYhMUfPNmo692RjaaJ63"
    },
    {
        "id": 67,
        "nomor_peserta": "RKD-KMN-016",
        "nama_lengkap": "TATANG SULAEMAN, S.Pd.I.,M.Pd.",
        "instansi": "Kemenag Kabupaten Ciamis",
        "jabatan": "PLO pada Seksi PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "085295660287",
        "email": "tatangsulaeman89@gmail.com",
        "qr_code": "RKD26-RKD-KMN-016-7BD11C",
        "foto_url": "https://lh3.googleusercontent.com/d/18jot2wgZj-MM7enOJgdBZfRPD0vDHZqF"
    },
    {
        "id": 68,
        "nomor_peserta": "RKD-ORM-009",
        "nama_lengkap": "Nurlaela,S.P.d.I",
        "instansi": "PW Persistri Jawa Barat",
        "jabatan": "Wakil Sekretaris Bidang Jamiyah",
        "kategori": "Ormit",
        "no_hp": "087728962498",
        "email": "elyafa2020@gmail.com",
        "qr_code": "RKD26-RKD-ORM-009-547BA6",
        "foto_url": "https://lh3.googleusercontent.com/d/1IE_LkN59bkYV_Xrsi5KK-K1m52UR_b4l"
    },
    {
        "id": 69,
        "nomor_peserta": "RKD-DIS-017",
        "nama_lengkap": "Eka Firmansyah, M.Pd",
        "instansi": "Cabang Dinas Pendidikan VII",
        "jabatan": "Perwakilan KCD VII",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085220163283",
        "email": "ekafirmansyah03@gmail.com",
        "qr_code": "RKD26-RKD-DIS-017-4E178F",
        "foto_url": "https://lh3.googleusercontent.com/d/1AJ1KdfZUlzd4n6UGDIezW3D19QYVjhCz"
    },
    {
        "id": 70,
        "nomor_peserta": "RKD-STN-001",
        "nama_lengkap": "H. Rijadhush Sholihin, M.Pd.",
        "instansi": "MAN 3 Indramayu",
        "jabatan": "Kepala Madrasah",
        "kategori": "Satuan Pendidikan",
        "no_hp": "087823457474",
        "email": "sholihin.rijadhush@gmail.com",
        "qr_code": "RKD26-RKD-STN-001-225883",
        "foto_url": "https://lh3.googleusercontent.com/d/1U6D1NgJknJfRRQSptFVxTqG6nExccrdu"
    },
    {
        "id": 71,
        "nomor_peserta": "RKD-DIS-018",
        "nama_lengkap": "Lina Mahsula Fari, S.Pd., M.M.",
        "instansi": "Dinas Pendidikan Kota Depok",
        "jabatan": "Penilik",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081386400642",
        "email": "farifarilina@gmail.com",
        "qr_code": "RKD26-RKD-DIS-018-8AD2F3",
        "foto_url": "https://lh3.googleusercontent.com/d/1jb2ikKuXTpG1uvHGi1xx4E9Q0ttxb9PE"
    },
    {
        "id": 72,
        "nomor_peserta": "RKD-DIS-019",
        "nama_lengkap": "Desi Idiawati, S.Pd, M.M.",
        "instansi": "Dinas Pendidikan Kota Depok",
        "jabatan": "Pengawas Ahli Madya",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081289126027",
        "email": "idiawati123@gmail.com",
        "qr_code": "RKD26-RKD-DIS-019-BB5F9F",
        "foto_url": "https://lh3.googleusercontent.com/d/1BoOE2-_MN8_i2ol43dNhU_LZpCd7u4JZ"
    },
    {
        "id": 73,
        "nomor_peserta": "RKD-ORM-010",
        "nama_lengkap": "Rini Nuraeni, S.Pd",
        "instansi": "PW IGABA Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "081220178337",
        "email": "rininuraeni67@admin.paud.belajar.id",
        "qr_code": "RKD26-RKD-ORM-010-34F06C",
        "foto_url": "https://lh3.googleusercontent.com/d/1FoSWElM_2MctFl9mSkPU5Ygb69zGRprT"
    },
    {
        "id": 74,
        "nomor_peserta": "RKD-DIS-020",
        "nama_lengkap": "Dadang Koswara, M.Pd., M.M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Cianjur",
        "jabatan": "Pengawas Sekolah",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08176762839",
        "email": "dangkos70@gmail.com",
        "qr_code": "RKD26-RKD-DIS-020-2930A2",
        "foto_url": "https://lh3.googleusercontent.com/d/1INFE-vkSY2eWbRi2L3p9M6ykOo5PlfrK"
    },
    {
        "id": 75,
        "nomor_peserta": "RKD-DIS-021",
        "nama_lengkap": "Sudarsih, S.Pd,M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Sukabumi",
        "jabatan": "Penilik",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085846900232",
        "email": "sudarsih22@dinas.belajar.id",
        "qr_code": "RKD26-RKD-DIS-021-CB37DB",
        "foto_url": "https://lh3.googleusercontent.com/d/1k73pLYeR9crzbt9wmStccai1hHuHWEfz"
    },
    {
        "id": 76,
        "nomor_peserta": "RKD-DIS-022",
        "nama_lengkap": "MAKHATIR MUHAMMAD, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Bandung Barat",
        "jabatan": "Kabid Pembinaan PAUDNF",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08112230020",
        "email": "disdikpaudni3@gmail.com",
        "qr_code": "RKD26-RKD-DIS-022-ED69AC",
        "foto_url": "https://lh3.googleusercontent.com/d/10dBRQJhPezMfmz8ftiD0-XBbpgCONdiI"
    },
    {
        "id": 77,
        "nomor_peserta": "RKD-DIS-023",
        "nama_lengkap": "ANWAR, S.Pd.I",
        "instansi": "Dinas Pendidikan Kota Depok",
        "jabatan": "Penilik Paud Dikmas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081911888651",
        "email": "anwar.almaidaniy@gmail.com",
        "qr_code": "RKD26-RKD-DIS-023-40BC14",
        "foto_url": "https://lh3.googleusercontent.com/d/1cScF68ItenUvT1cQD536OfpbBGZFJ1-o"
    },
    {
        "id": 78,
        "nomor_peserta": "RKD-DIS-024",
        "nama_lengkap": "Daryo Susmanto, S.Sos.",
        "instansi": "Dinas Pendidikan Kota Cirebon",
        "jabatan": "Ketua Tim Kerja Kelembagaan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085324969579",
        "email": "susmantodaryo@gmail.com",
        "qr_code": "RKD26-RKD-DIS-024-A2FC69",
        "foto_url": "https://lh3.googleusercontent.com/d/1PsQ7IS8Uzw3UQvTOUWQg4EHlJvABDtWS"
    },
    {
        "id": 79,
        "nomor_peserta": "RKD-KMN-017",
        "nama_lengkap": "DIKI HERYANTO, S.E",
        "instansi": "Kemenag Kabupaten Pangandaran",
        "jabatan": "Staff Penmad",
        "kategori": "Kemenag",
        "no_hp": "085161698440",
        "email": "dikiheryanto3@gmail.com",
        "qr_code": "RKD26-RKD-KMN-017-A06FC0",
        "foto_url": "https://lh3.googleusercontent.com/d/1XyEaa-56vUMAM18izMUvMEEeO8s-QUYg"
    },
    {
        "id": 80,
        "nomor_peserta": "RKD-STN-002",
        "nama_lengkap": "MAJLANI, M.Pd.I",
        "instansi": "MTs NEGERI 5 INDRAMAYU",
        "jabatan": "Kepala Madrasah",
        "kategori": "Satuan Pendidikan",
        "no_hp": "08989235606",
        "email": "defry77@gmail.com",
        "qr_code": "RKD26-RKD-STN-002-1F39D7",
        "foto_url": "https://lh3.googleusercontent.com/d/1PWFDYlgZITh8PcC9ckNClBcNNNPxlTD6"
    },
    {
        "id": 81,
        "nomor_peserta": "RKD-KMN-018",
        "nama_lengkap": "Muhammad Fauzi, S.Pd.I",
        "instansi": "Kemenag Kabupaten Bekasi",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "087781399000",
        "email": "pengawasfauzi@gmail.com",
        "qr_code": "RKD26-RKD-KMN-018-AD6310",
        "foto_url": "https://lh3.googleusercontent.com/d/1Lf-7Yy9sEjQ76Sn1S4PpeRzgsG8gGygA"
    },
    {
        "id": 82,
        "nomor_peserta": "RKD-DIS-025",
        "nama_lengkap": "BABAN BADRULALAM, ST",
        "instansi": "Dinas Pendidikan Kabupaten Purwakarta",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087805359666",
        "email": "baban.kmng2gmail.com",
        "qr_code": "RKD26-RKD-DIS-025-6F8A37",
        "foto_url": "https://lh3.googleusercontent.com/d/1qRJik-hBUgwWGpx9bKf1A9pcEthLUrOb"
    },
    {
        "id": 83,
        "nomor_peserta": "RKD-KMN-019",
        "nama_lengkap": "H. AKHMAD RIFAI, S.Ag., MM",
        "instansi": "Kemenag Kabupaten Pangandaran",
        "jabatan": "KEPALA SEKSI PENMAD",
        "kategori": "Kemenag",
        "no_hp": "081214152222",
        "email": "ahmad03rivai@gmail.com",
        "qr_code": "RKD26-RKD-KMN-019-C3AE86",
        "foto_url": "https://lh3.googleusercontent.com/d/1zRD3g0L1B-yzbqD6ox_PM8e3jJf9_dCv"
    },
    {
        "id": 84,
        "nomor_peserta": "RKD-DIS-026",
        "nama_lengkap": "PAMEL LISKARDANI, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Purwakarta",
        "jabatan": "Kasi Kurikulum, Penilaian dan Kesiswaan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081363970888",
        "email": "liskardanipamel@gmail.com",
        "qr_code": "RKD26-RKD-DIS-026-AC7288",
        "foto_url": "https://lh3.googleusercontent.com/d/1LbxGfCQWQ7_lrTAREZI8VG0sNiv1Gzde"
    },
    {
        "id": 85,
        "nomor_peserta": "RKD-DIS-027",
        "nama_lengkap": "Dodo Suhada, S.I.P., M.M",
        "instansi": "Dinas Pendidikan Kabupaten Pangandaran",
        "jabatan": "Kasi GTK Paud Penmas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085223191578",
        "email": "dodosuhada78@gmail.com",
        "qr_code": "RKD26-RKD-DIS-027-D32014",
        "foto_url": "https://lh3.googleusercontent.com/d/1QRTKx9FYQ04ZrKwxTbDL5pu1cw9AyPv_"
    },
    {
        "id": 86,
        "nomor_peserta": "RKD-KMN-020",
        "nama_lengkap": "Ai Nurbaeti, S.Pd.I",
        "instansi": "Kemenag Kabupaten Purwakarta",
        "jabatan": "Pelaksana",
        "kategori": "Kemenag",
        "no_hp": "087778626560",
        "email": "ainurbaeti17@gmail.com",
        "qr_code": "RKD26-RKD-KMN-020-21FBFA",
        "foto_url": "https://lh3.googleusercontent.com/d/171Tp6RehTztCzzQ1GtBnW4ZdBJNM3tPw"
    },
    {
        "id": 87,
        "nomor_peserta": "RKD-ORM-011",
        "nama_lengkap": "Dian  Rahmawati,S.Pd.,M.M.",
        "instansi": "AKSI DPD Jawa Barat",
        "jabatan": "Sekretaris AKSI DPD Jabar",
        "kategori": "Ormit",
        "no_hp": "081220848496",
        "email": "rahmawatinugraha96@gmail.com",
        "qr_code": "RKD26-RKD-ORM-011-4054C3",
        "foto_url": "https://lh3.googleusercontent.com/d/1OQ8SbsZsY22SHwuify-OsiP02sZ5CfhI"
    },
    {
        "id": 88,
        "nomor_peserta": "RKD-KMN-021",
        "nama_lengkap": "Supriyanto, S.Pd., M.Si",
        "instansi": "Kemenag Kabupaten Bekasi",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081311349704",
        "email": "rizkyprasetyo.yanto67@gmail.com",
        "qr_code": "RKD26-RKD-KMN-021-3E0324",
        "foto_url": "https://lh3.googleusercontent.com/d/1j7BPqjusxwLBqc1We35lzNNtqxAvcZwD"
    },
    {
        "id": 89,
        "nomor_peserta": "RKD-ORM-012",
        "nama_lengkap": "Nunung Herlina, S.Pd., M.Pd.",
        "instansi": "Forum Pengawas TK Indonesia (FPTKI) JABAR",
        "jabatan": "Ketua FPTKI Jabar",
        "kategori": "Ormit",
        "no_hp": "08122490981",
        "email": "nunungherlina1966@gmail.com",
        "qr_code": "RKD26-RKD-ORM-012-173C54",
        "foto_url": "https://lh3.googleusercontent.com/d/1-FcqnV_QQeKfyt-EVAioRQFg306uvIAJ"
    },
    {
        "id": 90,
        "nomor_peserta": "RKD-DIS-028",
        "nama_lengkap": "Erry Yuanawati M.Pd",
        "instansi": "Dinas Pendidikan Kota Sukabumi",
        "jabatan": "Kepala Bidang PAUD dan Dikmas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081212089575",
        "email": "erry.yuanawati@gmail.com",
        "qr_code": "RKD26-RKD-DIS-028-73CB37",
        "foto_url": ""
    },
    {
        "id": 91,
        "nomor_peserta": "RKD-DIS-029",
        "nama_lengkap": "SARIF NURDIN, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Karawang",
        "jabatan": "PENILIK",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081211075683",
        "email": "syanuasesor171819@gmail.com",
        "qr_code": "RKD26-RKD-DIS-029-DBA145",
        "foto_url": "https://lh3.googleusercontent.com/d/1vE6a4LYCCxPEhAJFv019DkXPH-XV_-Nr"
    },
    {
        "id": 92,
        "nomor_peserta": "RKD-KMN-022",
        "nama_lengkap": "Nurlaela Wijayanti, SE",
        "instansi": "Kemenag Kementerian Agama Kabupaten Purwakarta",
        "jabatan": "Penata Kelola Sistem dan Teknologi Informasi",
        "kategori": "Kemenag",
        "no_hp": "087879831721",
        "email": "laela.dbcn@gmail.com",
        "qr_code": "RKD26-RKD-KMN-022-F45BC9",
        "foto_url": "https://lh3.googleusercontent.com/d/1JK6kmoj9Sr8byHCj4Jg5cn9R3rC2Lfge"
    },
    {
        "id": 93,
        "nomor_peserta": "RKD-KMN-023",
        "nama_lengkap": "Hary Permana, S.Kom",
        "instansi": "Kemenag Kabupaten Purwakarta",
        "jabatan": "Pranata Komputer Ahli Pertama",
        "kategori": "Kemenag",
        "no_hp": "085724214886",
        "email": "harypermanaa17@gmail.com",
        "qr_code": "RKD26-RKD-KMN-023-C5A306",
        "foto_url": "https://lh3.googleusercontent.com/d/1kVfqkMXqcRc7OY8LvJOaqewICtpVTuzO"
    },
    {
        "id": 94,
        "nomor_peserta": "RKD-DIS-030",
        "nama_lengkap": "Hepy Roselah, S.Ag., S.Pd.AUD., M.Pd.",
        "instansi": "Dinas Pendidikan Kota Cirebon",
        "jabatan": "Pengawas Taman Kanak-kanak (TK)",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087829915995",
        "email": "rosehepy548@gmail.com",
        "qr_code": "RKD26-RKD-DIS-030-AD438B",
        "foto_url": "https://lh3.googleusercontent.com/d/1rm6QjwDPLSPgnCQ-2L8PZgneq_BvxONl"
    },
    {
        "id": 95,
        "nomor_peserta": "RKD-KMN-024",
        "nama_lengkap": "Budi Ali Hidayat",
        "instansi": "Kemenag Kota Cimahi",
        "jabatan": "Kasi Pakis",
        "kategori": "Kemenag",
        "no_hp": "087742475837",
        "email": "budialihidayat@gmail.com",
        "qr_code": "RKD26-RKD-KMN-024-E19316",
        "foto_url": "https://lh3.googleusercontent.com/d/1Ks6R0nijndOqUBFIDoAn7qUQxaFtBE_i"
    },
    {
        "id": 96,
        "nomor_peserta": "RKD-KMN-025",
        "nama_lengkap": "Thoimah,S.Pd.I",
        "instansi": "Kemenag Kementerian Agama Kota Cirebon",
        "jabatan": "Pengawas RA ,MI",
        "kategori": "Kemenag",
        "no_hp": "083874613747",
        "email": "thoimah05@gmail.com",
        "qr_code": "RKD26-RKD-KMN-025-BC9B96",
        "foto_url": "https://lh3.googleusercontent.com/d/1KLDhnTJVBT8RN9EgzpLm9V_XVoSfdDN5"
    },
    {
        "id": 97,
        "nomor_peserta": "RKD-DIS-031",
        "nama_lengkap": "SUJONO",
        "instansi": "Dinas Pendidikan Kota Bogor",
        "jabatan": "PELAKSANA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081317179594",
        "email": "prabulangit662@gmail.com",
        "qr_code": "RKD26-RKD-DIS-031-A1307C",
        "foto_url": "https://lh3.googleusercontent.com/d/184TOOg2KiEO-rNkxs-Pz-WhkJR0qnaPS"
    },
    {
        "id": 98,
        "nomor_peserta": "RKD-KMN-026",
        "nama_lengkap": "Nana Rostiana, M.Ag",
        "instansi": "Kemenag Kabupaten Bandung",
        "jabatan": "Plt Kasi Penmad",
        "kategori": "Kemenag",
        "no_hp": "081809802193",
        "email": "nanarostiana1970@gmail.com",
        "qr_code": "RKD26-RKD-KMN-026-FC8D78",
        "foto_url": "https://lh3.googleusercontent.com/d/1ex0krx-9D9nKreZoIPsVNaZjWDT8eqHw"
    },
    {
        "id": 99,
        "nomor_peserta": "RKD-KMN-027",
        "nama_lengkap": "Hj. Evi Soviawati, S.H, M.Pd",
        "instansi": "Kemenag Kota Cimahi",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081321699954",
        "email": "sovia6973@gmail.com",
        "qr_code": "RKD26-RKD-KMN-027-E72EA9",
        "foto_url": "https://lh3.googleusercontent.com/d/1MxaPZyJER__vRj2eVwdRb8-8U_eGKK2D"
    },
    {
        "id": 100,
        "nomor_peserta": "RKD-KMN-028",
        "nama_lengkap": "Dadang Apriansyah, S.Pd",
        "instansi": "Kemenag Kota Cimahi",
        "jabatan": "Penata Layanan Operasional",
        "kategori": "Kemenag",
        "no_hp": "085759946240",
        "email": "dadangapriansyah93@gmail.com",
        "qr_code": "RKD26-RKD-KMN-028-C341E4",
        "foto_url": "https://lh3.googleusercontent.com/d/1mIqtuKWBEvXWnVHFhlLa-AE1d_vZwNgC"
    },
    {
        "id": 101,
        "nomor_peserta": "RKD-KMN-029",
        "nama_lengkap": "H. Adeng Jaelani, SE., M.MPd",
        "instansi": "Kemenag Kota Bogor",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081806779772",
        "email": "abie.adeng2806@gmail.com",
        "qr_code": "RKD26-RKD-KMN-029-FE93A3",
        "foto_url": "https://lh3.googleusercontent.com/d/1n_pSfYa7ngaRn5D6MkSwOCxVFXObbRDL"
    },
    {
        "id": 102,
        "nomor_peserta": "RKD-KMN-030",
        "nama_lengkap": "Drs. Dede Endang Ridwan, M.M.",
        "instansi": "Kemenag Kabupaten Bandung Barat",
        "jabatan": "Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081322753888",
        "email": "dederidwanjr@gmail.com",
        "qr_code": "RKD26-RKD-KMN-030-CD8D8B",
        "foto_url": "https://lh3.googleusercontent.com/d/1NY1zm4I3u80VXnxZSEaojnxOWBaUbKVN"
    },
    {
        "id": 103,
        "nomor_peserta": "RKD-KMN-031",
        "nama_lengkap": "Adang S.Ag, M.Pd.I",
        "instansi": "Kemenag Kabupaten Sumedang",
        "jabatan": "Ketua Pokjawas",
        "kategori": "Kemenag",
        "no_hp": "081395527546",
        "email": "adangmpdi@gmail.com",
        "qr_code": "RKD26-RKD-KMN-031-A4640C",
        "foto_url": "https://lh3.googleusercontent.com/d/1pFOfAQYg3AQtUZ6otlZdOINVVqN2GXTo"
    },
    {
        "id": 104,
        "nomor_peserta": "RKD-KMN-032",
        "nama_lengkap": "Danita Djafar, S.Sos.I",
        "instansi": "Kemenag Kabupaten Subang",
        "jabatan": "Pengolah Data & Informasi",
        "kategori": "Kemenag",
        "no_hp": "085204840000",
        "email": "khanzanita@gmail.com",
        "qr_code": "RKD26-RKD-KMN-032-5BD8E8",
        "foto_url": "https://lh3.googleusercontent.com/d/1-ekCGHnyU4Nep0_68c8cYQZCHy7kUytp"
    },
    {
        "id": 105,
        "nomor_peserta": "RKD-KMN-033",
        "nama_lengkap": "Saepul Romdon, Se",
        "instansi": "Kemenag Kabupaten Cianjur",
        "jabatan": "Arsiparis Ahi Pertama",
        "kategori": "Kemenag",
        "no_hp": "082117629979",
        "email": "saepulromdon83@gmail.com",
        "qr_code": "RKD26-RKD-KMN-033-B223DC",
        "foto_url": "https://lh3.googleusercontent.com/d/11vzu6V1IecrZ2x_OhaO5XfZ_zmYjYVd6"
    },
    {
        "id": 106,
        "nomor_peserta": "RKD-KMN-034",
        "nama_lengkap": "Asep Suwandi, SH",
        "instansi": "Kemenag Kota Bogor",
        "jabatan": "Pelaksana",
        "kategori": "Kemenag",
        "no_hp": "085693372716",
        "email": "asepsuwandi.sh@gmail.com",
        "qr_code": "RKD26-RKD-KMN-034-907CED",
        "foto_url": "https://lh3.googleusercontent.com/d/1BWyObxGtUjpin8s0kcNOi8rN0FDxfGes"
    },
    {
        "id": 107,
        "nomor_peserta": "RKD-KMN-035",
        "nama_lengkap": "H. Tb. Agus Hidayat,  S.Ag, M.Si",
        "instansi": "Kemenag Kementerian Agama Kota Cirebon",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "08121437048",
        "email": "amzarfairuz2012@gmail.com",
        "qr_code": "RKD26-RKD-KMN-035-0A5254",
        "foto_url": ""
    },
    {
        "id": 108,
        "nomor_peserta": "RKD-KMN-036",
        "nama_lengkap": "Drs. Yudi Jaenudin, M.Pd",
        "instansi": "Kemenag Kabupaten Majalengka",
        "jabatan": "Pengawas",
        "kategori": "Kemenag",
        "no_hp": "082320859419",
        "email": "yudijaenudin2017@gmail.com",
        "qr_code": "RKD26-RKD-KMN-036-37C660",
        "foto_url": "https://lh3.googleusercontent.com/d/13SGuL9F54gXO73e_82s8_Wiwvlc2fV-6"
    },
    {
        "id": 109,
        "nomor_peserta": "RKD-DIS-032",
        "nama_lengkap": "BUDI SUTRISNO, M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Karawang",
        "jabatan": "Ketua Tim (Katim) Pengawas PAUD, SD, SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081384702401",
        "email": "budisutrisno22@dinas.belajar.id",
        "qr_code": "RKD26-RKD-DIS-032-9EAAD6",
        "foto_url": "https://lh3.googleusercontent.com/d/1zXajyppLYMoQnRSxXYWxPLaiX6kGdZcI"
    },
    {
        "id": 110,
        "nomor_peserta": "RKD-KMN-037",
        "nama_lengkap": "H. Iman Aminuddin, S.H, M.Kn",
        "instansi": "Kemenag Kota Bandung",
        "jabatan": "Kasi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081221604405",
        "email": "juragansunda76@gmail.com",
        "qr_code": "RKD26-RKD-KMN-037-ECA01A",
        "foto_url": "https://lh3.googleusercontent.com/d/1_cQwSws6sjDS1ImKfXNBJFLjy0xdX0l7"
    },
    {
        "id": 111,
        "nomor_peserta": "RKD-DIS-033",
        "nama_lengkap": "OTONG KARDITA, SE",
        "instansi": "KEMENANG BANDUNG BARAT",
        "jabatan": "AHLI - PERTAMA PERENCANA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082116958274",
        "email": "otongkardita.nina@gmail.com",
        "qr_code": "RKD26-RKD-DIS-033-546EFF",
        "foto_url": "https://lh3.googleusercontent.com/d/1KncXdrpCejuaXB-4XhJA99JRCRth1QM4"
    },
    {
        "id": 112,
        "nomor_peserta": "RKD-KMN-038",
        "nama_lengkap": "Ahmad Kholiq, M. H. I",
        "instansi": "Kemenag Kabupaten Cirebon",
        "jabatan": "Kasi PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "085224385888",
        "email": "ahmadkholiq77@gmail.com",
        "qr_code": "RKD26-RKD-KMN-038-DE3BCD",
        "foto_url": "https://lh3.googleusercontent.com/d/1EAbwQbss__c4qkdVjk2kalQ1J5-4NKpL"
    },
    {
        "id": 113,
        "nomor_peserta": "RKD-KMN-039",
        "nama_lengkap": "Sandi Samsul Hilal, S.Pd.I",
        "instansi": "Kemenag Kabupaten Subang",
        "jabatan": "JFU Penmad",
        "kategori": "Kemenag",
        "no_hp": "082149001980",
        "email": "arisandi.shilal11@gmail.com",
        "qr_code": "RKD26-RKD-KMN-039-31CE03",
        "foto_url": "https://lh3.googleusercontent.com/d/1SUt-jSSkLyG5Q0ktZlX_N-owuGPp-Jl_"
    },
    {
        "id": 114,
        "nomor_peserta": "RKD-DIS-034",
        "nama_lengkap": "Mulyana",
        "instansi": "Kementeruan Agama",
        "jabatan": "Staf Penmad",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081959988591",
        "email": "abilatiflatif@gmail.com",
        "qr_code": "RKD26-RKD-DIS-034-533677",
        "foto_url": "https://lh3.googleusercontent.com/d/1DNYzzlkQXU7b8w6IkDBPrZBZaaXsuE5J"
    },
    {
        "id": 115,
        "nomor_peserta": "RKD-DIS-035",
        "nama_lengkap": "Wawan Setiawan, S.Pd, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Karawang",
        "jabatan": "Penilik",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085715574610",
        "email": "setiawan.one70@gmail.com",
        "qr_code": "RKD26-RKD-DIS-035-4BF6AA",
        "foto_url": "https://lh3.googleusercontent.com/d/15YNQ4nddl4eOqXQ-CDr6IRDERAk_V4P2"
    },
    {
        "id": 116,
        "nomor_peserta": "RKD-KMN-040",
        "nama_lengkap": "H. ABDUL KHOLIK, S Ag.",
        "instansi": "Kemenag Kabupaten Cirebon",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085224959464",
        "email": "kholikabdul867@gmail.com",
        "qr_code": "RKD26-RKD-KMN-040-0751AD",
        "foto_url": "https://lh3.googleusercontent.com/d/1qLachNUfFepfSL9ItIuNsyDzKqFPbDIs"
    },
    {
        "id": 117,
        "nomor_peserta": "RKD-DIS-036",
        "nama_lengkap": "Afrulla Suhendra, S.Pd",
        "instansi": "Dinas Pendidikan Kota Bogor",
        "jabatan": "Pelaksana",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082125988913",
        "email": "froellitem@gmail.com",
        "qr_code": "RKD26-RKD-DIS-036-20AE54",
        "foto_url": ""
    },
    {
        "id": 118,
        "nomor_peserta": "RKD-ORM-013",
        "nama_lengkap": "Heru Saleh,M.Pd",
        "instansi": "FK-PKBM Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "085720504113",
        "email": "yayasanassolahiyah@gmail.com",
        "qr_code": "RKD26-RKD-ORM-013-F25335",
        "foto_url": "https://lh3.googleusercontent.com/d/1hUBVHRDbmOdGPRaX3Uqrc9TUAJFJgpQb"
    },
    {
        "id": 119,
        "nomor_peserta": "RKD-DIS-037",
        "nama_lengkap": "Dyah Ayu Paramita, S.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Pangandaran",
        "jabatan": "Kasi Kurikulum dan Kesiswaan SD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08112200434",
        "email": "dyah68098@gmail.com",
        "qr_code": "RKD26-RKD-DIS-037-81B96F",
        "foto_url": "https://lh3.googleusercontent.com/d/150b01IbSQ-w64l3xUT0Xh0wd6Ums-ION"
    },
    {
        "id": 120,
        "nomor_peserta": "RKD-DIS-038",
        "nama_lengkap": "Ani Sumarni, S.Pd",
        "instansi": "Dinas Pendidikan Kota Cimahi",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "083878887970",
        "email": "dicapriani33@gmail.com",
        "qr_code": "RKD26-RKD-DIS-038-C48921",
        "foto_url": "https://lh3.googleusercontent.com/d/15yBa00RBMsq6sxMaHii9NSPCNDAS2_8o"
    },
    {
        "id": 121,
        "nomor_peserta": "RKD-KMN-041",
        "nama_lengkap": "Jajang Badruzaman, M.Ag.",
        "instansi": "Kemenag Kabupaten Cirebon",
        "jabatan": "Kasi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081911347524",
        "email": "jajangbadruzaman929@gmail.com",
        "qr_code": "RKD26-RKD-KMN-041-789B02",
        "foto_url": "https://lh3.googleusercontent.com/d/1t8V57cmWlUWGNiHaXQBYKtHw_MmpWGkl"
    },
    {
        "id": 122,
        "nomor_peserta": "RKD-DIS-039",
        "nama_lengkap": "Dr. H. Dedih Nurdin, MA., M.Ag.",
        "instansi": "Dinas Pendidikan Kabupaten Garut",
        "jabatan": "Bidang Hubunggan Masyarakat",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085220542695",
        "email": "dedihnurdin920@gmail.com",
        "qr_code": "RKD26-RKD-DIS-039-1B148D",
        "foto_url": "https://lh3.googleusercontent.com/d/14Gggq-Irzo2bZEA1ELisaqyEl-dQb9bq"
    },
    {
        "id": 123,
        "nomor_peserta": "RKD-KMN-042",
        "nama_lengkap": "Deny Budiman, S.Kom., M.Kom.",
        "instansi": "Kemenag Kabupaten Kuningan",
        "jabatan": "JFU Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085284354318",
        "email": "denybudiman3@gmail.com",
        "qr_code": "RKD26-RKD-KMN-042-98F675",
        "foto_url": "https://lh3.googleusercontent.com/d/1jBNgNSEuCsyFaJDpS7Tk88XEc7qM8c1Q"
    },
    {
        "id": 124,
        "nomor_peserta": "RKD-KMN-043",
        "nama_lengkap": "Adi Muhamad Romli, S.Sos.I",
        "instansi": "Kemenag Kabupaten Cianjur",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Kemenag",
        "no_hp": "082117677876",
        "email": "adimuhamadromli@gmail.com",
        "qr_code": "RKD26-RKD-KMN-043-7C7347",
        "foto_url": "https://lh3.googleusercontent.com/d/1YSitfzrA48QxTVkikcT3-7YW8JEak0BB"
    },
    {
        "id": 125,
        "nomor_peserta": "RKD-KMN-044",
        "nama_lengkap": "H. Atep Baharudin, S.Ag., M.H.",
        "instansi": "Kemenag Kabupaten Kuningan",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085324544567",
        "email": "baharudinatep@gmail.com",
        "qr_code": "RKD26-RKD-KMN-044-E1620A",
        "foto_url": "https://lh3.googleusercontent.com/d/121xwWmkOXGHOmWaM61g_W7DGLe0k9pTa"
    },
    {
        "id": 126,
        "nomor_peserta": "RKD-DIS-040",
        "nama_lengkap": "Indah Fajarwati, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Sukabumi",
        "jabatan": "Kasi Tata Kelola Kelembagaan dan Ketenagaan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085720841110",
        "email": "fajarwati297@gmail.com",
        "qr_code": "RKD26-RKD-DIS-040-A4711A",
        "foto_url": "https://lh3.googleusercontent.com/d/1F8jb78FuKucTz7NWsU0hSZ1_MFTdTKIR"
    },
    {
        "id": 127,
        "nomor_peserta": "RKD-KMN-045",
        "nama_lengkap": "Sonny Rous Shohar Mudzakir",
        "instansi": "Kemenag Kabupaten Bandung",
        "jabatan": "JFU Seksi PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "082118008818",
        "email": "sonnyarius81@gmail.com",
        "qr_code": "RKD26-RKD-KMN-045-606F5C",
        "foto_url": "https://lh3.googleusercontent.com/d/1u2a-eHwT5hSnx8D1AUF0973IBtaGzhYc"
    },
    {
        "id": 128,
        "nomor_peserta": "RKD-KMN-046",
        "nama_lengkap": "Asep Marwan",
        "instansi": "Kemenag Kabupaten Tasikmalaya",
        "jabatan": "Penata Layanan Operasional",
        "kategori": "Kemenag",
        "no_hp": "081214129655",
        "email": "asep11marwan@gmail.com",
        "qr_code": "RKD26-RKD-KMN-046-1545C1",
        "foto_url": "https://lh3.googleusercontent.com/d/1UxzfsxoLTxhVDevmNQWelxeICrFw-G9O"
    },
    {
        "id": 129,
        "nomor_peserta": "RKD-DIS-041",
        "nama_lengkap": "I SETIAWAN, M.A",
        "instansi": "Cabang Dinas Pendidikan WILAYAH V",
        "jabatan": "KORWAS KCD V",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085720946967",
        "email": "isetiawan194@gmail.com",
        "qr_code": "RKD26-RKD-DIS-041-0E14B7",
        "foto_url": "https://lh3.googleusercontent.com/d/1h_swwzFqbDHmmp2a8Jc7Ldt_Mogh-fp-"
    },
    {
        "id": 130,
        "nomor_peserta": "RKD-KMN-047",
        "nama_lengkap": "H. Muchamad Nidzom, S.Ag, M.Pd.I",
        "instansi": "Kemenag Kota Cirebon",
        "jabatan": "Kasi PD PONTREN",
        "kategori": "Kemenag",
        "no_hp": "0895325357761",
        "email": "muchamadnidzom@gmail.com",
        "qr_code": "RKD26-RKD-KMN-047-8CEAAA",
        "foto_url": "https://lh3.googleusercontent.com/d/1WHNGv_WKNIyPxHE7EWmTlc3g2OT6yrA7"
    },
    {
        "id": 131,
        "nomor_peserta": "RKD-KMN-048",
        "nama_lengkap": "AGUS AWALUDIN, S.PdI",
        "instansi": "Kemenag Kabupaten Tasikmalaya",
        "jabatan": "PELAKSANA",
        "kategori": "Kemenag",
        "no_hp": "085223999494",
        "email": "agusawal14@gmail.com",
        "qr_code": "RKD26-RKD-KMN-048-16F5F0",
        "foto_url": "https://lh3.googleusercontent.com/d/13CByv1ecr-b8AJvoh6lrTa9rar_QwGDi"
    },
    {
        "id": 132,
        "nomor_peserta": "RKD-DIS-042",
        "nama_lengkap": "Ahmad Nurdin Firdaus, S.Kom.",
        "instansi": "Kantor Kemeterian Agama Kabupaten Kuningan",
        "jabatan": "Pranata Komputer Ahli Pertama",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081285819956",
        "email": "office.ahmadnurdinf@gmail.com",
        "qr_code": "RKD26-RKD-DIS-042-E69C80",
        "foto_url": "https://lh3.googleusercontent.com/d/10oI0w4pgBev-6L3mQJaONAgAIsnZpiUl"
    },
    {
        "id": 133,
        "nomor_peserta": "RKD-KMN-049",
        "nama_lengkap": "Oja Haerul Syam",
        "instansi": "Kemenag Kabupaten Sukabumi",
        "jabatan": "Kepala Seksi Pendidikan Diniyah dan Pesantren",
        "kategori": "Kemenag",
        "no_hp": "085798111232",
        "email": "ohaerulsyam@gmail.com",
        "qr_code": "RKD26-RKD-KMN-049-C503CE",
        "foto_url": "https://lh3.googleusercontent.com/d/1TFOmU6ul6pGL9UaCSiTu1k--tMfdJwdx"
    },
    {
        "id": 134,
        "nomor_peserta": "RKD-KMN-050",
        "nama_lengkap": "Jamaludin, S.Pd.I",
        "instansi": "Kemenag Kabupaten Subang",
        "jabatan": "Arsiparis",
        "kategori": "Kemenag",
        "no_hp": "082320885263",
        "email": "a.jam3166@gmail.com",
        "qr_code": "RKD26-RKD-KMN-050-6434A6",
        "foto_url": "https://lh3.googleusercontent.com/d/1ESyW1TDkDuJRfOlfMm71CY97aJmtLY3-"
    },
    {
        "id": 135,
        "nomor_peserta": "RKD-STN-003",
        "nama_lengkap": "Tuti Kurniawati, M.Pd",
        "instansi": "SMAN 4 Bandung",
        "jabatan": "Kepala Sekolah/ Ketua 2  MKKS SMA Jawa Barat",
        "kategori": "Satuan Pendidikan",
        "no_hp": "081322164000",
        "email": "nengutie@gmail.com",
        "qr_code": "RKD26-RKD-STN-003-F715D5",
        "foto_url": "https://lh3.googleusercontent.com/d/1pK-1ThfFv8MfXAWxNuLyVkgwR18F9_83"
    },
    {
        "id": 136,
        "nomor_peserta": "RKD-KMN-051",
        "nama_lengkap": "AYI SARIPUDIN S.Sy",
        "instansi": "Kemenag Kabupaten Sumedang",
        "jabatan": "PENATA KELOLA MADRASAH PENDIDIKAN AGAMA DAN KEAGAMAAN",
        "kategori": "Kemenag",
        "no_hp": "085294281025",
        "email": "ayisaripudin453@gmail.com",
        "qr_code": "RKD26-RKD-KMN-051-A60533",
        "foto_url": "https://lh3.googleusercontent.com/d/1BuRcs1fF9mclWfbNyYG5IJ-StipEJzh-"
    },
    {
        "id": 137,
        "nomor_peserta": "RKD-KMN-052",
        "nama_lengkap": "ADE UTOMO AGUSTIANA S.Kom",
        "instansi": "KEMENAG KOTA TASIKMALAYA",
        "jabatan": "Pranata Komputer Ahli Pertama",
        "kategori": "Kemenag",
        "no_hp": "082240934422",
        "email": "adeutomoagustiana@gmail.com",
        "qr_code": "RKD26-RKD-KMN-052-0A342F",
        "foto_url": "https://lh3.googleusercontent.com/d/1q3fCiPwQxmIlF9oxL6lsSsunNnh9L8AF"
    },
    {
        "id": 138,
        "nomor_peserta": "RKD-DIS-043",
        "nama_lengkap": "M.sidik gunawan S.Pd.,M.Si.",
        "instansi": "Dinas Pendidikan Kabupaten Cianjur",
        "jabatan": "Jabatan Fungsional penilai SD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081939185281",
        "email": "abahsidik1180@gmail.com",
        "qr_code": "RKD26-RKD-DIS-043-FCBB62",
        "foto_url": "https://lh3.googleusercontent.com/d/1-QK11HzRbBSpNC11ewxu--ntKiOZExFd"
    },
    {
        "id": 139,
        "nomor_peserta": "RKD-DIS-044",
        "nama_lengkap": "Yadi Hambali, S. Pd",
        "instansi": "Cabang Dinas Pendidikan WILAYAH 8",
        "jabatan": "Pengolah Data dan Informasi",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081573905730",
        "email": "yadihambali79@gmail.com",
        "qr_code": "RKD26-RKD-DIS-044-6F0DA8",
        "foto_url": "https://lh3.googleusercontent.com/d/1OJspNNZbfCY_q_655xkRnmfiM1Vqjyeu"
    },
    {
        "id": 140,
        "nomor_peserta": "RKD-KMN-053",
        "nama_lengkap": "Maulana Alfiansyah, S.Kom",
        "instansi": "Kemenag Kabupaten Garut",
        "jabatan": "Pranata Komputer Ahli Pertama",
        "kategori": "Kemenag",
        "no_hp": "081312870380",
        "email": "maulanaafiansyah@gmail.com",
        "qr_code": "RKD26-RKD-KMN-053-734BBA",
        "foto_url": "https://lh3.googleusercontent.com/d/1CCUGMgRmt09ZLSHmDh_vCVHHoJtUmY1r"
    },
    {
        "id": 141,
        "nomor_peserta": "RKD-ORM-014",
        "nama_lengkap": "Dr. Manpan Drajat, M.Ag.",
        "instansi": "Persatuan Ummat Islam (PUI) Jawa Barat",
        "jabatan": "Ketua Bidang Pendidikan",
        "kategori": "Ormit",
        "no_hp": "082319901975",
        "email": "manvandrajat44@gmail.com",
        "qr_code": "RKD26-RKD-ORM-014-166D51",
        "foto_url": "https://lh3.googleusercontent.com/d/16qUSUxOel5Pd2Mgop0Urh381EWhdqYo8"
    },
    {
        "id": 142,
        "nomor_peserta": "RKD-KMN-054",
        "nama_lengkap": "H. Tatan Rustandi, S.Pd.I.MM",
        "instansi": "Kemenag Kabupaten Cianjur",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081563443434",
        "email": "hattarustandi77@gmail.com",
        "qr_code": "RKD26-RKD-KMN-054-DACEEC",
        "foto_url": "https://lh3.googleusercontent.com/d/1C4NPzJx3d_14BLHBWrsX_qiidmzJoIvL"
    },
    {
        "id": 143,
        "nomor_peserta": "RKD-KMN-055",
        "nama_lengkap": "UCU DIMYATI, S.Pd",
        "instansi": "Kemenag Kabupaten Bandung Barat",
        "jabatan": "Pengawas Madya Madrasah Aliyah",
        "kategori": "Kemenag",
        "no_hp": "083849808020",
        "email": "ucu_91000069162625@madrasah.kemenag.go.id",
        "qr_code": "RKD26-RKD-KMN-055-7EF113",
        "foto_url": "https://lh3.googleusercontent.com/d/1gvWK21coSlzW11g3mulKdu_8yI5f5Yf5"
    },
    {
        "id": 144,
        "nomor_peserta": "RKD-KMN-056",
        "nama_lengkap": "Muhammad Aef Khoerul Anwar, S.Kom",
        "instansi": "Kemenag Kementerian Agama Kabupaten Majalengka",
        "jabatan": "Pranata Komputer",
        "kategori": "Kemenag",
        "no_hp": "089610274096",
        "email": "sayaaef@gmail.com",
        "qr_code": "RKD26-RKD-KMN-056-197F4D",
        "foto_url": "https://lh3.googleusercontent.com/d/1gLkQTIbIyr2ttcIfrjjr0yAkrE4ISL7p"
    },
    {
        "id": 145,
        "nomor_peserta": "RKD-ORM-015",
        "nama_lengkap": "H. Dede Nana Zohari, MPd(Si).,MPd(Ev)",
        "instansi": "APSI Prov Jabar",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "081221805122",
        "email": "apsiprovinsijawabarat@gmail.com",
        "qr_code": "RKD26-RKD-ORM-015-75C338",
        "foto_url": ""
    },
    {
        "id": 146,
        "nomor_peserta": "RKD-DIS-045",
        "nama_lengkap": "Ariana,S.Pd., M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Garut",
        "jabatan": "Kasi PAUD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081224975926",
        "email": "arianakeke629@gmail.com",
        "qr_code": "RKD26-RKD-DIS-045-DC825B",
        "foto_url": "https://lh3.googleusercontent.com/d/1jPNo5EAhbwbSndXUILBI_sYsILjXVv3K"
    },
    {
        "id": 147,
        "nomor_peserta": "RKD-DIS-046",
        "nama_lengkap": "Ai Sadidah, S.Pd, M.Si, M.Pd",
        "instansi": "Dinas Pendidikan Kabupaten Garut",
        "jabatan": "Kepala Bidang Sekolah Dasar",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08112111358",
        "email": "aisadidah@gmail.com",
        "qr_code": "RKD26-RKD-DIS-046-02A0B4",
        "foto_url": "https://lh3.googleusercontent.com/d/1GR4xsr2YosGuQrBP9FB4EoH-eH57aw1c"
    },
    {
        "id": 148,
        "nomor_peserta": "RKD-DIS-047",
        "nama_lengkap": "UUN, SE",
        "instansi": "Cabang Dinas Pendidikan I",
        "jabatan": "Penata Layanan Operasional",
        "kategori": "Dinas Pendidikan",
        "no_hp": "089663367515",
        "email": "uun.dudi@gmail.com",
        "qr_code": "RKD26-RKD-DIS-047-A5DE6B",
        "foto_url": "https://lh3.googleusercontent.com/d/1dTJDUxCMXK4adcfJGM5UKetYQ8Ua_a3d"
    },
    {
        "id": 149,
        "nomor_peserta": "RKD-DIS-048",
        "nama_lengkap": "Nenti Hariyanti, S.Pd,  M.Pd",
        "instansi": "Cabang Dinas Pendidikan 2",
        "jabatan": "Pengawas SMA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081539320869",
        "email": "nentyhariyanti5969@gmail.com",
        "qr_code": "RKD26-RKD-DIS-048-501266",
        "foto_url": "https://lh3.googleusercontent.com/d/1bGUaAL0A9WkBu3HwG85IXgs7Cn28P_sk"
    },
    {
        "id": 150,
        "nomor_peserta": "RKD-ORM-016",
        "nama_lengkap": "Harti Purwanti, M.Pd",
        "instansi": "DPW ASTINA Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "081323322434",
        "email": "lkppatrakomala@gmail.com",
        "qr_code": "RKD26-RKD-ORM-016-C176E5",
        "foto_url": "https://lh3.googleusercontent.com/d/1qCmasR5OEqF8U5Xr4kUNkPQ2QU2GBcxW"
    },
    {
        "id": 151,
        "nomor_peserta": "RKD-DIS-049",
        "nama_lengkap": "BUDI HARTIWAN, SE",
        "instansi": "Dinas Pendidikan Kota Sukabumi",
        "jabatan": "Pelaksana",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08562369249",
        "email": "boedyhartione@gmail.com",
        "qr_code": "RKD26-RKD-DIS-049-6B4C1A",
        "foto_url": "https://lh3.googleusercontent.com/d/1cv_GZRdxAOr0QdD16wlW5_uy8eHStez7"
    },
    {
        "id": 152,
        "nomor_peserta": "RKD-BLI-001",
        "nama_lengkap": "Komalasari, S.Pd.,M.Pd",
        "instansi": "BBPMP Jawa Barat",
        "jabatan": "Kepala",
        "kategori": "BBPMP / BBGTK",
        "no_hp": "085228085341",
        "email": "komalasari",
        "qr_code": "RKD26-RKD-BLI-001-5DCEB7",
        "foto_url": ""
    },
    {
        "id": 153,
        "nomor_peserta": "RKD-DIS-050",
        "nama_lengkap": "Agus Dadang Kusnandar",
        "instansi": "Dinas Pendidikan Kabupaten Majalengka",
        "jabatan": "Ketua Tim Kerja KMP-SD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085559530655",
        "email": "kusgusd.2508@gmail.com",
        "qr_code": "RKD26-RKD-DIS-050-814C4C",
        "foto_url": "https://lh3.googleusercontent.com/d/1pbPsiUXSCXIYzDXwXv5y-JoYJ8vaMnZX"
    },
    {
        "id": 154,
        "nomor_peserta": "RKD-DIS-051",
        "nama_lengkap": "AEP HIDAYAT, M.M",
        "instansi": "Dinas Pendidikan Kabupaten Sumedang",
        "jabatan": "KEPALA SEKSI PENDIDIK DAN TENAGA KEPENDIDIKAN SD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085220918503",
        "email": "apanapanji79@gmail.com",
        "qr_code": "RKD26-RKD-DIS-051-31C3FE",
        "foto_url": "https://lh3.googleusercontent.com/d/1GBy1E2KDdRFkT2a0qWfVIa8l51WCQeaN"
    },
    {
        "id": 155,
        "nomor_peserta": "RKD-ORM-017",
        "nama_lengkap": "Fitma Fitria Iqlima, M.Pd.",
        "instansi": "IGASI",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "085860298342",
        "email": "fitma.fitria29@admin.smp.belajar.id",
        "qr_code": "RKD26-RKD-ORM-017-E4DCA3",
        "foto_url": "https://lh3.googleusercontent.com/d/1oyI-k3WPfYAWnxxMEtgTxv94xJNmuOky"
    },
    {
        "id": 156,
        "nomor_peserta": "RKD-DIS-052",
        "nama_lengkap": "NURUL FAUZI, S.SOS. M.AP",
        "instansi": "Dinas Pendidikan KABUPATEN CIREBON",
        "jabatan": "KASI KESETARAAN & KEAKSARAAN",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085754145677",
        "email": "fauzirruhama@gmail.com",
        "qr_code": "RKD26-RKD-DIS-052-966C5D",
        "foto_url": "https://lh3.googleusercontent.com/d/1xUYqwjbSwqU53ITlgJvUzayQKegWGLEa"
    },
    {
        "id": 157,
        "nomor_peserta": "RKD-DIS-053",
        "nama_lengkap": "NENA ARIS SEPTILIANI, S.Pd., M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Cirebon",
        "jabatan": "PTP AHLI MUDA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081229390191",
        "email": "nenadenna@gmail.com",
        "qr_code": "RKD26-RKD-DIS-053-A041FA",
        "foto_url": "https://lh3.googleusercontent.com/d/1WKzGlNCeArzva52vX-tswZdV3P861-RM"
    },
    {
        "id": 158,
        "nomor_peserta": "RKD-BLI-002",
        "nama_lengkap": "Hj. Ryna Rachmawati, M.Ed",
        "instansi": "Balai Diklat Keagamaan Bandung",
        "jabatan": "Widyaiswara",
        "kategori": "BBPMP / BBGTK",
        "no_hp": "0811249941",
        "email": "rynasaichu@gmail.com",
        "qr_code": "RKD26-RKD-BLI-002-D6D472",
        "foto_url": "https://lh3.googleusercontent.com/d/1e6HQtpDk7j127eEQoFQa17JyLGqu7BIl"
    },
    {
        "id": 159,
        "nomor_peserta": "RKD-KMN-057",
        "nama_lengkap": "TIKA KARTIKA SUHARTINI",
        "instansi": "Kemenag Kabupaten Bandung",
        "jabatan": "PENATA LAYANAN OPERASIONAL",
        "kategori": "Kemenag",
        "no_hp": "0821226570066",
        "email": "tikakartikasari2@gmail.com",
        "qr_code": "RKD26-RKD-KMN-057-64790C",
        "foto_url": "https://lh3.googleusercontent.com/d/14KUU_ie8gANbppXCH7mSPg4EXL3zTrpu"
    },
    {
        "id": 160,
        "nomor_peserta": "RKD-DIS-054",
        "nama_lengkap": "ASRI RAHMAWATI, S.Sos",
        "instansi": "DINAS PENDIDIKAN DAN KEBUDAYAAN KABUPATEN TASIKMALAYA",
        "jabatan": "PENGOLAH DATA INFORMASI",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085224056766",
        "email": "asrirahmawati66@gmail.com",
        "qr_code": "RKD26-RKD-DIS-054-A87F5A",
        "foto_url": "https://lh3.googleusercontent.com/d/159xPxSQq1Sq7KjE3TRcK3fdsdsrKUOt2"
    },
    {
        "id": 161,
        "nomor_peserta": "RKD-DIS-055",
        "nama_lengkap": "Mahmud Hafidzih, S.E., M.A.P.",
        "instansi": "Dinas Pendidikan Kota Bogor",
        "jabatan": "Staf BIdang SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087870032275",
        "email": "hfidzih@gmail.com",
        "qr_code": "RKD26-RKD-DIS-055-D35CD5",
        "foto_url": "https://lh3.googleusercontent.com/d/15Do_WtuVuiPAyI416vOvL7kOybLAXpl2"
    },
    {
        "id": 162,
        "nomor_peserta": "RKD-KMN-058",
        "nama_lengkap": "Dr. H. Surya Mulyana, M.Ag",
        "instansi": "Kemenag Kabupaten Garut",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085222342223",
        "email": "Bukuiniakupinjam@gmail.com",
        "qr_code": "RKD26-RKD-KMN-058-C09B21",
        "foto_url": "https://lh3.googleusercontent.com/d/1wYzZGGXq9qvveEYFdRZTr5PKCa42xPfv"
    },
    {
        "id": 163,
        "nomor_peserta": "RKD-ORM-018",
        "nama_lengkap": "Asep Muslim Nursin MAg",
        "instansi": "FOSKAM",
        "jabatan": "pengurus",
        "kategori": "Ormit",
        "no_hp": "085377557795",
        "email": "asep60740@gmail.com",
        "qr_code": "RKD26-RKD-ORM-018-47D883",
        "foto_url": ""
    },
    {
        "id": 164,
        "nomor_peserta": "RKD-DIS-056",
        "nama_lengkap": "Usep Diky Hadiyan",
        "instansi": "Dinas Pendidikan Kabupaten Sumedang",
        "jabatan": "Pengawas SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081320634499",
        "email": "usepdikyhadiyan1@gmail.com",
        "qr_code": "RKD26-RKD-DIS-056-B1A0D2",
        "foto_url": "https://lh3.googleusercontent.com/d/1LD_eAUlWhixbcH7Bd6czw8M7pfh8i8Wf"
    },
    {
        "id": 165,
        "nomor_peserta": "RKD-DIS-057",
        "nama_lengkap": "H. EKA SUGANDA, S.Pd.,M.M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Indramayu",
        "jabatan": "Pengawas Sekolah Ahli Madya",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081312525950",
        "email": "sukahaji2022@gmail.com",
        "qr_code": "RKD26-RKD-DIS-057-6787E3",
        "foto_url": "https://lh3.googleusercontent.com/d/1JErqfsHNrKFr-dU-r6qqDdUmMMddm1c6"
    },
    {
        "id": 166,
        "nomor_peserta": "RKD-KMN-059",
        "nama_lengkap": "Ahmad Puad Dimyati, S.Kom",
        "instansi": "Kemenag Kementerian Agama Kabupaten Garut",
        "jabatan": "Pranata Komputer Ahli Pertama",
        "kategori": "Kemenag",
        "no_hp": "082115518588",
        "email": "fuaddimyathi67@gmail.com",
        "qr_code": "RKD26-RKD-KMN-059-8259A4",
        "foto_url": "https://lh3.googleusercontent.com/d/1Gs-gDL_qBLf74LQ8w7RTbPHbXtZqcP4t"
    },
    {
        "id": 167,
        "nomor_peserta": "RKD-DIS-058",
        "nama_lengkap": "ABDURAHMAN, S.Pd., M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Cirebon",
        "jabatan": "PTP Ahli Muda",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085323544476",
        "email": "abdirahmanda78@gmail.com",
        "qr_code": "RKD26-RKD-DIS-058-E0F607",
        "foto_url": "https://lh3.googleusercontent.com/d/1i9_vEIw9jyU0INl_9Mhpl4VL4PYSEtxZ"
    },
    {
        "id": 168,
        "nomor_peserta": "RKD-KMN-060",
        "nama_lengkap": "Pupu Fauziah, S.Pd.I",
        "instansi": "KEMENAG KOTA BANJAR",
        "jabatan": "Pengembang Teknologi Pembelajaran",
        "kategori": "Kemenag",
        "no_hp": "081221122648",
        "email": "fauziahpupu57@gmail.com",
        "qr_code": "RKD26-RKD-KMN-060-E0A7A5",
        "foto_url": "https://lh3.googleusercontent.com/d/1kkBLn78XafCcKwL_7YI2FH9ZZ4ydZy_j"
    },
    {
        "id": 169,
        "nomor_peserta": "RKD-KMN-061",
        "nama_lengkap": "DEDEN TOLHAH MANSYUR, S.Pd.I",
        "instansi": "KEMENAG KOTA BANJAR",
        "jabatan": "PENATA LAYANAN OPRASIONAL",
        "kategori": "Kemenag",
        "no_hp": "081322470903",
        "email": "tolhahmansyurdeden@78.com",
        "qr_code": "RKD26-RKD-KMN-061-CDF50F",
        "foto_url": "https://lh3.googleusercontent.com/d/11l_9SzuRuviy3f8cE1dY_7eA-InjstL4"
    },
    {
        "id": 170,
        "nomor_peserta": "RKD-KMN-062",
        "nama_lengkap": "H. Slamet Edi, MA",
        "instansi": "Kemenag Kabupaten Indramayu",
        "jabatan": "Kepala Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081320200536",
        "email": "slametedi2017@gmail.com",
        "qr_code": "RKD26-RKD-KMN-062-AB7FC5",
        "foto_url": "https://lh3.googleusercontent.com/d/1hoXrOwuJupyXhRoTS2f4TkgRPDH_8qTo"
    },
    {
        "id": 171,
        "nomor_peserta": "RKD-DIS-059",
        "nama_lengkap": "NURROLLICH EL KASFY, S.Pd.",
        "instansi": "DINAS PENDIDIKAN KABUPATEN BEKASI",
        "jabatan": "PENGOLAH DATA DAN INFORMASI",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08567393756",
        "email": "nurelkasfy@gmail.com",
        "qr_code": "RKD26-RKD-DIS-059-C802F4",
        "foto_url": ""
    },
    {
        "id": 172,
        "nomor_peserta": "RKD-KMN-063",
        "nama_lengkap": "Nur Aena, S. Ag, M. Pd",
        "instansi": "Kemenag Kota Banjar",
        "jabatan": "Penata Kelola Madrasah, Pendidikan Agama dan Keagamaan",
        "kategori": "Kemenag",
        "no_hp": "081323060574",
        "email": "nurainabjr12@gmail.com",
        "qr_code": "RKD26-RKD-KMN-063-8BB0CC",
        "foto_url": "https://lh3.googleusercontent.com/d/11uf9OpGMl_Dx8hsLDGSyZkdWkIZZX0HY"
    },
    {
        "id": 173,
        "nomor_peserta": "RKD-DIS-060",
        "nama_lengkap": "hadi saputro, ST, M.Si",
        "instansi": "Dinas Pendidikan Kabupaten Bekasi",
        "jabatan": "kepala seksi GTK & PMP SD",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087879652650",
        "email": "hadyplan@gmail.com",
        "qr_code": "RKD26-RKD-DIS-060-1064D4",
        "foto_url": "https://lh3.googleusercontent.com/d/1QH-wof4Iqo0-_z9dXd6nHiC6RNOYIfa-"
    },
    {
        "id": 174,
        "nomor_peserta": "RKD-KMN-064",
        "nama_lengkap": "Yun yun Foulinda, S.H.I",
        "instansi": "Kemenag Kementerian Agama Kota Depok",
        "jabatan": "Arsiparis Ahli Pertama",
        "kategori": "Kemenag",
        "no_hp": "085723130604",
        "email": "yun.foulinda16@gmail.com",
        "qr_code": "RKD26-RKD-KMN-064-924DE5",
        "foto_url": "https://lh3.googleusercontent.com/d/16MR-YrMG8ACqxD-PNFWhLqcUkwOiomdQ"
    },
    {
        "id": 175,
        "nomor_peserta": "RKD-KMN-065",
        "nama_lengkap": "H. Sadirah, S.Pd., M.PFis",
        "instansi": "Kemenag Kementerian Agama Kabupaten Indramayu",
        "jabatan": "Pengawas Sekolah Ahli Madya",
        "kategori": "Kemenag",
        "no_hp": "089516513900",
        "email": "sadirahs2@gmail.com",
        "qr_code": "RKD26-RKD-KMN-065-1E3B82",
        "foto_url": "https://lh3.googleusercontent.com/d/1FmuXMINM-4-kSpv-l_kYUau9boSiFrWI"
    },
    {
        "id": 176,
        "nomor_peserta": "RKD-DIS-061",
        "nama_lengkap": "Mey Ratih Permatasari, SE",
        "instansi": "Dinas Pendidikan Kabupaten Cianjur",
        "jabatan": "Pengolah data dan Informasi",
        "kategori": "Dinas Pendidikan",
        "no_hp": "087714454898",
        "email": "meycummy@gmail.com",
        "qr_code": "RKD26-RKD-DIS-061-284DD4",
        "foto_url": "https://lh3.googleusercontent.com/d/1U5W--tjGXM_5-METICSEe_vrboM_kfUA"
    },
    {
        "id": 177,
        "nomor_peserta": "RKD-DIS-062",
        "nama_lengkap": "Fera Maulidya Sukarno, M.Pd.",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Subang",
        "jabatan": "Kasi Kurikulum SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082127710711",
        "email": "feramaulidya9@gmail.com",
        "qr_code": "RKD26-RKD-DIS-062-119E66",
        "foto_url": "https://lh3.googleusercontent.com/d/1Fgen5Zb9lmHKXOf0MSwiGfZEUuNqOJoZ"
    },
    {
        "id": 178,
        "nomor_peserta": "RKD-DIS-063",
        "nama_lengkap": "DADI RULANTO, S.Pd",
        "instansi": "Dinas Pendidikan Kota Sukabumi",
        "jabatan": "KEPALA BIDANG  PENDIDIKAN DASAR",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081385091998",
        "email": "DADIRULANTO@GMAIL.COM",
        "qr_code": "RKD26-RKD-DIS-063-238555",
        "foto_url": "https://lh3.googleusercontent.com/d/1RzixFIJo9PeG7QZy87-bvEPdWhvzPNka"
    },
    {
        "id": 179,
        "nomor_peserta": "RKD-DIS-064",
        "nama_lengkap": "BUDI HAERTIWAN, SE",
        "instansi": "Dinas Pendidikan Kota Sukabumi",
        "jabatan": "PELAKSANA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08562369249",
        "email": "boedyhartione@gmail.comB",
        "qr_code": "RKD26-RKD-DIS-064-D97DB1",
        "foto_url": "https://lh3.googleusercontent.com/d/1t4nzGBOSO30VaK2k0jXyH067dP--AvjE"
    },
    {
        "id": 180,
        "nomor_peserta": "RKD-DIS-065",
        "nama_lengkap": "Firdaus Ria Herlambang, S.Si., M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Bekasi",
        "jabatan": "Pengawas Ahli Muda",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081289773967",
        "email": "firdausherlambang820@dinas.belajar.id",
        "qr_code": "RKD26-RKD-DIS-065-C92FDD",
        "foto_url": "https://lh3.googleusercontent.com/d/1WhiRWmLEjUeFGFcbiuMXUHvZTQLZbPhv"
    },
    {
        "id": 181,
        "nomor_peserta": "RKD-KMN-066",
        "nama_lengkap": "IDA MARLINA, S.IP",
        "instansi": "Kemenag KABUPATEN CIAMIS",
        "jabatan": "PENATA KELOLA MADRASAH",
        "kategori": "Kemenag",
        "no_hp": "085223333571",
        "email": "idamarlina236@gmail.com",
        "qr_code": "RKD26-RKD-KMN-066-711069",
        "foto_url": "https://lh3.googleusercontent.com/d/1c4wrCea_D2vkasucVyGoi9uJUBx53Yw5"
    },
    {
        "id": 182,
        "nomor_peserta": "RKD-KMN-067",
        "nama_lengkap": "H. Ahmad Fadlali, S.Ag., MA",
        "instansi": "Kemenag Kabupaten Indramayu",
        "jabatan": "Kasi PD Pontren-Kankemenag Indramayu",
        "kategori": "Kemenag",
        "no_hp": "081320772994",
        "email": "afadlali199@gmail.com",
        "qr_code": "RKD26-RKD-KMN-067-C99B16",
        "foto_url": "https://lh3.googleusercontent.com/d/1EQHqB0Oa8G7lBAdlzqr1GMduxlvFi1or"
    },
    {
        "id": 183,
        "nomor_peserta": "RKD-ORM-019",
        "nama_lengkap": "Syabar Suwardiman, S.Sos., M.Kom",
        "instansi": "BMPS Jawa Barat",
        "jabatan": "KA. Humas BMPS",
        "kategori": "Ormit",
        "no_hp": "085603018214",
        "email": "syabarswd@gmail.com",
        "qr_code": "RKD26-RKD-ORM-019-187DD7",
        "foto_url": "https://lh3.googleusercontent.com/d/1uuusTDUK3lBiQy5_kSAR9T67JTfH8vDt"
    },
    {
        "id": 184,
        "nomor_peserta": "RKD-KMN-068",
        "nama_lengkap": "H. FAJRI ADI NUGRAHA, S.IP., M.IP.",
        "instansi": "Kemenag Kabupaten Tasikmalaya",
        "jabatan": "Kepala Seksi PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "085280744321",
        "email": "humastasik@gmail.com",
        "qr_code": "RKD26-RKD-KMN-068-EC3DC3",
        "foto_url": "https://lh3.googleusercontent.com/d/1vZKgFNAUjJJgpgG4-qINS7dALZDZZ_hD"
    },
    {
        "id": 185,
        "nomor_peserta": "RKD-DIS-066",
        "nama_lengkap": "Ipan Jenab Barus",
        "instansi": "Dinas Pendidikan Kabupaten Pangandaran",
        "jabatan": "Kepala Seksi Kurikulum dan Kesiswaan SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082115911175",
        "email": "ifan.barus@gmail.com",
        "qr_code": "RKD26-RKD-DIS-066-2F7B2B",
        "foto_url": ""
    },
    {
        "id": 186,
        "nomor_peserta": "RKD-KMN-069",
        "nama_lengkap": "AHMAD AZIZI,S.Pd.,M.Si",
        "instansi": "Kemenag Kabupaten Bogor",
        "jabatan": "Pengawas Sekolah",
        "kategori": "Kemenag",
        "no_hp": "081398457697",
        "email": "azizipengawasaahmad@gmail.com",
        "qr_code": "RKD26-RKD-KMN-069-BC7C2C",
        "foto_url": "https://lh3.googleusercontent.com/d/144PmMBz-7_GcWDFBVPMEuLFPlIHeMQVb"
    },
    {
        "id": 187,
        "nomor_peserta": "RKD-KMN-070",
        "nama_lengkap": "Eulis Kulsum Halwati,M.Pd.",
        "instansi": "Kemenag Kabupaten Bogor",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "082240547185",
        "email": "kulsumhalwati@gmail.com",
        "qr_code": "RKD26-RKD-KMN-070-E2650A",
        "foto_url": "https://lh3.googleusercontent.com/d/1W5_mrKI3q4z9U37k4A7U4tt_R57jDZDs"
    },
    {
        "id": 188,
        "nomor_peserta": "RKD-KMN-071",
        "nama_lengkap": "Kiki Zakiyah,S.Ag,M.Pd.I",
        "instansi": "Kemenag Kabupaten Bogor",
        "jabatan": "Pengawas Madrasah",
        "kategori": "Kemenag",
        "no_hp": "081313123633",
        "email": "kikizakiyah201273@gmail.com",
        "qr_code": "RKD26-RKD-KMN-071-528831",
        "foto_url": "https://lh3.googleusercontent.com/d/1MYF_-AM7CjOOZCcc3V68McwSFO6uktmX"
    },
    {
        "id": 189,
        "nomor_peserta": "RKD-KMN-072",
        "nama_lengkap": "H. MA'SUM, S.Ag, M,SI",
        "instansi": "Kemenag Kota Tasikmalaya",
        "jabatan": "PENGAWAS",
        "kategori": "Kemenag",
        "no_hp": "085352409993",
        "email": "acummasum37@gmail.com",
        "qr_code": "RKD26-RKD-KMN-072-6A5F73",
        "foto_url": "https://lh3.googleusercontent.com/d/1wKubHtPzBKHppfkI7op8KCS_1CdfR3Hu"
    },
    {
        "id": 190,
        "nomor_peserta": "RKD-DIS-067",
        "nama_lengkap": "YUDHI IMRON ROSYADI, SE., M.Pd.",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Indramayu",
        "jabatan": "KEPALA SEKSI PDPK BIDANG PAUD PNF",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081802380009",
        "email": "yudhi.rosyadi@gmail.com",
        "qr_code": "RKD26-RKD-DIS-067-843FBC",
        "foto_url": "https://lh3.googleusercontent.com/d/1rhYXuOiZH3xfjXT_UWheYsZUAeo6WJ17"
    },
    {
        "id": 191,
        "nomor_peserta": "RKD-DNS-001",
        "nama_lengkap": "ANI RUHAENI, S.Sos",
        "instansi": "Dinas Sosial Provinsi Jawa Barat",
        "jabatan": "PENGOLAH DATA DAN INFORMASI",
        "kategori": "Dinas Sosial",
        "no_hp": "082117072210",
        "email": "judashida.1979@gmail.com",
        "qr_code": "RKD26-RKD-DNS-001-BAF647",
        "foto_url": "https://lh3.googleusercontent.com/d/1wmC_PjcdLYhJBTLlM17Eg_IEw75IOYzy"
    },
    {
        "id": 192,
        "nomor_peserta": "RKD-DIS-068",
        "nama_lengkap": "WILLY SUPRIATNA, S.E.",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Subang",
        "jabatan": "Stap Pelaksana",
        "kategori": "Dinas Pendidikan",
        "no_hp": "085222137393",
        "email": "willysupriatna130687@gmail.com",
        "qr_code": "RKD26-RKD-DIS-068-D5FD0A",
        "foto_url": "https://lh3.googleusercontent.com/d/1UOaYWXnMTMk3O17HVldR4KxGj3l_2MKh"
    },
    {
        "id": 193,
        "nomor_peserta": "RKD-DIS-069",
        "nama_lengkap": "AEP IWAN, S.E.",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Subang",
        "jabatan": "Penelaah Teknis Kebijakan",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081223312172",
        "email": "aepiwan6@gmail.com",
        "qr_code": "RKD26-RKD-DIS-069-0B5140",
        "foto_url": "https://lh3.googleusercontent.com/d/1yxSAmvh_P-C4qmFTnilQNzVEA1Umu-Qz"
    },
    {
        "id": 194,
        "nomor_peserta": "RKD-DIS-070",
        "nama_lengkap": "H. Rd. Muhammad Umar Ma'ruf, S.Sos., M.Si.",
        "instansi": "Dinas Pendidikan Kabupaten Majalengka",
        "jabatan": "Kepala Dinas",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082313333505",
        "email": "rd.m.umarmaruf@gmail.com",
        "qr_code": "RKD26-RKD-DIS-070-C5B8BA",
        "foto_url": ""
    },
    {
        "id": 195,
        "nomor_peserta": "RKD-KMN-073",
        "nama_lengkap": "RIDWAN FAUZI",
        "instansi": "Kementerian Agama Kabupaten Majalengka",
        "jabatan": "Fungsional Seksi Pendidikan Madrasah",
        "kategori": "Kemenag",
        "no_hp": "085224238887",
        "email": "ziesatriani1789@gmail.com",
        "qr_code": "RKD26-RKD-KMN-073-0F1A3B",
        "foto_url": "https://lh3.googleusercontent.com/d/1TQlRrn2cSB1PDZdPuySXaOvKtRQED-T7"
    },
    {
        "id": 196,
        "nomor_peserta": "RKD-DIS-071",
        "nama_lengkap": "H. EDUARD NURPATRIA CHRISNA, S.Pd, M.Pd",
        "instansi": "Dinas Pendidikan Kota Bekasi",
        "jabatan": "Pengawas Sekolah",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081280228142",
        "email": "edupatria92@gmail.com",
        "qr_code": "RKD26-RKD-DIS-071-EE7AC4",
        "foto_url": "https://lh3.googleusercontent.com/d/1JTwamvDyThyYx5QPpH_RAKHx_QWWVXay"
    },
    {
        "id": 197,
        "nomor_peserta": "RKD-KMN-074",
        "nama_lengkap": "Zainal Abidin,S.Ag.M.M",
        "instansi": "Kementerian Agama Kota Depok",
        "jabatan": "Pengawas Madya",
        "kategori": "Kemenag",
        "no_hp": "087887994743",
        "email": "zainalabidin3951@gmail.com",
        "qr_code": "RKD26-RKD-KMN-074-EE30EE",
        "foto_url": "https://lh3.googleusercontent.com/d/1OKdZIKJtqfBY47la0BdCaIA2nqmmZjRP"
    },
    {
        "id": 198,
        "nomor_peserta": "RKD-ORM-020",
        "nama_lengkap": "Elyani Sulistialie, Dra.",
        "instansi": "IPI Jawa Barat",
        "jabatan": "Pengurus",
        "kategori": "Ormit",
        "no_hp": "081931365084",
        "email": "Ely.sulistialie27@gmail.com",
        "qr_code": "RKD26-RKD-ORM-020-C651F0",
        "foto_url": ""
    },
    {
        "id": 199,
        "nomor_peserta": "RKD-ORM-021",
        "nama_lengkap": "Anwar Sanusi, M.Pd",
        "instansi": "IGI Jabar",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "085317693048",
        "email": "anwarsanussi@gmail.com",
        "qr_code": "RKD26-RKD-ORM-021-2063DD",
        "foto_url": ""
    },
    {
        "id": 200,
        "nomor_peserta": "RKD-ORM-022",
        "nama_lengkap": "Dr. Nida'ul Hidayah, M. Si",
        "instansi": "Aisyiyah Jawa Barat",
        "jabatan": "Ketua Majelis Paud Dasmen",
        "kategori": "Ormit",
        "no_hp": "08172300290",
        "email": "nidaul@upi.edu",
        "qr_code": "RKD26-RKD-ORM-022-1CC588",
        "foto_url": "https://lh3.googleusercontent.com/d/1iuw9a1agCmNU-EqZp1w2xQke3j0veYL2"
    },
    {
        "id": 201,
        "nomor_peserta": "RKD-DIS-072",
        "nama_lengkap": "Dimas RAN, S.Kom",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Kuningan",
        "jabatan": "Staf Pelaksana Bidang PAUD DIKMAS",
        "kategori": "Dinas Pendidikan",
        "no_hp": "08976627911",
        "email": "dimas.kng1@gmail.com",
        "qr_code": "RKD26-RKD-DIS-072-32AEA1",
        "foto_url": "https://lh3.googleusercontent.com/d/1AGtIdBH1ycBmatF1JKO3cU-eyl6fIIQz"
    },
    {
        "id": 202,
        "nomor_peserta": "RKD-DIS-073",
        "nama_lengkap": "ERIS RISMAYANA, ST, MM",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Kuningan",
        "jabatan": "KEPALA SEKSI SARANA PRASARANA PAUD DIKMAS",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081947000237",
        "email": "erisrismayana@gmail.com",
        "qr_code": "RKD26-RKD-DIS-073-F88C6C",
        "foto_url": "https://lh3.googleusercontent.com/d/1Rf6pFMnv5Ac72miAxRMYph52JGydoOVr"
    },
    {
        "id": 203,
        "nomor_peserta": "RKD-DIS-074",
        "nama_lengkap": "DICKY MAHARDIKA, SE, M.Si",
        "instansi": "Dinas Pendidikan dan Kebudayaan Kabupaten Kuningan",
        "jabatan": "KEPALA BIDANG PEMBINAAN PAUD DIKMAS",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082216064646",
        "email": "dickymhrdk@gmail.com",
        "qr_code": "RKD26-RKD-DIS-074-1F669B",
        "foto_url": "https://lh3.googleusercontent.com/d/10DUrQdzkE5wShmYuAgwwrTg0E68QuM4t"
    },
    {
        "id": 204,
        "nomor_peserta": "RKD-ORM-023",
        "nama_lengkap": "Jajang Supriatna, Drs",
        "instansi": "DPD HIPKI Jawa Barat",
        "jabatan": "Ketua",
        "kategori": "Ormit",
        "no_hp": "081322997809",
        "email": "jsupriatna209a@gmail.com",
        "qr_code": "RKD26-RKD-ORM-023-4191B6",
        "foto_url": "https://lh3.googleusercontent.com/d/1JaKa-qLhy7ME7OXAngJSC7J0TlYed1gD"
    },
    {
        "id": 205,
        "nomor_peserta": "RKD-ORM-024",
        "nama_lengkap": "Usup, S.Pd.I., M.Pd.",
        "instansi": "KKRA Jawa Barat",
        "jabatan": "Wakil ketua II",
        "kategori": "Ormit",
        "no_hp": "087870804233",
        "email": "usupibnu1000@gmail.com",
        "qr_code": "RKD26-RKD-ORM-024-280F9C",
        "foto_url": "https://lh3.googleusercontent.com/d/1Wtk-AYfXmM2hC6_R6lR5ucncDOxP5DIt"
    },
    {
        "id": 206,
        "nomor_peserta": "RKD-KMN-075",
        "nama_lengkap": "MOCHAMAD RIFANI, SE",
        "instansi": "Kemenag Kota Bekasi",
        "jabatan": "PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI",
        "kategori": "Kemenag",
        "no_hp": "085773644233",
        "email": "ikkirifani84@gmail.com",
        "qr_code": "RKD26-RKD-KMN-075-85ED2F",
        "foto_url": ""
    },
    {
        "id": 207,
        "nomor_peserta": "RKD-KMN-076",
        "nama_lengkap": "DWI NUGROHO MUGI HIDAYANTO,SE",
        "instansi": "Kemenag Kota Bekasi",
        "jabatan": "PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI",
        "kategori": "Kemenag",
        "no_hp": "081227673418",
        "email": "mugihidayanto@gmail.com",
        "qr_code": "RKD26-RKD-KMN-076-15EA6C",
        "foto_url": ""
    },
    {
        "id": 208,
        "nomor_peserta": "RKD-DIS-075",
        "nama_lengkap": "Lilis Sumarni, S.Pd, M.Pd",
        "instansi": "Dinas Pendidikan Kab. Bandung Barat",
        "jabatan": "Pengawas Sekolah",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082119067307",
        "email": "liesum67@gmail.com",
        "qr_code": "RKD26-RKD-DIS-075-2DFF1B",
        "foto_url": "https://lh3.googleusercontent.com/d/1mBkyYo0zNg0beYg7A0KPl6iqXl_8tKNo"
    },
    {
        "id": 209,
        "nomor_peserta": "RKD-BLI-003",
        "nama_lengkap": "Dr. Yanto Permana, M.Pd",
        "instansi": "BBPPMPV BMTI",
        "jabatan": "PTP Ahli Madya",
        "kategori": "BBPMP / BBGTK",
        "no_hp": "082119007808",
        "email": "yantopermana@gmail.com",
        "qr_code": "RKD26-RKD-BLI-003-F83ECE",
        "foto_url": "https://lh3.googleusercontent.com/d/1_TkLQjbFd2ebFeSbBL3_vqSBi15ICP5T"
    },
    {
        "id": 210,
        "nomor_peserta": "RKD-DIS-076",
        "nama_lengkap": "NUNUNG NURJAMILAH, S.Pd.SD",
        "instansi": "Dinas Pendidikan Kabupaten Ciamis",
        "jabatan": "PENILIK AHLI MUDA",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082131056998",
        "email": "Nunungnurjamilah555@gmail.com",
        "qr_code": "RKD26-RKD-DIS-076-D9C88D",
        "foto_url": "https://lh3.googleusercontent.com/d/1RELpbHxB-Hlco_MSZv28C5UU4FoGdRZE"
    },
    {
        "id": 211,
        "nomor_peserta": "RKD-KMN-077",
        "nama_lengkap": "H. Arief Rahman Ramdhani, S.Pd.I.,MM.",
        "instansi": "Kanwil Kemenag Prov. Jabar",
        "jabatan": "Pegawai Bidang PD Pontren",
        "kategori": "Kemenag",
        "no_hp": "081221595515",
        "email": "ariefrahmanramdhani@gmail.com",
        "qr_code": "RKD26-RKD-KMN-077-06533E",
        "foto_url": "https://lh3.googleusercontent.com/d/1Y8SV_EfD9z7eKYOnxPN4R0Tt5ft8bg2I"
    },
    {
        "id": 212,
        "nomor_peserta": "RKD-ORM-025",
        "nama_lengkap": "Andy Novendy, S.Kom., C.Pst.",
        "instansi": "Forum PLKP Jawa Barat",
        "jabatan": "Wakil Ketua",
        "kategori": "Ormit",
        "no_hp": "081322131311",
        "email": "andreanovender@gmail.com",
        "qr_code": "RKD26-RKD-ORM-025-4EB3B6",
        "foto_url": "https://lh3.googleusercontent.com/d/1_BsNdWa3jSc3p2-iaMEgvy143xqlWg1c"
    },
    {
        "id": 213,
        "nomor_peserta": "RKD-DIS-077",
        "nama_lengkap": "Dr. Caswita, S.Pd.I, MA.Pd",
        "instansi": "Dinas Pendidikan Kota Tasikmalaya",
        "jabatan": "Kasi Kesiswaan dan Kelembagaan Bidang SMP",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082118937716",
        "email": "caswitamaulana@gmail.com",
        "qr_code": "RKD26-RKD-DIS-077-E6FC58",
        "foto_url": "https://lh3.googleusercontent.com/d/1oQ3N2ZP8ijn8_lJHlmvfWJIxVnWl7bqW"
    },
    {
        "id": 214,
        "nomor_peserta": "RKD-DIS-078",
        "nama_lengkap": "Nova Sariwati, S.PdI.,M.Si",
        "instansi": "Dinas Pendidikan Kota Tasikmalaya",
        "jabatan": "PENGOLAH DATA DAN INFORMASI",
        "kategori": "Dinas Pendidikan",
        "no_hp": "082111906664",
        "email": "nova.sariwati@gmail.com",
        "qr_code": "RKD26-RKD-DIS-078-3804ED",
        "foto_url": "https://lh3.googleusercontent.com/d/1_uT8Uj4O7Qf2p3mM7aWpKJ2TAXcJtTLD"
    },
    {
        "id": 215,
        "nomor_peserta": "RKD-DIS-079",
        "nama_lengkap": "Lilis Irianti, S.Pd., M.A.",
        "instansi": "Dinas Pendidikan Kab. Ciamis",
        "jabatan": "Pengawas Sekolah (PIC Akreditasi)",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081323816511",
        "email": "iriantililis@gmail.com",
        "qr_code": "RKD26-RKD-DIS-079-102A6B",
        "foto_url": "https://lh3.googleusercontent.com/d/1DmfpDq_gdYAC_Z43sgCCrGxcStmrcWOi"
    },
    {
        "id": 216,
        "nomor_peserta": "RKD-DIS-080",
        "nama_lengkap": "Drs.H.Iwan Hermawan,MMPd.",
        "instansi": "Dinas Pendidikan Kabupaten Bandung Barat",
        "jabatan": "Ketua MKKS SMP/ Pengawas Sekolah",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081910370210",
        "email": "iwan.hermawan@dikbud.belajar.id",
        "qr_code": "RKD26-RKD-DIS-080-C1AFE0",
        "foto_url": "https://lh3.googleusercontent.com/d/1O3DxOKtrCGV0K-hD_6-GbL-w4FexxOxr"
    },
    {
        "id": 217,
        "nomor_peserta": "RKD-BLI-004",
        "nama_lengkap": "Dadang Supriatna, S.Pd, M.Ed",
        "instansi": "BBGTK Jabar",
        "jabatan": "Widyaiswara Ahli Madya",
        "kategori": "BBPMP / BBGTK",
        "no_hp": "08122438846",
        "email": "dadangsupri79@gmail.com",
        "qr_code": "RKD26-RKD-BLI-004-86A712",
        "foto_url": "https://lh3.googleusercontent.com/d/1S2jt223YKBparfnx5e-Kaq8XHZeg1YdQ"
    },
    {
        "id": 218,
        "nomor_peserta": "RKD-DIS-081",
        "nama_lengkap": "Asep Wildan Solihin, S.Pd., M.Pd.",
        "instansi": "Dinas Pendidikan Kabupaten Majalengka",
        "jabatan": "Pengawas Sekolah",
        "kategori": "Dinas Pendidikan",
        "no_hp": "081214907346",
        "email": "pratamanev@gmail.com",
        "qr_code": "RKD26-RKD-DIS-081-0408DC",
        "foto_url": "https://lh3.googleusercontent.com/d/1urohUigP81WL6_6XtBMk7BDi7Yajbb9s"
    }
]

# In-memory storage for serverless runtime
ATTENDANCE_CACHE = []

class handler(BaseHTTPRequestHandler):
    def send_json(self, data, status_code=200):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if path == "/api/status":
            self.send_json({
                "status": "ok",
                "app": "RAKORDA II JABAR 2026 - Vercel Cloud",
                "dates": "6, 7, 8 Desember 2026",
                "subtitle": "BAN-PDM PROVINSI JAWA BARAT",
                "timestamp": datetime.now().isoformat()
            })

        elif path in ("/api/template/excel", "/api/template/csv"):
            csv_content = "\uFEFFNama Lengkap,Asal Instansi / Lembaga,Jabatan,Kategori Peserta,Nomor WhatsApp / HP,Email Aktif,Upload Pas Foto Formal,No. Rekening,Bank Rekening,NPWP\n"
            csv_content += "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.,BAN-PDM Provinsi Jawa Barat,Ketua/Anggota,Anggota BAN-PDM,081234567890,tata@banpdm-jabar.or.id,,1234567890,BJB,12.345.678.9-012.000\n"
            csv_content += "Dr. Sandra Taufik Hidayat, M.Ag.,BAN-PDM Provinsi Jawa Barat,Sekretaris/Anggota,Anggota BAN-PDM,081234567891,sandra@banpdm-jabar.or.id,,1234567891,BJB,12.345.678.9-012.001\n"
            csv_content += "Drs. H. Ahmad Fauzi, M.M.,Dinas Pendidikan Kab. Bandung,Pengawas Sekolah,Peserta Daerah,081234567892,ahmad@bandungkab.go.id,,1234567892,BJB,12.345.678.9-012.002\n"
            body = csv_content.encode('utf-8')
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", "attachment; filename=\"TEMPLATE_IMPORT_PESERTA_RAKORDA_2026.csv\"")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)

        elif path == "/api/settings":
            self.send_json({
                "cert_min_days": "2",
                "app_title": "RAKORDA II JABAR 2026",
                "app_subtitle": "BAN-PDM PROVINSI JAWA BARAT",
                "event_theme": "Memperkuat SIGAP Jabar (Bersinergi, Gerak adaptif, Akuntable dan Profesional) guna menjaga Mutu Pendidikan di Provinsi Jawa Barat",
                "event_dates_str": "6, 7, dan 8 Desember 2026",
                "event_dates": "[\"2026-12-06\", \"2026-12-07\", \"2026-12-08\"]",
                "event_location": "HARRIS Hotel & Conventions Festival Citylink, Bandung",
                "cert_number_prefix": "821.1/BAN-PDM-JBR/RKD-II/XII/2026",
                "cert_min_sessions": "4",
                "signer1_title": "Ketua BAN-PDM Provinsi Jawa Barat",
                "signer1_name": "Tata Sumitra Wirasasmita, S.Sgt., M.Mgt.",
                "signer1_nip": "",
                "signer2_title": "Ketua Pelaksana RAKORDA II BAN PDM Prov. Jawa Barat 2026",
                "signer2_name": "Dr. Sandra Taufik Hidayat, M.Ag.",
                "signer2_nip": ""
            })

        elif path == "/api/participants":
            kategori = query.get("kategori", [""])[0].strip()
            search = query.get("search", [""])[0].strip().lower()
            res = []
            for p in DEFAULT_PARTICIPANTS:
                if kategori and p.get("kategori") != kategori:
                    continue
                if search and search not in p.get("nama_lengkap", "").lower() and search not in p.get("nomor_peserta", "").lower():
                    continue
                res.append(p)
            self.send_json({"total": len(res), "participants": res})

        elif path == "/api/stats":
            session_counts = {
                s_id: len([a for a in ATTENDANCE_CACHE if a.get("session_id") == s_id])
                for s_id in SESSION_DICT.keys()
            }
            total_attendees = len(set([a.get("participant_id") for a in ATTENDANCE_CACHE]))
            hadir_lengkap = len([p for p in DEFAULT_PARTICIPANTS if len(set([a.get("session_id") for a in ATTENDANCE_CACHE if a.get("participant_id") == p["id"]])) == len(SESSION_DICT)])

            self.send_json({
                "total_peserta": len(DEFAULT_PARTICIPANTS),
                "total_registrasi": len(DEFAULT_PARTICIPANTS),
                "session_counts": session_counts,
                "h1_reg": session_counts.get("H1_REG", 0),
                "h1_s1": session_counts.get("H1_S1", 0),
                "h1_s2": session_counts.get("H1_S2", 0),
                "h2_s1": session_counts.get("H2_S1", 0),
                "h2_s2": session_counts.get("H2_S2", 0),
                "h2_s3": session_counts.get("H2_S3", 0),
                "h2_s4": session_counts.get("H2_S4", 0),
                "hadir_lengkap": hadir_lengkap,
                "tidak_hadir": len(DEFAULT_PARTICIPANTS) - total_attendees,
                "recent_scans": ATTENDANCE_CACHE[-10:][::-1]
            })

        elif path == "/api/attendance/report":
            report = []
            for idx, p in enumerate(DEFAULT_PARTICIPANTS, 1):
                p_att = [a for a in ATTENDANCE_CACHE if a.get("participant_id") == p["id"]]
                tot = len(set([a["session_id"] for a in p_att]))
                row = dict(p)
                row["no"] = idx
                row["total_sesi"] = tot
                row["status"] = "LENGKAP 7 SESI" if tot == 7 else (f"HADIR ({tot}/7)" if tot > 0 else "TIDAK HADIR")
                for s_id in SESSION_DICT.keys():
                    match = [a for a in p_att if a["session_id"] == s_id]
                    row[s_id.lower()] = match[0]["scanned_at"] if match else None
                report.append(row)
            self.send_json({"report": report})

        else:
            self.send_json({"error": "Endpoint not found"}, status_code=404)

    def do_POST(self):
        global ATTENDANCE_CACHE
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        length = int(self.headers.get('content-length', 0))
        body = json.loads(self.rfile.read(length).decode('utf-8')) if length > 0 else {}

        if path == "/api/attendance/scan":
            qr_code = body.get("qr_code", "").strip()
            session_id = body.get("session_id", "H1_REG").strip()
            scanned_by = body.get("scanned_by", "Petugas").strip()

            participant = None
            for p in DEFAULT_PARTICIPANTS:
                if p["qr_code"].upper() == qr_code.upper() or p["nomor_peserta"].upper() == qr_code.upper() or p["nomor_peserta"].upper() in qr_code.upper():
                    participant = p
                    break

            if not participant:
                self.send_json({"status": "NOT_FOUND", "message": f"QR Code '{qr_code}' tidak terdaftar!"})
                return

            # Check already scanned
            already = [a for a in ATTENDANCE_CACHE if a.get("participant_id") == participant["id"] and a.get("session_id") == session_id]
            if already:
                self.send_json({
                    "status": "ALREADY_SCANNED",
                    "message": f"{participant['nama_lengkap']} sudah presensi sesi ini pada {already[0]['scanned_at']}.",
                    "scanned_at": already[0]["scanned_at"],
                    "session_name": SESSION_DICT.get(session_id, {}).get("title", session_id),
                    "participant": participant
                })
                return

            scan_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            record = {
                "participant_id": participant["id"],
                "session_id": session_id,
                "session_name": SESSION_DICT.get(session_id, {}).get("title", session_id),
                "event_date": SESSION_DICT.get(session_id, {}).get("date", "2026-12-06"),
                "scanned_at": scan_time,
                "scanned_by": scanned_by,
                "participant": participant
            }
            ATTENDANCE_CACHE.append(record)

            self.send_json({
                "status": "SUCCESS",
                "message": f"Presensi berhasil! {participant['nama_lengkap']} tercatat hadir.",
                "scanned_at": scan_time,
                "session_name": record["session_name"],
                "participant": participant
            })

        elif path == "/api/attendance/reset":
            session_id = body.get("session_id", "ALL").strip()
            participant_id = body.get("participant_id")

            if participant_id:
                if session_id and session_id != "ALL":
                    ATTENDANCE_CACHE = [a for a in ATTENDANCE_CACHE if not (a.get("participant_id") == participant_id and a.get("session_id") == session_id)]
                else:
                    ATTENDANCE_CACHE = [a for a in ATTENDANCE_CACHE if a.get("participant_id") != participant_id]
                msg = "Presensi peserta berhasil dihapus."
            elif session_id == "ALL":
                deleted_count = len(ATTENDANCE_CACHE)
                ATTENDANCE_CACHE = []
                msg = f"Seluruh data presensi ({deleted_count} rekaman) berhasil dihapus."
            else:
                before = len(ATTENDANCE_CACHE)
                ATTENDANCE_CACHE = [a for a in ATTENDANCE_CACHE if a.get("session_id") != session_id]
                deleted_count = before - len(ATTENDANCE_CACHE)
                session_title = SESSION_DICT.get(session_id, {}).get("title", session_id)
                msg = f"Data presensi untuk {session_title} ({deleted_count} rekaman) berhasil dihapus."

            self.send_json({"success": True, "message": msg})

        elif path == "/api/attendance/manual":
            participant_id = body.get("participant_id")
            session_id = body.get("session_id", "H1_REG")
            action = body.get("action", "toggle")
            scanned_by = body.get("scanned_by", "Admin Manual")

            existing = [a for a in ATTENDANCE_CACHE if a.get("participant_id") == participant_id and a.get("session_id") == session_id]

            if existing and action in ["toggle", "remove"]:
                ATTENDANCE_CACHE = [a for a in ATTENDANCE_CACHE if not (a.get("participant_id") == participant_id and a.get("session_id") == session_id)]
                self.send_json({"success": True, "action": "removed", "message": "Presensi berhasil dihapus"})
            elif not existing and action in ["toggle", "add"]:
                participant = next((p for p in DEFAULT_PARTICIPANTS if p["id"] == participant_id), None)
                now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                session_name = SESSION_DICT.get(session_id, {}).get("title", session_id)
                ATTENDANCE_CACHE.append({
                    "participant_id": participant_id,
                    "session_id": session_id,
                    "session_name": session_name,
                    "event_date": SESSION_DICT.get(session_id, {}).get("date", "2026-12-06"),
                    "scanned_at": now_str,
                    "scanned_by": scanned_by,
                    "participant": participant
                })
                self.send_json({"success": True, "action": "added", "message": f"Presensi {session_name} berhasil dicatat"})
            else:
                self.send_json({"success": True, "message": "No change"})

        else:
            self.send_json({"error": "Endpoint not found"}, status_code=404)
