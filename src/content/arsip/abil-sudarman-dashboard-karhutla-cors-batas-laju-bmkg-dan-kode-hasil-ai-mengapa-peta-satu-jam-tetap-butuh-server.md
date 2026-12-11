---
title: "Dashboard Karhutla Abil Sudarman: CORS, Batas Laju BMKG, dan Kode Hasil AI, serta Mengapa Peta Satu Jam Tetap Butuh Server"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Ilustrasi header: CORS, batas laju BMKG dan server di balik dashboard karhutla Abil Sudarman](/img/arsip-abil-sudarman-dashboard-karhutla-cors-batas-laju-bmkg-dan-kode-hasil-ai-mengapa-peta-satu-jam-tetap-butuh-server-header.webp)

*Tulisan ini menguji satu pertanyaan tentang dashboard seperti yang tampil dalam dua video promosi Abil Sudarman: apakah ia butuh server, dan apa yang menyertainya? Ia menilai teknologinya, bukan orangnya. Saya berselisih dengan Abil Sudarman dan menjadi pelapor dalam perkara lain ([Aduan Nomor 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english), dalam bahasa Inggris), dan perusahaan saya, perusahaan penulis, menjual layanan cloud dan AI, jadi timbanglah isinya dengan kedua fakta itu. Saya belum melihat kode dashboard. Isinya catatan dan pendapat saya, bukan putusan pengadilan. Ia tidak menuduh tindak pidana apa pun, dan saya bukan advokat.*

Tulisan lain dalam seri ini: [klaim dan bukti](/kasus/artikel/abil-sudarman-assai-video-dashboard-karhutla-satu-jam-tanpa-kode-tanpa-anggaran-dan-yang-didukung-bukti), [data hotspot tiba dalam gelombang](/kasus/artikel/abil-sudarman-dashboard-karhutla-pertanyaan-real-time-data-hotspot-tiba-dalam-gelombang-uji-8-7-jam), [yang sudah ada](/kasus/artikel/abil-sudarman-dashboard-karhutla-sipongi-spartan-dan-nowcast-bmkg-yang-sudah-ada-dan-apakah-warga-diperingatkan), [skor LLM, biaya dan tangga bukti](/kasus/artikel/abil-sudarman-dashboard-karhutla-skor-llm-lawan-skor-berbobot-skenario-biaya-dan-tangga-bukti), [ASSAI dan ajakan program berbayar](/kasus/artikel/assai-id-perusahaan-di-balik-video-dashboard-karhutla-ajakan-program-berbayar-dan-yang-tidak-dikatakan-rangkaian-ini) dan [hak jawab dan tujuh syarat](/kasus/artikel/abil-sudarman-dan-assai-hak-jawab-tujuh-syarat-yang-akan-meyakinkan-saya-dan-yang-tidak-saya-minta). English: [CORS, the BMKG limit and AI-written code](/kasus/artikel/abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server).

## Pertanyaannya

Apakah pembuat sudah punya akses API ke semua sumber data sebelum satu jam itu dimulai, dan apakah "satu jam tanpa kode" berarti sistem tanpa server di tengah? Di video kedua satu suara mengatakan instansi sudah punya semua data sensor (V2 0:06). Tidak ada sensor lapangan yang tampil sebagai data pada bingkai mana pun yang saya pegang, dan hanya panel hujan berlabel BMKG yang menyebut sumbernya.

## Apa itu CORS, dan apa yang bukan

CORS adalah aturan yang dijalankan **browser**. Halaman dari satu origin hanya boleh membaca data origin lain bila server lain itu mengizinkan lewat header. Program yang berjalan di server tidak terikat aturan ini. Jadi pertanyaan "apakah tidak ada CORS dalam sistemnya" agak salah sasaran: CORS bukan sifat sebuah dashboard, melainkan sifat tiap penyedia data terhadap browser.

## Uji saya

Pada 14 November 2026 saya menjalankan halaman lokal di Chrome yang memanggil `fetch()` ke empat sumber publik.

| Sumber | Hasil | Yang saya lihat |
| --- | --- | --- |
| NASA FIRMS, CSV VIIRS 24 jam | Gagal | `TypeError: Failed to fetch`, tanpa header Access-Control-Allow-Origin |
| BMKG, prakiraan cuaca per desa | Gagal | Preflight diizinkan, tetapi balasan GET biasa tanpa header CORS |
| BMKG, autogempa (pembanding) | Berhasil | `access-control-allow-origin: *` |
| Open-Meteo, prakiraan (pembanding) | Berhasil | `access-control-allow-origin: *` |

![Kartu catatan: hasil uji fetch lintas-origin dan batas BMKG](/img/arsip-abil-sudarman-dashboard-karhutla-cors-batas-laju-bmkg-dan-kode-hasil-ai-mengapa-peta-satu-jam-tetap-butuh-server-timeline.webp)

Satu catatan teknis: preflight BMKG mengizinkan, tetapi balasan GET biasa tidak membawa header CORS, dan bagi browser balasan GET yang menentukan. Perilaku penyedia bisa berubah, jadi catat tanggal ujimu sendiri.

## Artinya: ada server

Untuk memakai berkas FIRMS dan prakiraan BMKG, dashboard butuh perantara di server yang mengambil data sesuai jadwal, menyimpannya, dan menyajikannya lewat API sendiri. AI bisa menulis kodenya dalam hitungan menit, saya akui. Tetapi servernya tetap ada, dan tanggung jawab atasnya juga.

## Koreksi untuk keberatan saya sendiri

Karena CORS hanya berlaku di browser, pembuat yang punya server bisa mengambil semua data itu tanpa hambatan CORS. Jadi adanya CORS tidak membuktikan bahwa satu jam mustahil. Ia hanya membuktikan bahwa ada server. Kekuatan keberatan saya ada pada apa yang dibawa server: biaya, pemeliharaan, keamanan, dan akuntabilitas.

## Batas laju BMKG

Dokumentasi resmi BMKG, yang saya buka langsung pada 14 November 2026, menyebut prakiraan per kelurahan dan desa: 3 hari, 8 data per hari, diperbarui 2 kali sehari, batas 60 permintaan per menit per IP, dan kewajiban mencantumkan BMKG sebagai sumber. Satu panggilan untuk satu desa. Untuk memberi tiap titik panas prakiraan hujan 48 jam, dashboard harus memetakan koordinat titik ke kode desa, dan itu butuh data batas wilayah yang tidak disediakan API ini.

| Desa unik | Waktu pada 60 permintaan per menit |
| --- | --- |
| 1.000 | 16,7 menit |
| 2.000 | 33,3 menit |
| 4.072 (satu per titik, batas atas) | 67,9 menit |

Hitungan ini tidak membuktikan satu jam mustahil. Ia menunjukkan bahwa menarik prakiraan untuk semua titik makan puluhan menit, dan bahwa jawabannya adalah menyimpan hasil (cache), karena sumbernya hanya berganti dua kali sehari.

## Kode hasil AI

Laporan Veracode 2025 menguji 80 tugas pemrograman pada lebih dari 100 LLM. Kode hasil AI memuat kerentanan pada 45 persen kasus, dan pada 86 persen kasus cross-site scripting kodenya tidak diamankan. Ini laporan vendor penjual alat pemindai, dan angkanya milik tugas ujinya sendiri.

Pelajarannya: dashboard publik dengan kunci API butuh review. Kunci seperti MAP_KEY FIRMS disimpan di server, dependensi dikunci dan dipindai, masukan dibersihkan dari XSS, dan batas laju serta cache dipasang. Tidak satu pun terlihat di video, dan menurut saya tidak satu pun muncul sendiri dari prompt satu jam.

## Penilaian saya

Akses sebelum satu jam: untuk sumber terbuka, mungkin. Untuk "semua sensor", tidak terbukti. CORS: ada pada sumber utama, tidak menghalangi server, tetapi memastikan ada server. Yang paling melemahkan klaim adalah tiga hal yang tidak ada di layar: cap waktu data, bobot skor, dan validasi. Saya menilai keberatan ini sebagian kuat.

## Yang tidak saya katakan

- **Bahwa dashboard itu punya celah keamanan.** Saya belum melihat kodenya.
- **Bahwa server adalah cacat.** Setiap sistem operasional punya server.
- **Bahwa satu jam kerja tidak bisa menghasilkan prototipe yang berjalan.**

## Di mana saya mungkin keliru

- **Pembuat mungkin punya kunci atau perjanjian data yang tidak saya ketahui.**
- **Perilaku penyedia mungkin sudah berubah sejak 14 November 2026.**
- **Hitungan desa saya bersifat ilustrasi,** bukan diukur dari dashboard.

## Cara menghubungi saya

Abil Sudarman, ASSAI, atau pihak yang mewakili keduanya dapat menulis ke [redacted] atau lewat kontak di . Koreksi diterima kapan saja.

## Hak jawab dan koreksi

Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, saya akan mengoreksinya segera dan mencatat perubahannya.
 #AbilSudarman #Karhutla #CORS #DevilsAdvocate #HakJawab
