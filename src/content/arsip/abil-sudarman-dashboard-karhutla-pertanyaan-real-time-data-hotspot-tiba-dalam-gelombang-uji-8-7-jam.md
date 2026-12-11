---
title: "Dashboard Karhutla Abil Sudarman dan Pertanyaan Real-Time: Data Hotspot Tiba dalam Gelombang, Uji 8,7 Jam"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Ilustrasi header: pertanyaan real-time untuk dashboard karhutla Abil Sudarman](/img/arsip-abil-sudarman-dashboard-karhutla-pertanyaan-real-time-data-hotspot-tiba-dalam-gelombang-uji-8-7-jam-header.webp)

*Tulisan ini menguji seberapa segar data hotspot publik gratis di balik dashboard seperti yang tampil dalam dua video promosi Abil Sudarman. Transkrip kedua video itu tidak memuat kata "real-time", jadi pertanyaannya milik saya dan saya tidak menaruhnya di mulut siapa pun. Ia menilai datanya, bukan orangnya. Saya berselisih dengan Abil Sudarman dan menjadi pelapor dalam perkara lain ([Aduan Nomor 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english), dalam bahasa Inggris), dan perusahaan saya, perusahaan penulis, menjual layanan cloud dan AI, jadi timbanglah isinya dengan kedua fakta itu. Saya belum melihat kode dashboard. Isinya catatan dan pendapat saya, bukan putusan pengadilan. Ia tidak menuduh tindak pidana apa pun, dan saya bukan advokat.*

Tulisan lain dalam seri ini: [klaim dan bukti](/kasus/artikel/abil-sudarman-assai-video-dashboard-karhutla-satu-jam-tanpa-kode-tanpa-anggaran-dan-yang-didukung-bukti), [CORS, batas laju BMKG dan kode hasil AI](/kasus/artikel/abil-sudarman-dashboard-karhutla-cors-batas-laju-bmkg-dan-kode-hasil-ai-mengapa-peta-satu-jam-tetap-butuh-server), [yang sudah ada](/kasus/artikel/abil-sudarman-dashboard-karhutla-sipongi-spartan-dan-nowcast-bmkg-yang-sudah-ada-dan-apakah-warga-diperingatkan), [skor LLM, biaya dan tangga bukti](/kasus/artikel/abil-sudarman-dashboard-karhutla-skor-llm-lawan-skor-berbobot-skenario-biaya-dan-tangga-bukti), [ASSAI dan ajakan program berbayar](/kasus/artikel/assai-id-perusahaan-di-balik-video-dashboard-karhutla-ajakan-program-berbayar-dan-yang-tidak-dikatakan-rangkaian-ini) dan [hak jawab dan tujuh syarat](/kasus/artikel/abil-sudarman-dan-assai-hak-jawab-tujuh-syarat-yang-akan-meyakinkan-saya-dan-yang-tidak-saya-minta). English: [hotspot data arrives in waves](/kasus/artikel/abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test).

## Mengapa saya mengujinya

Dashboard di layar memeringkat titik api agar tim lapangan bisa menentukan mana yang ditangani dulu. Peringkat seperti itu hanya berguna sejauh datanya mutakhir. Saya tidak bisa melihat cap waktu data pada bingkai mana pun yang saya pegang, jadi saya menguji apa yang bisa diberikan sumber publik gratis.

## Kata NASA

Saya membuka FAQ NASA FIRMS langsung pada 14 November 2026. Data near real-time tersedia dalam 3 jam sejak observasi, secara best-effort. Data real-time datang dalam 30 menit dan ultra real-time dalam 5 menit, untuk wilayah tertentu. Peta FIRMS diperbarui tiap 5 menit, tetapi berkas CSV 24 jam, 48 jam, dan 7 hari diperbarui tiap 60 menit. Satelit orbit polar umumnya lewat dua kali sehari.

## Uji saya

Pada 14 November 2026 pukul 02.46 UTC saya mengunduh berkas CSV 24 jam VIIRS NOAA-20 untuk Asia Tenggara. Di kotak batas Indonesia ada 1.544 titik. Observasi terbaru tercatat 13 November pukul 18.00 UTC, dan berkas diperbarui 14 November pukul 02.42 UTC, selisih 8,7 jam. Itu tidak melanggar aturan NASA, karena lintasan berikutnya memang belum terjadi.

| Jam observasi (UTC) | Titik | Waktu setempat (WIB) |
| --- | --- | --- |
| 03.00 | 84 | sekitar 10.00 |
| 05.00 | 937 | sekitar 12.00 |
| 06.00 dan 07.00 | 55 | sekitar 13.00 dan 14.00 |
| 16.00, 17.00 dan 18.00 | 468 | sekitar 23.00, 00.00 dan 01.00 |

![Kartu catatan: jam observasi hotspot di Indonesia dari NOAA-20 pada 14 November 2026](/img/arsip-abil-sudarman-dashboard-karhutla-pertanyaan-real-time-data-hotspot-tiba-dalam-gelombang-uji-8-7-jam-timeline.webp)

Polanya dua jendela: 1.076 titik antara 03.00 dan 07.00 UTC dan 468 antara 16.00 dan 18.00 UTC. Satu satelit memberi dua potret per hari. Karena itu saya menyebut data ini tiba dalam gelombang, dan kata "real-time" tidak cocok untuknya. Paling jauh, sistem di atas data ini adalah near-real-time dengan pemrosesan batch, bukan aliran.

## Hotspot bukan api

Dua catatan lagi dari FAQ yang sama. Tidak semua hotspot adalah api vegetasi: bisa letusan gunung atau suar gas, dan data near real-time tidak membedakannya. Dan kemungkinan mendeteksi api di bawah kanopi hutan "tidak diketahui, tetapi kemungkinan sangat rendah".

## Tiga panel yang tersentuh

- **Pertumbuhan.** Sebuah panel menggambar titik panas per hari (H-6 sampai H-1) dengan label pertumbuhan. Hitungan itu bergantung pada berapa lintasan satelit dan seberapa tertutup awan atau asap. Ia proksi lemah untuk laju penjalaran api, tetapi disajikan seperti ukuran langsung.
- **Penduduk searah angin.** Sebuah panel menyebut sekitar 179 ribu jiwa searah angin, asap menuju Watampone sejauh 34 km, angin dari selatan 8 km per jam (V2 0:45). Sebagai penyaring awal ide ini wajar. Sebagai angka paparan ia belum teruji, karena asap bergantung pada tinggi lapisan campur, perubahan angin sepanjang hari, dan banyak sumber sekaligus. Grid penduduk dan jari-jari sektor tidak dijelaskan.
- **Jumlah.** Pada V2 0:42 panel menunjukkan P1 134, P2 654, P3 2.887, dan Verifikasi 397, jumlahnya 4.072 titik, dengan P1 sekitar 3,3 persen. Bila peringkatnya valid, tim melihat ratusan alih-alih ribuan, dan itu manfaat nyata. Tanggal dan jam datanya tidak tampil, jadi saya tidak tahu apakah 4.072 itu sehari, satu lintasan, atau campuran.

## Yang tidak saya katakan

- **Bahwa dashboard memakai data basi.** Saya tidak tahu umpan mana yang dibacanya.
- **Bahwa pembicara mengatakan "real-time".** Transkrip yang saya pegang tidak memuatnya.
- **Bahwa peringkat atas data bergelombang tidak berguna.** Data bergelombang tetap bisa diperingkat dengan baik.

## Di mana saya mungkin keliru

- **Dashboard mungkin memakai umpan regional yang lebih cepat** daripada CSV yang saya uji, dan saya tidak menguji semua produk NASA.
- **Berkas satu hari mungkin tidak mewakili hari lain.** Uji saya satu berkas 24 jam.
- **Kotak batas saya mungkin berbeda dari yang dipakai dashboard.**

## Apa yang akan menyelesaikannya

Cap waktu dan nama sumber pada tiap lapisan dashboard, ditampilkan di layar.

## Cara menghubungi saya

Abil Sudarman, ASSAI, atau pihak yang mewakili keduanya dapat menulis ke [redacted] atau lewat kontak di . Koreksi diterima kapan saja.

## Hak jawab dan koreksi

Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, saya akan mengoreksinya segera dan mencatat perubahannya.
 #AbilSudarman #Karhutla #NASAFIRMS #DevilsAdvocate #HakJawab
