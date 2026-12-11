---
title: "Nomni AI: Ulasan dari Sisi Pengunjung, 13 Ketidakselarasan, 20 Temuan dan yang Sudah Benar"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Ilustrasi kepala: tiga belas kotak berlabel L-01 sampai L-13, sembilan terisi, di samping tulisan 13 temuan dan 9 berdampak sedang](/img/arsip-nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up-id-header.webp)

*Nomni AI (nomni.ai): tiga belas tempat ketika halaman publiknya saling berbeda, sembilan di antaranya menyangkut harga, janji, atau pengungkapan, dua puluh temuan tentang kecepatan, privasi, dan konfigurasi, dan hal yang sudah benar di situs itu.*

Bagian 1 dari 9. Nomni AI (nomni.ai) menjual perangkat lunak kasir (POS), pembayaran, pemesanan, dan loyalitas untuk restoran dan venue perhotelan lainnya. Situs itu dijalankan PT Nomnie Technologies Indonesia dan dahulu bernama Liven. Situsnya menyebut "one platform". Saya membaca halaman publiknya seperti calon pelanggan membacanya, lalu melihat apa yang dikirim situs itu ke setiap pengunjung: header respons, DNS publik, dan JavaScript-nya sendiri.

## Siapa yang menulis ini

Saya adalah pihak dalam sengketa kerja dengan PT Nomnie Technologies Indonesia, perusahaan yang menjalankan Nomni AI dan dahulu bernama Liven. Ada somasi bertanggal 1 Juli 2026, dan pada 8 September 2026 saya mengajukan aduan ke Polda Metro Jaya. Sisi saya diceritakan di [ringkasan perkara](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) dan [tulisan tentang aduan itu](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened) (keduanya dalam bahasa Inggris). Jadi saya bukan pembaca yang netral. Tinjauan ini hanya memakai halaman publik, tanpa dokumen internal dan tanpa isi sengketa, dan sebaiknya dinilai dari apa yang ditunjukkan tangkapan layar, bukan dari siapa penulisnya.

## Jawaban singkat

Dari luar saya tidak menemukan celah yang mendesak. Saya mencari 14 jenis rahasia di 20 berkas JavaScript dan empat halaman, dan hasilnya nol. Situs utama mengirim HSTS dan nosniff, dan pusat bantuannya mengirim header yang kuat. Yang menumpuk lebih kecil, dan terbagi dalam tiga kelompok.

1. **Angka dan janji berbeda antar halaman.** Tiga belas temuan, sembilan di antaranya menyangkut harga, janji layanan, atau pengungkapan. Yang sembilan saya beri Sedang dan empat lainnya Rendah.
2. **Muat pertamanya berat.** Beranda membuat 183 permintaan dan sekitar 18,6 MiB, 15,6 MiB di antaranya lima gambar animasi, dan satu proses Lighthouse seluler memberi Largest Contentful Paint 5,5 detik, padahal ambang baiknya 2,5. Itu satu-satunya temuan yang saya beri tingkat tinggi.
3. **Pelacak jalan sebelum persetujuan, header longgar, dan beberapa dasar tidak terlihat.** Skrip analitik dan iklan dimuat pada tampilan pertama tanpa spanduk persetujuan yang bisa saya lihat, situs utama dan konsol produk mengirim sedikit header keamanan, DNS surel masih dalam mode pemantauan, dan saya tidak menemukan jalur pelaporan kerentanan maupun halaman status publik.

Dari dua puluh temuan teknis, tidak ada yang kritis, satu tinggi, enam belas sedang, dan tiga rendah. Sebagian besar daftar itu menyusut dengan satu berkas fakta produk yang dibaca semua halaman, beberapa baris header, dan gambar yang lebih kecil. Skor gabungan saya 5,10 dari 10, yang pada skala saya disebut "conditional pass, major". Itu penilaian saya sendiri, dihitung dengan aturan tetap dari skor dimensi saya sendiri. Bagian 9 menunjukkan bagaimana angka itu bergerak di bawah asumsi lain, termasuk skenario terbaik bagi situs.

## Tiga belas temuan sekilas

Dampak adalah penilaian saya. Sedang berarti temuan itu menyangkut harga, janji layanan, atau pengungkapan. Rendah berarti menyangkut ketepatan angka atau redaksi label. Kelas menjelaskan bagaimana saya tahu: terlihat berarti saya membacanya di halaman, dibaca berarti itu kesimpulan saya dari yang saya lihat. Teks kutipan tetap dalam bahasa Inggris seperti di situsnya.

| ID | Apa yang berbeda | Dampak | Kelas | Dibahas di |
|---|---|---|---|---|
| L-01 | Volume transaksi tahunan ditulis "120m+", "+140M", ">200M" dan "1 billion+" di lima halaman | Sedang | Terlihat | Bagian 2 |
| L-02 | Venue: "35,000+" di 28 halaman, "10,000+" di satu halaman, "6,000+" di dua halaman | Sedang | Terlihat | Bagian 2 |
| L-05 | Jangkauan: "3 regions", ">8 countries" dan "four continents" di atas daftar kantor yang menyebut tiga | Rendah | Terlihat | Bagian 2 |
| L-03 | Uptime 99,9%, 99,99%, 99,999% dan 100%, sementara kontrak (MSA 2.3) hanya berkata "best endeavours" tanpa angka | Sedang | Terlihat | Bagian 3 |
| L-04 | Kartu hemat "75%" yang teksnya berisi "90%", dan "average", "up to", "over", "less" di halaman lain | Sedang | Terlihat | Bagian 3 |
| L-06 | Halaman harga dengan empat paket tanpa satu harga pun | Sedang | Terlihat | Bagian 3 |
| L-07 | Penawaran Menulog "Yours for $0" dan "Commission Free for Five Years", lalu "you will be charged" | Sedang | Terlihat | Bagian 4 |
| L-08 | Notifikasi hukum yang gagal dimuat, dan kebijakan sengketa bertanggal 2023 yang menjanjikan tinjauan 12 bulan | Sedang | Terlihat | Bagian 4 |
| L-09 | Nomni dan Nomnie, Abacus, OrderUp, Zeemart dan Liven tayang bersama, dengan tiga nama perusahaan | Sedang | Terlihat | Bagian 4 |
| L-10 | Dua testimoni tampil lebih dari sekali dengan redaksi berbeda | Sedang | Terlihat | Bagian 5 |
| L-11 | Delapan belas redaksi "#1" di 25 halaman, ditambah "only" dan "the largest", tanpa kriteria | Rendah | Terlihat | Bagian 5 |
| L-12 | Demo "AI inside" berupa skrip tetap yang berulang dengan angka contoh dan tanpa label contoh | Rendah | Dibaca | Bagian 5 |
| L-13 | Halaman studi kasus dengan delapan kartu identik dan satu cerita bertanggal | Rendah | Terlihat | Bagian 5 |

## Di luar tiga belas itu

Kunjungan yang sama menghasilkan dua puluh temuan teknis, masing-masing dengan kelas bukti dan catatan pembelaan terbaiknya. Semuanya dikelompokkan dalam tiga tulisan.

- Bagian 6 membahas kecepatan dan kerapian halaman: 183 permintaan, GIF 7,2 MiB yang ditampilkan 450 piksel, LCP seluler 5,5 detik, penghitung yang mulai dari "+1,000" di HTML mentah, tautan internal yang dialihkan, templat yang tidak seragam, dan aksesibilitas.
- Bagian 7 membahas privasi pada muat pertama: pelacak sebelum klik apa pun, 30 host luar, delapan cookie, dan kebijakan privasi yang menyebut lebih sedikit pelacak dan rezim daripada yang saya lihat.
- Bagian 8 membahas arsitektur, header, DNS, dan keterbukaan: tujuh properti di balik "one platform", header respons yang berbeda dari host ke host, setelan SPF dan DMARC, tidak adanya security.txt, teks hukum di dalam bingkai dokumen vendor, dan asisten yang tidak saya uji.

Bagian 9 memuat yang sudah benar, yang tidak saya katakan, kartu skor, dan cara menjawab.

## Cara saya membaca ini

Pada 10 Desember 2026, dari Indonesia, dengan profil Chrome bersih tanpa login, saya membaca teks akhir dan mengambil tangkapan layar 81 halaman non-blog dari 193 URL di sitemap, dan mencatat permintaan jaringan pada muat pertama. Saya membuat permintaan HTTP biasa untuk header, kueri DNS publik lewat resolver 1.1.1.1, membaca 20 modul JavaScript sebagaimana peramban menerimanya, dan menjalankan laporan lab Lighthouse 13.8.0. Saya tidak login, tidak membuat akun, tidak mengisi atau mengirim formulir, tidak bertanya ke asisten AI, tidak memindai apa pun, tidak menebak jalur, dan tidak menguji clickjacking. Satu-satunya interaksi saya adalah membuka satu akordeon FAQ. Ini tinjauan atas apa yang dilihat dan diterima pengunjung, bukan uji penetrasi dan bukan pendapat hukum. Bila saya membaca sebuah undang-undang, pembacaan itu milik saya sebagai non-ahli hukum.

## Seri ini

1. Tulisan ini: jawaban dulu dan tabel tiga belas temuan.
2. Empat volume transaksi, tiga jumlah venue: transaksi, venue, dan jangkauan.
3. Empat angka uptime dan kontrak tanpa angka: uptime, klaim hemat biaya, dan halaman harga tanpa harga.
4. Penawaran $0 dengan peringatan biaya: penawaran Menulog, halaman hukum, dan nama perusahaan.
5. Testimoni yang disunting dan delapan belas klaim "#1": testimoni, klaim "#1", demo AI, dan halaman studi kasus.
6. Muat pertama 18,6 MiB: bobot muat pertama, kecepatan seluler, dan kerapian halaman.
7. Pelacak sebelum persetujuan: pelacak sebelum persetujuan dan kebijakan privasi.
8. Tujuh properti di balik satu platform: arsitektur, header, DNS, dan keterbukaan.
9. Kartu skor dan hak jawab: kartu skor, yang sudah benar, yang tidak saya katakan, dan hak jawab.

English edition: [read in English](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up).

## Hak jawab

Nomni AI, PT Nomnie Technologies Indonesia, dan siapa pun yang bekerja di sana dapat menulis ke [redacted]. Bila ada angka, kutipan, atau label di atas yang keliru, atau punya alasan yang tidak terlihat dari luar, kirimkan halaman atau dokumen yang menunjukkannya. Saya akan mengoreksi tulisan ini, menyebut apa yang berubah, dan menambahkan alasannya di samping temuan. Bila sesuatu sudah diperbaiki, sebutkan tanggalnya: perbaikan akan saya catat dan temuannya tetap saya biarkan, supaya catatan menunjukkan apa yang ada dan kapan berubah.

#NomniAI #PTNomnieTechnologiesIndonesia #HakJawab
