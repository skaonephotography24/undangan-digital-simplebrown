# Undangan Digital — Arka & Laras (placeholder)

Undangan pernikahan satu halaman menyerupai https://hi.cintakami.com/alif-nia/ :
cover pembuka dengan nama tamu, hero, kutipan, profil mempelai, countdown,
jadwal akad/resepsi + Google Maps, **amplop digital (QRIS + rekening)**,
galeri lightbox, buku ucapan/RSVP, penutup, dan **musik latar**.

Semua foto di `assets/images/` adalah placeholder hasil generate lokal
(`python3 scripts/generate-assets.py`) — ganti dengan foto asli kamu.
Musik di `assets/music/background.mp3` adalah tone lembut placeholder
(generated) — ganti dengan file MP3 pilihanmu (pastikan kamu punya hak pakainya).

## Menjalankan lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Uji nama tamu di cover:

```
http://localhost:8000/?to=Budi+Santoso
```

## Ganti konten

Semua teks/data terpusat di **`assets/js/config.js`**:
nama mempelai & orang tua, tanggal & target countdown, jadwal akad/resepsi,
alamat + link Google Maps, rekening/e-wallet amplop, link Instagram.

## RSVP / Buku ucapan: mode demo vs online (Supabase)

Tanpa konfigurasi backend, ucapan tersimpan di `localStorage` browser
(mode demo, cocok untuk tes). Untuk mode online:

1. Buat proyek gratis di https://supabase.com
2. Di SQL Editor, jalankan:

```sql
create table public.wishes (
  id bigint generated always as identity primary key,
  name text not null,
  message text not null,
  attendance text not null check (attendance in ('hadir','tidak_hadir','masih_ragu')),
  created_at timestamptz not null default now()
);

alter table public.wishes enable row level security;

create policy "publik boleh membaca" on public.wishes
  for select using (true);
create policy "publik boleh mengirim" on public.wishes
  for insert with check (true);
```

3. Salin **Project URL** dan **anon/public key** ke `assets/js/config.js`:

```js
supabase: {
  url: "https://xxxxx.supabase.co",
  anonKey: "eyJhbGciOi...",
},
```

4. Deploy ulang. Ucapan dari semua tamu kini tersimpan di server yang sama.

> Catatan: policy di atas bersifat publik (siapa pun yang membuka situs bisa
> membaca/mengirim ucapan) — sesuai fungsi buku tamu undangan. Untuk moderasi,
> tambahkan kolom `approved boolean default false` dan sesuaikan policy `select`
> menjadi `using (approved)` lalu setujui ucapan dari dashboard Supabase.

## Struktur

```
index.html                  halaman utama
assets/css/style.css        seluruh tampilan
assets/js/config.js         semua konten/data (edit di sini)
assets/js/main.js           cover ?to=, musik, countdown, amplop, galeri, kalender .ics
assets/js/rsvp.js           buku ucapan (Supabase / localStorage)
assets/images/              foto placeholder + QRIS placeholder
assets/music/background.mp3 musik latar placeholder
scripts/generate-assets.py  regenerasi placeholder gambar & musik
```

## Deploy

Folder ini statis murni (tanpa build step) — bisa langsung di Netlify, Vercel,
GitHub Pages, atau hosting statis apa pun. Bila memakai Supabase, isi env/konfig
di `config.js` sebelum deploy.
