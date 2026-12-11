---
title: "Anas Muhammad Nasrurrohman dan Panduan Coding: LCP Seluler 5,0 Detik, 1,4 MB JavaScript, dan Canonical yang Dialihkan"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["panduan-coding","anas-muhammad-nasrurrohman"]
trimmed: false
draft: false
---
![Ilustrasi kepala: dua batang, seluler 74 dan desktop 100, di samping LCP 5,0 detik terhadap batas baik 2,5 detik](/img/arsip-anas-muhammad-nasrurrohman-panduan-coding-mobile-lcp-5-0-seconds-1-4-mb-of-javascript-and-a-canonical-that-redirects-id-header.webp)

*Anas Muhammad Nasrurrohman dan Panduan Coding: satu proses laboratorium Lighthouse yang memberi beranda skor 74 di seluler dan 100 di desktop, bobot halamannya, dan URL yang menyebut alamat yang dialihkan server.*

Bagian 7 dari 8. Mulailah dari tulisan yang memuat jawabannya lebih dulu jika Anda tiba di sini lebih dulu. Tulisan ini membahas secepat apa beranda dimuat dan apakah alamatnya disebut sama di semua tempat. Keduanya bukan soal keamanan. Keduanya memengaruhi pengalaman pengunjung di ponsel dan mesin pencari.

## Angka laboratorium

Sumbernya laporan laboratorium Lighthouse 13.7.0 atas beranda, dengan throttling simulasi, pada 9 Desember 2026 pukul 21.00 UTC (pukul 04.00 tanggal 10 Desember di Jakarta). Saya tidak menjalankannya ulang.

| Ukuran | Seluler | Desktop |
|---|---|---|
| Skor kinerja | 74 | 100 |
| Largest Contentful Paint (LCP) | 5,0 detik | 0,5 detik |

Di seluler, total blocking time 284 md dan time to interactive 9,5 detik. Ambang "baik" untuk LCP adalah 2,5 detik, jadi angka seluler dua kali lipatnya. Aksesibilitas dan SEO bernilai 100, dan best practices 77 karena cookie pihak ketiga ditandai. Desktop-nya sangat baik, dan itu patut disebut lebih dulu.

Ini satu proses laboratorium, bukan data pengunjung sungguhan, dan saya tidak menyelidiki penyebab LCP seluler itu.

## Bobot halaman

- JavaScript: 36 berkas, sekitar 1,4 MB mentah (1.405.461 byte) dan sekitar 449 KB setelah gzip (449.050 byte). Berkas terbesar 317 KB mentah dan 104 KB gzip, berisi SDK analitik dan perekam sesi. Lighthouse menandai 302 KiB JavaScript yang tidak terpakai. Skrip piksel TikTok dan Meta dimuat terpisah dari domain mereka sendiri.
- HTML: 288 KB mentah, sekitar 43 KB setelah gzip, dengan 125 tag skrip, 90 di antaranya sisipan. Muatan React Server Components tertanam di dokumen, yang lazim untuk Next.js tetapi layak diukur.
- Setiap kunjungan anonim juga membuat pemeriksaan sesi dan permintaan banner diskon, ditambah enam prefetch rute.

Satu pilihan bisa dibalik dengan murah: tunda skrip pelacak sampai pengunjung berinteraksi. Itu juga bertaut dengan Bagian 6, karena skrip yang sama adalah yang dimuat sebelum persetujuan.

## Satu alamat, dua jawaban

Tag canonical, `og:url`, JSON-LD, ketiga puluh URL di sitemap, dan baris Sitemap di robots.txt menyebut domain apeks, panduancod.ing, tanpa "www". Server mengalihkan apeks ke www dengan status 308. HTTP polos butuh dua lompatan.

Akibatnya setiap URL kanonik di sitemap butuh satu redirect, dan mesin pencari menerima dua sinyal tentang alamat mana yang asli. Ini tidak berbahaya. Tetapi URL yang diketik di banyak tempat akan menyimpang, sama seperti angka di Bagian 2 menyimpang. Satu konstanta URL situs yang dibaca kelima tempat itu akan memperbaikinya sekaligus.

## Yang akan menyelesaikan ini

- Target LCP seluler 2,5 detik, dicapai dengan menunda skrip pelacak dan memangkas JavaScript yang tidak terpakai.
- Satu host kanonik, dipakai di tag canonical, `og:url`, JSON-LD, sitemap, dan robots.txt.

## Yang tidak saya katakan

- Bahwa situs ini lambat bagi setiap pengunjung. Saya tidak punya data lapangan.
- Bahwa 74 adalah skor gagal. Saya menyebut LCP karena nilainya dua kali ambang baik.
- Bahwa penyebabnya skrip pelacak. Itu berkas terbesar, tetapi saya tidak menelusuri elemen LCP-nya.

## Di mana saya mungkin keliru

- Throttling seluler simulasi sengaja pesimistis, dan ponsel sungguhan dengan koneksi baik mungkin lebih cepat.
- Pengalihan apeks ke www mungkin disengaja, dengan host pilihan diatur di tempat lain, misalnya di Search Console. Halamannya tetap lebih baik bila saling sepakat.

Berikutnya: Bagian 8, yang sudah benar dan hak jawab. English edition: [read in English](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-mobile-lcp-5-0-seconds-1-4-mb-of-javascript-and-a-canonical-that-redirects).

## Hak jawab

Anas Muhammad Nasrurrohman dan siapa pun di Panduan Coding dapat menulis ke [redacted]. Bila angkanya sudah berubah sejak 9 Desember 2026, atau pengalihan itu disengaja, kirimkan laporan baru atau alasannya dan saya akan menambahkannya ke tulisan ini beserta tanggalnya.

#PanduanCoding #AnasMuhammadNasrurrohman #CoreWebVitals #HakJawab
