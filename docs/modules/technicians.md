# Modul Technicians & Performance

Profil teknisi, leaderboard, dan engine performa.

## Path

| Path | Deskripsi |
|---|---|
| `/technicians` | List + leaderboard. |
| `/technicians/[id]` | Profil dengan tab Overview / Performance / Schedule / Reviews. |

## Field

| Field | Keterangan |
|---|---|
| `name`, `role`, `region` | Identitas dasar. |
| `skills[]` | Daftar skill (mis. Networking, CCTV, Server). |
| `available` | Boolean status ketersediaan. |
| `rating` | Rata-rata rating bintang (0–5). |
| `totalSpk` | Jumlah SPK selesai. |
| `difficultyScore` | Rata-rata difficulty terbobot. |
| `slaScore` | Persentase ticket selesai dalam SLA. |
| `efficiencyScore` | Rata-rata efisiensi waktu. |
| `finalScore` | Skor agregat 0–100. |

## Performance Formula

```
Final Score = 0.4×Difficulty + 0.2×SLA + 0.2×(Rating/5×100) + 0.2×Efficiency
```

Komponen `Difficulty`, `SLA`, `Efficiency` saat ini di-set manual / saat
seed. `Rating` & `totalSpk` & `finalScore` di-recompute otomatis setiap
ada rating baru via `recomputeTechnicianStats()`.

## Halaman List

- **Leaderboard 3 teratas** (medali emas/perak/perunggu).
- **Search** by nama / area / skill.
- **Filter** Semua / Available / Busy.
- **Card** menampilkan avatar dengan dot status, rating, region, skill
  pills.

## Halaman Profil

- Header: avatar, nama, role, region, status, **toggle availability**
  langsung dari chip.
- 4 stat: Final Score, Total SPK, Rating, SLA Score.
- Tombol: Telpon, Chat, **Edit**, **Hapus**.
- Tab:
  - **Overview** — skills + catatan ringkas.
  - **Performance** — bar chart 4 komponen skor.
  - **Schedule** — daftar SPK aktif/lalu dengan link ke ticket.
  - **Reviews** — semua review yang ditujukan ke teknisi ini.

## Aturan

- Teknisi yang dihapus juga menyebabkan SPK & rating mereka ikut dihapus
  (FK `ON DELETE CASCADE`).
- Toggle availability mempengaruhi auto-recommendation di pembuatan
  ticket dan tampilan calendar.

## API

- `GET /api/technicians` — list semua teknisi.
- `POST /api/technicians` — create. Body: `{ name, role?, region?, skills? }`.
- `GET /api/technicians/[id]` — detail.
- `PATCH /api/technicians/[id]` — update partial. Body: `{ name?, role?, region?, skills?, available? }`.
- `DELETE /api/technicians/[id]`.

## Tips Operasional

- Tag skill yang spesifik untuk membantu auto-recommendation.
- Jaga `available=true` saat siap menerima penugasan.
- Lihat tab **Performance** rutin untuk identifikasi area perbaikan.
