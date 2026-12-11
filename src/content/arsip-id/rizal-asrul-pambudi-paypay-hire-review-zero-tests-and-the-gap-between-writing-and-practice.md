---
title: "Rizal Asrul Pambudi dan Pay Pay: Nol Tes, dan Jarak antara Tulisan dan Praktik"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Ilustrasi kepala: empat kotak centang kosong berlabel tes, CI, lint, tipe, masing-masing nol](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-zero-tests-and-the-gap-between-writing-and-practice-id-header.webp)

*Rizal Asrul Pambudi dan Pay Pay: tanpa tes, CI, lint, atau pemeriksa tipe, dan dua artikel yang menjelaskan persis apa yang kodenya tidak punya.*

Sumbu ini punya satu temuan bertingkat tinggi dan ia yang paling sederhana di berkas. Repositori publik Rizal Asrul Pambudi tidak memuat berkas tes, workflow CI, konfigurasi lint, atau pemeriksa tipe. Pay Pay ada di profil, bukan di repositori, dan tidak ada di sini yang menggambarkan cara perusahaan itu bekerja. Temuannya tentang satu proyek pribadi, dan diukur bukan diperdebatkan: `git ls-files` menunjukkan apa yang ada.

## Apa yang benar-benar tidak ada

- **Tes: nol berkas.** Tidak ada unit, integrasi, atau snapshot.
- **CI: nol workflow.** Tidak ada yang berjalan saat push atau pull request.
- **Lint: nol konfigurasi.** Tidak ada ESLint, aturan, atau pemeriksaan format.
- **Tipe: tanpa TypeScript dan tanpa `@astrojs/check`.** Sepuluh dependensi, dua devDependencies, dan tidak satu pun memeriksa apa pun.

Untuk situs hobi ini normal. Untuk peran yang bar-nya memuat ESLint 9 dan TypeScript 5, artinya peninjau hanya bisa melihat ketiadaan kebiasaan, bukan kebiasaannya.

## Mengapa komponen berstatus memperburuknya

Semua di situs ini adalah halaman kecuali peta Jepang, yang punya status, pendengar, timer, dan tiga pemicu inisialisasi. Komponen dengan siklus hidup dan tanpa satu pun asersi adalah satu-satunya tempat di mana tes akan langsung menangkap pengambilan ganda. Pagination sama: lima nilai dicoba dengan tangan — `abc`, `0`, `999`, `-3` — dan dua di antaranya mengembalikan HTTP 200 dengan isi yang tidak akan dirancang siapa pun.

Pembelaannya adil: tes untuk situs seperti ini sering dianggap berlebihan, dan tidak ada yang dirugikan. Bantahannya: inisialisasi ganda bukan soal selera. Ia kebocoran, dan pengunjung membayarnya dengan satu permintaan tambahan.

## Jarak antara yang ia tulis dan yang ia terbitkan

Dua tulisan miliknya sendiri menaikkan standar, dan itulah yang membuat temuan ini layak satu halaman.

- Pada 2019 ia menulis tentang unit test komponen Vue dengan Jest, termasuk apa yang harus diuji dan mengapa.
- Pada 2021 ia menulis tentang aksesibilitas, menjelaskan bahwa pembaca layar bergantung pada HTML semantik dan nama yang aksesibel.

Situsnya sendiri lalu mengirim tiga tautan ikon dan satu tombol menu tanpa nama aksesibel, lima titik fokus di dalam menu yang tertutup, dan peta yang tidak bisa dijangkau pengguna papan ketik. Artikelnya benar. Situsnya tidak mengikutinya. Jarak itu pertanyaan wawancara yang lebih baik daripada pertanyaan tentang framework mana pun, karena jawabannya konkret: apa yang berubah antara tahu dan melakukan?

## Kebiasaan commit, singkat

25 dari 30 commit berawalan `feat`, termasuk publish, perbaikan, dan refactor, sehingga riwayat tidak bisa dibaca sebagai changelog. Ada satu pull request, oleh penulisnya, untuk penulisnya. 29 dari 30 commit tanpa tanda tangan; hanya merge yang terverifikasi. Semua ini normal untuk repositori hobi satu orang, dan tetap tidak mengatakan apa pun tentang cara ia bekerja di tim lima orang.

## README dan lisensi

README adalah templat starter Astro yang tidak diubah. Tidak ada yang menjelaskan proyeknya, cara menjalankannya, atau lisensinya; tidak ada berkas LICENSE. Orang asing yang membuka repositori belajar seminimal mungkin, sejumlah yang dipelajari tinjauan ini: baca kodenya, tebak sisanya.

## Apa yang akan menggerakkan sumbu ini

Murah dan terlihat: satu konfigurasi lint, satu pemeriksaan tipe di workflow, dan satu tes atas inisialisasi peta akan membawa skor dari 4,12 ke 6,10 menurut hitungan ulang beraturan. Itu satu akhir pekan, bukan satu karier. Gunanya angka itu adalah bahwa bukti termurah yang belum ada, bukan yang tersulit.

## Pembelaan terbaik

Situs pribadi yang dibangun saat jeda karier tidak butuh CI seperti sebuah produk. Penulisnya menunjukkan craft di kode dan di tulisannya, dan dasar produksinya sehat. Menilai disiplin dari proyek hobi berisiko mengukur semangat, bukan rekayasa.

Pembelaan itu sebabnya pitanya bersyarat mayor, bukan gagal. Ia juga sebabnya rekomendasinya work sample, bukan penolakan: latihan tiga jam di stack nyata menunjukkan kebiasaan itu dalam satu sesi.

## Batas telaah dan hak jawab

Daftar ketiadaan diukur dengan `git ls-files` dan `package.json` pada 6 Desember 2026. Hitungan nama aksesibel berasal dari Lighthouse pasif dan satu sesi peramban; itu pengukuran lab dan situsnya bisa berubah sesudahnya. Tidak ada yang dijalankan, dipasang, atau dibangun. Klaim "tanpa tes" hanya tentang repositori ini dan tidak mengatakan apa pun tentang kode lain yang pernah ia tulis.

Rizal Asrul Pambudi, atau siapa pun yang bertindak untuk PayPay, dipersilakan menjawab, mengoreksi, atau menambah konteks, termasuk dengan menunjukkan repositori yang belum saya tinjau. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi.
 #RizalAsrulPambudi #PayPay #Pengujian #Aksesibilitas #HakJawab
