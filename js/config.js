/* ============================================================
   KONFIGURASI — koneksi backend Google Sheets
   Isi API_URL setelah deploy Apps Script (lihat SETUP-DATABASE.md)
   ============================================================ */
const BMA_CONFIG = {
  // ===== Google Form (backend utama) =====
  // Data form website dikirim langsung ke Google Form ini.
  GOOGLE_FORM: {
    // URL action = link viewform diganti .../formResponse
    ACTION:
      "https://docs.google.com/forms/d/e/1FAIpQLSfzaDU9n3Du1nJznwNe9Zik6AbyjUaLzTkkmsR-DP2YTb0yvw/formResponse",
    // Pemetaan field website -> entry ID Google Form
    ENTRIES: {
      nama: "entry.1781842685",        // NAMA LENGKAP
      panggilan: "entry.631148151",    // NAMA PANGGILAN
      tempatLahir: "entry.1268522484", // TEMPAT LAHIR
      tanggalLahir: "entry.2063431990",// TANGGAL LAHIR
      gender: "entry.1188144003",      // GENDER (radio)
      alamat: "entry.17615050",        // ALAMAT
      nisn: "entry.779373670",         // NISN
      nik: "entry.1920984575",         // NIK
      wa: "entry.1140757116",          // NO WA
      email: "entry.1198533923",       // EMAIL
      ayah: "entry.1197622140",        // NAMA AYAH
      kerjaAyah: "entry.1978868727",   // PEKERJAAN AYAH
      waAyah: "entry.897343503",       // NO WA AYAH
      ibu: "entry.1658926795",         // NAMA IBU
      kerjaIbu: "entry.1805812358",    // PEKERJAAN IBU
      waIbu: "entry.1910165946",       // NO WA IBU
      jersey: "entry.984722254",       // SIZE JERSEY (radio)
    },
  },

  // Link grup WhatsApp BMA (tampil setelah pendaftaran berhasil)
  WA_GROUP: "https://chat.whatsapp.com/LdnlYCJU4eeFRnOnZXfRaP?mode=gi_t",

  // ===== Backend Google Sheets + Drive (Apps Script) =====
  // Jalur utama: data pendaftar + file bukti transfer masuk ke
  // Google Sheets & Google Drive. Isi dengan URL /exec hasil deploy
  // (lihat SETUP-DATABASE.md). Selama kosong, website memakai
  // Google Form / mode demo sebagai cadangan.
  API_URL: "",

  // Kunci admin — HARUS sama dengan ADMIN_KEY di google-apps-script/Code.gs
  ADMIN_KEY: "bma-2026-x7k9m2",

  // Nomor WhatsApp admin untuk tombol konfirmasi (format internasional tanpa +)
  // Contoh: "6281234567890". Kosongkan ("") untuk menyembunyikan tombol WhatsApp.
  ADMIN_WA: "",
};
