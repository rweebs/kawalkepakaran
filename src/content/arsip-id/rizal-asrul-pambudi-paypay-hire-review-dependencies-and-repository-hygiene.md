---
title: "Rizal Asrul Pambudi dan Pay Pay: Dependensi dan Higiene Repositori"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Ilustrasi kepala: gembok dan baris versi astro 5.6.1 menuju 7.4.14](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-dependencies-and-repository-hygiene-id-header.webp)

*Rizal Asrul Pambudi dan Pay Pay: 578 hari tanpa pembaruan, 39 paket ditandai, 71 MB aset, dan tiga identitas surel dalam satu riwayat.*

Sumbu ketiga paling tidak bergengsi dan paling mudah dikutip. Kunci dependensi Rizal Asrul Pambudi tidak berubah 578 hari. Pay Pay muncul dua kali di riwayat commit sebagai domain surel, dan itu temuan kecil tersendiri. Tidak ada yang sulit di sumbu ini; sebagian besar hilang dengan satu akhir pekan dan satu kebiasaan.

## Pembekuan, diukur dua arah

Perubahan terakhir lockfile adalah 578 hari sebelum 6 Desember 2026. Astro terkunci di 5.6.1 sementara versi terbaru 7.4.14; `@astrojs/mdx` tertinggal dari registry, dan toolchain Tailwind 4 berdampingan dengan konfigurasi Tailwind 3.

Lalu audit, dan di sinilah pembaca yang ceroboh akan keliru. `npm audit` hari ini menandai **39 dari 682 paket**, lima di antaranya kritis. Tetapi hanya **12 dari 205 advisori unik** yang sudah terbit pada tanggal commit terakhir. Jadi pemisahan yang jujur:

- **12 advisori** yang bisa dilihat penulisnya dan tidak ia perbaiki.
- **193 advisori** yang terbit setelah pekerjaannya berhenti, dan tinjauan atas repositori 2025 tidak boleh membebankannya kepada penulisnya.

Perbedaan itu adalah beda antara "terabaikan" dan "basi". Dependensi yang usang bukan cacat; dependensi kritis yang sudah diketahui saat itu, dan dibiarkan, adalah cacat.

## Riwayat yang diceritakan repositori

- **Keluaran build ikut ter-commit, lalu dihapus hari itu juga.** Artefak build di git biasa; menghapusnya di hari yang sama setidaknya higiene yang jujur.
- **gitleaks menandai empat temuan bentuk-rahasia** pada keluaran build di `90e6692`. Nilainya dicatat bersama keluaran dan tidak dicetak di sini. Apakah itu rahasia hidup tidak diketahui; polanya yang dilihat pemindai.
- **71,0 MB dalam 158 berkas**, `.git` 85 MB, dan satu PNG 1,6 MB. Situsnya mengirim sekitar 1,3 MB per halaman, jadi repositorinya kira-kira sebesar lima puluh salinan situs itu.
- **Tiga identitas**: 16 commit dari alamat `bukalapak.com`, 2 dari `paypay-corp.co.jp`, 11 dari `live.com`. Tidak ada yang per repositori, jadi pembaca tidak bisa tahu commit mana milik proyek apa — dan rekan kerja nanti mewarisi kebingungan itu.

## Sisa-sisanya

Berkas `Zone.Identifier` dari unduhan Windows ikut terlacak. Profil GitHub masih menulis Bukalapak dan Surabaya sementara tangkapan profil menulis PayPay dan Saitama. Alias tsconfig menunjuk folder yang tidak ada, `hamburgers` terpasang tetapi CSS-nya disalin tangan, `sass-embedded` tidak dipakai, dan kunci `maxWidth` muncul dua kali sehingga nilai di antaranya hilang.

Masing-masing pekerjaan lima menit. Bersama-sama mereka mengatakan sesuatu yang berguna: tidak ada bagian dari repositori ini yang pernah disapu.

## Pembelaan terbaik

Ini situs pribadi yang dibangun saat jeda karier, tanpa pengguna dan tanpa on-call. Dependabot untuk proyek hobi adalah pilihan, bukan kewajiban, dan angka audit membengkak untuk semua orang setelah setahun tidak disentuh. Repositorinya tidak rusak; ia hanya tidak terawat, dan itu terukur tanpa harus memberatkan.

Yang melemahkan pembelaan itu hal yang sama yang melemahkan sumbu dua: situsnya dipresentasikan sebagai portofolio, dan portofolio adalah klaim tentang cara Anda bekerja. Lockfile yang tidak disentuh adalah satu kalimat dalam klaim itu.

## Apa yang akan menggerakkan sumbu ini

Penyegaran lockfile, `npm audit fix` bila aman, penghapusan paket yang tidak dipakai, dan satu berkas Dependabot. Tidak ada yang butuh pertimbangan; semuanya butuh kebiasaan. Pada hitungan ulang beraturan, pembersihan akhir pekan yang mencakup sumbu ini membawa komposit ke 5,97, dan menambahkan tes serta CI yang terlihat membawanya ke 6,10.

## Satu hal yang tidak boleh disimpulkan peninjau

Bahwa ia menulis kode tidak aman. Temuannya higiene, bukan eksploitasi: pembaruan yang hilang, artefak yang terlacak, rangkaian berbentuk kunci yang belum ditinjau. Header produksi situs adalah soal terpisah dan lebih menarik, dan tulisan berikutnya membahasnya.

## Batas telaah dan hak jawab

Audit dijalankan pada salinan lockfile yang terpisah terhadap basis data advisori hari ini, bukan terhadap Mei 2025, dan tanggal advisori berasal dari basis data GitHub. Repositori dibaca sebagai teks; tidak ada yang dipasang atau dibangun. Nilai rahasia tidak dicetak, dan tidak ada kredensial yang diuji. Angka 578 hari adalah aritmetika dari perubahan lock terakhir sampai 6 Desember 2026.

Rizal Asrul Pambudi, atau siapa pun yang bertindak untuk PayPay, dipersilakan menjawab, mengoreksi, atau menambah konteks, termasuk repositori yang tidak saya tinjau. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi.
 #RizalAsrulPambudi #PayPay #Dependensi #HigieneRepositori #HakJawab
