---
title: "Rizal Asrul Pambudi dan Pay Pay: Performa, Akses, dan Header"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Ilustrasi kepala: batang performa terisi sampai 64, dengan LCP 4,2 sampai 8,3 detik dan CLS 0,245](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-performance-accessibility-and-security-headers-id-header.webp)

*Rizal Asrul Pambudi dan Pay Pay: Lighthouse ponsel 64 sampai 86, LCP hingga 8,3 detik, empat kontrol tanpa nama, dan hanya HSTS di jaringan.*

Sumbu keempat adalah yang dirasakan pengunjung. Situs Rizal Asrul Pambudi enak dilihat dan lambat dibuka di ponsel. Pay Pay lagi-lagi hanya baris tempat kerja, dan tidak ada di sini yang merupakan pernyataan tentang rekayasa perusahaan itu. Semua angka di bawah adalah data lab dari Lighthouse lokal pada emulasi Moto G Power, bukan data lapangan dari pengguna nyata.

## Gambaran performa

- **Skor performa ponsel: 64 sampai 86**, tergantung halaman dan putaran.
- **LCP: 4,2 sampai 8,3 detik**, lama untuk halaman konten.
- **CLS 0,245** di halaman Jepang, di atas ambang 0,1 dan di tepi 0,25.
- **Sekitar 1,3 MB per halaman**, dengan sepuluh preload font yang memuat woff dan woff2 sekaligus, tanpa `font-display`.
- **Best Practices dan SEO: 100** di setiap putaran.

Ada dua bacaan jujur. Yang murah hati: situs konten di ponsel kelas menengah memang lambat, skornya masih di atas separuh, dan kedua indeks kualitas sempurna. Yang ketat: 8,3 detik adalah angka yang kehilangan pembaca sebelum paragraf pertama, dan perbaikannya diketahui — preload lebih sedikit, warna kartu tidak diacak, satu format per font.

Warna kartu acak layak satu kalimat lagi karena ia menghubungkan sumbu: respons HTML yang berbeda setiap kali tidak bisa di-cache, jadi lambatnya awal disebabkan pilihan desain di beranda, bukan oleh host.

## Gambaran aksesibilitas

Ini bagian yang akan bertahan dalam sesi code review, karena spesifik.

- **Tiga tautan ikon dan satu tombol menu tanpa nama aksesibel.** Pembaca layar mengumumkannya sebagai "tautan", empat kali.
- **Lima titik fokus berada di dalam menu yang tertutup**, jadi pengguna papan ketik masuk ke konten yang tidak terlihat.
- **Tidak satu pun dari 47 prefektur dapat dijangkau papan ketik.** Peta adalah fitur kuat untuk tetikus dan dinding untuk yang lain.

WCAG 2.2 adalah acuannya, dan artikel aksesibilitasnya sendiri pada 2021 adalah standar yang ia tetapkan untuk dirinya. Jaraknya antara artikel yang menjelaskan mengapa nama penting dan situs yang menghilangkannya.

## Header di jaringan

Header respons minim: **HSTS (satu tahun)** dan **`X-Content-Type-Options: nosniff`**. Tanpa CSP, tanpa `X-Frame-Options`, tanpa `Referrer-Policy`, tanpa `Permissions-Policy`.

Untuk situs pribadi tanpa login, formulir, dan data pengguna, itu tidak berbahaya. Itu dasar yang berhenti satu langkah terlalu cepat. Daftar OWASP Secure Headers menyebut masing-masing yang hilang, dan masing-masing satu baris di konfigurasi yang sudah ada. Peninjau menandainya sedang, bukan tinggi, dan tulisan tentang perusahaan menjelaskan mengapa situs statis bisa lolos.

## Yang tidak dikatakan sumbu ini

Ia tidak mengatakan situsnya tidak terpakai, dan tidak mengatakan penulisnya tidak bisa membangun halaman cepat. Ia mengatakan halamannya tidak diukur sebelum rilis. Tidak ada anggaran performa, tidak ada pemeriksaan CI, tidak ada `prefers-reduced-motion` pada timer 30 ms. Animasi peta berjalan untuk setiap pengunjung, dengan kecepatan mesin yang tidak membayar baterainya.

## Apa yang akan menggerakkan sumbu ini

Kirim JPEG atau AVIF alih-alih PNG 1,6 MB, potong daftar preload ke satu format, pasang `font-display`, beri nama empat kontrol itu, buat peta terjangkau papan ketik dengan `tabindex` dan tombol arah, dan tambahkan tiga header yang hilang. Tidak ada yang berupa riset; semuanya daftar periksa, dan daftar periksa justru yang coba dideteksi keputusan rekrutmen.

## Pembelaan terbaik

Situs konten berat di perangkat mobile emulasi adalah ujian yang sulit: emulasinya lebih lambat daripada kebanyakan ponsel nyata, dan medali Best Practices serta SEO tidak kebetulan. Bila satu-satunya artefak adalah situs ini, peninjau tetap akan menunggu work sample daripada menulis mati rekayasa performa.

## Batas telaah dan hak jawab

Lighthouse berjalan lokal pada 5 dan 6 Desember 2026, tiga putaran untuk beranda dan halaman Jepang, satu putaran untuk daftar blog dan satu posting. Data lab bukan data lapangan: PageSpeed Insights membalas 429, jadi CrUX tidak terverifikasi dan gambaran pengguna nyata tidak diketahui. Hitungan nama aksesibel berasal dari putaran yang sama dan satu sesi peramban; deploy berikutnya bisa mengubah semuanya.

Rizal Asrul Pambudi, atau siapa pun yang bertindak untuk PayPay, dipersilakan menjawab, mengoreksi, atau menambah konteks. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi.
 #RizalAsrulPambudi #PayPay #PerformaWeb #Aksesibilitas #HakJawab
