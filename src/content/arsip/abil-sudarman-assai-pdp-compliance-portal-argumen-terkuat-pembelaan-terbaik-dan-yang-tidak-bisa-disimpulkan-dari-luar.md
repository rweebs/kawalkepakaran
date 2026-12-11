---
title: "Abil Sudarman dan ASSAI, PDP Compliance Portal: Argumen Terkuat, Pembelaan Terbaik, dan yang Tidak Bisa Disimpulkan dari Luar"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman","assai-assai-id"]
trimmed: false
draft: false
---
![Ilustrasi header: tiga pasang batang argumen dan pembelaan untuk PDP Compliance Portal, pasangan keempat berupa garis putus-putus](/img/arsip-abil-sudarman-assai-pdp-compliance-portal-argumen-terkuat-pembelaan-terbaik-dan-yang-tidak-bisa-disimpulkan-dari-luar-header.webp)

*Tiga argumen terkuat melawan PDP Compliance Portal, pembelaan terbaik untuk tiap argumen, apa yang sudah dikerjakan dengan benar, dan lima hal yang tidak dapat disimpulkan dari luar.*

Bagian 5 dari 7. Mulai dari [jawaban singkat](/kasus/artikel/abil-sudarman-assai-pdp-compliance-portal-karya-alumni-dari-data-nyata-jawaban-singkat-skor-3-83-dan-tiga-pertanyaan-yang-belum-terjawab) bila Anda baru tiba. Tujuan telaah devil's advocate adalah menguji kesimpulan, bukan memenangkannya. Karena itu saya menulis argumen terkuat melawan portal ini sekuat yang saya bisa, lalu pembelaan terbaiknya, lalu apa yang tersisa sesudah pembelaan itu.

Saya berselisih dengan Abil Sudarman (somasi, dan [Aduan Nomor 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english), dalam bahasa Inggris), perusahaan saya perusahaan penulis menjual layanan cloud dan AI, dan saya pernah menulis tinjauan kritis atas program ASSAI, jadi saya condong menilai keras. Saya membaca halamannya pada 8 Desember 2026. Ini catatan dan pendapat saya, bukan putusan, dan saya bukan advokat.

## Tiga argumen terkuat

1. **Gerbang yang kosmetik membuat label rahasia tidak bermakna.** Bila isi halaman bisa diambil tanpa masuk, melabelinya internal adalah janji yang tidak ditepati.
2. **Skor yang disajikan sebagai fakta menyesatkan pembaca yang mengambil keputusan.** Usulan pelaksana tampil sebagai hasil. Perinciannya ada di [tulisan 3](/kasus/artikel/abil-sudarman-assai-pdp-compliance-portal-skor-27-3-ke-42-4-persen-ubin-2-dan-6-lawan-tabel-3-dan-5-dan-rentang-yang-terlalu-sempit).
3. **Memakai nama klien nyata tanpa izin yang terlihat merusak kepercayaan** pada konsultan dan alumni yang membangun dengan AI.

Argumen keempat menyangkut data orang yang mendaftar di portal. Saya tahan, dan alasannya ada di [tulisan 7](/kasus/artikel/abil-sudarman-dan-assai-hak-jawab-pdp-compliance-portal-pertanyaan-terbuka-tiga-jawaban-yang-mengubah-skor-dan-yang-tidak-saya-tulis).

## Pembelaan terbaik untuk tiap argumen, dan yang tersisa

| Argumen | Pembelaan terbaik | Yang tersisa sesudahnya |
|---|---|---|
| Gerbang kosmetik | Ini demo dan akun demo sengaja dibuka, jadi tidak ada janji yang ditepati atau dilanggar. | Label "rahasia" dan "demo" tidak boleh berdampingan di satu halaman. |
| Skor sebagai fakta | Ini contoh, jadi angkanya bukan keputusan siapa pun. | Bila datanya nyata, pembaca mungkin memakainya. Tanggal "per" juga tidak ada. |
| Nama klien tanpa izin | Izin mungkin ada, hanya tidak terlihat. | Izin yang tidak bisa diperiksa sama saja dengan tidak ada bagi pembaca. |

Pada ketiga kasus ini pembelaannya kuat, dan yang tersisa adalah pernyataan: satu kalimat label. Bila semua data kepatuhan itu fiktif dan portalnya memang demo terbuka, saya setuju bahwa ini keputusan desain yang buruk, bukan pelanggaran.

## Yang sudah dikerjakan dengan benar

Kritik yang tidak mengakui hal baik sulit dipercaya, jadi ini yang menurut saya sudah benar:

- Header respons memuat HSTS berumur satu tahun dengan subdomain, Referrer-Policy, dan nosniff.
- Halaman tertanam berjalan di iframe bersandbox tanpa izin same-origin.
- Tidak ada source map di produksi, dan saya tidak menemukan pola kunci layanan yang tertanam.
- Autentikasi memakai layanan terkelola, bukan buatan sendiri, sehingga sandi pendaftar tidak ditangani kode aplikasi.
- Pesan navigasi antarbingkai dibatasi pada dua rute dalam daftar putih.

Yang belum ada: Content-Security-Policy dan perlindungan pembingkaian. Fondasinya bukan fondasi orang yang sembarangan. Yang kurang adalah keputusan tentang apa yang boleh dikirim ke pengunjung, dan itu keputusan, bukan kecakapan.

## Lima hal yang tidak dapat disimpulkan dari luar

| # | Hal | Mengapa tidak bisa |
|---|---|---|
| 1 | Datanya nyata atau fiktif | Dari luar status itu tidak terlihat. Seluruh tingkat keparahan etika bergantung padanya. |
| 2 | Izin dari pemilik data | Tidak terlihat. Mungkin ada. Hanya pemilik data yang bisa memastikan. |
| 3 | Siapa pengendali data | Pasal UU PDP melekat pada pengendali, dan siapa orangnya tidak diumumkan. |
| 4 | Perilaku server | Penegakan peran dan aturan akses di server tidak saya uji dan tidak akan saya uji. |
| 5 | Niat pembuat | Saya menilai artefak, bukan orang. |

Kalimat kuncinya: tidak terlihat bukan berarti tidak ada, dan bukan berarti baik. Karena itu skenario skor di [tulisan 6](/kasus/artikel/abil-sudarman-assai-pdp-compliance-portal-skor-3-83-4-83-6-38-dan-7-79-26-temuan-dan-tiga-jalan-memantaskan-portofolio) memuat kasus terbaik dan terburuk, dan saya menyebutnya terbuka.

## Yang tidak saya katakan

- **Bahwa pembelaan terbaik itu benar.** Saya menulisnya sekuat mungkin supaya diuji, dan saya tidak tahu apakah faktanya mendukungnya.
- **Bahwa pembuat portal tidak cakap.** Daftar di atas menunjukkan fondasi yang baik. Yang saya persoalkan adalah keputusan penyajian.
- **Bahwa Sentra Medika, konsultannya, atau ASSAI bersalah atas sesuatu.** Itu tidak dapat saya tetapkan.

## Di mana saya mungkin keliru

- **Pembelaan yang saya tulis mungkin lebih lemah daripada pembelaan pemilik halaman.** Mereka punya fakta yang tidak saya punya.
- **Daftar "sudah benar" adalah yang terlihat dari header dan berkas statis.** Kontrol yang ada tetapi tidak terlihat dari luar tidak ikut terhitung.
- **Penilaian bahwa gerbang itu kosmetik** bertumpu pada apa yang dikirim ke pengunjung. Bila ada lapisan lain yang tidak saya lihat, kesimpulan itu perlu direvisi.

## Apa yang akan menyelesaikannya

Satu kalimat label dan, bila datanya nyata, izin tertulis yang bisa diperiksa. Bagi tiga argumen di atas, itu cukup untuk membuat pembelaan terbaik menjadi pembelaan yang berlaku.

## Cara menghubungi saya

Abil Sudarman, ASSAI, pembuat portal, atau pihak yang mewakili mereka dapat menulis ke [redacted] atau lewat kontak di . Koreksi diterima kapan saja.

## Hak jawab dan koreksi

Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, saya akan mengoreksinya segera dan mencatat perubahannya.
 #AbilSudarman #ASSAI #PDPCompliancePortal #DevilsAdvocate #HakJawab
