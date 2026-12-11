---
title: "Rizal Asrul Pambudi dan Pay Pay: 4,12 dari 10, dan Apa Artinya"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Ilustrasi kepala: jarum skor menunjukkan 4,12 dari 10, dengan enam sumbu di bawahnya](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-4-12-and-what-it-means-id-header.webp)

*Rizal Asrul Pambudi dan Pay Pay: tinjauan rekrutmen atas satu repositori publik memberi skor 4,12 dari 10, bersyarat mayor, dan skor itu bukan penolakan.*

Ini tinjauan dari kursi CTO atas satu pertanyaan praktis: cukupkah repositori publik `rizalasrul-astro-v2` untuk menawarkan posisi frontend engineer di perusahaan penulis kepada Rizal Asrul Pambudi? Pay Pay, yang ditulis PayPay oleh perusahaannya, muncul sebagai tempat kerja pada profil yang memberi konteks. Jawabannya sebuah angka, 4,12 dari 10, dengan pita bersyarat mayor. Enam tulisan membedahnya: craft, disiplin, repositori, sinyal produksi, kecocokan stack, dan apa yang akan mengubah jawabannya.

## Jawaban dulu, dan tiga bagiannya

Tinjauan ini memisahkan tiga hal, dan pemisahan itulah nilainya.

- **Terbukti.** Tidak ada tes, CI, lint, atau pemeriksa tipe; dependensi beku 578 hari; data konten rusak tampil di situs publik.
- **Baik dan nyata.** Craft produk, tulisan, dan dasar produksi yang banyak situs pribadi tidak pernah capai.
- **Tidak terbukti.** Kemampuan React, Next.js, dan TypeScript, kerja tim, serta ketersediaan. Satu situs pribadi tidak bisa membuktikan sebagian besar hal yang dibutuhkan keputusan rekrutmen.

Karena itu kesimpulannya "belum cukup", bukan "tidak". Penolakan adalah klaim tentang orangnya. Ini klaim tentang buktinya.

## Yang dinilai, dan terhadap apa

Satu repositori publik, dibaca sebagai teks dari salinan lokal, ditambah situs publik yang dibangunnya, ditambah tangkapan LinkedIn sebagai konteks. Bar perusahaan penulis adalah stack acuan: Next.js 16, React 19, TypeScript 5, Tailwind 4, ESLint 9.

22 temuan pada lima sumbu: satu tinggi, sembilan sedang, sebelas rendah, satu informasi. Enam belas murah, artinya satu akhir pekan pembersihan menghapusnya. Yang tinggi adalah ketiadaan praktik otomatis: tidak ada berkas tes, workflow, konfigurasi lint, atau `tsc`.

## Bagaimana angkanya dibuat, dan seberapa bisa bergeser

Enam skor sumbu adalah pertimbangan. Komposit, batas, dan pita dihitung aturan tetap. Itu penting karena penilai bisa melayang; kalkulator tidak.

- Komposit: **4,12 / 10**.
- Kepekaan bobot: putusan berayun dari **3,83** (gagal) ke **4,53** (bersyarat mayor) menurut cara bobot disusun. Pitanya stabil; label di dalamnya tidak.
- Melonggarkan standar untuk situs pribadi: **4,94**.
- Hanya bukti baru yang melewati 6,0: satu langkah tes dan CI yang terlihat membawa repositori yang sama ke **6,10**.

Jadi kalimat jujurnya: repositori ini belum cukup, jaraknya lebih pendek daripada kelihatannya, dan jarak itu ditutup bukti, bukan argumen.

## Mengapa Pay Pay ada di judul

Karena profilnya mencantumkan perusahaan itu, dan pembaca yang mencari namanya langsung bertemu perusahaan itu. Tidak ada di sini yang tentang karya, standar, atau cara merekrut PayPay; repositorinya pribadi, ditulis antara April dan Oktober 2025, di akun pribadi. Perusahaan adalah konteks, dan tulisan tentang perusahaan dalam seri ini mengatakannya tiga kali.

## Enam tulisan

1. [Craft dan arsitektur](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-craft-and-architecture): output server, widget peta, jalur foto yang hilang.
2. [Nol tes](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-zero-tests-and-the-gap-between-writing-and-practice): dan jarak antara yang ia tulis dan yang kode lakukan.
3. [Dependensi dan riwayat](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-dependencies-and-repository-hygiene): 578 hari, 39 paket, 71 MB.
4. [Performa dan akses](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-performance-accessibility-and-security-headers): 64 sampai 86, LCP 8,3 detik, empat kontrol tanpa nama.
5. [Stack, gerbang, dan jawaban](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-stack-fit-the-gate-and-right-of-reply): apa yang akan mengubah jawabannya, dan cara menjawab.

## Pengungkapan: peninjau adalah pihak

Saya punya sengketa terbuka dengan kandidat. Itu terdokumentasi dalam [seri hak jawab tersendiri](/kasus/artikel/rizal-asrul-pambudi-paypay-two-statements-and-what-i-answer) dan tidak diulang di sini. Sengketa itu bisa membiaskan tinjauan ke dua arah: terlalu keras karena saya mencari cacat, atau terlalu murah hati karena ingin terlihat adil. Saya tidak bisa mengukurnya dari dalam.

Tiga pagar metode membantu: skor dihitung skrip, bukan ditulis tangan; kasus terkuat melawan dan pembelaan terbaik ditampilkan penuh; dan hanya artefak publik yang masuk skor. Tidak satu pun menggantikan pembaca kedua, dan karena itu peninjau independen menjadi salah satu dari lima gerbang.

## Batas pemeriksaan

Kode dibaca sebagai teks, tidak dijalankan: tanpa `npm install`, tanpa build, tanpa tes, karena tidak ada tes untuk dijalankan. Situs diukur pasif, dengan Lighthouse lokal pada emulasi ponsel, dan satu kunjungan peramban sebagai pengunjung biasa. Tidak ada kontak dengan kandidat, tidak ada wawancara, work sample, atau referensi. PageSpeed Insights membalas 429, jadi data CrUX lapangan tidak terverifikasi; semua angka performa di sini data lab. Tangkapan LinkedIn diberikan kepada saya dan dipakai apa adanya.

## Batas kesimpulan tentang satu repositori

Satu situs pribadi, dibangun terutama dalam sebelas hari, tidak mewakili seorang engineer. Ia tidak bisa menunjukkan kedalaman React, Next.js, atau TypeScript, cara ia bekerja dalam tinjauan, apa yang ia kirim di PayPay, Tiket, atau Bukalapak, atau apakah ia tersedia, terjangkau, dan punya izin kerja di sini. Cara yang lebih murah untuk tahu: work sample berbayar tiga sampai empat jam di stack perusahaan penulis, sesi code review berdua, dan dua referensi.

## Batas telaah dan hak jawab

Ini tinjauan pihak atas artefak publik, bukan keputusan rekrutmen perusahaan mana pun dan bukan putusan tentang kemampuan seseorang. Skor sumbu adalah pertimbangan; kompositnya aritmetika. Koreksi fakta diterima dan register diperbarui saat koreksi datang, dengan skor dihitung ulang.

Rizal Asrul Pambudi dan siapa pun yang bertindak untuk PayPay dipersilakan menjawab, mengoreksi, atau menambah konteks. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi.
 #RizalAsrulPambudi #PayPay #Rekrutmen #CodeReview #HakJawab
