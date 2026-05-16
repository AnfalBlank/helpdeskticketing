# Modul Chat & Attachment

Chat antar pengguna FieldOps (admin ↔ teknisi atau group), dengan
support attachment file & gambar.

## Path

| Path | Deskripsi |
|---|---|
| `/chat` | Layout split: sidebar daftar conversation + panel kosong. |
| `/chat/[id]` | Panel pesan untuk conversation tertentu. |

## Layout

- **Desktop**: 2 kolom — sidebar 300px + main panel.
- **Mobile**: sidebar full screen → klik conversation → panel full
  screen → tombol back.

## Membuat Chat Baru

Klik tombol `+` di header sidebar → modal dengan 2 tab:

### Direct (1-on-1)

- Cari user → klik untuk buka thread.
- **Idempotent**: chat dengan user yang sama akan reuse thread lama,
  bukan create ulang.

### Group

- Tulis nama group.
- Pilih min 2 anggota.
- Klik **Buat Group** → diarahkan ke thread.

## Mengirim Pesan

- Textarea auto-grow di composer.
- **Enter** untuk kirim. **Shift+Enter** untuk baris baru.
- Pesan langsung muncul (optimistic UI) dengan indikator “terkirim...”
  → ✓✓ saat berhasil.
- Jika gagal, indikator merah "gagal" muncul dan input dipulihkan
  untuk retry.

## Lampiran File / Gambar

1. Klik 📎 di composer.
2. Pilih satu atau lebih file.
3. Preview muncul di atas composer (image thumbnail / file card).
4. Bisa hapus preview sebelum kirim (klik X).
5. Tulis caption (opsional) → kirim.

### Batasan

- Maksimum 10 MB per file.
- MIME yang didukung:
  - **Image**: PNG, JPG, JPEG, WebP, GIF
  - **Document**: PDF, DOC/DOCX, XLS/XLSX, CSV, TXT
  - **Archive**: ZIP

### Penyimpanan

- File disimpan di `public/uploads/<id>_<safe-name>`.
- URL relatif bisa langsung dibuka via browser.
- Untuk produksi, ganti ke S3/R2 (lihat [Roadmap](../10-roadmap.md)).

## Polling & Unread

- Polling pesan baru setiap **4 detik** saat thread terbuka.
- Polling unread count global setiap **8 detik** untuk update badge di
  sidebar / bottom nav.
- Badge merah dengan angka muncul di item Chat saat ada unread.

## Mark As Read

- Saat membuka thread, otomatis dipanggil
  `POST /api/chat/conversations/[id]/read`.
- Saat polling deteksi pesan baru, juga auto mark read.

## Member & Permission

- Hanya member percakapan yang bisa baca/kirim. Non-member → 403.
- Hanya creator yang bisa hapus percakapan (cascade ke messages dan
  attachments).

## User Switcher (Demo)

Klik avatar di kanan atas TopBar → modal "Login sebagai" muncul:
- Daftar semua user.
- Klik untuk switch identity. Cookie `fieldops_uid` ter-update.
- Berguna untuk mensimulasikan chat 2-arah saat development/testing.

> ⚠️ Awas — mode switcher ini untuk demo. Di produksi, ganti dengan
> autentikasi nyata (lihat [Roadmap](../10-roadmap.md)).

## API

Lihat [API Reference](../07-api-reference.md#chat) untuk detail. Endpoint
utama:

- `GET /api/chat/me` — info user aktif + total unread.
- `POST /api/chat/me` body `{ userId }` — switch user (demo).
- `GET /api/chat/users` — list user (kecuali diri sendiri).
- `GET /api/chat/conversations` — list percakapan saya.
- `POST /api/chat/conversations` — direct atau group.
- `GET /api/chat/conversations/[id]` — detail.
- `DELETE /api/chat/conversations/[id]` — hapus (creator only).
- `GET /api/chat/conversations/[id]/messages?since=ISO` — list pesan.
- `POST /api/chat/conversations/[id]/messages` — kirim pesan.
- `POST /api/chat/conversations/[id]/read` — mark as read.
- `POST /api/uploads` — upload file (multipart).

## Validasi & Edge Cases

- Tidak bisa chat dengan diri sendiri.
- Pesan kosong + tanpa attachment ditolak.
- File > 10 MB → 413.
- MIME tidak didukung → 415.
- Group < 2 anggota → ditolak.
- Token / member yang tidak valid untuk read → 403.

## Tips Operasional

- Buat **group per area** (Tim Jakarta, Tim Tangerang) untuk briefing.
- Gunakan **direct chat** untuk koordinasi 1-on-1 (privasi).
- Lampirkan foto situasi onsite langsung ke chat sebagai dokumentasi
  cepat sebelum BA resmi.
