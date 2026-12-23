/* ============================================================
   ADMIN — Login & Dashboard logic
   Sumber data: Google Sheets (via Apps Script) jika BMA_CONFIG.API_URL
   diisi; jika kosong, fallback ke localStorage (mode demo).
   NOTE: Autentikasi di sisi klien bersifat dasar (bukan keamanan
   server). Untuk data sensitif, gunakan backend + auth sungguhan.
   ============================================================ */

// Catatan: Kredensial admin lokal (mode demo) — GANTI sebelum dipakai sungguhan!
const ADMIN_USER = "admin";
const ADMIN_PASS = "bma2026";

const loginView = document.getElementById("loginView");
const dashView = document.getElementById("dashView");
const loginForm = document.getElementById("loginForm");
const loginStatus = document.getElementById("loginStatus");
const tableBody = document.getElementById("tableBody");
const emptyNote = document.getElementById("emptyNote");
const searchInput = document.getElementById("search");
const dashNote = document.getElementById("dashNote");

/* ---------- Sesi ---------- */
function isLoggedIn() {
  return sessionStorage.getItem("bma_admin") === "true";
}

function showView() {
  loginView.classList.toggle("hidden", isLoggedIn());
  dashView.classList.toggle("hidden", !isLoggedIn());
  if (isLoggedIn()) refresh();
}

/* ---------- Login ---------- */
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    sessionStorage.setItem("bma_admin", "true");
    loginStatus.textContent = "";
    showView();
  } else {
    loginStatus.textContent = "Username atau password salah.";
    loginStatus.className = "form-status err";
  }
});

/* ---------- Logout ---------- */
document.getElementById("btnLogout").addEventListener("click", () => {
  sessionStorage.removeItem("bma_admin");
  showView();
});

/* ---------- Data pendaftar ---------- */
let cache = []; // hasil fetch terakhir dari server / localStorage

async function loadData() {
  if (BMA_CONFIG.API_URL) {
    try {
      const res = await fetch(
        `${BMA_CONFIG.API_URL}?action=list&key=${encodeURIComponent(BMA_CONFIG.ADMIN_KEY)}`
      );
      const json = await res.json();
      if (json.ok) {
        cache = json.data;
        return null; // sukses
      }
      return json.error || "Server menolak permintaan.";
    } catch (_) {
      return "Tidak dapat terhubung ke server. Periksa koneksi atau API_URL di js/config.js.";
    }
  }
  // Mode demo: baca localStorage
  try {
    cache = JSON.parse(localStorage.getItem("bma_pendaftar") || "[]");
  } catch (_) {
    cache = [];
  }
  return null;
}

async function refresh() {
  tableBody.innerHTML = "";
  emptyNote.classList.add("hidden");
  dashNote.textContent = "Memuat data…";
  const err = await loadData();
  if (err) {
    dashNote.innerHTML = '<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>' + escapeHtml(err);
    dashNote.className = "dash-note err";
  } else {
    dashNote.textContent = BMA_CONFIG.API_URL
      ? "Terhubung: Google Sheets"
      : "Mode demo: data lokal browser";
    dashNote.className = "dash-note";
  }
  renderTable();
}

/* ---------- Tabel ---------- */
function renderTable() {
  const q = searchInput.value.trim().toLowerCase();

  const filtered = cache.filter((d) =>
    !q ||
    [d.nama, d.panggilan, d.ayah, d.ibu, d.wa, d.email, d.alamat].some((v) =>
      (v || "").toLowerCase().includes(q)
    )
  );

  // Statistik
  document.getElementById("statTotal").textContent = cache.length;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startWeek = startToday - 6 * 86400000;
  document.getElementById("statToday").textContent = cache.filter(
    (d) => new Date(d.waktu).getTime() >= startToday
  ).length;
  document.getElementById("statWeek").textContent = cache.filter(
    (d) => new Date(d.waktu).getTime() >= startWeek
  ).length;

  // Baris tabel
  tableBody.innerHTML = filtered
    .map(
      (d, i) => `
      <tr>
        <td class="num">${i + 1}</td>
        <td class="num">${formatTime(d.waktu)}</td>
        <td>${escapeHtml(d.nama)}</td>
        <td>${escapeHtml(d.tempatLahir ? `${d.tempatLahir}, ${formatTanggalLahir(d.tanggalLahir)}` : d.ttl || "-")}</td>
        <td>${escapeHtml(d.gender || "-")}</td>
        <td>${escapeHtml(d.wa)}</td>
        <td>${escapeHtml([d.ayah, d.ibu].filter(Boolean).join(" / ") || d.ortu || "-")}</td>
        <td>${escapeHtml(d.jersey || "-")}</td>
        <td>${escapeHtml(d.promo || "-")}</td>
        <td>${
          /^https?:\/\//.test(d.buktiTransfer || "")
            ? `<a href="${escapeHtml(d.buktiTransfer)}" target="_blank" rel="noopener">Lihat</a>`
            : escapeHtml(d.buktiTransfer || "-")
        }</td>
        <td>${escapeHtml(d.alamat || "-")}</td>
        <td><button class="btn-del" data-id="${escapeHtml(d.waktu)}">Hapus</button></td>
      </tr>`
    )
    .join("");

  emptyNote.classList.toggle("hidden", filtered.length > 0);
}

function formatTanggalLahir(v) {
  if (!v) return "-";
  const s = String(v);
  const d = new Date(s);
  if (!isNaN(d.getTime()) && /GMT|UTC|\d{4}-\d{2}-\d{2}/.test(s)) {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(d);
    } catch (_) {
      /* lanjut ke fallback */
    }
  }
  return s;
}

function formatTime(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso || "-");
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

searchInput.addEventListener("input", renderTable);

/* ---------- Hapus satu baris ---------- */
tableBody.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-del");
  if (!btn) return;
  const id = btn.dataset.id;
  if (!confirm("Hapus pendaftar ini?")) return;

  if (BMA_CONFIG.API_URL) {
    btn.disabled = true;
    try {
      const res = await fetch(BMA_CONFIG.API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", key: BMA_CONFIG.ADMIN_KEY, id }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal menghapus.");
    } catch (err) {
      alert("Gagal menghapus: " + err.message);
    }
    await refresh();
  } else {
    cache = cache.filter((d) => d.waktu !== id);
    try {
      localStorage.setItem("bma_pendaftar", JSON.stringify(cache));
    } catch (_) {}
    renderTable();
  }
});

/* ---------- Export CSV ---------- */
document.getElementById("btnExport").addEventListener("click", () => {
  if (!cache.length) {
    alert("Belum ada data untuk diexport.");
    return;
  }
  const headers = ["Waktu", "Nama Lengkap", "Panggilan", "Tempat Lahir", "Tanggal Lahir", "Gender", "WhatsApp", "Email", "Ayah", "Pekerjaan Ayah", "WA Ayah", "Ibu", "Pekerjaan Ibu", "WA Ibu", "Jersey", "Kode Promo", "Alamat", "Bukti Transfer"];
  const rows = cache.map((d) =>
    [d.waktu, d.nama, d.panggilan, d.tempatLahir, d.tanggalLahir, d.gender, d.wa, d.email, d.ayah, d.kerjaAyah, d.waAyah, d.ibu, d.kerjaIbu, d.waIbu, d.jersey, d.promo, d.alamat, d.buktiTransfer]
      .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
      .join(";")
  );
  const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\n"); // \uFEFF agar Excel baca UTF-8
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pendaftar-bma-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ---------- Init ---------- */
showView();
