---
title: "ISO 27001 vs SLA: Apa Kata Sertifikat dan Kontrak tentang Uptime (Alfian, IDCloudHost)"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["alfian-pamungkas-sakawiguna"]
trimmed: false
draft: false
---
![Ilustrasi header: ISO 27001 dan SLA, serta siapa yang sebenarnya menjanjikan uptime](/img/arsip-iso-27001-vs-sla-apa-kata-sertifikat-dan-kontrak-tentang-uptime-pertukaran-alfian-idcloudhost-header.webp)

*Sertifikat ISO 27001 dan SLA sering tertukar ketika penyedia layanan yang bersertifikat mengalami gangguan. Penjelasan ini berangkat dari pertukaran di Threads pada 26 November 2026 dengan akun alfian.saka, yang saya anggap sebagai Alfian Pamungkas Sakawiguna dari IDCloudHost. Tulisan ini berdiri sendiri, dan tidak ada isinya yang menyatakan apa pun tentang layanan IDCloudHost. Isinya bacaan saya atas standar dan cara kerja SLA, bukan nasihat hukum atau audit.*

Tulisan lain dalam seri ini: [balasan Threads dan pos yang menjadi "Post not available"](/kasus/artikel/alfian-sakawiguna-idcloudhost-balasan-threads-soal-iso-dan-uptime-dan-pos-tidak-tersedia-yang-tampak-dan-tidak-tampak) dan [cara saya mengaitkan akun Threads dengan profil LinkedIn, dan hak jawab](/kasus/artikel/alfian-sakawiguna-idcloudhost-cara-saya-mengaitkan-akun-threads-dengan-profil-linkedin-dan-hak-jawab). English version: [ISO 27001 vs SLA, what a certificate and a contract each say about uptime](/kasus/artikel/iso-27001-vs-sla-what-a-certificate-and-a-contract-each-say-about-uptime-alfian-idcloudhost-exchange).

## Jawaban singkat

Sertifikat ISO/IEC 27001 memberi tahu bahwa auditor independen mendapati sebuah perusahaan menjalankan sistem manajemen keamanan informasi (SMKI, atau ISMS) sesuai standar. SLA memberi tahu tingkat layanan apa yang dijanjikan penyedia kepada Anda, bagaimana mengukurnya, dan apa yang Anda terima bila tidak terpenuhi. Hanya SLA yang memuat angka uptime.

| | Sertifikat ISO/IEC 27001 | SLA |
|---|---|---|
| Apa itu | Hasil audit independen | Ketentuan dalam kontrak antara penyedia dan pelanggan |
| Cakupannya | Penilaian risiko terdokumentasi, kontrol yang dipilih, audit internal dan tinjauan manajemen, dijalankan konsisten | Tingkat layanan yang terukur, cara mengukurnya, dan ganti rugi bila tidak terpenuhi |
| Menetapkan angka uptime? | Tidak | Ya, misalnya 99,9% sebulan |
| Bila layanan gagal | Tidak ada kewajiban kontraktual, kecuali kontrak menyebutnya | Biasanya ada ganti rugi, misalnya kredit layanan |

## Apa arti 99,9% dalam menit

| Uptime bulanan yang dijanjikan | Downtime yang diperbolehkan dalam bulan 30 hari |
|---|---|
| 99% | sekitar 7,2 jam |
| 99,9% | sekitar 43 menit |
| 99,99% | sekitar 4,3 menit |

Satu bulan 30 hari berisi 43.200 menit. Sepersepuluh persen dari itu adalah 43,2 menit. Penyedia yang menjanjikan 99,9% tidak melanggar janjinya bila mati selama 40 menit.

## Yang dikatakan ISO 27001 tentang ketersediaan

Dalam balasan Threads saya menulis bahwa sertifikasi ISO "tidak ada hubungannya" dengan sistem up atau down. Itu sedikit terlalu kuat.

ISO/IEC 27001 memandang ketersediaan sebagai salah satu dari tiga sifat keamanan informasi, bersama kerahasiaan dan integritas. Annex A edisi 2022 memuat kontrol yang berkaitan dengan menjaga layanan tetap berjalan: manajemen kapasitas (8.6), pencadangan informasi (8.13), redundansi fasilitas pemrosesan informasi (8.14), dan kesiapan TIK untuk kelangsungan bisnis (5.30). Penyedia yang bersertifikat harus menilai risikonya, menentukan kontrol mana yang berlaku, mendokumentasikannya, dan menjalankannya secara konsisten, lalu auditor memeriksanya.

Yang tidak dilakukan sertifikat adalah menetapkan angka. Ia tidak menyebut 99,9%, dan tidak menjanjikannya. Ia juga audit atas sistem manajemen, dengan audit lanjutan berkala. Ia bukan pembacaan langsung atas server.

Jadi dua pernyataan ini sama-sama keliru:

- "Sertifikat menjamin uptime."
- "Sertifikat tidak ada hubungannya dengan uptime."

Pernyataan yang adil ada di antara keduanya. Perusahaan yang harus mendokumentasikan dan mengaudit kontrol pencadangan, redundansi, dan kapasitasnya patut diharapkan lebih siap menghadapi kegagalan daripada yang tidak. Itu harapan, bukan janji.

## Yang ditunjukkan dan tidak ditunjukkan gangguan pada penyedia bersertifikat

Gangguan tidak menunjukkan bahwa sertifikatnya tidak berharga. Gangguan juga tidak menunjukkan bahwa penyedia melanggar sertifikasinya. Gangguan terjadi pada penyedia yang bersertifikat maupun yang tidak. Pos Threads yang saya balas menyampaikan hal yang kurang lebih sama, dan pada poin itu pos tersebut benar.

Untuk menilai satu gangguan, baca tiga hal: SLA, laporan insiden, dan apakah ganti ruginya dibayarkan.

## Cara membaca SLA hosting

1. **Angka dan jendelanya.** 99,9% dari periode apa? Sebulan lazim. Setahun menyembunyikan gangguan panjang.
2. **Apa yang dihitung downtime.** Hanya mati total, atau sebagian juga? Diukur dari mana?
3. **Pengecualiannya.** Pemeliharaan terjadwal, kejadian di luar kendali penyedia, dan masalah yang disebabkan pelanggan lazim dikecualikan. Baca berapa lama jendela pemeliharaan boleh berlangsung.
4. **Cara mengklaim.** Ada tenggat atau tidak, dan apakah kreditnya otomatis atau harus diminta?
5. **Ganti rugi dan batas atasnya.** Kredit layanan biasanya sebagian dari biaya bulanan, dan sering menjadi satu-satunya ganti rugi.
6. **Siapa yang mengukur.** Pemantauan penyedia atau milik Anda. Bila hanya milik penyedia, tanyakan bagaimana Anda dapat memeriksanya.

## Batas tulisan ini

Saya tidak memegang teks standar saat menulis. Nomor kontrol berasal dari panduan terbitan tentang edisi 2022, dan standar itu sendiri yang menjadi rujukan. Tabel downtime hanya hitungan sederhana. Penjelasan ini tidak menyatakan apa pun tentang uptime atau SLA penyedia mana pun, termasuk IDCloudHost, dan bukan nasihat audit atau hukum.

## Referensi

- ISO/IEC 27001:2022, *Information security, cybersecurity and privacy protection: Information security management systems, Requirements*. https://www.iso.org/standard/27001
 #AlfianSakawiguna #IDCloudHost #FairRecord
