/*
 * ============================================================
 *  KONFIGURASI UNDANGAN — edit semua teks/data di sini saja.
 *  Kosongkan supabase.url & supabase.anonKey untuk mode demo
 *  lokal (ucapan tersimpan di localStorage browser).
 * ============================================================
 */
window.WEDDING_CONFIG = {
  couple: {
    groomShort: "Arka",
    brideShort: "Laras",
    groomFull: "Arka Pratama, S.T.",
    brideFull: "Laras Wulandari, S.Kom.",
    groomParents: "Putra pertama dari Bapak Bambang Pratama dan Ibu Sri Wahyuni",
    brideParents: "Putri kedua dari Bapak Agus Wulandari dan Ibu Dewi Lestari",
    groomInstagram: "https://www.instagram.com/",
    brideInstagram: "https://www.instagram.com/",
  },

  event: {
    dateLabel: "Sabtu, 16 Januari 2027",
    // Target countdown (WIB = UTC+7). Otomatis menyesuaikan zona waktu pengunjung bila diubah.
    countdownTarget: "2027-01-16T09:00:00+07:00",
    akad: {
      title: "Akad Nikah",
      time: "09.00 – 11.00 WIB",
      venue: "Kediaman Mempelai Wanita",
      address: "Jl. Contoh No. 12, RT 01/RW 02, Kelurahan Contoh, Kecamatan Contoh, Kota Contoh",
      mapsUrl: "https://maps.google.com/?q=Kota+Contoh",
    },
    resepsi: {
      title: "Resepsi",
      time: "12.00 – 14.00 WIB",
      venue: "Kediaman Mempelai Wanita",
      address: "Jl. Contoh No. 12, RT 01/RW 02, Kelurahan Contoh, Kecamatan Contoh, Kota Contoh",
      mapsUrl: "https://maps.google.com/?q=Kota+Contoh",
    },
  },

  // Amplop digital — tambah/hapus item sesuai kebutuhan (bank, e-wallet, dst.)
  giftAccounts: [
    { label: "Bank BCA", number: "1234567890", holder: "a.n. Arka Pratama" },
    { label: "DANA", number: "081234567890", holder: "a.n. Laras Wulandari" },
  ],
  qrisImage: "assets/images/qris-placeholder.png",

  musicSrc: "assets/music/background.mp3",

  // --- Supabase (backend online untuk RSVP/ucapan) ---
  // Isi setelah membuat proyek di https://supabase.com (lihat README.md).
  // Jika kosong, aplikasi otomatis memakai mode demo localStorage.
  supabase: {
    url: "",
    anonKey: "",
  },
};
