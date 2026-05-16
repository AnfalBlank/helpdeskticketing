# 10. Roadmap & Catatan Teknis

Daftar prioritas pengembangan lanjutan dan catatan arsitektur.

## 10.1 Prioritas Tinggi

### Authentication & Authorization
- Tambah NextAuth.js dengan provider email + OAuth (Google).
- Hilangkan user switcher demo, ganti login screen sungguhan.
- Role gate di Server Action / API route via helper
  `requireRole("admin")`.
- Multi-session per user.

### Customer Portal
- Halaman tracking ticket via link unik (mis.
  `/track/<ticket-token>`).
- Approval BA dilakukan customer langsung di link tracking.
- Notifikasi otomatis saat status berubah.

### Real-time (WebSocket / SSE)
- Ganti polling chat dengan WebSocket / Server-Sent Events.
- Live update timeline aktivitas ticket.
- Typing indicator & presence (online/offline).

### File Storage
- Migrasi `public/uploads/` ke S3 / Cloudflare R2 / Supabase Storage.
- Image optimization & thumbnail generation.
- Dukungan upload langsung ke storage (presigned URL).

## 10.2 Prioritas Menengah

### Multi-tenant SaaS
- Tabel `tenants` & semua entitas direlasikan ke `tenant_id`.
- Subdomain per tenant (`acme.fieldops.app`).
- Billing per tenant.

### Advanced Scheduling
- Multi-SPK per ticket (multi-visit).
- Conflict detection (slot bentrok antar SPK).
- Drag-and-drop di calendar untuk reschedule.
- Recurring schedules.

### Analytics yang Lebih Dalam
- Heatmap aktivitas teknisi per area.
- Sentiment analysis komentar (NLP).
- Export laporan ke PDF/Excel.
- Custom date range untuk semua chart.

### Mobile Native
- PWA dengan service worker untuk offline-first.
- Push notification (Web Push).
- Camera integration langsung dari composer chat & BA.

## 10.3 Prioritas Rendah

### Workflow Engine
- Custom rules per tenant (auto-assign berdasarkan area + skill).
- Approval chain (BA → supervisor → customer → close).
- Auto-escalate SLA ke supervisor.

### Knowledge Base
- Solusi tipikal disimpan & diakses dari ticket detail.
- Auto-suggest jawaban berdasarkan kata kunci issue.

### AI Features
- Auto-classify ticket category & priority dari deskripsi.
- Predict SLA risk berdasarkan kategori + teknisi.
- Suggest teknisi terbaik berdasarkan history.

## 10.4 Catatan Arsitektur

### Server Actions vs REST
- **Server Actions** dipakai untuk mutasi yang dipanggil dari UI sendiri.
  Mereka otomatis otomatis revalidate path dan support form.
- **REST API** dipakai untuk:
  - Polling client-side (chat).
  - Integrasi eksternal (webhooks WhatsApp, dll).
  - Skenario testing (curl).

### Repo Pattern
Semua akses DB lewat fungsi di `src/lib/repo.ts` dan
`src/lib/chat-repo.ts`. Server Action / API route memanggil repo, bukan
SQL langsung. Ini memudahkan ganti DB di masa depan (mis. PostgreSQL).

### State Management
- Tidak ada state library (Redux / Zustand / dll).
- Server Component fetch data → Client Component menerima sebagai prop.
- Untuk re-fetch setelah mutasi: `router.refresh()` atau
  `revalidatePath`.
- Polling untuk data semi-real-time (chat, unread count).

### Type Safety
- Type Ticket/Technician/SPK/dll didefinisikan sekali di
  `src/lib/types.ts` dan dipakai di server + client.
- DB row type-cast ke domain type lewat `rowToXxx()` di repo.
- Tidak ada type generated dari DB; cukup manual karena schema
  relatif kecil dan stabil.

### Error Handling
- Server Action mengembalikan `{ ok, error? }` untuk error logic.
- API route memakai HTTP status code yang sesuai (400/403/404/etc).
- Client Component menampilkan error inline (tidak modal toast) untuk
  konsistensi.

## 10.5 Migrasi DB di Masa Depan

Saat skema berkembang:

1. Tambahkan `ALTER TABLE` baru di akhir array `migrate()`.
2. Pastikan idempotent (gunakan `IF NOT EXISTS` jika memungkinkan).
3. Untuk migrasi data, buat fungsi terpisah `seedXxx()` dengan check
   apakah sudah jalan (tabel `migrations` sebagai marker).

Contoh struktur migrations versioned (jika butuh):

```ts
const MIGRATIONS = [
  { id: "001_initial", up: ["CREATE TABLE ..."] },
  { id: "002_add_tags", up: ["ALTER TABLE tickets ADD COLUMN tags TEXT DEFAULT '[]'"] }
];
```

## 10.6 Performance Considerations

- Turso edge replicas: deploy ke region terdekat dengan user.
- Cache hasil query yang sering dipanggil (mis. list teknisi top 3) di
  Redis untuk skala besar.
- Lazy-load komponen berat (Recharts) — sudah Client Component.
- Untuk traffic tinggi: tambahkan rate limiter di middleware
  (`src/middleware.ts`).

## 10.7 Security Hardening

- Tambah CSP header di `next.config.mjs`.
- Validasi input di server-side (saat ini banyak yang masih trust
  client untuk performa). Pakai Zod schema untuk validasi REST API.
- Sanitize HTML untuk komentar / pesan (saat ini render plain text,
  cukup aman).
- Audit log: tambahkan tabel `audit_log` dengan trigger DB / hook.

## 10.8 Testing Lanjutan

Tambahan ke skrip yang sudah ada:

- **Unit tests** untuk fungsi repo pakai Vitest.
- **Component tests** pakai Testing Library + React.
- **E2E** pakai Playwright untuk skenario UI (klik tombol, isi form).
