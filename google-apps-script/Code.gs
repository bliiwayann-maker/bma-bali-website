/*******************************************************
 * BINTANG MUDA ACADEMY BALI — Backend Google Sheets
 *
 * Script ini dipasang di Google Apps Script (terikat ke
 * sebuah Google Spreadsheet) dan berfungsi sebagai API
 * untuk menyimpan & membaca data pendaftar seleksi.
 *
 * Cara pemasangan: lihat SETUP-DATABASE.md
 *******************************************************/

// ⚙️ KUNCI RAHASIA — GANTI sebelum deploy!
// Harus sama persis dengan ADMIN_KEY di js/config.js
const ADMIN_KEY = 'GANTI-DENGAN-KUNCI-RAHASIA-ANDA';

const SHEET_NAME = 'Pendaftar';
const HEADERS = ['Waktu', 'Nama', 'TTL', 'Usia', 'Posisi', 'Program', 'Orang Tua', 'WhatsApp', 'Alamat'];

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

  // Autentikasi sederhana: semua request wajib membawa kunci admin
  if (req.key !== ADMIN_KEY) return out({ ok: false, error: 'Kunci admin salah.' });

  const lock = LockService.getScriptLock();
  try {
    if (req.action === 'list') {
      return out({ ok: true, data: readRows() });
    }

    if (req.action === 'create') {
      lock.waitLock(10000); // hindari tabrakan saat banyak pendaftar bersamaan
      const d = req.data || {};
      if (!d.nama || !d.wa) return out({ ok: false, error: 'Nama dan No. WhatsApp wajib diisi.' });
      getSheet().appendRow([
        new Date().toISOString(),
        d.nama || '',
        d.ttl || '',
        d.usia || '',
        d.posisi || '',
        d.program || '',
        d.ortu || '',
        d.wa || '',
        d.alamat || '',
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

/* ---------- Helper spreadsheet ---------- */
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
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
      ttl: String(r[2]),
      usia: String(r[3]),
      posisi: String(r[4]),
      program: String(r[5]),
      ortu: String(r[6]),
      wa: String(r[7]),
      alamat: String(r[8]),
    }));
}

function toIso(v) {
  if (v instanceof Date) return v.toISOString();
  return String(v || '');
}
