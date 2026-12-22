/*******************************************************
 * BINTANG MUDA ACADEMY BALI — Backend Google Sheets + Drive
 * (VERSI STANDALONE — tidak perlu menu Ekstensi di spreadsheet)
 *
 * Tempel di https://script.google.com → New project →
 * Deploy → Web app → Execute as: Me → Who has access: Anyone
 *******************************************************/

// ⚙️ KUNCI RAHASIA — HARUS sama dengan ADMIN_KEY di js/config.js
const ADMIN_KEY = 'bma-2026-x7k9m2';

// ID spreadsheet tujuan (dari URL: docs.google.com/spreadsheets/d/<ID>/edit)
const SPREADSHEET_ID = '17OUE5Y5qCOTxkhbR7zsSMdWUhnmhYrptmczAwxm6nXI';

const SHEET_NAME = 'Pendaftar kelas';
const DRIVE_FOLDER = 'BMA Bali — Bukti Transfer';

const HEADERS = [
  'Waktu', 'Nama Lengkap', 'Nama Panggilan', 'Tempat Lahir', 'Tanggal Lahir',
  'Gender', 'Alamat', 'NISN', 'NIK', 'No. WhatsApp', 'Email',
  'Nama Ayah', 'Pekerjaan Ayah', 'WA Ayah', 'Nama Ibu', 'Pekerjaan Ibu', 'WA Ibu',
  'Size Jersey', 'Kode Promo', 'Bukti Transfer',
];

/* ---------- Router ---------- */
function doGet(e) {
  e = e || {};
  return handle({ action: e.parameter.action || '', key: e.parameter.key || '', id: e.parameter.id || '' });
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (_) {
    body = {};
  }
  return handle(body);
}

function handle(req) {
  const out = (json) =>
    ContentService.createTextOutput(JSON.stringify(json)).setMimeType(ContentService.MimeType.JSON);

  if (req.key !== ADMIN_KEY) return out({ ok: false, error: 'Kunci admin salah.' });

  const lock = LockService.getScriptLock();
  try {
    if (req.action === 'list') {
      return out({ ok: true, data: readRows() });
    }

    if (req.action === 'create') {
      lock.waitLock(20000); // hindari tabrakan saat banyak pendaftar bersamaan
      const d = req.data || {};
      if (!d.nama || !d.wa) return out({ ok: false, error: 'Nama dan No. WhatsApp wajib diisi.' });

      const fileUrl = saveFile(d.file);

      getSheet().appendRow([
        new Date().toISOString(),
        d.nama || '',
        d.panggilan || '',
        d.tempatLahir || '',
        d.tanggalLahir || '',
        d.gender || '',
        d.alamat || '',
        d.nisn || '',
        d.nik || '',
        d.wa || '',
        d.email || '',
        d.ayah || '',
        d.kerjaAyah || '',
        d.waAyah || '',
        d.ibu || '',
        d.kerjaIbu || '',
        d.waIbu || '',
        d.jersey || '',
        d.promo || '',
        fileUrl,
      ]);
      return out({ ok: true });
    }

    if (req.action === 'delete') {
      lock.waitLock(10000);
      const sheet = getSheet();
      const values = sheet.getDataRange().getValues();
      const id = String(req.id || '');
      for (let i = values.length - 1; i >= 1; i--) {
        if (String(values[i][0]) === id) {
          sheet.deleteRow(i + 1);
          return out({ ok: true });
        }
      }
      return out({ ok: false, error: 'Data tidak ditemukan.' });
    }

    return out({ ok: false, error: 'Aksi tidak dikenal.' });
  } catch (err) {
    return out({ ok: false, error: String((err && err.message) || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- Simpan file bukti transfer ke Google Drive ---------- */
function saveFile(file) {
  if (!file || !file.data) return '';
  try {
    const folder = getFolder();
    const bytes = Utilities.base64Decode(file.data);
    const safeName = (file.name || 'bukti-transfer')
      .replace(/[\\/:*?"<>|]/g, '-')
      .slice(0, 120);
    const blob = Utilities.newBlob(bytes, file.mime || 'application/octet-stream', safeName);
    const created = folder.createFile(blob);
    // Bisa dibuka lewat link oleh admin (tidak publik untuk diubah)
    created.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return created.getUrl();
  } catch (err) {
    // Jangan gagalkan pendaftaran hanya karena file bermasalah
    return 'GAGAL SIMPAN FILE: ' + String((err && err.message) || err);
  }
}

function getFolder() {
  const it = DriveApp.getFoldersByName(DRIVE_FOLDER);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(DRIVE_FOLDER);
}

/* ---------- Helper spreadsheet ---------- */
function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function readRows() {
  const values = getSheet().getDataRange().getValues();
  return values
    .slice(1)
    .filter((r) => r[1]) // baris tanpa nama diabaikan
    .map((r) => ({
      waktu: toIso(r[0]),
      nama: String(r[1]),
      panggilan: String(r[2]),
      tempatLahir: String(r[3]),
      tanggalLahir: String(r[4]),
      gender: String(r[5]),
      alamat: String(r[6]),
      nisn: String(r[7]),
      nik: String(r[8]),
      wa: String(r[9]),
      email: String(r[10]),
      ayah: String(r[11]),
      kerjaAyah: String(r[12]),
      waAyah: String(r[13]),
      ibu: String(r[14]),
      kerjaIbu: String(r[15]),
      waIbu: String(r[16]),
      jersey: String(r[17]),
      promo: String(r[18] || ''),
      buktiTransfer: String(r[19] || ''),
    }));
}

function toIso(v) {
  if (v instanceof Date) return v.toISOString();
  return String(v || '');
}
