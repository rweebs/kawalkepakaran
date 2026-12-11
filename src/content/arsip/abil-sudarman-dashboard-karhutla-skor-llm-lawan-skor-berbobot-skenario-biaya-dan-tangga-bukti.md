---
title: "Dashboard Karhutla Abil Sudarman: Skor LLM Lawan Skor Berbobot, Skenario Biaya, dan Tangga Bukti"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Ilustrasi header: skor LLM, biaya dan tangga bukti untuk dashboard karhutla Abil Sudarman](/img/arsip-abil-sudarman-dashboard-karhutla-skor-llm-lawan-skor-berbobot-skenario-biaya-dan-tangga-bukti-header.webp)

*Tulisan ini bertanya apa yang dikerjakan kata "AI" dalam dua video promosi Abil Sudarman, berapa biaya sebuah LLM bila dipakai menilai titik api, dan bukti apa yang ada. Ia menilai rancangan dan klaimnya, bukan orangnya. Saya berselisih dengan Abil Sudarman dan menjadi pelapor dalam perkara lain ([Aduan Nomor 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english), dalam bahasa Inggris), dan perusahaan saya, perusahaan penulis, menjual layanan cloud dan AI, jadi timbanglah isinya dengan kedua fakta itu, terutama bagian biaya. Saya belum melihat kode dashboard. Isinya catatan dan pendapat saya, bukan putusan pengadilan. Ia tidak menuduh tindak pidana apa pun, dan saya bukan advokat.*

Tulisan lain dalam seri ini: [klaim dan bukti](/kasus/artikel/abil-sudarman-assai-video-dashboard-karhutla-satu-jam-tanpa-kode-tanpa-anggaran-dan-yang-didukung-bukti), [data hotspot tiba dalam gelombang](/kasus/artikel/abil-sudarman-dashboard-karhutla-pertanyaan-real-time-data-hotspot-tiba-dalam-gelombang-uji-8-7-jam), [CORS, batas laju BMKG dan kode hasil AI](/kasus/artikel/abil-sudarman-dashboard-karhutla-cors-batas-laju-bmkg-dan-kode-hasil-ai-mengapa-peta-satu-jam-tetap-butuh-server), [yang sudah ada](/kasus/artikel/abil-sudarman-dashboard-karhutla-sipongi-spartan-dan-nowcast-bmkg-yang-sudah-ada-dan-apakah-warga-diperingatkan), [ASSAI dan ajakan program berbayar](/kasus/artikel/assai-id-perusahaan-di-balik-video-dashboard-karhutla-ajakan-program-berbayar-dan-yang-tidak-dikatakan-rangkaian-ini) dan [hak jawab dan tujuh syarat](/kasus/artikel/abil-sudarman-dan-assai-hak-jawab-tujuh-syarat-yang-akan-meyakinkan-saya-dan-yang-tidak-saya-minta). English: [LLM scoring, cost and the evidence ladder](/kasus/artikel/abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder).

## Yang tampak di layar

**Skor berbobot**, penjumlahan faktor berbobot. Legendanya berbunyi, dalam ejaannya sendiri, bahwa semua faktor digabung sesuai bobot, dan warna titik adalah tingkat prioritas: P1 Segera, P2 Tinggi, P3 Pantau, ditambah satu tingkat Verifikasi. Skor numerik terbaca dari sekitar 0,84 sampai sekitar 0,32. Satu titik di Nusa Tenggara Barat dengan sekitar 0,66 masih P1, jadi ambang P1 ada di sekitar angka itu.

Itu bukan keluaran LLM. Yang tidak tampil adalah bobot tiap faktor, ambang tiap tingkat, dan cara menormalkan faktor yang satuannya berbeda. Tanpa bobot yang terbuka, orang lain tidak bisa mengaudit peringkatnya.

## Tiga pekerjaan untuk "AI"

Video menyebut "AI" tanpa pernah menamai model atau fungsinya. Di video kedua suara itu mengatakan AI dipakai "buat think", untuk menentukan lawan mana yang disikat duluan (V2 0:17). Kata itu menutupi tiga pekerjaan yang berbeda kelayakannya.

1. **Menulis kode,** saat membangun. Klaim "tanpa ngoding" mengarah ke sini. Wajar, dengan review dan uji keamanan.
2. **Menarasikan angka,** saat sistem berjalan. Cocok bila angkanya sudah terhitung dan narasinya dibatasi templat.
3. **Menghitung skor untuk tiap titik,** saat sistem berjalan. Inilah yang menurut saya tidak cocok.

Layar tidak memperlihatkan pekerjaan 2 maupun 3, jadi saya tidak menuduh siapa pun memakai pekerjaan 3. Keberatan saya bersyarat: ia berlaku bila dan hanya bila LLM benar-benar dipakai menghitung skor.

## Skor berbobot dan LLM per titik

Skor berbobot memberi hasil sama untuk masukan sama, bobotnya bisa dibaca dan diuji, dan hampir tanpa biaya per titik. LLM per titik bisa menjawab berbeda antarpanggilan, alasannya sulit diaudit, dan tiap panggilan berbiaya. Untuk triase yang harus bisa dipertanggungjawabkan, determinisme dan keterbacaan adalah fitur. Kalau dashboard memakai skor berbobot, itu pilihan yang lebih baik dan keberatan saya tidak berlaku padanya.

## Kata literatur

Tan, Merrill, Gupta, Althoff, dan Hartvigsen (NeurIPS 2024, Spotlight, arXiv:2406.16964) menguji tiga metode prakiraan deret waktu berbasis LLM. Menghapus komponen LLM atau menggantinya dengan lapisan attention biasa tidak menurunkan akurasi, dan sering malah meningkatkannya. Batasnya: klaim studi itu sempit, dan penulisnya tidak mengatakan LLM tak akan pernah berguna.

Ramesh dan kawan-kawan (Natural Hazards, 2025) membandingkan WildfireGPT, chatbot berbasis GPT-4 dan RAG, dengan model tabular TabNet untuk memprediksi Fire Radiative Power. TabNet mencapai R kuadrat 0,405 dan MAPE 2,97 persen. WildfireGPT mencapai R kuadrat 0 dan MAPE 171,6 persen. Penulisnya menyimpulkan chatbot itu tidak cocok untuk prakiraan kuantitatif. Batasnya: satu studi, pemakaian di luar tujuan rancangan WildfireGPT, dan R kuadrat TabNet pun hanya 0,405.

Sebagai pembanding yang adil, Gruver dan kawan-kawan (2023) melaporkan bahwa LLM bisa menjadi forecaster zero-shot yang kompetitif pada beberapa dataset. Itu dari literatur dan tidak saya buka ulang. WildfireGPT dievaluasi oleh penulisnya sendiri pada sepuluh studi kasus pakar, bukti awal dan bukan independen. Jadi buktinya beragam. Yang tidak saya temukan adalah studi independen bahwa LLM memperbaiki keputusan penanganan karhutla.

## Berapa biayanya

Halaman harga resmi pada 14 November 2026 memuat, per juta token: Haiku 5.5 sebesar 0,10 dolar masuk dan 0,50 keluar (prompt sampai 100 ribu token), Sonnet 5.5 sebesar 2 dolar masuk dan 10 keluar, dan Opus 5.5 sebesar 4 dolar masuk dan 20 keluar. Ini harga satu penyedia dan bisa berubah.

Asumsi saya, yang bisa diganti: tiap titik memicu satu panggilan dengan 1.500 token masuk (data terstruktur) dan 300 token keluar (narasi pendek), delapan putaran per hari.

| Skenario | Panggilan per hari | Haiku per bulan | Sonnet per bulan | Opus per bulan |
| --- | --- | --- | --- | --- |
| A: semua 4.072 titik | 32.576 | sekitar $293 | sekitar $5.864 | sekitar $11.727 |
| B: hanya 134 titik P1 | 1.072 | sekitar $10 | sekitar $193 | sekitar $386 |

![Kartu catatan: skenario biaya LLM dan di mana biaya sesungguhnya berada](/img/arsip-abil-sudarman-dashboard-karhutla-skor-llm-lawan-skor-berbobot-skenario-biaya-dan-tangga-bukti-timeline.webp)

Bila dibuat agentik dengan pemanggilan alat, token bisa sepuluh kali lipat, begitu pula biayanya. Saya perlu jujur di sini, karena ini mengoreksi dugaan awal saya sendiri: harga panggilan LLM bukan masalah terbesar pada skenario sempit. Argumen biaya harus bergeser dari harga per panggilan ke dua hal lain.

## Biaya yang sesungguhnya

Pertama, biaya **membuktikan** manfaatnya. Validasi mencocokkan skor dengan kejadian nyata, dan itu pekerjaan terbesar yang paling jarang dihitung. Kedua, biaya bila keluarannya **keliru**. Di luar itu masih ada waktu orang yang mengarahkan AI, server dan tile peta, pemeliharaan (SiPongi+ sendiri mengganti satelit SNPP dengan NOAA-21 pada November 2026), keamanan kode hasil AI, dan siapa yang bertanggung jawab. "Tanpa anggaran sepeserpun" paling banter menutup sebagian dari kelompok kedua.

## Tangga bukti

Paling bawah adalah demo. Di atasnya uji teknis, validasi terhadap kejadian lampau, pilot lapangan dengan metrik, dan akhirnya dampak terukur. Video berdiri di anak tangga demo. Itu tidak membuatnya salah. Itu membuatnya belum teruji, dan beban membuktikan ada pada yang mengajukan klaim.

## Penilaian saya

Sebagai prinsip desain, keberatan terhadap LLM yang menilai tiap titik kuat, dengan bukti yang kuat tetapi sempit. Sebagai tuduhan terhadap video ini ia lemah, karena layar menunjukkan skor berbobot, sampai kodenya diperlihatkan. "Belum ada bukti" kuat. Itu bukan bukti bahwa LLM tidak pernah berguna.

## Yang tidak saya katakan

- **Bahwa dashboard memakai LLM untuk menilai titik.** Layar tidak menunjukkannya.
- **Bahwa LLM tidak berguna di sini.** Menulis kode, merangkum laporan lapangan, dan menerjemahkan peringatan teknis ke bahasa warga adalah pemakaian yang wajar, dengan pemeriksaan manusia.
- **Bahwa skenario biaya saya adalah penawaran untuk sistem mana pun.** Itu hitungan atas asumsi saya.

## Di mana saya mungkin keliru

- **Asumsi token saya bisa jauh meleset** dari rancangan yang sebenarnya.
- **Harga mungkin berubah sejak 14 November 2026,** dan penyedia lain menarif berbeda.
- **Mungkin ada bukti yang tidak saya temukan.** Tidak ditemukan bukan berarti tidak ada, dan saya akan merevisi bila bukti datang.

## Cara menghubungi saya

Abil Sudarman, ASSAI, atau pihak yang mewakili keduanya dapat menulis ke [redacted] atau lewat kontak di . Koreksi diterima kapan saja.

## Hak jawab dan koreksi

Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, saya akan mengoreksinya segera dan mencatat perubahannya.
 #AbilSudarman #Karhutla #LLM #DevilsAdvocate #HakJawab
