---
title: "Nomni AI: Tujuh Properti di Balik Satu Platform, Header yang Berbeda, DNS Surel dan Tanpa security.txt"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Ilustrasi kepala: satu lingkaran tengah yang terhubung ke tujuh lingkaran kecil, dengan tulisan 7 properti dan satu platform](/img/arsip-nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt-id-header.webp)

*Nomni AI menyebut "one platform", tetapi dari luar saya menghitung sedikitnya tujuh properti dengan header keamanan berbeda; situs utama dan konsol produk mengirim sedikit header, SPF dan DMARC masih mode pemantauan, dan tidak ada security.txt atau halaman status publik.*

Bagian 8 dari 9. Mulai dari tulisan jawaban-dulu bila Anda baru tiba di sini. Tulisan ini membahas arsitektur, header, DNS, dan keterbukaan: A-01 dan A-02 tentang properti dan platform, S-02 dan S-03 tentang header respons, S-04 tentang DNS surel, S-05 dan E-04 tentang keterbukaan, S-07 tentang di mana teks hukum berada, dan S-10 tentang yang tidak saya uji. Semuanya dibaca dari respons publik. Saya tidak login dan tidak membuka apa pun di luar yang diterima setiap pengunjung.

Metode: profil Chrome bersih tanpa login, tanpa mengisi formulir, tanpa bertanya ke asisten AI, dibaca pada 10 Desember 2026. Rinciannya ada di Bagian 9.

## Siapa yang menulis ini

Saya adalah pihak dalam sengketa kerja dengan PT Nomnie Technologies Indonesia, perusahaan yang menjalankan Nomni AI dan dahulu bernama Liven. Ada somasi bertanggal 1 Juli 2026, dan pada 8 September 2026 saya mengajukan aduan ke Polda Metro Jaya. Sisi saya diceritakan di [ringkasan perkara](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) dan [tulisan tentang aduan itu](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened) (keduanya dalam bahasa Inggris). Jadi saya bukan pembaca yang netral. Tinjauan ini hanya memakai halaman publik, tanpa dokumen internal dan tanpa isi sengketa, dan sebaiknya dinilai dari apa yang ditunjukkan tangkapan layar, bukan dari siapa penulisnya.

## Yang sudah benar dulu

Pembacaan keamanan yang adil dimulai dari yang baik. Saya mencari 14 jenis rahasia, di antaranya kunci cloud, token, webhook, JWT, dan kunci privat, di 20 modul JavaScript dan empat halaman, dan hasilnya nol. Situs utama mengirim HSTS satu tahun dan nosniff. Surel dan catatan DMARC ada. Pusat bantuan mengirim Content-Security-Policy, X-Frame-Options DENY, dan Referrer-Policy. Berkas robots.txt membuka semua halaman dan hanya menunjuk sitemap, jadi tidak membocorkan jalur tersembunyi. Pembacaan jujur saya: tidak ada celah yang mendesak, tetapi ada banyak hal kecil yang menumpuk.

## A-01: "One platform" dan sedikitnya tujuh properti

Situs ini menjual satu platform. Dari luar saya menghitung sedikitnya tujuh properti: situs pemasaran di Framer, konsol produk di alias domain lain di belakang Cloudflare, pusat bantuan di Intercom, konten dan berkas di HubSpot, toko di Shopify, dokumen hukum di ClickUp, dan domain merek lama yang dialihkan. Surel berjalan di Google dan DNS di Route 53. Apa yang ada di balik konsol, seperti basis data, hosting, dan jalur data antar properti, tidak saya tebak.

Itu wajar bagi perusahaan hasil penyatuan beberapa produk. Yang kurang terlihat dari luar adalah peta kepemilikan dan standar keamanan seragam, karena headernya berbeda jauh.

| Host | Content-Security-Policy | X-Frame-Options | Referrer-Policy | HSTS |
|---|---|---|---|---|
| Situs utama (Framer) | tidak ada | tidak ada | tidak ada | 1 tahun, tanpa includeSubDomains atau preload |
| Konsol (Cloudflare) | tidak ada | "ALLOW-FROM *" | strict-origin-when-cross-origin | 1 tahun, tanpa includeSubDomains atau preload |
| Pusat bantuan (Intercom) | ada | DENY | strict-origin-when-cross-origin | 180 hari dengan includeSubDomains dan preload |

Toko Shopify juga ketat. Permissions-Policy tidak muncul di host mana pun yang saya periksa. Standar keamanan tampak ditentukan vendor masing-masing, bukan satu kebijakan internal. **Pembelaan terbaik:** itu akibat langsung dari memakai vendor yang tepat per fungsi.

## S-02 dan S-03: Situs utama dan konsol

Ini dua permintaan HEAD biasa, satu per host, disalin apa adanya dan hanya dipilah ke header keamanan.

![Dua tangkapan terminal header respons: situs utama dengan HSTS dan nosniff beserta daftar header yang tidak ada, dan host konsol dengan nilai x-frame-options ALLOW-FROM bintang yang dilingkari merah](/img/arsip-nomni-ai-ev-headers.webp)

*S-02 dan S-03: respons HEAD situs utama (kiri) dan host konsol (kanan). Nilai "ALLOW-FROM *" dilingkari. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

Situs utama punya HSTS satu tahun dan nosniff, dan tidak punya Content-Security-Policy, X-Frame-Options, Referrer-Policy, maupun Permissions-Policy. Konsol, yaitu halaman masuk produk, mengirim X-Frame-Options bernilai "ALLOW-FROM *". Nilai itu usang dan diabaikan peramban modern, jadi perlindungan terhadap clickjacking praktis tidak ada, dan konsol juga tidak mengirim Content-Security-Policy.

Satu batas yang penting: saya hanya membaca header satu permintaan. Saya tidak membuka halaman masuk lebih jauh, tidak mencoba masuk, dan tidak menguji clickjacking. Dampak nyatanya bergantung pada ada atau tidaknya tindakan sensitif di halaman itu, dan itu tidak saya ketahui. **Pembelaan terbaik:** platform membatasi kendali header di situs pemasaran, dan situs itu tidak menyimpan sesi. Untuk konsol, perbaikannya satu baris: ganti ALLOW-FROM dengan aturan frame-ancestors yang menyebut asal yang boleh membingkainya. Dengan 30 host luar dan pengelola tag (lihat Bagian 7), kebijakan konten Report-Only adalah awal yang realistis.

## S-04: DNS surel dalam mode pemantauan

Dibaca dari DNS publik lewat resolver 1.1.1.1:

- Surel (MX) aktif dan menunjuk ke Google.
- SPF menyebut Google dan HubSpot tetapi berakhiran `~all`, softfail, artinya surel yang mengaku berasal dari domain ini tetap bisa diterima.
- DMARC ada tetapi `p=none`, yang hanya memantau, dan tanpa alamat pelaporan sehingga tidak ada yang menerima hasilnya.
- Tidak ada catatan CAA dan tidak ada DNSSEC.
- Saya tidak bisa memeriksa DKIM dari luar tanpa nama selector.

Domainnya sedang berpindah antara ejaan Nomni dan Nomnie, dan FAQ situs sendiri menanyakan "Will I start receiving emails from a new address?". Dalam pergantian merek, pelanggan memang menantikan surel dari alamat baru, jadi autentikasi pengirim lebih penting dari biasanya. **Pembelaan terbaik:** ini setelan awal yang umum, dan DMARC harus dinaikkan bertahap supaya surel sah tidak terblokir.

## S-05 dan E-04: Keterbukaan soal keamanan dan status

Jalur standar untuk melaporkan kerentanan, security.txt menurut RFC 9116, mengembalikan 404, dan tidak ada halaman keamanan. PCI DSS, ISO 27001, dan SOC 2 muncul di nol dari 81 halaman yang saya baca, padahal produknya memproses pembayaran restoran. Kebijakan privasi menyebut "regular security testing, monitoring and audits" tanpa rujukan. Klaim uptime 99,9% sampai 100% (lihat Bagian 3) datang tanpa halaman status publik yang bisa saya temukan: subdomain status tidak ada dan situs tidak menautkan halaman status mana pun.

**Pembelaan terbaik.** Mitra pembayaran mungkin bersertifikasi dan disebut di kontrak, dan halaman status mungkin hanya dibagikan kepada pelanggan. Yang tidak ada adalah bukti publik di situs. Perbaikannya murah: satu security.txt, dan satu halaman keamanan yang menyebut mitra bersertifikasi dan alamat pelaporan.

## S-07: Teks hukum di dalam bingkai dokumen vendor

Privacy Policy, Terms, halaman Disputes, Master Service Agreement, dan notifikasi Menulog dimuat lewat dokumen ClickUp di dalam bingkai. Pada tangkapan layar, antarmuka "Get ClickUp Free" ikut tampil, dan satu halaman menampilkan galat (lihat Bagian 4).

**Pembelaan terbaik.** Tim hukum bisa memperbarui teks tanpa menunggu rilis situs. Konsekuensinya: perubahan teks hukum terjadi tanpa rilis dan tanpa riwayat versi di sisi situs, mesin pencari dan arsip mungkin tidak membaca isi bingkai, dan siapa pun dengan hak sunting dokumen mengubah teks hukum yang tayang. Kontrol akses dan jejak audit di ClickUp tidak terlihat dari luar, jadi saya tandai belum diketahui.

## S-10 dan yang tidak saya uji

Situs menawarkan "Ask AI about Nomni" dan mengklaim "Nomni Voice" serta "Nomni AI". Mengirim pertanyaan ke asisten adalah interaksi di luar membaca halaman, jadi tidak saya lakukan. Perilakunya, termasuk jawaban karangan, prompt injection, dan kebocoran konteks, belum diuji, dan hanya uji independen yang bisa menutup bagian itu. Saya juga tidak menguji clickjacking di konsol, autentikasi, otorisasi, atau endpoint API, dan tidak ada temuan di balik konsol dalam angka saya.

## Apa yang menyelesaikannya

Empat jawaban yang hanya dimiliki pemiliknya: apakah halaman masuk konsol memuat tindakan sensitif dan apakah headernya bisa diubah, siapa pemegang peta properti dan kapan portal lama dipensiunkan, siapa yang menerbitkan tag dan menyunting dokumen hukum, dan apakah halaman status untuk pelanggan ada. Perbaikan murah: security.txt dan halaman keamanan, aturan frame-ancestors di konsol, SPF dan DMARC bertahap, dan kebijakan konten Report-Only.

## Yang tidak saya katakan

- Bahwa konsolnya rentan terhadap clickjacking. Saya membaca satu header dan tidak menguji apa pun.
- Bahwa surel perusahaan bisa dipalsukan hari ini. Saya membaca catatannya, bukan cara penerima memperlakukan surel.
- Bahwa perusahaan tidak punya sertifikasi keamanan. Saya hanya tidak menemukan yang disebut di situs.
- Bahwa ada yang dieksploitasi. Tidak ada yang di sini melibatkan percobaan terhadap sistem mana pun.

Berikutnya: kartu skor, yang sudah benar, yang tidak saya katakan, dan hak jawab.

English edition: [read in English](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt).

## Hak jawab

Nomni AI, PT Nomnie Technologies Indonesia, dan siapa pun yang bekerja di sana dapat menulis ke [redacted]. Bila ada angka, kutipan, atau label di atas yang keliru, atau punya alasan yang tidak terlihat dari luar, kirimkan halaman atau dokumen yang menunjukkannya. Saya akan mengoreksi tulisan ini, menyebut apa yang berubah, dan menambahkan alasannya di samping temuan. Bila sesuatu sudah diperbaiki, sebutkan tanggalnya: perbaikan akan saya catat dan temuannya tetap saya biarkan, supaya catatan menunjukkan apa yang ada dan kapan berubah.

#NomniAI #PTNomnieTechnologiesIndonesia #HakJawab
