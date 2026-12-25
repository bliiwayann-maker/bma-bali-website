/* ============================================================
   KONFIGURASI — koneksi backend Google Sheets
   Isi API_URL setelah deploy Apps Script (lihat SETUP-DATABASE.md)
   ============================================================ */
const BMA_CONFIG = {
  // ===== Google Form (NONAKTIF) =====
  // Form Google sekarang terkunci login (ada upload file) sehingga tidak
  // bisa menerima kiriman otomatis dari website. Biarkan kosong.
  GOOGLE_FORM: {
    ACTION: "",
    ENTRIES: {},
  },

  // Link grup WhatsApp BMA (tampil setelah pendaftaran berhasil)
  WA_GROUP: "https://chat.whatsapp.com/LdnlYCJU4eeFRnOnZXfRaP?mode=gi_t",

  // ===== Backend Google Sheets + Drive (Apps Script) =====
  // Jalur utama: data pendaftar + file bukti transfer masuk ke
  // Google Sheets & Google Drive. Isi dengan URL /exec hasil deploy
  // (lihat SETUP-DATABASE.md). Selama kosong, form belum bisa mengirim data.
  API_URL:
    "https://script.google.com/macros/s/AKfycbzng5ChAl43zvOygOyFV6KlTjv-AzGdFKmQXdy7nRSbUAp9vtV31kyA6ljohu_MHo5a/exec",

  // Kunci admin — HARUS sama dengan ADMIN_KEY di google-apps-script/Code.gs
  ADMIN_KEY: "bma-2026-x7k9m2",

  // Nomor WhatsApp admin untuk tombol konfirmasi (format internasional tanpa +)
  // Contoh: "6281234567890". Kosongkan ("") untuk menyembunyikan tombol WhatsApp.
  ADMIN_WA: "",

  // Tombol WhatsApp mengambang di kanan bawah
  // Format internasional tanpa + (contoh: "6289528754141")
  WA_CONTACT: "6289528754141",
  WA_CONTACT_MESSAGE: "Halo Admin BMA Bali, saya ingin bertanya tentang pendaftaran.",
};
