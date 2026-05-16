# 1. Pengantar

## 1.1 Apa Itu FieldOps?

FieldOps adalah platform terintegrasi untuk:

- **Helpdesk & Ticketing** — penerimaan dan triase masalah customer.
- **Field Service Management** — penjadwalan onsite, Surat Perintah Kerja
  (SPK), dan Berita Acara (BA).
- **Performance Tracking** — KPI teknisi berdasarkan difficulty, SLA,
  rating, dan efisiensi.
- **Customer Feedback** — pengumpulan rating dan komentar lewat link
  rating bertoken.
- **Komunikasi Tim** — chat antar pengguna dengan dukungan attachment
  file dan gambar.

Tujuan utamanya bukan sekadar “helpdesk”, melainkan menyatukan
seluruh siklus penanganan permintaan customer dari penerimaan hingga
penilaian, sambil memberi tim manajerial visibilitas penuh.

## 1.2 Untuk Siapa?

| Peran | Kebutuhan utama |
|---|---|
| **Customer** | Buat ticket, lacak progres, approve BA, kasih rating. |
| **Admin / Dispatcher** | Assign ticket, kelola SPK & jadwal, pantau SLA. |
| **Teknisi** | Terima penugasan, update status, isi BA, koordinasi via chat. |
| **Super Admin** | Konfigurasi sistem, monitoring global, analytics. |

## 1.3 Apa yang Bisa Anda Lakukan?

- Membuat ticket dengan auto-rekomendasi teknisi (skill + ketersediaan + skor).
- Generate SPK lengkap dengan jadwal dan lokasi onsite.
- Isi BA dengan deskripsi pekerjaan, foto bukti, dan persetujuan customer digital.
- Kirim link rating ke customer (sekali pakai, batas 7 hari).
- Lihat performa teknisi: rating bintang, jumlah SPK, breakdown skor.
- Pantau SLA real-time dengan progress bar dan alert prediktif.
- Chat 1-on-1 atau group dengan attachment file (max 10 MB) dan gambar.
- Analytics: tren ticket, kategori issue, SLA compliance.
- Filter, search, dan navigasi cepat di setiap modul.

## 1.4 Tech Stack Singkat

- **Frontend & Backend (full-stack)**: Next.js 14 App Router, React 18, TypeScript.
- **UI**: Tailwind CSS, lucide-react (icon), Recharts (chart).
- **Database**: Turso (libSQL — kompatibel SQLite) via `@libsql/client`.
- **Mutasi**: Server Actions (Next.js) untuk UI, REST API untuk integrasi luar.
- **File**: simpan lokal di `public/uploads/` (mudah diganti S3 di
  produksi).

## 1.5 Tampilan

- **Desktop**: sidebar navigasi kiri + topbar, layout multi-kolom.
- **Mobile**: bottom navigation dengan FAB “+” di tengah, drawer menu,
  panel full-screen, optimasi touch target.
- **Public page**: halaman rating customer (tanpa chrome, gradient brand
  bar, full-screen).

## 1.6 Apa yang BUKAN Cakupan FieldOps Saat Ini?

- Belum ada autentikasi penuh (login/password). Pengguna “current user”
  ditentukan via cookie (default Admin Dispatcher) dengan switcher untuk
  testing. Anda perlu menambah auth (mis. NextAuth) untuk produksi.
- Tidak ada multi-tenant penuh. Semua data berbagi satu DB.
- Tidak ada notifikasi push native; baru polling 4–8 detik untuk chat
  dan unread count. Push/WebSocket bisa ditambah.

## 1.7 Glosari Singkat

| Istilah | Arti |
|---|---|
| **Ticket** | Permintaan support yang masuk ke sistem. |
| **SPK** | Surat Perintah Kerja, dokumen penugasan teknisi onsite. |
| **BA** | Berita Acara, laporan hasil pekerjaan onsite. |
| **SLA** | Service Level Agreement, target waktu penyelesaian. |
| **Difficulty** | Tingkat kesulitan ticket (1, 2, 3, 5). |
| **Final Score** | Skor performa teknisi terbobot (40% difficulty, 20% SLA, 20% rating, 20% efficiency). |
| **Conversation** | Thread chat (direct atau group). |
| **Attachment** | File yang dilampirkan ke pesan chat. |
