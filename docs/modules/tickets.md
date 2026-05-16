# Modul Tickets

Inti dari sistem. Setiap permintaan support direkam sebagai ticket dengan
metadata lengkap untuk routing, monitoring, dan audit.

## Tujuan

- Mencatat seluruh permintaan dengan trace yang bisa diaudit.
- Membantu prioritasasi & SLA tracking.
- Jadi entry point ke modul SPK, BA, dan Rating.

## Halaman Terkait

| Path | Deskripsi |
|---|---|
| `/tickets` | List dengan filter status, search, dan badge counter. |
| `/tickets/new` | Form pembuatan ticket baru. |
| `/tickets/[id]` | Detail dengan tab Timeline / SPK / BA / Rating. |

## Field Penting

| Field | Tipe | Keterangan |
|---|---|---|
| `code` | string | Auto-generate `TKT-YYYYMMDD-NNN`. |
| `title` | string | Judul ringkas. |
| `description` | string | Detail issue. |
| `category` | string | Kategori (Networking, CCTV, dll). |
| `channel` | enum | Web/WhatsApp/Email/Phone. |
| `priority` | enum | Low/Medium/High/Critical. |
| `status` | enum | Open/In Progress/Onsite/Resolved/Closed/Overdue. |
| `difficulty` | 1/2/3/5 | Tingkat kesulitan. |
| `assignedTo` | string | ID teknisi atau null. |
| `slaDueAt` | ISO datetime | Auto dihitung dari prioritas. |
| `resolvedAt` | ISO datetime | Auto-set saat status → Resolved/Closed. |

## Workflow

1. **Create** — admin atau system membuat ticket. Status awal `Open`,
   `slaDueAt` dihitung dari priority.
2. **Assign** — admin pilih teknisi. Status → `In Progress`. Activity
   timeline dicatat.
3. **Generate SPK** (opsional) — buat penugasan onsite (lihat modul
   [SPK & BA](./spk-ba.md)).
4. **Update Status** — sepanjang pengerjaan: `Onsite`, `Resolved`,
   `Closed`. Setiap perubahan tercatat di Timeline.
5. **Generate Rating Link** — saat Resolved/Closed, admin bisa kirim
   link rating.
6. **Delete** — admin bisa hapus ticket (cascade ke SPK/BA/activities/
   ratings/tokens).

## Tindakan UI

- Tombol **Generate SPK** (modal: pilih teknisi, jadwal, lokasi).
- Tombol **Assign Teknisi** (modal pilih).
- Dropdown **Status**.
- Tombol **Hapus** (konfirmasi).
- Tombol **Komentar** (kirim komentar internal di Timeline).
- Tab **SPK** — lihat & update status SPK.
- Tab **BA** — isi & approve BA.
- Tab **Rating** — generate link / lihat rating yang masuk.

## Validasi

- Field wajib: `customer`, `title`, `description`. (Saat create.)
- Status hanya boleh nilai enum.
- `priority` hanya boleh `Low | Medium | High | Critical`.
- `difficulty` hanya boleh `1 | 2 | 3 | 5`.
- `resolvedAt` di-set otomatis, bukan dari user.

## Filter & Search

- Filter pills di `/tickets`: Semua, Open, In Progress, Onsite, Resolved,
  Overdue, Closed (semua dengan counter).
- Search: judul, kode, nama customer (case-insensitive, partial match).
- URL params: `/tickets?status=Open&q=jakarta` untuk shareable link.

## Otomasi & Integrasi

- Saat **SPK dibuat**, `assignedTo` ticket otomatis di-update dan status
  ke `In Progress`.
- Saat **status berubah ke Resolved/Closed**, `resolvedAt` otomatis
  terisi.
- Saat **rating dibuat**, technician stats di-recompute.

## API

Lihat [API Reference](../07-api-reference.md#tickets) untuk endpoint:

- `GET /api/tickets`
- `POST /api/tickets`
- `GET /api/tickets/[id]`
- `PATCH /api/tickets/[id]`
- `DELETE /api/tickets/[id]`
