---
title: "Kebocoran Data Perusahaan lewat Media Sosial dan Repositori Publik: Pasal 444 KUHP dan Cara Mencegahnya"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: []
trimmed: false
draft: false
---
![Ilustrasi header: kebocoran data perusahaan, kredensial, repositori publik, dan Pasal 444 KUHP](/img/arsip-company-data-leaks-on-social-media-and-public-repositories-article-444-kuhp-header-id.webp)

*Bagian dari seri hak jawab saya. Ini penjelasan umum. Tulisan ini tidak menyebut orang atau perusahaan tertentu, dan tidak mengatakan bahwa siapa pun telah membocorkan sesuatu. Saya bukan advokat, dan ini bukan nasihat hukum.*

**RAHMAT WIBOWO | 28 NOVEMBER 2026**

---

## Apa yang termasuk data perusahaan

Kode sumber, kata sandi dan kunci API, data pelanggan atau karyawan, dokumen internal, tangkapan layar alat atau rapat internal, rencana yang belum dirilis, bahkan alamat surel kantor. Apa pun yang tidak ingin dibaca orang asing oleh perusahaan bisa menjadi data perusahaan. Apakah ia rahasia menurut hukum adalah pertanyaan lain, dibahas di bawah.

## Di mana kebocoran biasanya terjadi

- **Repositori kode publik** dengan kredensial yang tertulis langsung di kode, atau terkomit di berkas konfigurasi yang tidak pernah diabaikan.
- **Metadata commit.** Setiap commit mencatat nama dan surel penulis. Alamat kantor yang dipakai pada repositori pribadi yang publik terlihat oleh siapa pun yang mengkloningnya.
- **Tangkapan layar dan rekaman** yang memperlihatkan dasbor, nama pelanggan, obrolan, atau rekan kerja.
- **Unggahan dan balasan** yang menceritakan insiden internal, angka, atau pekerjaan yang belum dirilis.
- **Akun dan alat pribadi**: penyimpanan awan pribadi, penerusan surel ke akun pribadi, atau menempelkan kode internal ke alat di luar perusahaan.

## Apa kata hukum: Pasal 444 KUHP

> **Pasal 444 Undang-Undang Nomor 1 Tahun 2023**
> (1) Setiap Orang yang memberitahukan hal khusus tentang suatu perusahaan tempatnya bekerja atau pernah bekerja yang harus dirahasiakannya, dipidana dengan pidana penjara paling lama 2 (dua) tahun atau pidana denda paling banyak kategori III.
> (2) Tindak Pidana sebagaimana dimaksud pada ayat (1) hanya dapat dituntut atas pengaduan pengurus perusahaan tersebut.

Denda kategori III paling banyak Rp50.000.000 (Pasal 79 ayat (1) huruf c). Unsur demi unsur:

| Unsur | Yang dibutuhkan |
|---|---|
| Setiap Orang | Individu yang sedang atau pernah terhubung dengan perusahaan |
| Perusahaan tempatnya bekerja atau pernah bekerja | Hubungan kerja atau hubungan serupa, saat ini atau dahulu |
| Memberitahukan hal khusus | Sesuatu yang konkret, bukan pendapat umum |
| Yang harus dirahasiakannya | Kewajiban menjaga rahasia, dari kontrak, kebijakan, atau sifat informasinya |
| Pengaduan pengurus | Ayat (2): hanya pengurus perusahaan yang dapat mengadu |

Menurut pembacaan saya atas KUHP, tindak pidana seperti ini juga mensyaratkan kesengajaan, kecuali undang-undang secara tegas memidana kealpaan (Pasal 36).

## Mengapa keterpaparan tidak otomatis menjadi tindak pidana

- Hanya perusahaan yang tahu apakah sesuatu "harus dirahasiakan". Perusahaan memegang kontrak, kebijakan, dan lognya. Orang luar tidak bisa menilainya dari luar.
- Hanya pengurus perusahaan yang dapat mengadu. Orang lain, termasuk orang yang sekadar melihat adanya keterpaparan, tidak berhak mengadu.
- Jalur lain bisa berlaku: perjanjian kerahasiaan, perjanjian kerja, atau aturan ketenagakerjaan. Jika data pribadi terpapar, Undang-Undang Pelindungan Data Pribadi (UU Nomor 27 Tahun 2022) juga dapat relevan. Berlaku atau tidaknya bergantung pada faktanya.

Karena itu saya tidak menyebut sebuah keterpaparan sebagai kejahatan. Sebutan yang tepat untuk sebagian besarnya adalah masalah **kebersihan keamanan**.

## Delapan kebiasaan yang mencegah sebagian besar kebocoran

1. **Pakai surel pribadi terpisah** (atau alamat no-reply dari platform) untuk repositori pribadi.
2. **Jangan menulis kredensial langsung di kode.** Pakai variabel lingkungan atau pengelola rahasia.
3. **Buat `.gitignore` sebelum commit pertama**, dan periksa apa yang terlacak.
4. **Aktifkan pemindaian rahasia** dan perlindungan push pada repositori Anda, dan pindai riwayatnya dengan alat seperti gitleaks.
5. **Jika sebuah kredensial pernah terbit, segera ganti** dan anggap sudah bocor. Membersihkan riwayat dilakukan setelah penggantian, bukan sebagai pengganti.
6. **Jangan menerbitkan kode atau data milik perusahaan tempat Anda bekerja atau pernah bekerja** tanpa izin tertulis.
7. **Periksa setiap tangkapan layar** untuk nama, tab, token, dan wajah orang lain sebelum diunggah.
8. **Tanyakan dulu sebelum membuka sumber** apa pun yang tumbuh dari pekerjaan berbayar.

## Yang dapat dilakukan perusahaan

Jalankan pemindaian rahasia di seluruh organisasi, wajibkan surel perusahaan hanya untuk repositori perusahaan, miliki kebijakan kerahasiaan singkat dengan contoh, cabut akses segera ketika seseorang keluar, dan siapkan rutinitas insiden yang sederhana: ganti kredensial, nilai dampaknya, dan beri tahu pihak yang diwajibkan hukum.

## Jika Anda menemukan kredensial milik orang lain yang terpapar

Jangan dipakai. Jangan menyalin nilainya ke unggahan. Beri tahu pemiliknya atau narahubung keamanan perusahaan secara tertutup, dan beri waktu untuk memperbaikinya. Jika harus menulis tentangnya, jelaskan masalahnya tanpa menampilkan rahasianya.

## Hak jawab dan kebijakan koreksi

Tanggapan yang substantif dapat dimuat berdampingan dengan artikel ini, dengan penyuntingan yang wajar demi privasi, keselamatan, dan relevansi. Jika bukti yang andal menunjukkan ada pernyataan faktual di sini yang keliru, saya akan segera mengoreksinya dan mencatat perubahannya.

## Tulisan lain dalam seri ini

- [Hak jawab: tanggapan saya atas tuduhan yang disebarkan di X pada Mei 2026](/kasus/artikel/hak-jawab-reply-to-accusations-spread-on-x-may-2026)
- [Etika media sosial bagi profesional: delapan kebiasaan](/kasus/artikel/social-media-ethics-for-professionals-employer-code-of-conduct-indonesia)
- [Membagikan konten pribadi orang lain tanpa izin](/kasus/artikel/sharing-private-content-without-consent-unlisted-video-story-ethics)
- Apa yang bisa terungkap dari repositori publik: surel commit dan kredensial di kode

#KebocoranData #Pasal444 #RahasiaPerusahaan #HakJawab
