# Modul Analytics

Dashboard insight performa operasional & kepuasan customer.

## Path

`/analytics`

## Stat Cards

| Card | Sumber data |
|---|---|
| Total Tickets | `COUNT(*)` dari `tickets`. |
| Resolved | Ticket dengan status Resolved/Closed. |
| Avg Resolution | Rata-rata `resolvedAt - createdAt` (hanya yang `resolvedAt` terisi). |
| Active Technicians | `available=true` / total teknisi. |

## Chart

### Ticket Trend (7 hari terakhir)

Bar chart ganda:
- **Open**: ticket yang dibuat hari itu.
- **Closed**: ticket yang resolved/closed hari itu.

### Kategori Issue

Pie chart berdasarkan `category` ticket. Membantu identifikasi area
operasi paling sibuk.

### SLA Compliance (4 minggu terakhir)

Line chart persentase ticket yang selesai dalam SLA per minggu:

```
SLA Compliance = (ticket selesai sebelum slaDueAt) / total ticket × 100
```

Untuk ticket yang belum resolved:
- Status `Overdue` → dianggap tidak compliant.
- Status lain (`Open`, `In Progress`, `Onsite`) → dianggap masih
  compliant (belum lewat).

## Aturan Hitung

- Semua dihitung dari DB, dynamic (tidak di-cache).
- Avg Resolution memakai `resolved_at - created_at`.
- Pie chart auto-sort dari kategori terbesar.

## API

Halaman ini server-rendered. Tidak ada endpoint khusus untuk analytics —
semua memakai `listTickets()` dan `listTechnicians()` dari repo, lalu
agregasi di server.

## Tips

- Cek SLA Compliance setiap akhir minggu untuk evaluasi tim.
- Gunakan kategori Issue untuk prioritaskan training (mis. kalau
  Networking dominan, fokus skill upgrade jaringan).
- Avg Resolution ideal mencerminkan SLA target. Kalau jauh di atas,
  evaluasi proses.
