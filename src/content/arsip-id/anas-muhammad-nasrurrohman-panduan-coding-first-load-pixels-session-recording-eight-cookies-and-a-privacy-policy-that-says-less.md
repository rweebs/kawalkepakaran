---
title: "Anas Muhammad Nasrurrohman dan Panduan Coding: Piksel di Muat Pertama, Perekaman Sesi, Delapan Cookie, dan Kebijakan Privasi yang Lebih Sedikit Bicara"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["panduan-coding","anas-muhammad-nasrurrohman"]
trimmed: false
draft: false
---
![Ilustrasi kepala: delapan titik, enam terisi dan dua berkontur, di samping 84 permintaan dan nol spanduk persetujuan terlihat](/img/arsip-anas-muhammad-nasrurrohman-panduan-coding-first-load-pixels-session-recording-eight-cookies-and-a-privacy-policy-that-says-less-id-header.webp)

*Anas Muhammad Nasrurrohman dan Panduan Coding: apa yang dimuat beranda sebelum satu klik pun, cookie yang dipasangnya, dan apa yang disebut serta tidak disebut kebijakan privasi bertanggal 28 September 2026.*

Bagian 6 dari 8. Mulailah dari tulisan yang memuat jawabannya lebih dulu jika Anda tiba di sini lebih dulu. Ini satu-satunya bagian seri yang berasal dari apa yang dilakukan peramban, bukan dari apa yang tertulis di halaman. Pada 10 Desember 2026 saya membuka beranda di profil Chrome bersih, tanpa login dan tanpa klik, lalu mencatat permintaan jaringan, nama cookie, dan kunci penyimpanan. Saya hanya mencatat nama dan jumlah, tidak pernah nilainya.

## Yang dimuat sebelum satu klik pun

- 84 permintaan dalam sekitar 6,3 detik.
- TikTok: satu skrip pada sekitar 250 md dan tiga permintaan POST pada sekitar 691 md.
- Meta: skrip fbevents dan satu permintaan konfigurasi sinyal.
- Analitik PostHog: SDK-nya, dengan skrip perekam sesi tiba pada sekitar 1,6 detik.
- Elemen spanduk persetujuan di halaman: tidak ada.

Tangkapan layar ekstensi pendeteksi teknologi yang saya ambil pada 9 Desember mendaftar tiga alat yang sama: TikTok Pixel, PostHog, dan Facebook Pixel. Saya tidak memeriksa isi permintaan POST, jadi saya tidak bisa mengatakan apa yang dikirim.

## Cookie dan penyimpanan pada muat pertama

| Kelompok | Jumlah | Rincian |
|---|---|---|
| Cookie non-esensial | 6 | Empat dari TikTok berumur sekitar 390 hari, satu dari Meta sekitar 90 hari, satu dari PostHog sekitar 365 hari, semuanya ditulis pada domain induk |
| Cookie esensial | 2 | Dari pustaka masuk akun (NextAuth), berawalan `__Host-` dan `__Secure-`, HttpOnly dan Secure |
| Penyimpanan lokal | 4 kunci | Dari PostHog, TikTok, dan pustaka masuk akun |
| Penyimpanan sesi | 7 kunci | Dari ketiganya |

Dua cookie esensial itu dirancang dengan baik, dan itu patut disebut. Enam lainnya adalah yang belum ditanyakan kepada pengunjung.

## Isi kebijakan privasi

Halaman kebijakan bertanggal 28 September 2026. Ia patut dipuji pada satu hal: ia mengakui bahwa layanan analitik "dapat menerima informasi penggunaan yang dikaitkan dengan identitas akun, termasuk nama, email, atau tier saat kamu masuk". Ia juga menyebut hak subjek data dan Undang-Undang Pelindungan Data Pribadi, dan menulis "Kami tidak menjual data pribadi".

![Kebijakan privasi: Layanan analitik dapat menerima informasi penggunaan yang dikaitkan dengan identitas akun, termasuk nama, email, atau tier](/img/arsip-panduan-coding-ev-privacy-policy-analytics.webp)

Yang tidak disebutnya adalah daftar yang penting bagi apa yang saya lihat pada muat pertama.

| Ada di kebijakan | Tidak ada di kebijakan |
|---|---|
| Analitik, hosting, autentikasi, email, media, dan pemrosesan pembayaran sebagai kategori | Iklan, serta TikTok dan Meta dengan nama |
| Cookie "untuk mengukur penggunaan situs" | Perekaman sesi |
| Masa simpan "selama diperlukan" | Jangka waktu penyimpanan |
| "Panduan Coding" sebagai pengendali data | Badan hukum atau kontak yang disebut untuk pengendali |

Kalimat "kami tidak menjual data pribadi" tidak menjawab pertanyaan apakah data dibagikan dengan platform iklan. Kebijakan menyebut persetujuan untuk newsletter dan untuk pemrosesan berbasis persetujuan secara umum, dan itu bukan pernyataan tentang piksel.

## Pembacaan saya atas hukumnya

Saya membaca UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi sebagai mengharuskan dasar pemrosesan yang sah, dengan persetujuan sebagai dasar yang lazim, serta informasi yang jelas tentang siapa yang memproses data dan berapa lama. Apakah alat-alat ini memproses data pribadi pada muat pertama bergantung pada apa yang mereka kirim, yang tidak saya periksa. Ini pembacaan saya sebagai non-pengacara, bukan nasihat hukum, dan teks primernya tidak saya buka ulang untuk seri ini.

## Pembelaan terbaik

- Persetujuan mungkin dikelola oleh alat yang tidak tampil di profil bersih saya.
- Piksel mungkin dikonfigurasi agar tidak mengirim apa pun yang mengidentifikasi orang.
- Kebijakan mungkin sengaja ringkas, dan rinciannya ada di daftar pemroses yang tidak saya temukan.
- Saya tidak masuk akun atau membuat akun, jadi saya tidak menguji apa yang dikirim setelah masuk.

Tidak satu pun bisa diperiksa dari luar. Obatnya murah mana pun yang benar: muat piksel dan perekam hanya setelah ada persetujuan, dan sebut tiap pemroses, tujuannya, dan masa simpannya di kebijakan.

## Yang tidak saya katakan

- Bahwa situs ini melanggar hukum.
- Bahwa ada data yang dapat diidentifikasi terkirim ke TikTok atau Meta. Saya tidak melihat isi permintaannya.
- Apa pun tentang perilaku setelah masuk akun.

## Di mana saya mungkin keliru

- Profil otomatis yang bersih bukan pengunjung sungguhan, dan alat persetujuan mungkin berperilaku lain untuk pengunjung sungguhan.
- Jumlah dan waktu muat bervariasi. Angka ini dari satu kunjungan pada 10 Desember 2026.

Berikutnya: Bagian 7, kecepatan seluler dan canonical yang dialihkan. English edition: [read in English](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-first-load-pixels-session-recording-eight-cookies-and-a-privacy-policy-that-says-less).

## Hak jawab

Anas Muhammad Nasrurrohman dan siapa pun di Panduan Coding dapat menulis ke [redacted]. Bila persetujuan dikelola di tempat yang tidak saya lihat, atau alat-alat itu tidak mengirim data yang mengidentifikasi, kirimkan buktinya dan saya akan menambahkannya ke tulisan ini beserta tanggalnya.

#PanduanCoding #AnasMuhammadNasrurrohman #UUPDP #HakJawab
