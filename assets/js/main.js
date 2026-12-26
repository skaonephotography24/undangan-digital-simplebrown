/*
 * Logika utama: konfigurasi -> DOM, nama tamu via ?to=, cover, musik,
 * countdown, amplop digital, galeri lightbox, animasi scroll, simpan ke kalender.
 */
(function () {
  "use strict";
  var cfg = window.WEDDING_CONFIG || {};
  var couple = cfg.couple || {};
  var eventCfg = cfg.event || {};

  /* ---------- Toast ---------- */
  var toastTimer;
  window.showToast = function (msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2600);
  };

  /* ---------- Isi teks dari config ---------- */
  function getPath(obj, path) {
    return path.split(".").reduce(function (acc, key) { return acc == null ? undefined : acc[key]; }, obj);
  }
  function applyConfig() {
    document.querySelectorAll("[data-couple-short]").forEach(function (el) {
      el.textContent = couple.groomShort + " & " + couple.brideShort;
    });
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var val;
      if (el.getAttribute("data-config") === "dateLabel") val = eventCfg.dateLabel;
      else val = couple[el.getAttribute("data-config")];
      if (val != null) el.textContent = val;
    });
    document.querySelectorAll("[data-config-link]").forEach(function (el) {
      var val = couple[el.getAttribute("data-config-link")];
      if (val) el.href = val;
    });
    document.querySelectorAll("[data-event]").forEach(function (el) {
      var val = getPath(eventCfg, el.getAttribute("data-event"));
      if (val != null) el.textContent = val;
    });
    document.querySelectorAll("[data-event-link]").forEach(function (el) {
      var val = getPath(eventCfg, el.getAttribute("data-event-link"));
      if (val) el.href = val;
    });
    document.title = "The Wedding of " + couple.groomShort + " & " + couple.brideShort;
  }

  /* ---------- Nama tamu via ?to= / ?untuk= / ?guest= ---------- */
  function applyGuestName() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get("to") || params.get("untuk") || params.get("guest") || "";
    var name = raw.replace(/\s+/g, " ").trim().slice(0, 60);
    if (!name) return;
    var el = document.getElementById("guestName");
    if (el) el.textContent = name; // textContent => aman dari HTML injection
    if (window.__prefillWishName) window.__prefillWishName(name);
  }

  /* ---------- Amplop digital ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* noop */ }
      document.body.removeChild(ta);
      resolve();
    });
  }

  function buildGiftAccounts() {
    var wrap = document.getElementById("giftAccounts");
    if (!wrap) return;
    wrap.textContent = "";
    (cfg.giftAccounts || []).forEach(function (acc) {
      var card = document.createElement("div");
      card.className = "gift-card";

      var info = document.createElement("div");
      var bank = document.createElement("div");
      bank.className = "bank";
      bank.textContent = acc.label;
      var number = document.createElement("div");
      number.className = "number";
      number.textContent = acc.number;
      var holder = document.createElement("div");
      holder.className = "holder";
      holder.textContent = acc.holder;
      info.appendChild(bank);
      info.appendChild(number);
      info.appendChild(holder);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Salin Nomor";
      btn.addEventListener("click", function () {
        copyText(acc.number).then(function () {
          window.showToast("Nomor " + acc.label + " berhasil disalin.");
        });
      });

      card.appendChild(info);
      card.appendChild(btn);
      wrap.appendChild(card);
    });

    var qris = document.getElementById("qrisImage");
    if (qris && cfg.qrisImage) qris.src = cfg.qrisImage;
  }

  /* ---------- Countdown ---------- */
  function startCountdown() {
    var target = new Date(eventCfg.countdownTarget);
    if (isNaN(target)) return;
    var els = {
      d: document.getElementById("cdDays"),
      h: document.getElementById("cdHours"),
      m: document.getElementById("cdMinutes"),
      s: document.getElementById("cdSeconds"),
    };
    if (!els.d) return;
    function pad(n) { return String(n).padStart(2, "0"); }
    function tick() {
      var diff = Math.max(0, target - new Date());
      els.d.textContent = pad(Math.floor(diff / 864e5));
      els.h.textContent = pad(Math.floor(diff / 36e5) % 24);
      els.m.textContent = pad(Math.floor(diff / 6e4) % 60);
      els.s.textContent = pad(Math.floor(diff / 1e3) % 60);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Simpan ke Kalender (.ics) ---------- */
  function addToCalendar() {
    function icsDate(d) {
      return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    }
    var start = new Date(eventCfg.countdownTarget);
    var end = new Date(start.getTime() + 5 * 36e5); // 5 jam: akad+sesi utama
    var loc = (eventCfg.resepsi && (eventCfg.resepsi.venue + ", " + eventCfg.resepsi.address)) || "";
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Undangan//ID",
      "BEGIN:VEVENT",
      "UID:" + Date.now() + "@undangan",
      "DTSTAMP:" + icsDate(new Date()),
      "DTSTART:" + icsDate(start),
      "DTEND:" + icsDate(end),
      "SUMMARY:The Wedding of " + couple.groomShort + " & " + couple.brideShort,
      "LOCATION:" + loc.replace(/,/g, "\\,"),
      "END:VEVENT", "END:VCALENDAR",
    ];
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "undangan-" + couple.groomShort + "-" + couple.brideShort + ".ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    window.showToast("File kalender diunduh. Buka untuk menambahkan ke kalender Anda.");
  }

  /* ---------- Galeri lightbox ---------- */
  function initGallery() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item img"));
    var lb = document.getElementById("lightbox");
    var lbImg = document.getElementById("lbImage");
    if (!items.length || !lb) return;
    var index = 0;

    function open(i) {
      index = (i + items.length) % items.length;
      lbImg.src = items[index].src;
      lb.hidden = false;
      document.body.classList.add("locked");
    }
    function close() {
      lb.hidden = true;
      document.body.classList.remove("locked");
    }
    items.forEach(function (img, i) {
      img.parentElement.addEventListener("click", function () { open(i); });
    });
    document.getElementById("lbClose").addEventListener("click", close);
    document.getElementById("lbPrev").addEventListener("click", function () { open(index - 1); });
    document.getElementById("lbNext").addEventListener("click", function () { open(index + 1); });
    lb.addEventListener("click", function (ev) { if (ev.target === lb) close(); });
    document.addEventListener("keydown", function (ev) {
      if (lb.hidden) return;
      if (ev.key === "Escape") close();
      if (ev.key === "ArrowLeft") open(index - 1);
      if (ev.key === "ArrowRight") open(index + 1);
    });
  }

  /* ---------- Animasi saat scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Musik ---------- */
  var audio;
  var musicBtn;
  function setMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle("playing", playing);
    musicBtn.classList.toggle("paused", !playing);
  }
  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(function () { setMusicUI(true); }).catch(function () { setMusicUI(false); });
    } else {
      audio.pause();
      setMusicUI(false);
    }
  }

  /* ---------- Cover: buka undangan ---------- */
  function initCover() {
    audio = document.getElementById("bgMusic");
    musicBtn = document.getElementById("musicToggle");
    if (audio && cfg.musicSrc) audio.src = cfg.musicSrc;
    if (musicBtn) musicBtn.addEventListener("click", toggleMusic);

    var btn = document.getElementById("openInvitationBtn");
    var splash = document.getElementById("coverSplash");
    if (!btn || !splash) return;
    btn.addEventListener("click", function () {
      splash.classList.add("opened");
      document.body.classList.remove("locked");
      if (musicBtn) musicBtn.hidden = false;
      // Autoplay diizinkan browser karena berasal dari gestur klik ini.
      if (audio) {
        audio.play().then(function () { setMusicUI(true); }).catch(function () { setMusicUI(false); });
      }
      setTimeout(function () { initReveal(); }, 350);
      window.scrollTo({ top: 0 });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyConfig();
    applyGuestName();
    buildGiftAccounts();
    startCountdown();
    initGallery();
    initCover();
    var calBtn = document.getElementById("addToCalendarBtn");
    if (calBtn) calBtn.addEventListener("click", addToCalendar);
  });
})();
