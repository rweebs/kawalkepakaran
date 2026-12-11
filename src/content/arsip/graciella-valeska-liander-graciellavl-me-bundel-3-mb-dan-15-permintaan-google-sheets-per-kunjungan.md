---
title: "graciellavl.me milik Graciella Valeska Liander: Bundel 3 MB dan 15 Permintaan Google Sheets per Kunjungan"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Ilustrasi header: kisi lima belas sel sheet di samping bundel JavaScript 3,0 MB dan skor kinerja seluler 64](/img/arsip-graciella-valeska-liander-graciellavl-me-bundel-3-mb-dan-15-permintaan-google-sheets-per-kunjungan-header.webp)

*Berapa harga satu kali memuat beranda sebuah situs pribadi, diukur dari panel jaringan browser dan PageSpeed Insights. Hanya skor laboratorium, dengan hak jawab untuk Graciella Valeska Liander dan Google Singapore.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sudah menerbitkan tulisan lain yang menyebut Graciella Valeska Liander di situs ini (lihat [tulisan ringkasan](/kasus/artikel/graciellavl-me-graciella-valeska-liander-google-singapore-review-kritis-dari-luar-yang-terlihat-di-web-publik)), jadi saya bukan pembaca yang netral. Tulisan ini tentang cara sebuah halaman dibangun, bukan tentang orang, dan hanya bersandar pada halaman publik.

## Satu kali memuat beranda

Saya merekam panel jaringan browser pada 29 November 2026. Beranda membuat **25 permintaan**:

- **15** ke Google Sheets, masing-masing menarik satu tab sebagai CSV: Profile, Socials, Banner, Experience, Education, Playground, Projects, Highlights, Competitions, Also joined, Certifications, Community, Media, Photos, dan Beyond work.
- **3** ke berkas milik situs sendiri.
- **4** untuk font dan ikon.
- **3** untuk analitik.

Dokumen HTML pertama hanya 3.191 byte: meta tag, data terstruktur, dan `<div id="root">` kosong. Semua yang terlihat dirender di browser setelah skrip berjalan.

## Satu berkas untuk semuanya

Seluruh JavaScript berupa satu berkas **3.040.236 byte**. Pustaka notasi musik, penyimpan state, peta dunia, dan semua kalkulator dikirim bersama. Pengunjung yang hanya ingin membaca beranda ikut mengunduh kalkulator pensiun dan laboratorium musik. Setelah itu aplikasi mengambil lima belas berkas CSV satu per satu.

## Skornya

![PageSpeed Insights: seluler Performance 64, Accessibility 86, Best Practices 100, SEO 100; desktop 89, 91, 100, 100](/img/arsip-graciellavl-02-pagespeed-id.webp)

Dari tangkapan PageSpeed Insights yang diberikan kepada saya: Performance seluler **64**, desktop **89**; *Best Practices* dan *SEO* 100 di keduanya. *Agentic Browsing* bernilai 1 dari 4 di keduanya.

**Ini skor laboratorium.** PageSpeed melaporkan *No Data* untuk pengalaman pengguna nyata, yang biasanya berarti lalu lintas terlalu sedikit. Saya tidak membuat klaim tentang pengalaman pengunjung sebenarnya.

## Mengapa penting di luar kecepatan

- Crawler sederhana, pratinjau tautan, dan agen browser AI melihat halaman kosong, itulah yang tercermin pada skor agentic 1 dari 4.
- Bila izin berbagi sheet berubah, kuota permintaannya habis, atau sebuah kolom bergeser, halaman bisa kosong tanpa peringatan.
- Isinya memang publik secara sengaja, jadi ini risiko ketergantungan, bukan kebocoran.

## Yang akan saya ubah

1. Pecah bundel per rute, misalnya dengan `React.lazy`.
2. Pra-render beranda saat build, ambil sheet sekali saat build, bukan lima belas kali per kunjungan.
3. Kembalikan 404 sungguhan untuk path yang tidak dikenal (saat ini semua path dijawab 200 dengan halaman yang sama) dan lengkapi sitemap, yang baru memuat 5 dari 11 rute.
4. Cukup satu alat analitik, bukan dua.

## Pembelaan terbaik

Untuk situs pribadi, ini cara yang masuk akal untuk bergerak cepat: spreadsheet sebagai editor konten tidak berbiaya dan tanpa perawatan. Kritiknya bukan bahwa pilihan itu salah untuk taman bermain, melainkan bahwa peran pemiliknya membuat situs ini terbaca sebagai portofolio, dan di situ biayanya tampak.

## Yang tidak bisa saya tunjukkan

- Kinerja pengguna nyata, karena data lapangan tidak ada.
- Apa pun tentang pengaturan berbagi sheet yang sebenarnya, yang tidak bisa dan tidak saya uji.

## Hak jawab

Graciella Valeska Liander dan Google Singapore dipersilakan mengirim tanggapan, koreksi, atau konteks. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian saya sendiri, bukan nasihat hukum atau audit keamanan.*
 #GraciellaValeskaLiander #GoogleSingapore #KinerjaWeb #HakJawab
