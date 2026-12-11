---
title: "Nomni AI: Muat Pertama 18,6 MiB, GIF 7,2 MiB, LCP Seluler 5,5 Detik dan Penghitung yang Mulai dari 1.000"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Ilustrasi kepala: dua alat ukur, seluler 70 dan desktop 96, di samping tulisan muat pertama 18,6 MiB dan LCP 5,5 detik](/img/arsip-nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000-id-header.webp)

*Beranda Nomni AI membuat sekitar 183 permintaan dan 18,6 MiB pada muat pertama, satu GIF yang ditampilkan 450 piksel berukuran 7,2 MiB, Lighthouse seluler memberi LCP 5,5 detik, dan penghitung di HTML mentah mulai dari +1,000.*

Bagian 6 dari 9. Mulai dari tulisan jawaban-dulu bila Anda baru tiba di sini. Tulisan ini membahas kecepatan dan kerapian halaman: P-01, P-02, dan P-03 tentang bobot dan kecepatan, serta E-01, E-02, E-03, dan E-05 tentang penghitung, tautan, templat, dan aksesibilitas. P-01 adalah satu-satunya temuan dalam seluruh tinjauan ini yang saya beri tingkat tinggi.

Metode: profil Chrome bersih tanpa login, tanpa mengisi formulir, tanpa bertanya ke asisten AI, dibaca pada 10 Desember 2026. Rinciannya ada di Bagian 9.

## Siapa yang menulis ini

Saya adalah pihak dalam sengketa kerja dengan PT Nomnie Technologies Indonesia, perusahaan yang menjalankan Nomni AI dan dahulu bernama Liven. Ada somasi bertanggal 1 Juli 2026, dan pada 8 September 2026 saya mengajukan aduan ke Polda Metro Jaya. Sisi saya diceritakan di [ringkasan perkara](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) dan [tulisan tentang aduan itu](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened) (keduanya dalam bahasa Inggris). Jadi saya bukan pembaca yang netral. Tinjauan ini hanya memakai halaman publik, tanpa dokumen internal dan tanpa isi sengketa, dan sebaiknya dinilai dari apa yang ditunjukkan tangkapan layar, bukan dari siapa penulisnya.

## P-01: 183 permintaan dan 18,6 MiB, hampir semuanya gambar animasi

Pada muat pertama beranda dengan profil bersih, Lighthouse menghitung 183 permintaan dan Chrome 185, dengan total sekitar 18,6 MiB. Di antaranya 16,5 MiB adalah gambar dan 15,6 MiB adalah lima gambar animasi. Salah satunya GIF berukuran 1500 kali 1500 piksel dengan bobot 7,2 MiB, padahal ditampilkan 450 kali 450. Satu berkas itu hampir 39% dari seluruh muatan. Empat gambar animasi lainnya sudah WebP animasi, dilayani lewat layanan gambar.

![Aplikasi ponsel yang menampilkan kartu loyalitas dan dasbor penjualan di bawahnya, GIF animasi yang dikirim 1500 kali 1500 piksel dan ditampilkan 450 kali 450](/img/arsip-nomni-ai-ev-gif-7mb.webp)

*P-01: GIF 7,2 MiB. Nama dan nomor telepon pada data contohnya saya samarkan, karena bisa saja milik orang nyata. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

**Pembelaan terbaik.** Gambar animasi menjual produk lebih baik daripada teks, dan GIF mudah dipasang. Tetapi setiap kunjungan membayar bobot ini, termasuk kunjungan di jaringan seluler pasar yang dituju situs. Alternatifnya sudah ada di halaman yang sama, karena empat dari lima gambar memakai WebP. Mengganti GIF ini dengan video pendek, atau WebP pada ukuran tampil, adalah perubahan sekecil mengganti satu berkas.

## P-02: Lighthouse seluler 70, LCP 5,5 detik

Proses Lighthouse 13.8.0 adalah satu proses laboratorium dengan throttle simulasi, pada 10 Desember 2026.

| Ukuran | Desktop | Seluler |
|---|---|---|
| Kinerja | 96 | 70 |
| Largest Contentful Paint | 1,4 detik | 5,5 detik |
| Total blocking time | tidak dicatat di sini | 383 ms |

Ambang baik untuk LCP adalah 2,5 detik, jadi seluler lebih dari dua kali ambang itu. Lighthouse menandai 912 KiB dari 1,9 MiB JavaScript yang ditransfer sebagai tak terpakai. Aksesibilitas bernilai 92, SEO 92, dan best practices 73. Ini data laboratorium, bukan data lapangan, dan saya tidak memakai waktu interaktif yang ekstrem (66 detik) yang dilaporkan Lighthouse sebagai bukti.

## P-03: Dokumen beranda 1,07 MB

HTML mentah beranda berukuran 1,07 MB, sekitar 75 KB setelah dikompresi, dan 274 KB di antaranya ada di head. Muat pertamanya memuat 1.371 simpul DOM dan 48 skrip. Itu wajar untuk keluaran platform no-code yang menyisipkan gaya ke dalam dokumen, tetapi layak diukur setiap rilis. Pilihan platformnya dibahas di Bagian 8.

## E-01: Penghitung yang mulai dari "+1,000"

Penghitung di beranda beranimasi. Peramban tanpa JavaScript, yaitu yang dibaca perayap, pratinjau tautan, dan mesin AI yang tidak menjalankan skrip, melihat "+1,000", "+10M", "-10%", dan "1 regions". Setelah JavaScript berjalan, halaman yang sama menampilkan "+35,000", "+140M", "-75%", dan "3 regions". Data terstruktur di halaman menyebut "35,000+", jadi satu halaman membawa dua sumber yang berbeda.

![Empat penghitung di beranda tanpa JavaScript yang berbunyi plus 1,000, plus 10M, minus 10 persen, dan 1 regions](/img/arsip-nomni-ai-ev-counters-no-js.webp)

*E-01, JavaScript mati: nilai awalnya. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

![Empat penghitung yang sama setelah JavaScript berjalan, berbunyi plus 35,000, plus 140M, minus 75 persen, dan 3 regions](/img/arsip-nomni-ai-ev-counters-with-js.webp)

*E-01, JavaScript menyala: nilai akhirnya. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

**Pembelaan terbaik.** Animasinya disengaja, dan manusia hanya melihat angka akhir. Tetapi siapa pun yang membaca tanpa JavaScript membaca angka awal, dan perbaikannya murah: render angka akhir di server.

## E-02, E-03, dan E-05: hal-hal kecil

- **E-02, tautan.** Tautan internal memakai apeks dan http polos: 47 tautan unik di 40 halaman, 12 di antaranya berskema http, sehingga melewati dua pengalihan 308 sebelum sampai ke www. Sitemap memuat satu URL yang beralih, dan subdomain konten mengalihkan ke http polos. Dampaknya kecil dan murah diperbaiki. Domain lama berejaan "Nomnie" sudah dialihkan dengan benar, dengan 308 yang mempertahankan parameter UTM.
- **E-03, templat.** Beranda memakai navigasi krem dengan Solutions, Venues, Resources, dan About, serta tombol Login. Halaman studi kasus memakai halaman putih dengan banner Menulog dan menu lain: Ingredients, Loved by, Why Nomni, Pricing, Blog. Landing page dan formulir newsletter memakai gaya ketiga. Semuanya tampak seperti sisa beberapa generasi situs yang hidup berdampingan. Menu "Why Nomni" mengarah ke URL yang beralih.
- **E-05, aksesibilitas.** Lighthouse memberi 92, dengan tiga perbaikan kecil: kontras warna kurang, tautan tanpa nama yang dapat dibaca, dan tidak ada landmark main.

![Dua bilah navigasi: beranda dengan bilah krem dan tombol Login, dan halaman studi kasus dengan banner Menulog di atas bilah putih berisi Ingredients, Loved by, Why Nomni, Pricing, dan Blog](/img/arsip-nomni-ai-ev-templates.webp)

*E-03: dua navigasi untuk satu merek. Tangkapan layar dari tinjauan saya atas halaman publik, 10 Desember 2026.*

**Pembelaan terbaik.** Halaman kampanye memang sengaja berdiri sendiri. Tetap saja, satu merek dengan dua struktur navigasi membuat pengunjung bertanya apakah mereka masih di situs yang sama.

## Apa yang menyelesaikannya

Empat perubahan murah, tidak satu pun menyentuh arsitektur: ganti GIF, render penghitung di server, pakai satu konstanta untuk alamat situs, dan sembunyikan halaman setengah jadi. Anggaran muatan di proses rilis akan mencegah berkas 7 MiB lolos tanpa terlihat lagi.

## Yang tidak saya katakan

- Bahwa situs ini lambat bagi semua orang. Desktop mendapat 96 dengan LCP 1,4 detik.
- Bahwa pengunjung sungguhan di ponsel melihat 5,5 detik. Ini satu proses laboratorium dengan throttle simulasi, bukan data lapangan.
- Bahwa pilihan platformnya keliru. Situs pemasaran no-code adalah keputusan sehat untuk kecepatan terbit, dan harganya terlihat pada ukuran dan kendali, bukan pada keandalan.

Berikutnya: pelacak sebelum persetujuan, 30 host luar, dan kebijakan privasi yang menyebut lebih sedikit.

English edition: [read in English](/kasus/artikel/nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000).

## Hak jawab

Nomni AI, PT Nomnie Technologies Indonesia, dan siapa pun yang bekerja di sana dapat menulis ke [redacted]. Bila ada angka, kutipan, atau label di atas yang keliru, atau punya alasan yang tidak terlihat dari luar, kirimkan halaman atau dokumen yang menunjukkannya. Saya akan mengoreksi tulisan ini, menyebut apa yang berubah, dan menambahkan alasannya di samping temuan. Bila sesuatu sudah diperbaiki, sebutkan tanggalnya: perbaikan akan saya catat dan temuannya tetap saya biarkan, supaya catatan menunjukkan apa yang ada dan kapan berubah.

#NomniAI #PTNomnieTechnologiesIndonesia #HakJawab
