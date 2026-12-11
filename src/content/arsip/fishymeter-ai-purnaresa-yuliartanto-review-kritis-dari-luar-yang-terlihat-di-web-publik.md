---
title: "Fishymeter.ai karya Purnaresa Yuliartanto: Review Kritis dari Luar, yang Terlihat di Web Publik"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["purnaresa-yuliartanto","fishymeter-ai"]
trimmed: false
draft: false
---
![Ilustrasi header: ikon ikan di bawah kaca pembesar di samping jendela peramban berlabel fishymeter.ai dengan skor kredibilitas](/img/arsip-fishymeter-ai-purnaresa-yuliartanto-review-kritis-dari-luar-yang-terlihat-di-web-publik-header.webp)

*Review satu produk, ditulis hanya dari halaman publik. Tulisan ini mengakui bagian yang dibangun dengan baik, menyebut kelemahan utamanya, memisahkan apa yang saya lihat dari apa yang hanya saya duga, dan memberi Purnaresa Yuliartanto hak jawab.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sedang bersengketa dengan pihak-pihak yang terkait AWS Indonesia, terdokumentasi di tempat lain di situs ini, dan saya bukan penulis yang netral. Timbang tulisan ini dengan memperhitungkan hal itu. Semua yang disebut di sini dianggap bertindak dengan iktikad baik, dan membangun produk seorang diri lalu membuka metodologinya ke publik pantas dihargai.

## Apa itu Fishymeter.ai

Fishymeter.ai adalah layanan web yang memberi artikel, gambar, dan PDF skor "kredibilitas" dengan label bertema ikan, dari "Rare Catch" sampai "Rotten Fish". Privacy Policy-nya menyatakan layanan ini dioperasikan oleh Purnaresa Yuliartanto dari Indonesia. Situs mengajak pengunjung untuk "check any image, article, blog, or PDF for credibility".

## Cara saya melihat

Saya membuka situs ini sebagai pengunjung biasa pada 29 November 2026. Saya membaca beranda, halaman catch publik, dokumen Methodology v1.1, Privacy Policy dan Terms, header respons, catatan DNS, dan sertifikat TLS. Saya tidak masuk akun, tidak membuat akun, tidak mengirim apa pun ke penganalisis, dan tidak menguji kerentanan apa pun. Apa pun yang butuh uji aktif adalah hipotesis, bukan temuan.

## Yang dikerjakan dengan baik

- Berjalan di layanan terkelola AWS, dan hosting-nya tampak rapi.
- Login memakai Authorization Code flow dengan PKCE, bukan implicit flow yang lebih lama.
- Saya tidak menemukan kunci API atau kunci privat di JavaScript publik.
- HTTPS dipaksakan, dengan HSTS dan sertifikat yang valid.
- Methodology-nya jujur soal batas: tanpa cek fakta eksternal, satu penilai satu kali jalan, dan pemotongan di 2.000 kata.
- Rumus yang dipublikasikan bersifat deterministik. Saya menghitung ulang satu catch publik dan hasilnya sama dengan skor yang tampil.

## Kelemahan utamanya bukan infrastruktur

Rekayasanya adalah separuh yang lebih kuat. Separuh yang lebih lemah adalah apakah angka itu berarti seperti yang tersirat. Skor "kredibilitas" mengisyaratkan bahwa fakta sudah diperiksa. Methodology menyatakan tidak: akurasi dinilai berdasarkan "what the model knows".

Tiga poin, masing-masing diuraikan dalam tulisan sendiri di rangkaian ini:

1. **Rumus tidak punya veto.** Konten dengan nilai akurasi 0 tetap bisa mendapat "Fresh Catch". Lihat [tulisan tentang rumus](/kasus/artikel/fishymeter-ai-rumus-fresh-catch-fakta-salah-tetap-bisa-bernilai-75-purnaresa-yuliartanto).
2. **Akurasi dan atribusi bukan verifikasi.** Keyakinan model menggantikan cek fakta, dan rujukan yang muncul di teks dikreditkan terlepas dari apakah nyata. Lihat [tulisan tentang akurasi](/kasus/artikel/fishymeter-ai-skor-kredibilitas-tidak-memeriksa-fakta-akurasi-atribusi-dan-batas-2000-kata).
3. **Afiliasi pembuat tidak dinyatakan di halaman produk.** Lihat [tulisan tentang pengungkapan](/kasus/artikel/purnaresa-yuliartanto-aws-indonesia-fishymeter-ai-afiliasi-pembuat-pengungkapan-dan-hak-jawab).

## Penilaian keseluruhan saya

Ini pertimbangan, bukan pengukuran. Saya menilai proyek ini dari dua sudut pandang, CTO dan peninjau keamanan, hanya dari apa yang ditunjukkan halaman publik.

![Kartu skor: komposit CTO 5,3 dari 10, komposit peninjau keamanan 6,9, gabungan 6,1 di pita berisiko](/img/arsip-fishymeter-ai-05-scorecard-id.webp)

Bobot terbesar pada sudut pandang CTO jatuh pada dimensi dengan nilai terendah, validitas produk inti. Singkatnya: rekayasa dan kebersihan rahasia adalah kekuatan, dan validitas klaim inti adalah kelemahan. Sebagai demo atau proyek sampingan yang jujur soal batas, ia wajar. Saya tidak akan memakainya sebagai alat keputusan atau memberi labelnya otoritas atas karya seseorang.

## Yang sengaja tidak saya terbitkan

Saya mencatat beberapa celah penguatan yang tampak dari sisi publik dan beberapa hipotesis keamanan. Produknya sedang berjalan dan saya tidak punya bukti hal itu sudah diperbaiki, jadi saya tidak menerbitkan endpoint, rincian permintaan, atau rantai serangan. Saya bersedia membagikannya secara privat kepada pemiliknya.

## Yang tidak bisa saya tunjukkan

- **Bahwa produk ini tidak aman.** Saya tidak menguji apa pun.
- **Bahwa skor salah untuk konten nyata mana pun.** Saya menunjukkan perilaku rumusnya, bukan bahwa skor tertentu keliru.
- **Bahwa AWS atau AWS Indonesia punya peran dalam Fishymeter.ai.** Saya tidak punya bukti peran itu.

## Hak jawab

Purnaresa Yuliartanto dan AWS Indonesia dipersilakan mengirim tanggapan, koreksi, atau konteks. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian pribadi saya, bukan nasihat hukum atau audit keamanan.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #ReviewAI #HakJawab
