# 6. Panduan Pengguna — Customer

Customer berinteraksi terutama via:

- Channel komunikasi (Web/WhatsApp/Email/Phone) untuk lapor masalah.
- Halaman rating publik untuk memberi penilaian.

## 6.1 Lapor Masalah

- **Web**: dispatcher mengisi form di FieldOps berdasarkan info Anda.
- **WhatsApp/Email/Phone**: dispatcher menerima dan membuat ticket.
- Anda akan diberitahu nomor ticket (mis. `TKT-20260516-001`) untuk
  referensi.

## 6.2 Lacak Status

- Saat ini portal customer mandiri belum tersedia. Anda dapat menanyakan
  status ke dispatcher dengan menyebut nomor ticket.
- Roadmap: portal customer dengan link tracking unik (chapter 10).

## 6.3 Approve Berita Acara (BA)

- Saat teknisi selesai onsite, BA akan disubmit dan dispatcher meminta
  konfirmasi Anda.
- Konfirmasi dilakukan oleh dispatcher di sistem (atau via rilis
  selanjutnya: link approve untuk customer).

## 6.4 Memberi Rating

Setelah pekerjaan selesai dan BA di-Approve, Anda akan menerima link
seperti:

```
https://fieldops.example.id/rating/<token>
```

Cara isi:

1. Buka link di browser HP atau desktop.
2. Pilih jumlah bintang (1–5). Akan muncul label “Sangat kurang” s.d.
   “Sangat bagus”.
3. (Opsional) Tap quick tag yang relevan: Cepat, Profesional, Ramah,
   Komunikatif, Solutif, Tepat waktu.
4. (Opsional) Tulis komentar bebas.
5. Klik **Kirim Penilaian**.

> 💡 Inti — link rating hanya bisa dipakai sekali. Setelah submit, Anda
> akan melihat layar terima kasih. Jika menggunakan link yang sama
> lagi, Anda akan melihat “Link sudah digunakan”.

### Jika link kadaluarsa

Link berlaku 7 hari. Setelah lewat, Anda akan melihat “Link kadaluarsa”.
Hubungi dispatcher untuk dibuatkan link baru.

### Jika link tidak valid

Cek apakah Anda menyalin URL secara lengkap (token tidak terpotong).

## 6.5 Privasi Penilaian

- Penilaian Anda anonim dari sisi UI publik.
- Hanya admin yang bisa melihat penilaian terkait nama Anda di
  `/reviews`.
- Komentar Anda akan ditampilkan untuk evaluasi tim.

## 6.6 Pertanyaan Umum

- **Q: Saya merasa rating saya salah, bisa diubah?**
  A: Saat ini tidak — rating sekali submit. Hubungi dispatcher kalau
  ada keluhan tambahan.
- **Q: Apakah bisa lampirkan foto saat rating?**
  A: Belum di rilis ini. Saat ini hanya bintang + tags + komentar.
- **Q: Bagaimana tahu permintaan saya sudah ditangani?**
  A: Dispatcher akan mengabari Anda lewat channel yang dipakai (WA/
  Email/telpon).
