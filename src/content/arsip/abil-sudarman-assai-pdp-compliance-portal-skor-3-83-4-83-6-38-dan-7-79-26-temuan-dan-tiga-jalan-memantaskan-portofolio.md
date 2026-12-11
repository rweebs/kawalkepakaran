---
title: "Abil Sudarman dan ASSAI, PDP Compliance Portal: Skor 3,83, 4,83, 6,38 dan 7,79, 26 Temuan, dan Tiga Jalan Memantaskan Portofolio"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman","assai-assai-id"]
trimmed: false
draft: false
---
![Ilustrasi header: empat anak tangga skor 3,83, 4,83, 6,38, dan 7,79 untuk PDP Compliance Portal](/img/arsip-abil-sudarman-assai-pdp-compliance-portal-skor-3-83-4-83-6-38-dan-7-79-26-temuan-dan-tiga-jalan-memantaskan-portofolio-header.webp)

*Skor gabungan PDP Compliance Portal bergerak dari 3,83 sebagaimana teramati ke 7,79 bila dibenahi. Register berisi 26 temuan, total risiko 250 turun ke 61, dan ada tiga jalan memantaskan portofolionya.*

Bagian 6 dari 7. Mulai dari [jawaban singkat](/kasus/artikel/abil-sudarman-assai-pdp-compliance-portal-karya-alumni-dari-data-nyata-jawaban-singkat-skor-3-83-dan-tiga-pertanyaan-yang-belum-terjawab) bila Anda baru tiba. Angka 3,83 terdengar keras, jadi saya jelaskan dari mana asalnya: ia dihitung dengan aturan tetap, dan satu temuan CRITICAL menahannya. Skor ini bukan vonis atas orang. Ia pertimbangan saya atas apa yang terlihat dari luar pada 8 Desember 2026, dan tabel di bawah menunjukkan seberapa jauh ia bergeser bila asumsi saya diubah.

Saya berselisih dengan Abil Sudarman (somasi, dan [Aduan Nomor 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english), dalam bahasa Inggris), perusahaan saya perusahaan penulis menjual layanan cloud dan AI, dan saya pernah menulis tinjauan kritis atas program ASSAI, jadi saya condong menilai keras. Ini catatan dan pendapat saya, bukan putusan, dan saya bukan advokat.

## Empat skenario

| Skenario | CTO | Hacker | Gabungan | Asumsi |
|---|---|---|---|---|
| S0 Sebagaimana teramati (8 Des 2026) | 3,67 | 4,00 (AT RISK) | 3,83 (FAIL) | Hanya yang terlihat dari luar. Butir yang tidak dapat diverifikasi dihitung apa adanya, termasuk kemungkinan data nyata. |
| S1 Lensa pembelaan terbaik | 4,53 | 5,12 (AT RISK) | 4,83 (CONDITIONAL PASS MAJOR) | Seluruh data kepatuhan fiktif dan portal memang demo terbuka. Satu butir yang tidak dapat dibela dengan kata "fiktif" tetap dihitung. |
| S2 Perbaikan teknis dalam 14 hari | 5,37 | 7,38 (ACCEPTABLE WITH REMEDIATION) | 6,38 (CONDITIONAL PASS MINOR) | Isi dipindah ke server di balik login sungguhan, akses demo ditinjau ulang, CSP dipasang, ubin dihitung dari data, rujukan hukum diperbarui. |
| S3 S2 ditambah label dan uji independen | 7,32 | 8,25 (ACCEPTABLE WITH REMEDIATION) | 7,79 (CONDITIONAL PASS MINOR) | Data fiktif berlabel, atau studi kasus dengan izin tertulis. Uji otorisasi independen lulus. Metode skor dijelaskan sebagai ringkasan kasar. |

Skor hacker persis 4,00 pada S0 karena satu temuan CRITICAL menahannya pada batas itu. Itu aturan tetap, bukan pilihan saya. Komposit, batas, dan pita dihitung dengan skrip aturan (digest e829c98af258a684), sedangkan skor tiap dimensi adalah pertimbangan saya. Dua dimensi tidak saya nilai, yaitu uji aktif dan persona CEO dan CRO, dan saya mengisinya dengan rata-rata, yang setara dengan menormalkan bobot.

## Dua pertanyaan yang menggeser skor paling jauh

| Langkah | Selisih | Penyebab |
|---|---|---|
| 3,83 ke 4,83 | +1,00 | Menerima bahwa data kepatuhan fiktif. Hanya sebanyak itu karena satu butir tidak diampuni oleh kata "fiktif". |
| 4,83 ke 6,38 | +1,55 | Memperbaiki gerbang masuk dan memasang CSP. |
| 6,38 ke 7,79 | +1,41 | Label, izin, dan uji independen. |

Ini sensitivitas, bukan ramalan. Jalan perbaikannya jelas dan murah pada dua langkah pertama, dan langkah ketiga yang paling berbobot justru yang paling mudah: satu kalimat label. Bila Anda tidak setuju dengan salah satu pertimbangan saya, ubah di register lalu hitung ulang.

## Register: 26 temuan

Tiap temuan memakai kemungkinan kali dampak, masing-masing 1 sampai 5. Pita: 1 sampai 4 LOW, 5 sampai 9 MEDIUM, 10 sampai 16 HIGH, 17 sampai 25 CRITICAL.

| Dimensi | Jumlah temuan | Yang dinilai |
|---|---|---|
| Etika | 5 | Status data, izin, isi, domain, dampak |
| Akses | 9 | Gerbang masuk, akun demo, pendaftaran, header, pengindeksan, pesan antarbingkai |
| Engineering | 2 | Data sebagai kode, penyimpanan di peramban |
| Logika | 10 | Ubin, penilai, dokumen sebagai kepatuhan, rentang, prioritas, rujukan hukum, tanggal skor |

| Pita saat ini | Jumlah |
|---|---|
| CRITICAL | 1 |
| HIGH | 8 |
| MEDIUM | 13 |
| LOW | 4 |

Dari 26 temuan, 21 teramati langsung, 2 diturunkan dari kode, dan 3 hipotesis. Total skor risiko 250 saat ini. Bila perbaikan yang saya sarankan dijalankan, perkiraannya 61, turun 76 persen. Angka sesudah perbaikan adalah perkiraan, bukan janji. Rincian temuan akses dan konfigurasi tidak saya tulis di sini, dan alasannya ada di [tulisan 7](/kasus/artikel/abil-sudarman-dan-assai-hak-jawab-pdp-compliance-portal-pertanyaan-terbuka-tiga-jawaban-yang-mengubah-skor-dan-yang-tidak-saya-tulis). Temuan logika saya uraikan di [tulisan 3](/kasus/artikel/abil-sudarman-assai-pdp-compliance-portal-skor-27-3-ke-42-4-persen-ubin-2-dan-6-lawan-tabel-3-dan-5-dan-rentang-yang-terlalu-sempit).

## Tiga jalan memantaskan portofolio

- **Jalan A, data fiktif penuh.** Nama organisasi fiktif, butir dan angka dikarang, setiap halaman berlabel contoh fiktif. Ini yang paling aman, dan nilai portofolionya utuh karena yang dinilai adalah rancangan dan kode.
- **Jalan B, studi kasus berizin.** Izin tertulis dari organisasi dan konsultan, angka diabstraksi, tanpa nomor dokumen, tanggal, nama vendor, atau peta pemilik.
- **Jalan C, tarik dari publik.** Cabut tautan di kartu ASSAI dan nonaktifkan situs publik. Ini paling cepat bila izin tidak bisa dipastikan hari ini.

Rekomendasi saya: A bila bisa, dan C sampai izin jelas. Apa pun jalannya, data yang sudah dikumpulkan portal dari orang yang mendaftar perlu diamankan lebih dulu, karena itu tidak bergantung pada status data kepatuhan.

## Empat belas hari pertama

1. **Hari 1 sampai 3:** pindahkan isi ke balik login sungguhan, dengan data diambil dari server sesudah autentikasi, dan tinjau ulang akses demo.
2. **Hari 3 sampai 5:** tutup pendaftaran atau beri pemberitahuan privasi, dan putuskan nasib data yang sudah terkumpul: hapus atau amankan, lalu beri tahu orangnya.
3. **Hari 5 sampai 10:** pasang CSP dan blokir pembingkaian, hitung ubin dari data, dan perbarui rujukan "RPP".
4. **Hari 10 sampai 14:** putuskan jalur A, B, atau C untuk data.

Tiga langkah pertama teknis dan murah. Langkah terakhir adalah keputusan etika, dan itu milik pembuat portal, ASSAI, dan pemilik data.

## Yang tidak saya katakan

- **Bahwa 3,83 adalah ukuran kualitas pembuatnya.** Ia ukuran apa yang terlihat dari luar pada satu hari.
- **Bahwa perbaikan 14 hari pasti dikerjakan atau cukup.** Itu skenario, bukan janji.
- **Bahwa angka sesudah perbaikan (61, 6,38, 7,79) akan tercapai.** Semuanya perkiraan.

## Di mana saya mungkin keliru

- **Kemungkinan dan dampak tiap temuan adalah pertimbangan saya.** Dua penilai yang jujur bisa memberi angka lain.
- **Mengisi dua dimensi yang tidak dinilai dengan rata-rata** adalah pilihan saya. Pilihan lain menghasilkan komposit yang berbeda.
- **Halaman bisa sudah diperbaiki.** Sebagian skenario S2 mungkin sudah berlaku ketika Anda membaca ini.

## Apa yang akan menyelesaikannya

Pilihan satu dari tiga jalan di atas, diumumkan dengan satu kalimat label, dan keterangan siapa yang bertanggung jawab atas data yang sudah terkumpul.

## Cara menghubungi saya

Abil Sudarman, ASSAI, pembuat portal, atau pihak yang mewakili mereka dapat menulis ke [redacted] atau lewat kontak di . Koreksi diterima kapan saja.

## Hak jawab dan koreksi

Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, saya akan mengoreksinya segera dan mencatat perubahannya.
 #AbilSudarman #ASSAI #PDPCompliancePortal #DevilsAdvocate #HakJawab
