---
title: "Nomni AI: Kartu Skor 5,10 dari 10, Empat Skenario, yang Sudah Benar dan Hak Jawab"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Ilustrasi kepala: empat batang untuk skenario 5,10, 5,87, 7,30, dan 8,02 di samping tulisan kartu skor dan hak jawab](/img/arsip-nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply-id-header.webp)

*Skor gabungan Nomni AI dari halaman publik adalah 5,10 dari 10, 5,87 pada skenario terbaik bagi situs, dan 7,30 setelah perbaikan murah tujuh sampai tiga puluh hari; tulisan ini memuat kartu skor, yang sudah benar, yang tidak saya katakan, dan cara menjawab.*

Bagian 9 dari 9. Mulai dari tulisan jawaban-dulu bila Anda baru tiba di sini. Kritik yang tidak menyebut apa yang sudah benar sulit dipercaya, jadi tulisan ini dimulai dari pujian, lalu kartu skor beserta batasnya, perbaikan yang akan saya lakukan lebih dulu, dan cara Nomni AI dan PT Nomnie Technologies Indonesia dapat menjawab.

## Siapa yang menulis ini

Saya adalah pihak dalam sengketa kerja dengan PT Nomnie Technologies Indonesia, perusahaan yang menjalankan Nomni AI dan dahulu bernama Liven. Ada somasi bertanggal 1 Juli 2026, dan pada 8 September 2026 saya mengajukan aduan ke Polda Metro Jaya. Sisi saya diceritakan di [ringkasan perkara](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) dan [tulisan tentang aduan itu](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened) (keduanya dalam bahasa Inggris). Jadi saya bukan pembaca yang netral. Tinjauan ini hanya memakai halaman publik, tanpa dokumen internal dan tanpa isi sengketa, dan sebaiknya dinilai dari apa yang ditunjukkan tangkapan layar, bukan dari siapa penulisnya.

## Yang sudah benar

- Tidak ada rahasia pada 14 jenis pola di 20 modul JavaScript dan empat halaman (Bagian 8).
- HSTS dan nosniff di situs utama, dan kumpulan header yang kuat di pusat bantuan (Bagian 8).
- Surel berfungsi, dan catatan DMARC ada.
- Berkas robots.txt tidak membocorkan jalur tersembunyi.
- Di desktop, Lighthouse memberi 96 dengan LCP 1,4 detik (Bagian 6).
- Domain lama "Nomnie" dialihkan dengan benar dan mempertahankan parameter UTM-nya.
- Kebijakan privasi, ketentuan penggunaan, kebijakan sengketa, dan Master Service Agreement lengkap diterbitkan dan dapat dibaca.
- Situs pemasaran no-code dan satu vendor per fungsi adalah pilihan yang wajar demi kecepatan. Harganya terlihat pada ukuran dan kendali, bukan pada keandalan.

Tiga belas temuan di Bagian 1 menyangkut konsistensi dan pengungkapan pada situs yang selebihnya dibangun di atas fondasi yang sehat. Itu daftar yang bisa diperbaiki.

## Kartu skor

Skor gabungan adalah rata-rata dua lensa. Skor dimensi adalah pertimbangan saya. Komposit, batas, dan pita dihitung dengan aturan tetap, jadi mengubah satu angka di register mengubah hasilnya.

| Lensa | Dimensi | Bobot | Skor |
|---|---|---|---|
| CTO | Arsitektur dan keputusan desain | 35% | 5,0 |
| CTO | Disiplin engineering | 35% | 3,5 |
| CTO | Operabilitas dan keterbukaan | 30% | 4,0 |
| CTO | **Skor lensa** | | **4,17** |
| Hacker | Rahasia dan kredensial | 30% | 8,0 |
| Hacker | Kode klien dan konfigurasi | 25% | 4,5 |
| Hacker | Rantai pasok dan vendor | 15% | 4,0 |
| Hacker | Postur OWASP Top 10 | 10% | 7,0 |
| Hacker | Uji dinamis dan jaringan (tidak dinilai: butuh uji aktif) | 20% | diisi rata-rata dimensi lain |
| Hacker | **Skor lensa** (at risk) | | **6,03** |
| Gabungan | **Conditional pass, major** | | **5,10** |

Tidak ada temuan kritis, jadi tidak ada batas yang berlaku. Matriks risiko memuat 20 temuan teknis: nol kritis, satu tinggi (P-01), enam belas sedang, dan tiga rendah. Total risiko, jumlah kemungkinan kali dampak, adalah 149 saat ini dan sekitar 56 setelah perbaikan yang saya sarankan, turun 62%. Kolom "sesudah" adalah perkiraan, bukan pengukuran, dan temuan di balik konsol tidak masuk matriks karena tidak terlihat dari luar. Angka OWASP 7,0 menghitung kategori yang tidak bisa saya nilai sebagai bersih, jadi lebih baik hati kepada situs daripada kenyataannya.

## Empat skenario

| Skenario | CTO | Hacker | Gabungan | Asumsinya |
|---|---|---|---|---|
| S0 Sebagaimana teramati, 10 Desember 2026 | 4,17 | 6,03 | 5,10, conditional pass, major | Hanya yang tampak dari luar |
| S1 Pembelaan terbaik | 5,02 | 6,72 | 5,87, conditional pass, major | Spanduk persetujuan sengaja dibatasi per wilayah, kendali header dibatasi platform, halaman status ada untuk pelanggan, dan teks hukum di bingkai demi kecepatan pembaruan |
| S2 Perbaikan 7 sampai 30 hari | 6,67 | 7,94 | 7,30, conditional pass, minor | GIF diganti, persetujuan di semua wilayah, header konsol diperbaiki dan kebijakan konten Report-Only, SPF dan DMARC ketat dengan pelaporan, security.txt dan halaman status, penghitung dirender di server |
| S3 S2 ditambah satu sumber kebenaran dan uji independen | 7,50 | 8,53 | 8,02, pass | Satu berkas fakta produk, teks hukum di halaman sendiri dengan riwayat versi, peta properti dan rencana pensiun portal lama, serta uji independen atas konsol dan asisten AI |

Lompatan dari S0 ke skenario pembelaan terbaik kurang dari satu poin, karena higiene dan konsistensi tersisa walau semua keraguan dimenangkan situs. Lompatan terbesar ada dari S1 ke S2, dan sebagian besarnya datang dari perbaikan murah yang sudah disebut, bukan dari asumsi yang lebih baik hati. Jarak ke skor yang baik pendek dan murah. Mencapai pita pass butuh lebih dari perbaikan teknis: ia butuh bukti independen dan satu sumber kebenaran untuk angka-angkanya.

## Yang akan saya lakukan lebih dulu

- **Minggu ini.** Ganti GIF 7,2 MiB dengan video atau WebP, terbitkan satu security.txt, ganti ALLOW-FROM di konsol dengan aturan frame-ancestors, dan tambahkan alamat pelaporan pada DMARC. Masing-masing berupa satu berkas, satu baris header, atau satu catatan DNS.
- **Dalam 7 sampai 30 hari.** Persetujuan sebelum pelacak di setiap wilayah, kebijakan konten Report-Only, SPF yang ketat, penghitung dirender di server, halaman status, dan satu berkas fakta produk yang menutup sebagian besar dari tiga belas ketidakselarasan.
- **Dalam 30 sampai 90 hari.** Teks hukum di halaman sendiri dengan riwayat versi, peta properti dan rencana pensiun portal lama, kebijakan privasi yang cocok dengan pelacak dan kantor, tata kelola tag, dan uji independen atas konsol dan asisten AI.

## Delapan pertanyaan yang hanya bisa dijawab pemiliknya

Tiap jawaban akan mengubah sedikitnya satu temuan.

1. Apa yang dihitung tiap angka kunci. Ia mengubah empat ketidakselarasan menjadi perbedaan satuan.
2. Apakah spanduk persetujuan dibatasi per wilayah. Ia mengubah S-01 dan S-08.
3. Apakah header konsol bisa diubah, dan tindakan sensitif apa yang ada di halaman masuknya. Ia menentukan arah S-03.
4. Apakah tingkat layanan tertulis ada di order form. Ia menutup L-03.
5. Apakah halaman status untuk pelanggan ada. Ia menghapus E-04.
6. Siapa yang menerbitkan tag dan siapa yang menyunting dokumen hukum. Ia menurunkan S-06 dan S-07.
7. Siapa pemegang peta properti. Ia mengecilkan A-01 dan L-09.
8. Apakah sertifikasi PCI atau ISO mitra pembayaran bisa dirujuk di situs. Ia menurunkan S-05.

## Empat keberatan atas penilaian saya sendiri

1. **Penilai punya kepentingan.** Benar, dan dinyatakan di awal setiap tulisan. Pengendali saya adalah halaman publik saja, skenario pembelaan terbaik, dan komposit yang dihitung dengan aturan tetap.
2. **Penilaian pasif melewatkan yang terpenting: konsol, otorisasi, dan asisten AI.** Benar. Semuanya bertanda belum diketahui, dan kategori yang tidak bisa saya lihat dihitung bersih, yang menguntungkan situs.
3. **Satu proses Lighthouse tidak mewakili pengguna nyata.** Benar, jadi saya memakainya sebagai arah. P-01 bertumpu pada ukuran transfer yang terukur di dua alat.
4. **Skor dimensi adalah pertimbangan.** Benar. Memindahkan sepuluh poin bobot antar sumbu CTO mengubah komposit paling banyak sekitar 0,15.

## Yang tidak saya katakan

- Bahwa ada yang berbohong atau beritikad buruk. Angka dan label yang berbeda antar halaman biasanya berasal dari teks yang diketik tangan, bukan niat.
- Bahwa Nomni AI tidak aman dipakai. Saya tidak melihat apa pun di balik konsol.
- Bahwa produknya tidak berfungsi. Saya meninjau situs web, bukan produknya.
- Apa pun tentang sengketa kerja. Saya sengaja menahannya, selain pengungkapan di atas.
- Bahwa 5,10 adalah vonis. Itu penilaian saya dari halaman publik pada satu hari.

## Metode dan batas

- Pada 10 Desember 2026, dari Indonesia, dengan profil Chrome bersih tanpa login, saya membaca teks akhir 81 halaman non-blog di www.nomni.ai setelah render dan pengguliran, mengambil tangkapan layar, dan mencatat permintaan jaringan pada muat pertama, dengan nama cookie dan kunci penyimpanan tetapi tanpa nilainya. HTML mentah 193 URL sitemap saya ambil dengan permintaan biasa dan jeda.
- Saya membuat permintaan HTTP biasa ke beranda, apeks, http polos, robots.txt, sitemap.xml, dan jalur security.txt, serta satu permintaan HEAD ke masing-masing host konsol, bantuan, konten, dan toko. Saya membaca jabat tangan TLS dan catatan DNS publik (A, AAAA, NS, MX, TXT, CAA, DS, dan DMARC) lewat resolver 1.1.1.1, dan CNAME www juga lewat 8.8.8.8. Saya tidak memindai, menebak jalur, atau mencoba kredensial.
- Saya membaca 20 modul JavaScript serta HTML beranda dan tiga halaman lain secara statis, dan mencari 14 jenis rahasia. Tidak ada yang cocok, dan saya hanya mencatat jenis dan jumlah.
- Saya membaca dokumen hukum sebagaimana ditayangkan lewat ClickUp: Privacy Policy (diperbarui 26 Oktober 2026), Website Terms of Use (berlaku 10 November 2026), Dispute Resolution (diperbarui 19 Oktober 2023), dan Master Service Agreement (diperbarui 10 November 2026, sekitar 15.000 kata). Notifikasi Menulog menampilkan galat.
- Saya menjalankan Lighthouse 13.8.0 (lab, throttle simulasi) atas beranda, seluler dan desktop, sekitar pukul 13.00 UTC pada 10 Desember 2026, dan tidak memakai waktu interaktifnya.
- Saya memakai OWASP Top 10:2021 dan CWE sebagai kerangka penamaan. Untuk hukum, saya memakai Privacy Act 1988 (Cth) beserta Australian Privacy Principles, Personal Data Protection Act 2010 Malaysia, dan UU Nomor 27 Tahun 2022 sebagai kerangka pembacaan. Pembacaan itu milik saya sebagai non-ahli hukum, dan saya tidak membuka ulang teks primernya.
- Tinjauan ini pasif dan publik: tanpa uji aktif, tanpa login atau akun, tanpa mengirim formulir, tanpa bertanya ke asisten AI, tanpa memanggil endpoint yang tidak dimuat halaman itu sendiri. Temuan bertanda terlihat bila saya membacanya di halaman, dibaca bila itu kesimpulan saya, dan hipotesis bila tidak bisa saya uji. Situs bisa saja sudah berubah sejak 10 Desember 2026.

## Bagaimana koreksi mengubah angkanya

Setiap fakta di sini dapat dikoreksi oleh pemilik situs: angka, header, catatan DNS, atau status halaman. Rujuk tangkapan layar atau sumber publik. Bila sebuah fakta dikoreksi, saya akan mengubah atau mencabut temuannya di register, lalu menghitung ulang semua skor dengan aturan tetap yang sama. Bila Anda tidak setuju dengan skor dimensi, sebut alasannya dan saya akan mengujinya ulang.

English edition: [read in English](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply).

## Hak jawab

Nomni AI, PT Nomnie Technologies Indonesia, dan siapa pun yang bekerja di sana dapat menulis ke [redacted]. Bila ada angka, kutipan, atau label di atas yang keliru, atau punya alasan yang tidak terlihat dari luar, kirimkan halaman atau dokumen yang menunjukkannya. Saya akan mengoreksi tulisan ini, menyebut apa yang berubah, dan menambahkan alasannya di samping temuan. Bila sesuatu sudah diperbaiki, sebutkan tanggalnya: perbaikan akan saya catat dan temuannya tetap saya biarkan, supaya catatan menunjukkan apa yang ada dan kapan berubah.

#NomniAI #PTNomnieTechnologiesIndonesia #HakJawab
