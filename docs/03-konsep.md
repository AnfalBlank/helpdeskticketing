# 3. Konsep & Lifecycle

## 3.1 Alur End-to-End

```
Customer → Buat Ticket
       ↓
Admin → Triage & Assign teknisi
       ↓
Remote handling (jika cukup)  ─── selesai → Resolved → Rating
       │
       └── jika perlu onsite ↓
                 Generate SPK + Schedule Teknisi
                 ↓
                 Teknisi onsite (status: On The Way → Onsite)
                 ↓
                 Submit BA (deskripsi + foto)
                 ↓
                 Customer Approve BA
                 ↓
                 Status → Resolved
                 ↓
                 Generate link rating → kirim ke customer
                 ↓
                 Customer submit rating + tags + komentar
                 ↓
                 Update teknisi performance (rating + score)
                 ↓
                 Close Ticket
```

## 3.2 Status Lifecycle Ticket

| Status | Arti | Transisi yang valid |
|---|---|---|
| **Open** | Baru dibuat, belum ditugaskan. | → In Progress |
| **In Progress** | Sudah di-assign, sedang dikerjakan remote/persiapan onsite. | → Onsite, Resolved |
| **Onsite** | Teknisi sedang di lokasi. | → Resolved |
| **Resolved** | Pekerjaan selesai. `resolved_at` otomatis terisi. | → Closed, → Open (re-open) |
| **Closed** | Ticket ditutup secara final. | (final) |
| **Overdue** | Telah melewati SLA tanpa resolved. | → In Progress, → Resolved |

> 💡 Inti — saat status di-set ke `Resolved` atau `Closed`, kolom
> `resolved_at` otomatis terisi waktu sekarang. Ini dipakai untuk
> menghitung Avg Resolution Time di Analytics.

## 3.3 Prioritas & SLA Default

| Prioritas | Default SLA | Default Difficulty |
|---|---|---|
| Critical | 4 jam | 5 |
| High | 8 jam | 3 |
| Medium | 24 jam | 2 |
| Low | 48 jam | 1 |

SLA otomatis dihitung saat ticket dibuat dari `now() + slaHours`.
Difficulty bisa dioverride manual saat update.

## 3.4 Status Lifecycle SPK

| Status | Arti |
|---|---|
| **Scheduled** | Sudah dijadwalkan, teknisi belum berangkat. |
| **On The Way** | Teknisi dalam perjalanan. |
| **Onsite** | Teknisi tiba di lokasi dan sedang bekerja. |
| **Completed** | Pekerjaan selesai, BA siap diisi. |
| **Cancelled** | Dibatalkan. |

## 3.5 Difficulty Score System

| Skala | Label | Bobot |
|---|---|---|
| 1 | Easy | 1 |
| 2 | Medium | 2 |
| 3 | Hard | 3 |
| 5 | Critical | 5 |

## 3.6 Performance Score Teknisi

Final Score teknisi dihitung dari 4 komponen terbobot:

```
Final Score = (40% × Difficulty Score)
            + (20% × SLA Score)
            + (20% × Rating Score [0-100])
            + (20% × Efficiency Score)
```

- **Difficulty Score** — rata-rata bobot kesulitan ticket yang
  diselesaikan.
- **SLA Score** — persentase ticket yang selesai dalam SLA.
- **Rating Score** — `(rata-rata rating bintang ÷ 5) × 100`.
- **Efficiency Score** — rata-rata efisiensi waktu (waktu aktual vs
  estimasi).

Skor di-recompute otomatis setiap kali ada rating baru.

## 3.7 Rating System

- Setelah ticket Resolved/Closed, admin bisa **Generate Link Rating**.
- Sistem membuat token unik dengan masa berlaku **7 hari** dan flag
  `is_used = false`.
- Customer membuka `/rating/<token>` di luar aplikasi (bisa diberikan
  via WhatsApp atau Email).
- Saat submit, token ditandai `is_used = true` agar tidak bisa dipakai
  ulang.
- Validasi token: cek keberadaan, expiry (`expires_at`), dan flag used.
- Hasil rating tersimpan di `ratings` dengan link ke `ticket_id`,
  `technician_id`, dan `customer_id`.

## 3.8 Role & Permission

| Role | Akses |
|---|---|
| **Customer** | Buka link rating publik, bisa lihat status ticket via link sharing (saat ini belum ada portal customer dedicated). |
| **Technician** | Lihat dashboard, ticket assigned, isi BA, chat. |
| **Admin Dispatcher** | Semua operasional + assign + manage SPK + generate rating link. |
| **Super Admin** | Semua + settings + analytics. |

> 📌 Tip — saat ini autentikasi belum ada. Role tersimpan di tabel
> `users` tapi belum dipakai sebagai gate. Lihat chapter 10 untuk plan
> integrasi auth.

## 3.9 Channel Komunikasi

Ticket dapat masuk via channel yang berbeda:

- **Web** — form di aplikasi
- **WhatsApp** — integrasi WhatsApp API (placeholder, bisa diintegrasikan)
- **Email** — placeholder
- **Phone** — input manual oleh dispatcher

## 3.10 Timeline Activity

Setiap perubahan signifikan pada ticket tercatat di tabel `activities`:

- `created` — ticket dibuat
- `assigned` — teknisi di-assign
- `status` — perubahan status
- `comment` — komentar internal/customer
- `spk` — SPK dibuat
- `ba` — BA disubmit/diapprove
- `rating` — rating customer masuk

Timeline ini ditampilkan di tab **Timeline** pada halaman detail
ticket, lengkap dengan actor (siapa yang melakukan) dan timestamp.
