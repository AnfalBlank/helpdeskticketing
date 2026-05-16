# 2. Instalasi & Setup

## 2.1 Kebutuhan Sistem

| Komponen | Versi minimum |
|---|---|
| Node.js | 18.17 (disarankan 20+) |
| npm | 9+ |
| Browser | Chrome/Edge/Firefox/Safari versi terkini |
| Turso DB | Akses URL libSQL + auth token |
| Disk | 200 MB (kode + dependencies). Folder upload bertambah seiring pemakaian. |

> 💡 Inti — ini adalah aplikasi Next.js 14 yang menjalankan frontend dan
> backend dalam satu proses Node. Tidak butuh server PHP, Java, atau
> sejenisnya.

## 2.2 Setup Pertama Kali

### Langkah 1 — Clone & install

```bash
git clone <repo-url> fieldops
cd fieldops
npm install
```

### Langkah 2 — Siapkan environment

Buat file `.env.local` di root proyek:

```env
TURSO_DATABASE_URL=libsql://<nama-db>.aws-<region>.turso.io
TURSO_AUTH_TOKEN=<token-RW>
```

Cara membuat database dan token Turso:

```bash
# Install CLI
brew install tursodatabase/tap/turso  # macOS
# atau curl -sSfL https://get.tur.so/install.sh | bash

turso auth login
turso db create fieldops
turso db show fieldops --url        # → TURSO_DATABASE_URL
turso db tokens create fieldops     # → TURSO_AUTH_TOKEN
```

> ⚠️ Awas — token ber-permission RW. Jangan commit `.env.local` (sudah
> di-gitignore secara default).

### Langkah 3 — Jalankan dev server

```bash
npm run dev
```

Aplikasi siap di `http://localhost:3000`. Saat halaman atau API pertama
diakses, schema akan auto-migrate dan data seed akan terisi.

### Langkah 4 — Verifikasi

```bash
curl http://localhost:3000/api/health
# → {"ok":true,"time":"..."}
```

Buka browser ke `http://localhost:3000` — Anda akan langsung melihat
dashboard dengan ticket, teknisi, dan review contoh.

## 2.3 Build & Production

```bash
npm run build
npm run start
```

`npm run start` menjalankan Next.js production server di port 3000
secara default. Set `PORT=3001 npm run start` untuk port custom.

Untuk deploy:

- **Vercel** — set `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` di
  Environment Variables. Folder `public/uploads/` di Vercel bersifat
  ephemeral; sebaiknya ganti ke S3/R2 untuk file persisten (lihat
  chapter 10).
- **VPS / Container** — `npm run build && npm run start`. Pastikan
  folder `public/uploads/` writable.

## 2.4 Struktur Folder

```
.
├─ src/
│  ├─ app/                  # Routes & API (App Router)
│  │  ├─ api/               # REST endpoints
│  │  ├─ chat/              # Halaman chat
│  │  ├─ tickets/           # Halaman tickets
│  │  ├─ technicians/       # Halaman technicians
│  │  ├─ ...                # Halaman lain
│  │  └─ actions.ts         # Server Actions ticket/SPK/dst
│  ├─ components/           # Komponen UI reusable
│  └─ lib/                  # DB client, repo, types, utils, schema
├─ public/
│  └─ uploads/              # File upload chat (gitignored)
├─ scripts/                 # Skrip uji E2E
├─ docs/                    # Manual book ini
├─ prd.md                   # Product Requirement Document asli
├─ tailwind.config.ts
├─ next.config.mjs
└─ package.json
```

## 2.5 Auto-Seed

Saat aplikasi dijalankan dan tabel `tickets` masih kosong, sistem
otomatis akan:

1. Migrasi schema (idempotent).
2. Seed system users (Admin, Super Admin, dan setiap teknisi sebagai
   user untuk chat).
3. Seed customers, technicians, tickets, SPK, ratings, dan activity
   timeline contoh.

Untuk **reset data** seluruhnya, hapus semua tabel di Turso:

```bash
turso db shell fieldops "DROP TABLE IF EXISTS attachments;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversation_members;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS rating_tokens;
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS ba;
DROP TABLE IF EXISTS spk;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS technicians;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;"
```

Lalu refresh halaman — schema akan dibuat ulang dan diisi seed.

## 2.6 Folder `public/uploads/`

- Otomatis dibuat oleh API `/api/uploads` saat upload pertama.
- Menyimpan attachment chat (gambar/file).
- Sudah masuk `.gitignore` agar tidak ikut di-commit.
- Untuk deploy serverless (Vercel/Netlify), folder ini bersifat
  ephemeral. Ganti ke S3/Cloudflare R2 di chapter 10.

## 2.7 Cek Sehat (Smoke Test)

Sebagai sanity check, ada 2 skrip:

```bash
# Smoke test 13 routes
/bin/sh ./scripts/check-routes.sh

# Test komprehensif 89 cek (page + API + lifecycle)
/bin/sh ./scripts/full-check.sh

# Test fitur chat 38 cek (CRUD + upload + polling)
/bin/sh ./scripts/chat-check.sh
```

Total: 127+ test E2E yang bisa dijalankan kapan saja untuk validasi.
