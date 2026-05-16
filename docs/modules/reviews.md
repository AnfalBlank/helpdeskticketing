# Modul Reviews & Rating

Aggregator feedback customer dari rating publik.

## Path

| Path | Deskripsi |
|---|---|
| `/reviews` | List + statistik. |
| `/rating/[token]` | Halaman publik untuk customer submit rating. |

## Komponen Halaman Reviews

### Statistik

- **Average Rating** — rata-rata bintang dari semua review, plus
  distribution bar 1–5 ⭐.
- **Positive Sentiment** — persentase rating ≥ 4 ⭐.
- **Total Komentar** — jumlah review.

### Filter & Search

- Filter rating: Semua / 5 ⭐ / 4 ⭐ / ≤3 ⭐.
- Search by nama customer atau isi komentar.

### Daftar

Setiap kartu review menampilkan:
- Customer
- Bintang
- Tanggal
- Komentar
- Tags (dari quick tags saat submit)
- Teknisi yang dinilai (dengan avatar)

## Halaman Rating Publik

- URL: `/rating/<token>`
- Token: 1 token = 1 rating, valid 7 hari.
- UI: gradient brand bar, full screen, fokus tunggal pada penilaian.

### Validasi Token

- **Tidak ditemukan** → state “Link tidak valid”.
- **Sudah dipakai** → state “Link sudah digunakan”.
- **Kadaluarsa** → state “Link kadaluarsa”.
- **Valid** → tampil form dengan info ticket + teknisi.

### Komponen Form

1. Bintang 1–5 dengan label dinamis (“Sangat kurang” → “Sangat bagus”).
2. Quick tags: Cepat, Profesional, Ramah, Komunikatif, Solutif, Tepat
   waktu (toggle multi-select).
3. Komentar bebas (opsional).
4. Tombol **Kirim Penilaian**.
5. Setelah submit → screen terima kasih + tag yang dipilih ditampilkan
   ulang.

## Side Effects Saat Submit

1. Insert ke `ratings` (ticket_id, technician_id, customer_id, rating,
   comment, tags).
2. Set token `is_used = 1`.
3. Recompute teknisi: rating rata-rata, total SPK, final score.
4. Insert activity ke timeline ticket terkait.

## Cara Generate Link Rating

Lihat panduan admin di [04-admin-guide.md](../04-admin-guide.md#48).
Singkatnya:

1. Set ticket ke Resolved/Closed.
2. Buka tab Rating di detail ticket.
3. Klik **Generate Link Rating** — link otomatis disalin ke clipboard.
4. Bagikan ke customer.

## API

- `POST /api/rating-tokens` body `{ ticketId }` → `{ token }`.
- `POST /api/ratings` body `{ token, rating, comment?, tags? }`.
- `GET /api/reviews` → list semua review.

Lihat [API Reference](../07-api-reference.md#rating).

## Tips

- Kirim link maksimal 24 jam setelah Resolved untuk respon yang lebih
  baik.
- Pantau kategori rating ≤3 ⭐ untuk identifikasi kasus yang perlu
  follow-up.
- Tags membantu identifikasi pola: jika banyak tag “Tepat waktu” →
  teknisi konsisten; jika banyak rating 4 dengan komentar “komunikasi
  lambat” → fokus area training.
