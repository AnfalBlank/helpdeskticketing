# 5. Panduan Pengguna — Teknisi

Sebagai teknisi, Anda menerima penugasan, mengerjakan onsite, mengisi
BA, dan menjaga performa.

## 5.1 Login

Klik avatar di kanan atas TopBar → pilih nama Anda dari list. (Saat ini
demo; sistem login penuh akan ditambah di rilis berikutnya.)

## 5.2 Lihat Penugasan

### Via halaman Tickets

- Buka `/tickets`.
- Filter status `In Progress`, `Onsite`, atau `Open`.
- Cari berdasarkan customer/judul.

### Via halaman Calendar

- Buka `/calendar`.
- Mode **Per Teknisi** — lihat slot Anda per jam.
- Mode **Mingguan** — lihat distribusi kerja sepekan.
- Klik event SPK untuk masuk ke ticket terkait.

### Via Profil saya

- Buka `/technicians/<id-saya>`.
- Tab **Schedule** — daftar SPK aktif.
- Tab **Performance** — breakdown skor.
- Tab **Reviews** — feedback customer.

## 5.3 Update Status Ticket

Saat berangkat dan tiba di lokasi:

1. Buka detail ticket.
2. Ubah dropdown status:
   - **Onsite** saat tiba.
   - **Resolved** saat selesai.
3. Atau, di tab **SPK**, klik tombol status SPK (Scheduled → On The
   Way → Onsite → Completed).

## 5.4 Komunikasi Selama Pekerjaan

- Tab **Timeline** di detail ticket: tulis komentar update (apa yang
  ditemukan, apa yang dilakukan).
- Modul **Chat** untuk koordinasi cepat dengan dispatcher atau teknisi
  lain (1-on-1 atau group).

## 5.5 Mengisi Berita Acara (BA)

Setelah pekerjaan selesai onsite:

1. Buka detail ticket → tab **BA**.
2. Tulis deskripsi pekerjaan (kondisi awal, langkah perbaikan, hasil).
3. Lampiran foto (saat ini placeholder; integrasi storage akan ditambah).
4. Klik **Simpan BA**.
5. Customer/admin lalu meng-Approve BA.
6. Setelah di-Approve, ticket bisa di-Resolve.

> ⚠️ Awas — BA harus diisi dulu sebelum ticket onsite di-Close. Ini
> membantu audit dan rating customer.

## 5.6 Lampirkan File di Chat

- Klik 📎 di composer chat.
- Pilih file (gambar atau dokumen).
- Maksimum 10 MB per file.
- Tipe yang didukung: PNG/JPG/WebP/GIF, PDF, DOC, XLS, CSV, ZIP, TXT.
- Klik gambar untuk preview / file untuk download.

## 5.7 Optimalkan Performa Anda

- **Difficulty** — terima ticket level Hard/Critical kalau Anda mampu;
  itu menambah Difficulty Score Anda.
- **SLA** — selesaikan tepat waktu untuk menjaga SLA Score.
- **Rating** — komunikasi sopan, kerja rapi, dan upload foto BA yang
  jelas — biasanya menghasilkan rating tinggi.
- **Efficiency** — kerjakan dalam estimasi waktu yang masuk akal.

Semua faktor di atas berkontribusi ke **Final Score** Anda yang muncul
di leaderboard.

## 5.8 Gunakan Mobile

Aplikasi sepenuhnya responsive:

- **Bottom nav**: Home, Tickets, FAB “+”, Schedule, Chat.
- Drawer menu (tap icon hamburger) untuk akses ke Reviews, Analytics,
  Settings, Work Orders, Technicians.
- Gunakan kamera HP untuk dokumentasi BA (saat upload langsung
  diintegrasikan).

## 5.9 FAQ Teknisi Singkat

- **Q: Saya gak bisa Resolve, ada error?**
  A: Pastikan SPK sudah ada (untuk onsite) dan BA sudah di-isi serta
  di-approve.
- **Q: Bagaimana balas chat dispatcher?**
  A: Buka modul Chat, pilih conversation. Pesan baru muncul otomatis
  setiap 4 detik.
- **Q: Bisa terima notifikasi ticket baru?**
  A: Saat ini polling 8 detik via badge. Push notification belum;
  bisa ditambah lewat WebSocket/PWA notification (lihat roadmap).
