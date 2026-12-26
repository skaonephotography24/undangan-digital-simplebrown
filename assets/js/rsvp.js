/*
 * RSVP / Buku Ucapan.
 * - Jika window.WEDDING_CONFIG.supabase.url & anonKey terisi -> Supabase (REST API).
 *   Tabel yang dibutuhkan: "wishes" (id bigint identity, name text, message text,
 *   attendance text, created_at timestamptz default now()). Lihat README.md.
 * - Jika kosong -> mode demo localStorage, agar tetap bisa dites tanpa backend.
 * Semua teks pengguna dirender lewat textContent (aman dari XSS).
 */
(function () {
  "use strict";
  var cfg = window.WEDDING_CONFIG || {};
  var sb = cfg.supabase || {};
  var useSupabase = Boolean(sb.url && sb.anonKey);
  var STORAGE_KEY = "wedding_wishes_v1";

  var SEED = [
    { name: "Contoh Tamu 1", message: "Selamat menempuh hidup baru! Semoga lancar sampai hari-H.", attendance: "hadir", created_at: new Date(Date.now() - 864e5 * 2).toISOString() },
    { name: "Contoh Tamu 2", message: "Barakallah! Insya Allah hadir dan ikut bahagia.", attendance: "hadir", created_at: new Date(Date.now() - 864e5).toISOString() },
    { name: "Contoh Tamu 3", message: "Mohon maaf belum bisa memastikan kehadiran, titip doa terbaik.", attendance: "masih_ragu", created_at: new Date(Date.now() - 36e5).toISOString() },
  ];

  var ATT_LABEL = { hadir: "Hadir", tidak_hadir: "Tidak Hadir", masih_ragu: "Masih Ragu" };

  var listEl, countEls;

  function sbFetch(path, options) {
    var headers = Object.assign(
      { apikey: sb.anonKey, Authorization: "Bearer " + sb.anonKey, "Content-Type": "application/json" },
      (options && options.headers) || {}
    );
    return fetch(sb.url.replace(/\/$/, "") + "/rest/v1/" + path, Object.assign({}, options, { headers: headers }));
  }

  function loadLocal() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
        return SEED.slice();
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return SEED.slice();
    }
  }

  function saveLocal(wishes) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch (e) { /* abaikan */ }
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) +
      " • " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  function render(wishes) {
    if (!listEl) return;
    listEl.textContent = "";
    var counts = { hadir: 0, tidak_hadir: 0, masih_ragu: 0 };
    wishes.forEach(function (w) { if (counts[w.attendance] !== undefined) counts[w.attendance]++; });
    countEls.hadir.textContent = counts.hadir;
    countEls.tidak.textContent = counts.tidak_hadir;
    countEls.ragu.textContent = counts.masih_ragu;

    if (!wishes.length) {
      var empty = document.createElement("li");
      empty.className = "wish-empty";
      empty.textContent = "Belum ada ucapan. Jadilah yang pertama mengirim doa!";
      listEl.appendChild(empty);
      return;
    }
    wishes.forEach(function (w) {
      var li = document.createElement("li");
      li.className = "wish-item";

      var head = document.createElement("div");
      head.className = "wish-head";
      var name = document.createElement("span");
      name.className = "wish-name";
      name.textContent = w.name || "Tamu";
      var badge = document.createElement("span");
      badge.className = "badge " + (ATT_LABEL[w.attendance] ? w.attendance : "masih_ragu");
      badge.textContent = ATT_LABEL[w.attendance] || "Masih Ragu";
      name.appendChild(badge);
      var date = document.createElement("span");
      date.className = "wish-date";
      date.textContent = formatDate(w.created_at);
      head.appendChild(name);
      head.appendChild(date);

      var text = document.createElement("p");
      text.className = "wish-text";
      text.textContent = w.message || "";

      li.appendChild(head);
      li.appendChild(text);
      listEl.appendChild(li);
    });
  }

  function loadWishes() {
    if (useSupabase) {
      return sbFetch("wishes?select=*&order=created_at.desc&limit=100")
        .then(function (r) { if (!r.ok) throw new Error("Supabase " + r.status); return r.json(); })
        .then(function (rows) { render(rows); })
        .catch(function (err) {
          console.warn("[RSVP] Gagal memuat dari Supabase, fallback localStorage.", err);
          render(loadLocal());
        });
    }
    render(loadLocal());
    return Promise.resolve();
  }

  function submitWish(data) {
    if (useSupabase) {
      return sbFetch("wishes", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify([data]),
      }).then(function (r) {
        if (!r.ok) throw new Error("Supabase " + r.status);
        return r.json();
      }).then(function (rows) { return rows[0] || data; });
    }
    var wish = Object.assign({}, data, { created_at: new Date().toISOString() });
    var wishes = loadLocal();
    wishes.unshift(wish);
    saveLocal(wishes);
    return Promise.resolve(wish);
  }

  function init() {
    listEl = document.getElementById("wishList");
    countEls = {
      hadir: document.getElementById("countHadir"),
      tidak: document.getElementById("countTidak"),
      ragu: document.getElementById("countRagu"),
    };
    if (!listEl || !countEls.hadir) return;

    var note = document.getElementById("storageModeNote");
    if (note) {
      note.textContent = useSupabase
        ? "Ucapan tersimpan online dan tampil untuk semua tamu."
        : "Mode demo: ucapan tersimpan di browser ini saja. Isi Supabase di config.js untuk mode online.";
    }

    loadWishes();

    var form = document.getElementById("wishForm");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = (document.getElementById("wishName").value || "").trim();
      var message = (document.getElementById("wishMessage").value || "").trim();
      var attendanceEl = form.querySelector('input[name="attendance"]:checked');
      var attendance = attendanceEl ? attendanceEl.value : "hadir";
      var errorEl = document.getElementById("wishError");
      var submitBtn = document.getElementById("wishSubmit");

      function fail(msg) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
      }
      errorEl.hidden = true;
      if (!name) return fail("Mohon isi nama Anda terlebih dahulu.");
      if (message.length < 2) return fail("Ucapan minimal 2 karakter ya.");

      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim…";
      submitWish({ name: name, message: message, attendance: attendance })
        .then(function (saved) {
          if (useSupabase) { loadWishes(); }
          else { render(loadLocal()); }
          form.reset();
          var checked = form.querySelector('input[value="hadir"]');
          if (checked) checked.checked = true;
          if (window.showToast) window.showToast(saved && saved.name ? "Terima kasih, " + saved.name + "! Ucapan terkirim." : "Ucapan terkirim. Terima kasih!");
        })
        .catch(function (err) {
          console.warn("[RSVP] Gagal mengirim.", err);
          fail("Maaf, ucapan gagal terkirim. Coba lagi beberapa saat.");
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Kirim Ucapan";
        });
    });
  }

  document.addEventListener("DOMContentLoaded", init);

  // Dipakai main.js untuk mengisi nama tamu ke form
  window.__prefillWishName = function (name) {
    var input = document.getElementById("wishName");
    if (input && !input.value) input.value = name;
  };
})();
