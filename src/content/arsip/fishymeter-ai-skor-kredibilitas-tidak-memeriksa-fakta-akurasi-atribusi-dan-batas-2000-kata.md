---
title: "Fishymeter.ai: Skor Kredibilitas yang Tidak Memeriksa Fakta, Akurasi, Atribusi, dan Batas 2.000 Kata"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["fishymeter-ai"]
trimmed: false
draft: false
---
![Ilustrasi header: dokumen yang terpotong di 2.000 kata dengan bagian bawah ditandai tidak dinilai](/img/arsip-fishymeter-ai-skor-kredibilitas-tidak-memeriksa-fakta-akurasi-atribusi-dan-batas-2000-kata-header.webp)

*Apa yang diukur dan tidak diukur skor kredibilitas Fishymeter.ai, dibaca dari Methodology-nya sendiri. Fishymeter.ai dibuat oleh Purnaresa Yuliartanto. Tulisan ini membahas empat batas yang dinyatakan atau tersirat dalam Methodology, dan memberi perbaikan kecil.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sedang bersengketa dengan pihak-pihak yang terkait AWS Indonesia, terdokumentasi di tempat lain di situs ini, dan saya bukan penulis yang netral. Timbang tulisan ini dengan memperhitungkan hal itu. Semua yang disebut di sini dianggap bertindak dengan iktikad baik, dan membangun produk seorang diri lalu membuka metodologinya ke publik pantas dihargai.

## 1. Akurasi adalah keyakinan model, bukan verifikasi

Methodology menyatakan tidak ada cek fakta eksternal: akurasi dinilai berdasarkan "what the model knows", dan bila model memegang keyakinan yang keliru, ia dapat menilai klaim palsu sebagai akurat. Klaim yang muncul setelah batas pengetahuan model tidak dapat dinilai. Slogan produk mengajak pengguna memeriksa kredibilitas sebelum memercayai sebuah tulisan. Pembaca wajar mengira "kredibilitas" mencakup cek fakta, yang tidak dilakukan skor ini.

**Perbaikan:** ganti nama dimensinya, misalnya "kesesuaian dengan pengetahuan model", atau tambahkan pemeriksaan berbasis pencarian.

## 2. Atribusi menghargai keberadaan rujukan

Tanpa pencarian web, rujukan bernomor dikreditkan terlepas dari apakah tautannya ada atau mendukung klaim. Satu catch publik dikreditkan untuk "numbered references [1]-[12] tied to AWS documentation". Saya tidak memeriksa apakah masing-masing tertaut dengan benar, dan skor itu pun tidak.

**Perbaikan:** selesaikan tautan dan DOI serta cocokkan kutipan sebelum memberi kredit.

## 3. Transparansi menghargai pengakuan diri

Byline, tanggal, "dibantu AI", atau "ini pendapat saya" menaikkan skor. Semuanya mudah ditambahkan ke teks apa pun. Hukum Goodhart berlaku: begitu kriteria dipublikasikan, ia bisa digaming.

## 4. Hanya 2.000 kata pertama yang dinilai

Konten lebih dari 2.000 kata dipotong, dan skor hanya mencerminkan bagian awal. Halaman catch menampilkan jumlah kata, tetapi saya tidak melihat pemberitahuan eksplisit "N kata tidak dinilai".

![Diagram: dokumen terpotong di kata ke-2.000, sisanya tidak dinilai tetapi label tetap tampil](/img/arsip-fishymeter-ai-06-truncation-2000-id.webp)

Pembukaan yang kredibel diikuti bagian palsu atau berbahaya setelah kata ke-2.000 tetap akan tampil dengan label yang diperoleh pembukaannya.

**Perbaikan:** tampilkan "N dari M kata dinilai" di samping label, atau nilai dokumen panjang per bagian.

## Batas lain yang terlihat di Methodology

- **Satu penilai, satu kali jalan,** tanpa ensemble dan tanpa interval ketidakpastian. Skor dibulatkan ke kelipatan 5 dan mengelompok di feed publik.
- **Tidak ada validasi yang dipublikasikan.** Versi 1.1 menyatakan tiga definisi dipertajam untuk memperbaiki penilaian yang terlalu keras secara dapat diprediksi. Saya tidak menemukan tolok ukur terhadap penilai manusia atau misinformasi yang diketahui.
- **Gambar dan PDF "read as-is":** tanpa forensik gambar, data asal-usul, atau pencarian gambar terbalik. Janji beranda untuk memeriksa "any image" lebih luas dari itu.
- **Sumber dihapus setelah 30 hari,** sementara skor dan penjelasan tetap ada, sehingga skor lama tidak dapat direproduksi atau diaudit.

## Yang baik

Methodology menyatakan sebagian besar batas ini secara terbuka. Kejujuran itu langka dan itulah sebabnya tulisan ini dapat mengutip teksnya sendiri.

## Yang tidak bisa saya tunjukkan

- **Bahwa skor mana pun keliru dalam praktik.** Saya tidak mengirim konten ke penganalisis.
- **Bahwa pemiliknya belum merencanakan perubahan ini.**
- **Bahwa AWS Indonesia punya peran dalam pilihan desain ini.**

## Hak jawab

Purnaresa Yuliartanto dan AWS Indonesia dipersilakan mengirim tanggapan, koreksi, atau konteks. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian pribadi saya, bukan nasihat hukum atau audit keamanan.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #EvaluasiLLM #HakJawab
