# FieldOps — Helpdesk & Field Service Platform

Frontend + backend untuk sistem Helpdesk, Ticketing, dan Field Service
Management sesuai PRD `prd.md`. Built dengan Next.js 14 (App Router),
TypeScript, Tailwind CSS, Recharts, dan Turso (libSQL).

> 📚 **Manual lengkap**: lihat [`docs/`](./docs/README.md) untuk panduan
> setup, panduan pengguna per role, dokumentasi tiap modul, API
> reference, dan database schema.

## Architecture

- **UI**: Next.js App Router. Server Components untuk listing, Client
  Components untuk interaksi.
- **Backend**: Server Actions (`src/app/actions.ts`) untuk semua mutasi,
  REST API (`src/app/api/*`) untuk akses dari luar.
- **DB**: Turso (libSQL) via `@libsql/client`. Schema dan migrasi di
  `src/lib/schema.ts`. Seed otomatis pada akses pertama.
- **Mobile-first UI**: Sidebar + bottom nav dengan FAB di tengah, drawer
  menu, search popover, notifikasi popover, semua responsive.

## Setup

1. Salin Turso credential ke `.env.local`:

```env
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

2. Install dependencies dan jalankan:

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

3. Cek koneksi DB: `GET /api/health` → `{ "ok": true }`

## Database schema (Turso)

- `users` — admin/customer/technician/superadmin
- `customers` — entitas pelanggan
- `technicians` — profil + score performa (rating, SLA, difficulty,
  efficiency, final)
- `tickets` — issue, prioritas, SLA, status lifecycle
- `spk` — Surat Perintah Kerja, link ke ticket dan teknisi
- `ba` — Berita Acara onsite, foto, signature
- `ratings` — penilaian customer dengan tags
- `rating_tokens` — token sekali pakai untuk link rating publik
- `activities` — timeline aktivitas per ticket

## Halaman

| Path | Server | Deskripsi |
|---|---|---|
| `/` | RSC | Dashboard ringkasan dari DB |
| `/tickets` | RSC + filter | List tickets dengan filter status & search |
| `/tickets/new` | Form | Buat ticket via Server Action |
| `/tickets/[id]` | RSC + island | Detail: timeline, SPK, BA, Rating, assign, status |
| `/spk` | RSC | Daftar SPK dengan update status |
| `/calendar` | RSC | Resource view + week view |
| `/technicians` | RSC | List + leaderboard + create |
| `/technicians/[id]` | RSC | Profil + edit + delete + toggle availability |
| `/reviews` | RSC | Aggregator review |
| `/analytics` | RSC | Trend, kategori, SLA compliance dari DB |
| `/settings` | Client | Konfigurasi UI |
| `/rating/[token]` | RSC | Form rating publik (token-based, sekali pakai) |

## REST API

Semua endpoint return JSON. Body `application/json`.

### Tickets
- `GET /api/tickets?status=&q=` — list
- `POST /api/tickets` — create. Body: `{ customerName, title, description, category?, channel?, priority? }`
- `GET /api/tickets/:id` — detail
- `PATCH /api/tickets/:id` — partial update. Body: `{ status?, priority?, assignedTo?, ... }`
- `DELETE /api/tickets/:id`

### SPK
- `GET /api/spk` — list
- `POST /api/spk` — create. Body: `{ ticketId, technicianId, start, end, location? }`
- `PATCH /api/spk/:id` — update status. Body: `{ status }`
- `DELETE /api/spk/:id`

### Technicians
- `GET /api/technicians` — list
- `POST /api/technicians` — create. Body: `{ name, role?, region?, skills? }`
- `GET /api/technicians/:id` — detail
- `PATCH /api/technicians/:id` — update. Body: `{ name?, role?, region?, skills?, available? }`
- `DELETE /api/technicians/:id`

### Lainnya
- `GET /api/reviews` — list semua review
- `GET /api/search?q=` — pencarian global
- `GET /api/health` — ping DB

## CRUD lewat UI

- **Buat ticket**: tombol "+" di sidebar/FAB → form di `/tickets/new`
- **Assign teknisi**: di detail ticket → tombol *Assign Teknisi*
- **Generate SPK**: di detail ticket → modal pilih teknisi & jadwal
- **Update status SPK**: di tab SPK pada detail ticket atau di `/spk`
- **Tulis BA**: di tab BA pada detail ticket
- **Approve BA**: tombol Approve setelah BA diisi
- **Generate link rating**: tab Rating pada detail ticket
  (otomatis copy ke clipboard)
- **Submit rating**: customer buka link `/rating/<token>`
- **Tambah teknisi**: tombol *Tambah Teknisi* di `/technicians`
- **Edit/hapus teknisi**: di profil teknisi
- **Hapus ticket**: di header detail ticket
- **Toggle availability teknisi**: klik chip di profil

## Tech stack

- Next.js 14, React 18, TypeScript
- Tailwind CSS + custom utilities
- Turso (libSQL) via `@libsql/client`
- Recharts untuk visualisasi
- lucide-react untuk icon
- Server Actions untuk mutasi (no client-side fetch wrappers needed)


## Chat & messaging

Chat antar user dengan support attachment file & gambar, group chat, dan
unread badge.

### Halaman

- `/chat` — daftar percakapan + empty state
- `/chat/[id]` — panel chat dengan messages, composer, upload, dan polling

### Cara pakai

1. Klik ikon avatar di kanan atas → switch user (demo, untuk testing
   chat 2 arah). Default user adalah Admin Dispatcher.
2. Buka `/chat`. Klik `+` untuk mulai chat baru:
   - **Direct**: pilih user → otomatis buka thread (idempotent — chat lama
     dengan user yang sama akan dibuka kembali, bukan di-create ulang).
   - **Group**: tulis nama, pilih min 2 anggota.
3. Tulis pesan, Enter untuk kirim, Shift+Enter untuk baris baru.
4. Klik 📎 untuk lampirkan file (gambar muncul preview, file lain muncul
   sebagai card unduh).
5. Pesan baru muncul otomatis lewat polling 4 detik.
6. Pembuat percakapan bisa hapus thread lewat ikon tong sampah di header.

### REST API

- `GET /api/chat/me` — info user aktif + total unread
- `POST /api/chat/me` body `{ userId }` — switch user (demo)
- `GET /api/chat/users` — daftar user (kecuali diri sendiri)
- `GET /api/chat/conversations` — list percakapan saya
- `POST /api/chat/conversations` body `{ userId }` direct atau
  `{ type: "group", title, memberIds[] }` group
- `GET /api/chat/conversations/[id]` — detail (member only)
- `DELETE /api/chat/conversations/[id]` — hapus (creator only)
- `GET /api/chat/conversations/[id]/messages?since=ISO` — list pesan
  (member only)
- `POST /api/chat/conversations/[id]/messages` body `{ body, attachments? }`
- `POST /api/chat/conversations/[id]/read` — tandai dibaca

### File upload

- `POST /api/uploads` — multipart `file=<...>` (boleh multi)
- Disimpan di `public/uploads/`, returned as `{ url, name, mime, size, kind }`
- Limit: 10 MB per file, MIME whitelist (image, pdf, doc/xls/csv, zip,
  txt). Folder upload otomatis di-gitignore.

### Schema chat

- `users` — admin/customer/technician/superadmin
- `conversations` — direct atau group
- `conversation_members` — user ↔ conversation, dengan `last_read_at`
- `messages` — body, sender, timestamp
- `attachments` — url, name, mime, size, kind (image/file)

### Validations & guards

- Tidak bisa chat dengan diri sendiri
- Pesan kosong tanpa attachment ditolak
- Group min 2 anggota
- Non-member tidak bisa baca/kirim pesan ke percakapan
- Hanya creator yang bisa hapus percakapan
- Upload menolak file >10MB dan tipe tidak whitelisted
