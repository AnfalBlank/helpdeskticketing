# 9. Tips, FAQ, & Troubleshooting

## 9.1 FAQ Pengguna

**Q: Saya tidak melihat tombol Generate SPK.**
A: SPK hanya bisa dibuat sekali per ticket di rilis ini. Jika sudah
ada, tombolnya akan disabled (“SPK sudah dibuat”). Buka tab SPK untuk
edit status.

**Q: Saya menutup ticket tapi belum ada BA, kenapa boleh?**
A: Sistem tidak hard-block. Disarankan isi BA dulu untuk audit. Bisa
ditambahkan validasi di Server Action `setTicketStatus` jika
diperlukan.

**Q: Generate Rating Link disabled.**
A: Tombol aktif hanya saat status ticket `Resolved` atau `Closed`.

**Q: Token rating tidak valid.**
A: Cek apakah URL terpotong. Token punya panjang ~16 karakter.
Kemungkinan lain: sudah dipakai atau kadaluarsa (>7 hari).

**Q: Chat tidak update real-time.**
A: Polling 4 detik. Kalau ingin instan, tab harus aktif. Roadmap:
WebSocket / Server-Sent Events.

**Q: File upload gagal “Tipe file tidak didukung”.**
A: Lihat whitelist MIME di [API Reference](./07-api-reference.md#uploads).
Convert ke PNG/JPG/PDF yang lebih umum kalau perlu.

**Q: Cara reset semua data?**
A: Lihat [Instalasi 2.5](./02-instalasi.md#25-auto-seed).

**Q: Cara ganti user untuk testing chat?**
A: Klik avatar di kanan atas TopBar → list user → klik untuk switch.

## 9.2 Troubleshooting Setup

### `TURSO_DATABASE_URL is not set`

`.env.local` belum dibuat atau key salah. Pastikan format:
```env
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```
Restart dev server setelah update.

### `Error: SQLITE_AUTH ...`

Token kadaluarsa atau salah scope. Generate ulang:
```bash
turso db tokens create fieldops
```

### `Build OK tapi GET / 500`

Biasanya karena `.next` cache rusak (mis. setelah edit schema):
```bash
rm -rf .next
npm run dev
```

### Port 3000 sudah dipakai

```bash
PORT=3001 npm run dev
```

### Halaman 404 padahal route ada

- Pastikan file `page.tsx` (bukan `page.ts`).
- Refresh hot-reload kadang stuck — restart dev server.

### Avatar pravatar tidak load

Endpoint pravatar.cc kadang lambat. Untuk produksi, ganti dengan asset
sendiri atau service avatar yang lebih stabil.

## 9.3 Troubleshooting Chat & Upload

### File terbatas 10 MB

Konfigurasi di `src/app/api/uploads/route.ts` (`MAX_BYTES`). Naikkan
sesuai kebutuhan.

### Gambar tidak muncul setelah upload

- Cek folder `public/uploads/` ada file-nya.
- Cek URL di response (`/uploads/...`).
- Di production serverless (Vercel), folder ini ephemeral — file akan
  hilang saat deploy ulang. Migrasi ke S3/R2.

### Polling pesan tidak masuk

- Cek devtools Network → harus ada request `messages?since=...` setiap
  4 detik saat halaman chat aktif.
- 403 → Anda bukan member. Switch user yang sesuai.

### Unread badge tidak update

- Polling `/api/chat/me` setiap 8 detik. Tunggu sebentar atau refresh
  halaman.
- Klik conversation otomatis mark read.

## 9.4 Skrip QA

Tiga skrip yang siap dijalankan:

```bash
/bin/sh ./scripts/check-routes.sh   # 13 routes (smoke test)
/bin/sh ./scripts/full-check.sh     # 89 cek (page + CRUD + lifecycle)
/bin/sh ./scripts/chat-check.sh     # 38 cek (chat + upload + polling)
```

Semua skrip pakai `curl` + `grep`, tidak butuh dependency tambahan.
Output: jumlah pass/fail dan ringkasan.

## 9.5 Style & Konsistensi UI

- Spacing utama 4/8 px grid (Tailwind default).
- Border-radius: card `2xl`, button `xl`, badge `full`.
- Status pill: warna lewat class (`status-open`, `status-resolved`, dll
  di `globals.css`).
- Brand color: `brand-50` … `brand-900` (blue-purple gradient).
- Empty state pakai icon di tengah dengan deskripsi singkat.

## 9.6 Performance Tips

- Index pada kolom yang sering di-filter (sudah dilakukan untuk
  `tickets.status`, `tickets.assigned_to`, dll).
- Pakai Server Component untuk listing (no JS bundle untuk filter
  ulang).
- Hindari over-fetching: list ticket ringkas (tanpa join besar) di
  list view, lengkap di detail view.

## 9.7 Common Tasks

### Tambah field baru ke ticket

1. Update schema di `src/lib/schema.ts`:
   ```sql
   `ALTER TABLE tickets ADD COLUMN tags TEXT DEFAULT '[]'`
   ```
2. Update type `Ticket` di `src/lib/types.ts`.
3. Update repo `rowToTicket` & `createTicket`.
4. Update UI form & detail kalau perlu.
5. Restart dev untuk migrasi otomatis.

### Tambah role/permission

Saat ini belum ada gate per role. Tambahkan helper `requireRole(role)`
di Server Action / API route, baca dari `getCurrentUser()`. Lihat
roadmap chapter 10 untuk plan auth.

### Backup data

```bash
turso db shell fieldops .dump > backup.sql
turso db shell fieldops < backup.sql   # restore
```
