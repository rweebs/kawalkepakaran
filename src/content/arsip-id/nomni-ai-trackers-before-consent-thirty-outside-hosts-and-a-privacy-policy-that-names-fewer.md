---
title: "Nomni AI: Pelacak Sebelum Persetujuan, Tiga Puluh Host Luar dan Kebijakan Privasi yang Menyebut Lebih Sedikit"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Ilustrasi kepala: delapan titik terisi untuk cookie, di samping angka 30 untuk host luar dan tulisan tanpa spanduk persetujuan terlihat](/img/arsip-nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer-id-header.webp)

*Beranda Nomni AI memuat Google, HubSpot, Meta, LinkedIn, dan Intercom pada tampilan pertama tanpa klik dan tanpa spanduk persetujuan yang bisa saya lihat, memanggil 30 host luar, dan kebijakan privasinya menyebut lebih sedikit pelacak dan rezim daripada yang saya amati.*

Bagian 7 dari 9. Mulai dari tulisan jawaban-dulu bila Anda baru tiba di sini. Tulisan ini membahas privasi pada muat pertama: S-01 tentang pelacak dan persetujuan, S-06 tentang host luar, S-08 tentang kebijakan privasi, dan S-09 tentang cookie. Masing-masing saya beri Sedang kecuali S-09 yang Rendah.

Metode: profil Chrome bersih tanpa login, tanpa mengisi formulir, tanpa bertanya ke asisten AI, dibaca pada 10 Desember 2026. Rinciannya ada di Bagian 9.

## Siapa yang menulis ini

Saya adalah pihak dalam sengketa kerja dengan PT Nomnie Technologies Indonesia, perusahaan yang menjalankan Nomni AI dan dahulu bernama Liven. Ada somasi bertanggal 1 Juli 2026, dan pada 8 September 2026 saya mengajukan aduan ke Polda Metro Jaya. Sisi saya diceritakan di [ringkasan perkara](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) dan [tulisan tentang aduan itu](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened) (keduanya dalam bahasa Inggris). Jadi saya bukan pembaca yang netral. Tinjauan ini hanya memakai halaman publik, tanpa dokumen internal dan tanpa isi sengketa, dan sebaiknya dinilai dari apa yang ditunjukkan tangkapan layar, bukan dari siapa penulisnya.

## S-01: Pelacak pada tampilan pertama, dan tidak ada spanduk persetujuan yang bisa saya lihat

Pada muat pertama beranda dari profil bersih di Indonesia, sebelum satu klik pun, halaman memanggil Google Tag Manager, Google Analytics, dan Google Ads, lalu HubSpot, Meta, LinkedIn, dan Intercom. Delapan cookie ditetapkan dan empat kunci penyimpanan lokal dibuat. Jumlah spanduk persetujuan yang bisa saya lihat adalah nol. Elemen spanduk cookie HubSpot ada di dalam halaman, tetapi tidak ditampilkan. Saya hanya mencatat nama dan jumlah cookie, tidak pernah nilainya.

| Yang saya hitung pada muat pertama | Hasil |
|---|---|
| Layanan pelacak dan analitik yang dipanggil sebelum klik apa pun | Google (Tag Manager, Analytics, Ads), HubSpot, Meta, LinkedIn, Intercom |
| Cookie yang ditetapkan | 8 |
| Kunci penyimpanan lokal yang dibuat | 4 |
| Spanduk persetujuan yang terlihat | 0 |

**Pembelaan terbaik.** Spanduk itu bisa saja dibatasi per wilayah dengan sengaja, dan kebijakan privasinya sendiri menyebut "cookie settings, where available". Saya hanya bisa berbicara tentang yang diterima pengunjung di Indonesia. Saya tidak bisa mengatakan apa yang dilihat pengunjung di Australia atau Malaysia. Saya beri Sedang karena aturan privasi ditegakkan berbeda di tiap wilayah.

## S-06: Tiga puluh host luar dan satu pengelola tag

Muat pertama memanggil 30 host luar, 24 di antaranya selain host platform dan font, dan menjalankan 48 skrip, termasuk pelacak Google, HubSpot, Meta, LinkedIn, dan Intercom. Situs tidak mengirim Content-Security-Policy, jadi peramban tidak punya aturan yang membatasi skrip mana yang boleh jalan. Tag Manager sekaligus titik kendali dan titik risiko: satu perubahan pada tag dapat menaruh skrip di semua halaman. HTML mentahnya tidak memuat atribut integrity, dan tag yang disuntikkan Tag Manager pada umumnya memang tidak bisa membawanya.

**Pembelaan terbaik.** Pelacak adalah praktik normal pemasaran. Yang tidak terlihat dari luar adalah siapa yang boleh menerbitkan tag dan apakah ada yang meninjaunya. Kebijakan Report-Only adalah langkah awal yang realistis, karena ia menunjukkan apa yang dimuat tanpa memblokirnya.

## S-08: Kebijakan privasi yang menyebut lebih sedikit rezim dan lebih sedikit pelacak

Kebijakan privasi, diperbarui 26 Oktober 2026, memuat dua rezim, Australia dan Malaysia, dan menyebut Google Analytics serta Meta Pixel. Kebijakan itu tidak menyebut Indonesia, Singapura, India, atau Selandia Baru, dan tidak menyebut HubSpot, LinkedIn, Google Ads, atau Intercom, padahal semuanya dimuat pada tampilan pertama. Saya mencari tiap kata itu di teks dokumen dan tidak menemukan satu pun. Situs sendiri mencantumkan kantor di Jakarta, Bali, Singapura, dan Chennai.

![Bagian atas Kebijakan Privasi yang tampil di dalam bingkai dokumen, berjudul Privacy Policy - Nomni, terakhir diperbarui 26 Oktober 2026, dengan ajakan Get ClickUp Free disorot di bagian atas](/img/arsip-nomni-ai-ev-privacy-policy.webp)

*S-08: kebijakan sebagaimana ditayangkan, di dalam bingkai dokumen vendor (ajakan yang disorot berbunyi "Get ClickUp Free"; lihat Bagian 8). Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

Apakah Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Privacy Act 1988 Australia beserta Australian Privacy Principles, atau Personal Data Protection Act 2010 Malaysia berlaku bagi pengunjung tertentu adalah pembacaan saya sebagai non-ahli hukum, dan saya tidak membuka ulang teks primernya untuk seri ini. Yang teramati adalah daftar nama yang disebut kebijakan itu dan daftar yang tidak.

## S-09: Delapan cookie tanpa atribut Secure

Delapan cookie ditetapkan tanpa atribut Secure dan tiga tanpa SameSite. Semuanya cookie analitik atau pelacak yang dibuat skrip, bukan cookie sesi, dan Lighthouse menandainya sebagai "third-party cookies, 8 cookies found". Dampak keamanannya rendah karena situs pemasaran tidak menyimpan sesi.

## Apa yang menyelesaikannya

Tiga jawaban: apakah spanduk persetujuan dibatasi per wilayah dan di mana, apakah pelacak menunggu persetujuan di setiap wilayah tempat perusahaan punya pengunjung, dan apakah kebijakan privasi bisa diperbarui untuk memuat setiap pelacak yang dimuat dan setiap negara kantor. Tata kelola tag (siapa yang menerbitkan, siapa yang meninjau) adalah pekerjaan yang lebih panjang. Persetujuan sebelum pelacak, kebijakan konten Report-Only, dan kebijakan yang cocok dengan apa yang dimuat semuanya perubahan kecil.

## Yang tidak saya katakan

- Bahwa pelacak itu melanggar hukum di mana pun. Aturan persetujuan berbeda di tiap tempat, dan saya tidak menilai satu pun.
- Bahwa ada data yang disalahgunakan. Saya melihat apa yang dimuat, bukan apa yang dilakukan dengannya.
- Bahwa spanduk persetujuan tidak ada bagi semua pengunjung. Saya tidak melihatnya dari Indonesia dengan profil bersih.

Berikutnya: tujuh properti di balik satu platform, header, DNS surel, dan tanpa security.txt.

English edition: [read in English](/kasus/artikel/nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer).

## Hak jawab

Nomni AI, PT Nomnie Technologies Indonesia, dan siapa pun yang bekerja di sana dapat menulis ke [redacted]. Bila ada angka, kutipan, atau label di atas yang keliru, atau punya alasan yang tidak terlihat dari luar, kirimkan halaman atau dokumen yang menunjukkannya. Saya akan mengoreksi tulisan ini, menyebut apa yang berubah, dan menambahkan alasannya di samping temuan. Bila sesuatu sudah diperbaiki, sebutkan tanggalnya: perbaikan akan saya catat dan temuannya tetap saya biarkan, supaya catatan menunjukkan apa yang ada dan kapan berubah.

#NomniAI #PTNomnieTechnologiesIndonesia #HakJawab
