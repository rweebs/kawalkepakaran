---
title: "Rizal Asrul Pambudi dan Pay Pay: Craft, dan Lubang di Dalamnya"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: true
draft: false
---
![Ilustrasi kepala: empat batang bertumpuk yang mengecil, dengan output server disebut di bawah](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-craft-and-architecture-id-header.webp)

*Rizal Asrul Pambudi dan Pay Pay: lima hal yang situs publiknya kerjakan dengan baik, empat temuan di bawahnya, dan satu pola di balik kesalahan kecilnya.*

Sumbu pertama adalah craft, dan ia yang paling ramah. Rizal Asrul Pambudi membangun situs konten yang nyata, bukan templat dengan namanya ditempel. Pay Pay muncul hanya sebagai baris di profilnya, sama seperti di setiap tulisan di sini. Sebelum temuan, lima hal yang tidak boleh hilang dari penilaian.

## Yang benar-benar baik

1. **Desainnya miliknya.** Token, jarak, tipografi, dan sistem kartu yang konsisten di 57 tulisan. Templat tidak menghasilkan itu.
2. **Peta Jepang adalah komponen nyata.** 364 baris, siklus hidupnya sendiri, animasinya sendiri, dan antarmuka yang benar-benar bisa dipakai pengunjung. Ia satu-satunya komponen berstatus di situs, dan itu juga kelemahannya.
3. **Tulisannya berisi.** 57 tulisan, termasuk soal aksesibilitas dan unit testing, dengan suara yang bertahan di semuanya.
4. **Dasar produksinya benar.** Best Practices dan SEO 100 di setiap putaran Lighthouse, HSTS, cache immutable untuk aset ber-hash. Banyak situs pribadi tidak pernah sampai ke situ.
5. **Ia terkirim.** Tiga puluh commit, deploy nyata, HTTPS, dan situs yang dimuat tanpa galat konsol pada halaman yang dikunjungi.

Tinjauan mengatakan ini sebelum apa pun karena skornya rendah dan karyanya bukan main-main. 4,12 yang dibangun dari nol akan terlihat berbeda.

## Temuan satu: situs konten menjadi server, demi pilihan pagination

Satu baris, `output: server` pada 11 Agustus 2025, mengubah situs konten statis menjadi fungsi server. Itu penting karena beranda kini berbeda di setiap permintaan: warna kartu diundi dengan `Math.random`, jadi HTML berubah tiap kali dan tidak ada yang bisa di-cache (`cache-control: no-cache`).

Pembelaannya layak. Daftar blog memakai `?page=`, yang butuh permintaan, dan pagination statis ada di Astro tetapi butuh langkah build per halaman. Memilih query string adalah pilihan pemula yang bisa dipertahankan. Pertanyaannya apakah penulisnya tahu biayanya.

## Temuan dua: empat salinan HTML dan satu ID GTM ditulis lima kali

`index`, `blog/index`, `japan/index`, dan `BlogDetail` masing-masing membawa `html`, `head`, GTM `noscript`, header, dan footer sendiri. Tidak ada layout dasar. `BlogDetail` juga dipakai untuk halaman Now, jadi namanya berbohong.

Untuk empat halaman ini masih terkelola. Halaman kesepuluh adalah tempat ia menjadi salinan yang tidak bisa ditinjau siapa pun.

## Temuan tiga: siklus hidup peta bocor

Inisialisasi dipasang pada tiga pemicu: muat awal, `astro:page-load`, dan `astro:after-swap`. Pendengar resize dan tombol tutup ditambahkan setiap kali, tanpa pembongkaran. Animasi memakai `setInterval` 30 ms dan tidak pernah memeriksa `prefers-reduced-motion`. Skrip memakai `define:vars`, yang di Astro berarti `is:inline`, jadi tidak dibundel.

Diukur di situs publik: SVG Jepang terambil **dua kali** dalam satu pemuatan halaman. Itu tanda inisialisasi ganda, dan itu temuan yang akan dibuka pewawancara React, karena siklus hidup persis keterampilan yang dibutuhkan peran ini.

## Temuan empat: kontrak konten yang ada dan tidak pernah ditegakkan

Skema menandai `icon` wajib; 57 dari 57 tulisan mengisinya; layout mengabaikannya dan memilih ikon acak. Daftar `Related` sama sekali tidak terkait: ia sepuluh tulisan terbaru diurutkan menurut panjang judul. `tags` didefinisikan dan dipakai nol kali.

Kesalahan itu kecil. Polanya tidak: kontrak yang ditulis, dipenuhi, lalu tidak dibaca adalah kontrak yang tidak dipercaya siapa pun. Tambahkan pagination yang menerima `abc`, `0`, dan `999` dengan HTTP 200 dan daftar kosong — dan halaman 999 menawarkan tombol Previous ke halaman 998 — maka temanya jelas. Input tidak divalidasi terhadap antarmuka yang dikatakan dimilikinya.

## Temuan lima: konten rusak, tayang, di situs publik

Dua puluh dua jalur foto di `/photos` tidak ada. Sebelas dari tiga belas prefektur "dikunjungi" karena itu tampil tanpa foto. Mengklik Kyoto menghasilkan dua 404, placeholder dari host pihak ketiga, "No personal experience shared yet", dan "No tips available yet". Hanya Hokkaido dengan sembilan foto dan Tochigi dengan empat yang punya apa yang dijanjikan halaman.

Penanganannya tidak buruk: `onerror` menukar placeholder dan halaman tidak rusak. Masalahnya tidak ada yang memeriksa sebelum terbit, dan situs yang tujuannya menunjukkan tempat yang pernah Anda datangi menampilkan bingkai kosong.

## Polanya, sekali saja

Lima kesalahan kecil, satu kebiasaan: tulis kontraknya, lalu percayai. Input yang divalidasi, layout dasar, skema yang ditegakkan, related yang benar-benar terkait, gambar yang ada. Masing-masing murah, masing-masing diperbaiki satu akhir pekan, dan bersama-sama itulah gunanya tinjauan.

## Yang tidak dikatakan sumbu ini

Ia tidak mengatakan penulisnya tidak bisa membangun. Ia mengatakan situsnya dibangun dengan semangat dan dirilis tanpa daftar periksa.

## Batas telaah dan hak jawab

Kode dibaca sebagai teks, tidak dijalankan. Pengukuran di situs publik adalah satu kunjungan pasif pada halaman yang ditentukan, tanpa login dan tanpa uji aktif. Pengambilan ganda peta teramati, bukan dijelaskan penulisnya. Daftar yang baik adalah pertimbangan saya, dan daftar yang buruk juga.

Rizal Asrul Pambudi, atau siapa pun yang bertindak untuk PayPay, dipersilakan menjawab, mengoreksi, atau menambah konteks. Jawaban yang disertai dasar dimuat apa adanya, disunting hanya untuk privasi, keamanan, dan relevansi.
 #RizalAsrulPambudi #PayPay #Astro #CodeReview #HakJawab
