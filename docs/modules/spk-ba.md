# Modul SPK & BA

SPK (Surat Perintah Kerja) adalah penugasan onsite. BA (Berita Acara)
adalah laporan hasil pekerjaan setelah SPK dieksekusi.

## SPK

### Tujuan

- Penugasan resmi teknisi ke lokasi customer.
- Mencatat waktu mulai-selesai untuk hitung efisiensi & SLA.
- Sumber data Calendar / Scheduling.

### Halaman & Akses

| Path | Deskripsi |
|---|---|
| `/spk` | List SPK dengan filter status & search. |
| `/tickets/[id]` (tab SPK) | SPK milik ticket terkait. |
| `/calendar` | Visualisasi SPK per teknisi & per minggu. |

### Field

| Field | Keterangan |
|---|---|
| `spkNumber` | Auto: `SPK/YYYY/MM/NNNN`. |
| `ticketId` | Ticket pemicu. |
| `technicianId` | Teknisi yang ditugaskan. |
| `start`, `end` | ISO datetime. |
| `location` | Alamat onsite. |
| `status` | Scheduled / On The Way / Onsite / Completed / Cancelled. |

### Status Lifecycle

```
Scheduled  →  On The Way  →  Onsite  →  Completed
                                          ↑
                                        BA isi & approve
```

`Cancelled` bisa di-set kapan saja jika perlu.

### Aturan

- SPK dibuat dari halaman detail ticket (modal **Generate SPK**).
- Pembuatan SPK otomatis assign teknisi ke ticket dan ubah status
  ticket ke In Progress.
- Hanya bisa ada satu SPK aktif per ticket di rilis ini (lihat repo
  `getTicketSPK`). Untuk multi-visit, bisa diperluas di rilis berikut.

### API

- `GET /api/spk`
- `POST /api/spk`
- `PATCH /api/spk/[id]` (update status)
- `DELETE /api/spk/[id]`

---

## BA (Berita Acara)

### Tujuan

- Bukti tertulis hasil pekerjaan onsite.
- Memuat deskripsi, foto, dan persetujuan customer.
- Wajib sebelum ticket bisa di-Close untuk pekerjaan onsite.

### Field

| Field | Keterangan |
|---|---|
| `spkId` | SPK induk. Satu BA per SPK. |
| `description` | Deskripsi pekerjaan. |
| `photoUrls[]` | Array URL foto (placeholder; storage diintegrasikan terpisah). |
| `customerSignature` | TTD digital (placeholder). |
| `approvedAt` | Set saat di-approve. Null = belum approve. |

### Workflow

1. Teknisi membuka tab **BA** di detail ticket.
2. Tulis deskripsi pekerjaan (kondisi awal → langkah → hasil).
3. (Opsional) Upload foto pengerjaan.
4. Klik **Simpan BA**.
5. Admin/customer me-review → klik **Approve**.
6. `approvedAt` terisi. Status ticket bisa diubah ke Resolved.

### Validasi

- BA hanya bisa diisi kalau SPK ada.
- Deskripsi wajib non-kosong saat simpan.
- Approval hanya bisa dilakukan pada BA yang sudah disubmit.

### API (via Server Action saat ini)

BA saat ini hanya bisa diakses lewat halaman UI (Server Action
`saveBAAction`, `approveBAAction`). Endpoint REST opsional bisa ditambah
mengikuti pola modul lain.

## Skenario Umum

### Onsite single-visit (selesai dalam 1 kunjungan)

```
Ticket Open → SPK Scheduled → On The Way → Onsite → Completed
       → BA filled → BA Approved → Ticket Resolved → Rating link
```

### Onsite multi-visit

Saat ini hanya 1 SPK per ticket. Bila perlu kunjungan lanjutan:
- Selesaikan SPK pertama, isi BA dengan catatan “Perlu kunjungan
  lanjutan”.
- Set status ticket ke `In Progress` bukan Resolved.
- Buat ticket follow-up baru (rencana untuk multi-SPK ada di roadmap).

### Pembatalan onsite

- Set SPK status ke `Cancelled` dari tab SPK.
- Catatkan alasan via **Komentar** di Timeline.
- Reassign atau buat SPK baru kalau diperlukan.
