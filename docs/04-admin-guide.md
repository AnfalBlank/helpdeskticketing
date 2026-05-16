# 4. Panduan Pengguna — Admin / Dispatcher

Sebagai admin, Anda adalah pusat operasional FieldOps: menerima ticket,
melakukan triase, memilih teknisi, menjadwalkan onsite, mengawasi SLA,
dan memastikan customer puas.

## 4.1 Login Singkat (Demo)

Saat ini autentikasi penuh belum ada. Default user adalah “Admin
Dispatcher”. Untuk testing, klik avatar di kanan atas TopBar → pilih
user lain.

## 4.2 Tour Dashboard

Saat membuka `http://localhost:3000`:

- **4 stat card** di atas: Open Tickets, Resolved, Overdue SLA, Teknisi
  Tersedia.
- **Perlu Perhatian** — 4 ticket prioritas tertinggi (Critical → Low).
- **SLA AI Alert** — ringkasan ticket yang akan/sudah lewat SLA.
- **Top Performer** — top 3 teknisi (berdasarkan Final Score).
- **Review Terbaru** — 2 review terbaru dari customer.

Setiap card bisa diklik untuk drill-down ke detail terkait.

## 4.3 Menerima & Membuat Ticket

### Buat manual

1. Klik tombol **+ New Ticket** di TopBar (desktop) atau FAB “+” di
   bottom nav (mobile).
2. Isi:
   - **Customer** (nama perusahaan/orang)
   - **Judul Issue** singkat dan jelas
   - **Deskripsi** detail
   - **Kategori** (Networking / CCTV / Server / dll)
   - **Channel** (Web / WhatsApp / Email / Phone)
   - **Prioritas** — tentukan SLA dan difficulty default
3. Klik **Submit Ticket** → diarahkan ke detail ticket.

### Otomatis

Ticket bisa juga masuk via REST API (chapter 15) untuk integrasi
WhatsApp/Email/forms eksternal.

## 4.4 Triage & Assign Teknisi

Di halaman detail ticket:

1. Klik **Assign Teknisi** → modal dengan daftar teknisi (dengan rating,
   skor, dan status available/busy).
2. Pilih satu → status ticket otomatis berubah ke **In Progress** dan
   tercatat di Timeline.
3. Untuk **reassign**, ulangi langkah yang sama.

> 📌 Tip — gunakan **Generate SPK** langsung kalau langsung mau atur
> jadwal onsite. SPK akan otomatis assign teknisi dan ubah status.

## 4.5 Generate SPK

1. Di detail ticket, klik **Generate SPK**.
2. Modal akan muncul: pilih teknisi, jam mulai, jam selesai, lokasi.
3. Klik **Buat SPK**. Ticket otomatis ter-assign ke teknisi tersebut
   dengan status In Progress.
4. SPK kini tampil di tab **SPK** detail ticket dan di halaman
   `/spk` (Work Orders).

## 4.6 Memantau Status SPK

Di halaman `/spk`:

- Filter berdasarkan status (Scheduled, On The Way, Onsite, Completed,
  Cancelled).
- Cari berdasarkan nomor SPK / customer / judul.
- Update status langsung dari kartu via dropdown (untuk admin yang juga
  jadi koordinator lapangan).

## 4.7 Monitoring SLA

- Setiap ticket card menampilkan **SLA progress bar**:
  - Hijau (<50%) — aman.
  - Kuning (50–80%) — perhatikan.
  - Oranye (80–100%) — mendekati SLA.
  - Merah (>100%) — overdue.
- Status “Overdue” di-set manual atau via job (saat ini manual);
  developer bisa menambah cron job untuk auto-detect.
- Halaman `/analytics` menyajikan SLA Compliance per minggu.

## 4.8 Approve BA & Generate Rating Link

1. Setelah teknisi mengisi BA, buka tab **BA** di detail ticket.
2. Cek deskripsi & foto pengerjaan.
3. Klik **Approve** kalau sudah benar.
4. Setelah ticket di-set **Resolved**/**Closed**, klik tab **Rating** →
   **Generate Link Rating**. Link otomatis disalin ke clipboard.
5. Bagikan link ke customer via WA/Email.

## 4.9 Kelola Tim Teknisi

Di halaman `/technicians`:

- **Leaderboard** 3 teratas berdasarkan Final Score.
- **Tambah Teknisi** lewat tombol di kanan atas — isi nama, role, area,
  dan skill (pisah dengan koma).
- Klik kartu teknisi untuk masuk profil:
  - Edit/Hapus
  - Toggle status Available/Busy (klik chip status)
  - Lihat Schedule, Reviews, Performance breakdown.

## 4.10 Komunikasi Tim — Chat

- Klik ikon Chat di sidebar atau bell di bottom nav (mobile).
- Direct chat dengan teknisi tertentu (idempotent — chat lama akan
  dibuka kembali, bukan dibuat baru).
- Group chat (mis. “Tim Maintenance”) — pilih min 2 anggota.
- Lampirkan file/gambar lewat ikon 📎 (max 10 MB).
- Pesan baru muncul otomatis lewat polling 4 detik.

## 4.11 Settings

Di `/settings`:

- Profil organisasi
- Notifikasi (toggle email / WhatsApp / push)
- Integrasi API (WhatsApp endpoint, webhook secret)
- Keamanan (2FA, idle timeout)
- Bahasa & Region
- Billing

## 4.12 Tips Harian Admin

- Mulai pagi dengan dashboard → cek **Overdue SLA** dan **Perlu Perhatian**.
- Gunakan filter `Overdue` di halaman `/tickets` untuk batch review.
- Buka chat dengan group teknisi setiap pagi untuk briefing.
- Setiap akhir hari, cek `/analytics` untuk pastikan tren tetap baik.

## 4.13 Skenario Umum

### Customer komplain via WA

1. Buat ticket manual dengan channel `WhatsApp`.
2. Assign ke teknisi terdekat (lihat region di kartu).
3. Generate SPK kalau perlu onsite.
4. Setelah selesai, generate rating link → kirim balik via WA.

### Ticket darurat (Critical)

1. Buat ticket dengan prioritas `Critical` (SLA 4 jam).
2. Tag teknisi senior (rating tinggi).
3. Buat SPK dengan jadwal segera.
4. Pantau via `/calendar` mode “Per Teknisi” untuk lihat slot teknisi.
5. Update status ke Onsite saat teknisi tiba.

### Reassign karena teknisi sakit

1. Buka detail ticket → klik **Assign Teknisi** → pilih teknisi
   pengganti.
2. (Opsional) update SPK jika ada.
3. Beri catatan via tab **Timeline** dengan komentar internal.
