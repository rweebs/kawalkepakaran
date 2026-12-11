---
title: "Ibrahim Arief dan Perkara AI: Delapan Belas Attack Factor, Skor 4,2, dan Hak Jawab"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["perkara-ai","ibrahim-arief"]
trimmed: false
draft: false
---
![Ilustrasi kepala: delapan belas titik dalam enam kelompok, sepuluh terisi dan delapan berkontur, di samping skor 4,2 dari 10](/img/arsip-ibrahim-arief-perkara-ai-eighteen-attack-factors-a-score-of-4-2-and-the-right-of-reply-id-header.webp)

*Ibrahim Arief dan Perkara AI: delapan belas attack factor dari bahan publik, sepuluh tinggi, skor 4,2 dari 10, argumen balik terkuat, dan cara menjawab.*

Bagian 7 dari 7. Mulailah dari tulisan yang memuat jawabannya lebih dulu jika Anda tiba di sini lebih dulu. Tulisan ini merangkum laporan Oktober saya tentang Perkara AI (dalam bahasa Inggris) dan menyebut cara menjawabnya.

Attack factor adalah celah desain atau tata kelola yang dapat dimanfaatkan, atau yang menggugurkan janji produk. Itu bukan bukti bahwa ada yang telah menyerang. Dari materi publik saja saya menemukan delapan belas, sepuluh berisiko tinggi dan delapan sedang. Saya tidak menguji sistem apa pun, tidak membuka aplikasi, dan tidak mencoba akses. Saya memimpin perusahaan teknologi yang dapat dianggap sejenis dengan Perkara AI dan berada dalam sengketa terpisah dengan Ibrahim Arief (Ibam), jadi ini bukan telaah yang netral. Hampir semuanya dapat ditutup dengan keputusan, bukan teknologi baru.

## Delapan belas faktor dalam enam kelompok

Tinggi berarti dinilai berisiko tinggi dan sedang berarti dinilai berisiko sedang dalam laporan Oktober. Nomornya adalah nomor faktor pada laporan itu.

| Kelompok | Faktor | Dalam satu baris |
|---|---|---|
| Pintu dan akses | 01 tinggi, 15 sedang | Alamat aplikasi terbaca pada materi pemasaran, dan pemindai teknologi mendeteksi React, Firebase, dan Cloudflare. Setiap pintu yang terlihat adalah attack surface, seluruh titik yang dapat disentuh penyerang. Halaman Keamanan tidak menyebut verifikasi berlapis (MFA), single sign-on, sertifikasi, uji penetrasi independen, atau prosedur insiden. |
| Norma dan sistem hukum | 03 tinggi, 16 sedang, 17 tinggi | Daftar tipe berkas hanya memuat dokumen perkara. Pembela di sistem civil law bekerja dari norma, bukan dari preseden. Vindica untuk Amerika dan Perkara untuk Indonesia berada di satu pintu. |
| Data dan yurisdiksi | 04, 06, 07, semuanya tinggi | Berkas yang dijanjikan rahasia berjalan di cloud publik. CLOUD Act Amerika menjangkau penyedia layanan Amerika di mana pun data disimpan. "Disimpan di Indonesia" menjawab data diam (at rest), bukan data yang sedang dibaca model (in use). |
| Fitur sidang | 08 tinggi, 09 sedang, 10 sedang | Pengenalan pembicara dari sidik suara adalah data biometrik, dan menurut bacaan saya atas Perma 5 Tahun 2020, merekam sidang perlu izin hakim. Skor keyakinan 89 sampai 98 persen tanpa kalibrasi terhadap ground truth menimbulkan automation bias. Dilaporkan, analisis berkas saksi 30 halaman sekitar satu jam, berbenturan dengan klaim bekerja selama sidang berjalan. |
| Etika dan tata kelola | 02 sedang, 11 tinggi, 13 sedang, 14 sedang | Berpihak pada pembela itu sah. Yang perlu dijawab, dari yang dilaporkan, adalah dua pihak yang berhadapan memakai satu vendor, pembela membayar dan penuntut gratis, sehingga pembela berhak menanyakan Chinese wall, pemisahan ketat informasi antar-pihak. Prompt injection adalah instruksi tersembunyi dalam dokumen. Keluaran AI adalah petunjuk kerja, bukan alat bukti, dan chain of custody terputus kalau teks mesin menggantikan berkas asli. |
| Usaha dan kepemilikan | 05 tinggi, 12 sedang, 18 tinggi | Badan hukum Amerika yang dilaporkan dan perlu diverifikasi, ketergantungan pada satu orang (key-man risk), dan merek Perkara AI yang, pada tangkapan layar pangkalan data merek 21 Oktober, tercatat atas nama perseorangan, bukan perusahaan, dan masih dalam masa pengumuman. |

## Skornya

| Peran penilai (dari luar) | Bobot | Skor |
|---|---|---|
| CTO | 25% | 5,2 |
| CEO | 30% | 4,4 |
| CRO | 30% | 3,2 |
| Sudut pandang peretas | 15% | 4,0 |
| Gabungan | | 4,18, dibulatkan 4,2 dari 10 |

0,25 x 5,2 + 0,30 x 4,4 + 0,30 x 3,2 + 0,15 x 4,0 = 4,18. Saya membacanya sebagai lulus bersyarat dengan perbaikan mayor. Ini penilaian dari luar atas materi publik, bukan audit dan bukan uji penetrasi. Skornya bisa naik: jika kontrol yang saya catat tidak dinyatakan ternyata ada dan dibuka, nilainya berubah.

## Jalur perbaikan

| Dalam | Apa |
|---|---|
| 30 hari | Akses berbasis undangan, bukan pendaftaran terbuka. Label beta terbatas pada materi publik. Daftar wilayah penyimpanan dan sub-pemroses data. MFA wajib dan prosedur pemberitahuan insiden. Merek dialihkan ke badan hukum yang berkontrak. |
| 90 hari | Korpus norma Indonesia berversi, dengan korpus putusan Amerika dipisah. Chinese wall dan aturan untuk penuntut umum. Uji penetrasi pihak ketiga dengan ringkasan publik. Entitas Indonesia dan pendaftaran PSE yang jelas. |
| 180 hari | Kunci enkripsi milik klien (CMEK atau EKM). Opsi on-premise untuk kelas perkara paling sensitif. Skor keyakinan dikalibrasi dengan ground truth berlabel. Dewan etika yang berisi advokat, hakim purnabakti, dan korban. |

## Argumen balik terkuat

Saya wajib menguji argumen saya sendiri, jadi inilah yang terkuat melawannya.

1. Masalahnya nyata. Pembela, terutama yang kecil, menghadapi negara yang bersumber daya jauh lebih besar, dan seorang terdakwa yang membangun alatnya sendiri menunjukkan seberapa nyata kebutuhan itu.
2. Banyak keputusan desain tepat.
3. Berkas perkara pidana umumnya bukan rahasia negara, dan tidak ada aturan yang mewajibkan pelaku usaha privat memakai server fisik sendiri.
4. Sebagian besar celah mungkin sudah tertutup di balik layar. Yang kurang adalah bukti publik, dan karena itu skornya punya ruang naik dan hak jawab dibuka.

Tulisan mahasiswa dari Berkeley Law AI Initiative (23 November, dibaca lewat ringkasan halaman) menyebut alat itu dibangun sekitar enam pekan dalam tahanan kota, sempat berhalusinasi, lemah berbahasa Indonesia, dan memetakan 8.900 keterangan saksi. Klaim dampak itu berasal dari Ibam tanpa verifikasi independen, dan catatan di tulisan itu bahwa Mahkamah Agung masih menunggu sudah usang sejak 30 November. Saya memakainya sebagai argumen terbaik pihak sebaliknya, bukan sebagai fakta terverifikasi.

## Yang tidak saya periksa atau tidak saya temukan

- Salinan putusan tingkat pertama, banding, dan kasasi.
- Teks lengkap artikel arsip Kompas, artikel Tempo yang berbayar, dan artikel e27.
- Apakah keluaran pada unggahan 19 Juli itu tepat.
- Apakah hakim yang sama duduk pada kedua majelis banding; nama belakangnya dieja dua cara.
- Apakah pihak Ibam meminta saksi tambahan di banding, dan apakah tim Nadiem Makarim memakai AI.
- Apakah kelima hakim sepakat bahwa Ibam tidak menerima manfaat.
- Memori banding kedua pihak, tanggal persis putusan tingkat pertama Nadiem Makarim, dan hasil kasasi Nadiem Makarim.

"Tidak ditemukan" berarti tidak ada pada sumber yang saya baca. Itu tidak berarti hal itu tidak terjadi.

## Batas telaah dan hak jawab

Ini penilaian dari luar atas materi publik. Sebagian artikel dibaca lewat ringkasan dan beberapa berbayar, dan teks resmi aturan yang disebut perlu dicek sebelum dikutip. Skor dan peringkat faktor adalah pertimbangan saya, bukan temuan fakta. Praduga tak bersalah berlaku bagi semua yang disebut selama putusan belum berkekuatan hukum tetap, dan saya bukan advokat.

Tiga jenis jawaban akan mengubah seri ini. Pertama, dari tim Perkara AI atau Ibrahim Arief: tunjukkan kontrol mana yang ada di antara yang tidak disebut, dan publikasikan. Kedua, uji berlabel dengan tingkat kesalahan yang dibuka (tulisan 5 menjelaskan mengapa itu paling penting). Ketiga, dari kuasa hukum atau siapa pun yang membaca putusan lengkap: koreksi atas angka, tanggal, atau kata. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi. Bila ada bukti yang dapat dipercaya bahwa pernyataan di sini keliru, saya akan mengoreksinya dan mencatat perubahannya.
 #IbrahimArief #PerkaraAI #AttackFactor #AIHukum #HakJawab
