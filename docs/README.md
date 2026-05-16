# FieldOps — Manual Book

Panduan lengkap penggunaan dan pengembangan platform Helpdesk, Ticketing,
& Field Service Management.

> Versi dokumen: 1.0 · 16 Mei 2026

## Daftar Isi

1. [Pengantar](./01-pengantar.md) — apa itu FieldOps, untuk siapa, dan
   gambaran besar fitur.
2. [Instalasi & Setup](./02-instalasi.md) — kebutuhan sistem, konfigurasi
   environment, koneksi Turso, menjalankan dev/production.
3. [Konsep & Lifecycle](./03-konsep.md) — alur kerja end-to-end ticket →
   SPK → BA → rating, role pengguna, dan istilah.
4. [Panduan Pengguna — Admin/Dispatcher](./04-admin-guide.md)
5. [Panduan Pengguna — Teknisi](./05-teknisi-guide.md)
6. [Panduan Pengguna — Customer](./06-customer-guide.md)
7. [Modul Tickets](./modules/tickets.md)
8. [Modul SPK & BA](./modules/spk-ba.md)
9. [Modul Calendar & Scheduling](./modules/calendar.md)
10. [Modul Technicians & Performance](./modules/technicians.md)
11. [Modul Reviews & Rating](./modules/reviews.md)
12. [Modul Chat & Attachment](./modules/chat.md)
13. [Modul Analytics](./modules/analytics.md)
14. [Settings](./modules/settings.md)
15. [API Reference](./07-api-reference.md)
16. [Database Schema](./08-database.md)
17. [Tips, FAQ, & Troubleshooting](./09-faq.md)
18. [Roadmap & Catatan Teknis](./10-roadmap.md)

## Cara Membaca Manual Ini

- **Pengguna umum (admin/teknisi/customer)**: cukup baca chapter 1, 3,
  dan panduan sesuai role Anda (4/5/6).
- **Project manager**: baca 1, 3, lalu skim modul-modul (chapter 7–14).
- **Developer**: baca 2, 15, 16 untuk integrasi dan kontribusi.
- **QA & support**: chapter 9 berisi skrip test dan cara reproduksi
  masalah umum.

## Konvensi

- Snippet command shell mengasumsikan macOS/Linux + zsh/bash.
- Endpoint API ditulis dengan format `METHOD /path`
  (contoh: `GET /api/tickets`).
- Indentasi & nama field mengikuti TypeScript camelCase di response;
  kolom DB tetap snake_case di skema.
- Catatan singkat ditandai 📌, peringatan ⚠️, poin penting 💡.
