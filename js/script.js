/* ============================================================
   BINTANG MUDA ACADEMY BALI — Main Script
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Navbar: background saat scroll ---------- */
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");

  /* ---------- Highlight menu sesuai section aktif ---------- */
  const sections = ["hero", "about", "program", "selection", "news", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navAnchors = document.querySelectorAll(".nav-links a:not(.nav-cta)");

  function highlightActiveLink() {
    const y = window.scrollY + 140;
    let current = sections[0]?.id;
    for (const s of sections) {
      if (s.offsetTop <= y) current = s.id;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  }

  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
  };

  let scrollTicking = false;
  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
    highlightActiveLink();
    updateScrollProgress();
  };
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      hamburger.classList.remove("open");
      navLinks.classList.remove("open");
    })
  );

  /* ---------- Animasi reveal saat elemen masuk viewport ---------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  /* ---------- Garis emas section tergambar saat masuk viewport ---------- */
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          sectionObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: "0px 0px -6% 0px" }
  );
  document.querySelectorAll(".section").forEach((section) => sectionObserver.observe(section));

  /* ---------- Form Pendaftaran ---------- */
  const form = document.getElementById("formDaftar");
  const status = document.getElementById("formStatus");
  const btnWa = document.getElementById("btnWa");
  const btnGroup = document.getElementById("btnGroup");
  const fileInput = document.getElementById("buktiTransfer");

  /* ---------- Utilitas file bukti transfer ---------- */
  const MAX_FILE_MB = 10;

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Gagal membaca file."));
      reader.readAsDataURL(file);
    });

  // Foto dari HP sering 5–10 MB — kompres ke maksimal 1600px & JPEG 82%
  // supaya kiriman cepat dan hemat kuota.
  const fileToPayload = async (file) => {
    if (!file) return null;

    if (file.type.startsWith("image/")) {
      try {
        const bitmap = await createImageBitmap(file);
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        if (bitmap.close) bitmap.close();
        return {
          name: file.name.replace(/\.[^.]+$/, "") + ".jpg",
          mime: "image/jpeg",
          data: dataUrl.split(",")[1],
        };
      } catch (_) {
        /* fallback: kirim gambar asli */
      }
    }

    const dataUrl = await readFileAsDataUrl(file);
    return {
      name: file.name,
      mime: file.type || "application/octet-stream",
      data: String(dataUrl).split(",")[1],
    };
  };

  // Link grup WhatsApp (jika dikonfigurasi)
  if (BMA_CONFIG.WA_GROUP) btnGroup.href = BMA_CONFIG.WA_GROUP;

  // Tombol WhatsApp mengambang (kanan bawah)
  const waFloat = document.getElementById("waFloat");
  if (waFloat) {
    if (BMA_CONFIG.WA_CONTACT) {
      const waMsg =
        BMA_CONFIG.WA_CONTACT_MESSAGE ||
        "Halo Admin BMA Bali, saya ingin bertanya tentang pendaftaran.";
      waFloat.href = `https://wa.me/${BMA_CONFIG.WA_CONTACT}?text=${encodeURIComponent(waMsg)}`;
    } else {
      waFloat.classList.add("hidden");
    }
  }

  // Tampilkan tombol konfirmasi WhatsApp dengan pesan berisi data pendaftar
  const showWaButton = (data) => {
    if (!BMA_CONFIG.ADMIN_WA) return;
    const msg = [
      "Halo Admin BMA Bali,",
      "Saya ingin konfirmasi pendaftaran:",
      "",
      `Nama: ${data.nama} (${data.panggilan})`,
      `TTL: ${data.tempatLahir}, ${data.tanggalLahir}`,
      `Gender: ${data.gender}`,
      `No. WhatsApp: ${data.wa}`,
      `Nama Ayah: ${data.ayah}`,
      `Nama Ibu: ${data.ibu}`,
      `Size Jersey: ${data.jersey}`,
    ].join("\n");
    btnWa.href = `https://wa.me/${BMA_CONFIG.ADMIN_WA}?text=${encodeURIComponent(msg)}`;
    btnWa.classList.remove("hidden");
  };

  const setStatus = (text, type = "", icon = "") => {
    status.textContent = "";
    if (icon) {
      const i = document.createElement("i");
      i.className = `fa-solid fa-${icon}`;
      i.setAttribute("aria-hidden", "true");
      status.appendChild(i);
    }
    status.appendChild(document.createTextNode(text));
    status.className = `form-status${type ? " " + type : ""}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validasi: input, select, textarea, radio, dan checkbox wajib
    let valid = true;
    form
      .querySelectorAll("input[required], select[required], textarea[required]")
      .forEach((el) => {
        let empty;
        if (el.type === "checkbox") empty = !el.checked;
        else if (el.type === "radio")
          empty = !form.querySelector(`input[name="${el.name}"]:checked`);
        else empty = !el.value.trim();

        if (el.type === "radio") {
          const choice = el.closest(".choice");
          if (choice) choice.classList.toggle("invalid", empty);
        } else {
          el.classList.toggle("invalid", empty);
        }
        if (empty) valid = false;
      });

    if (!valid) {
      setStatus("Mohon lengkapi kolom bertanda * terlebih dahulu.", "err", "circle-exclamation");
      return;
    }

    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    if (file && file.size > MAX_FILE_MB * 1024 * 1024) {
      setStatus(`Ukuran file terlalu besar (maksimal ${MAX_FILE_MB} MB).`, "err", "circle-exclamation");
      return;
    }

    // File dikirim terpisah sebagai base64 — jangan ikut jadi objek data
    const fd = new FormData(form);
    fd.delete("buktiTransfer");
    const data = Object.fromEntries(fd.entries());

    if (BMA_CONFIG.API_URL) {
      /* ---------- Mode utama: Apps Script (Sheets + Drive) ---------- */
      setStatus("Mengirim pendaftaran & bukti transfer…");
      try {
        const filePayload = await fileToPayload(file);

        const res = await fetch(BMA_CONFIG.API_URL, {
          method: "POST",
          // text/plain agar tidak memicu CORS preflight (Apps Script tidak mendukungnya)
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "create",
            key: BMA_CONFIG.ADMIN_KEY,
            data: { ...data, file: filePayload },
          }),
        });

        let json = null;
        try {
          json = await res.json();
        } catch (_) {
          /* respons bukan JSON — ditangani di bawah */
        }
        if (!res.ok || (json && !json.ok)) {
          throw new Error((json && json.error) || `HTTP ${res.status}`);
        }

        setStatus(
          "Pendaftaran terkirim! Cek grup WhatsApp BMA untuk info latihan perdana.",
          "ok",
          "circle-check"
        );
        showWaButton(data);
        btnGroup.classList.remove("hidden");
        form.reset();
      } catch (err) {
        setStatus(
          "Gagal mengirim pendaftaran (" + err.message + "). Silakan coba lagi.",
          "err",
          "circle-xmark"
        );
      }
    } else if (BMA_CONFIG.GOOGLE_FORM.ACTION) {
      /* ---------- Mode cadangan: kirim ke Google Form ---------- */
      setStatus("Mengirim pendaftaran…");
      try {
        const E = BMA_CONFIG.GOOGLE_FORM.ENTRIES;
        // Google Form menerima tanggal dalam format ISO (YYYY-MM-DD)
        // — persis seperti nilai asli <input type="date">

        const params = new URLSearchParams();
        const pairs = {
          [E.nama]: data.nama,
          [E.panggilan]: data.panggilan,
          [E.tempatLahir]: data.tempatLahir,
          // Tanggal lahir dikirim format ISO (YYYY-MM-DD) — sesuai tuntutan Google Form
          [E.tanggalLahir]: data.tanggalLahir,
          [E.gender]: data.gender,
          [E.alamat]: data.alamat,
          [E.nisn]: data.nisn,
          [E.nik]: data.nik,
          [E.wa]: data.wa,
          [E.email]: data.email,
          [E.ayah]: data.ayah,
          [E.kerjaAyah]: data.kerjaAyah || "",
          [E.waAyah]: data.waAyah,
          [E.ibu]: data.ibu,
          [E.kerjaIbu]: data.kerjaIbu || "",
          [E.waIbu]: data.waIbu,
          [E.jersey]: data.jersey,
        };
        for (const [k, v] of Object.entries(pairs)) {
          if (k) params.append(k, v ?? "");
        }

        // no-cors: Google tidak mengizinkan membaca responsnya,
        // request yang tidak error dianggap terkirim.
        await fetch(BMA_CONFIG.GOOGLE_FORM.ACTION, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        });

        setStatus(
          file
            ? "Data terkirim. Bukti transfer tidak bisa dikirim lewat mode ini — kirim ke WhatsApp admin."
            : "Pendaftaran terkirim! Cek grup WhatsApp BMA untuk info latihan perdana.",
          "ok",
          "circle-check"
        );
        showWaButton(data);
        btnGroup.classList.remove("hidden");
        form.reset();
      } catch (_) {
        setStatus(
          "Gagal mengirim pendaftaran. Periksa koneksi internet lalu coba lagi.",
          "err",
          "circle-xmark"
        );
      }
    } else {
      /* ---------- Mode demo: simpan ke localStorage ---------- */
      try {
        const list = JSON.parse(localStorage.getItem("bma_pendaftar") || "[]");
        list.push({ ...data, waktu: new Date().toISOString() });
        localStorage.setItem("bma_pendaftar", JSON.stringify(list));
      } catch (_) {
        /* localStorage tidak tersedia — lanjut saja */
      }

      setStatus(
        "Backend pendaftaran belum terhubung. Data BELUM terkirim — silakan hubungi admin BMA.",
        "err",
        "triangle-exclamation"
      );
      showWaButton(data);
    }
  });
});
