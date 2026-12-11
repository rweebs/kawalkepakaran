---
title: "Abhi Fabhian, ByteDance Asia Tenggara: Kredensial Database Tertanam di Kode pada Repositori GitHub Publik, Apa yang Terlihat dari Catatannya"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abhi-fabhian"]
trimmed: false
draft: false
---
![Ilustrasi header: berkas kode dengan baris kata sandi yang disamarkan dan gembok terbuka](/img/arsip-abhi-fabhian-bytedance-kredensial-database-tertanam-di-kode-github-publik-yang-terlihat-dan-tidak-header.webp)

*Catatan Catatan Kasus tentang rahasia (secret) yang ditulis langsung di kode publik, pada seseorang yang kini bekerja sebagai Solutions Architect. Tulisan ini memisahkan apa yang ditunjukkan dua tangkapan layar dari apa yang saya simpulkan, dan memberinya hak jawab.*

**RAHMAT WIBOWO | 28 NOVEMBER 2026**

---

## Pengungkapan terlebih dahulu

Saya bukan pembaca yang netral. Pada Mei 2026 tiga tuduhan tentang saya diunggah atau di-repost di X, dan menurut penilaian saya berasal dari akun milik Abhi Fabhian. Saya menulisnya di [hak jawab saya](/kasus/artikel/hak-jawab-reply-to-accusations-spread-on-x-may-2026). Ia dianggap tidak bersalah atas apa pun yang dituduhkan di sana. Tulisan ini **bukan** tentang sengketa itu. Tulisan ini tentang satu kebiasaan teknis yang sempit dan bisa diperiksa, dan sengketa itu adalah alasan Anda perlu menimbang pilihan saya dengan hati-hati.

## Ringkasan

- Sebuah repositori GitHub publik, yang namanya memuat "awsome3" dan committer-nya tertulis "fabhian", memiliki berkas `app.js` yang membuka koneksi ke database Microsoft SQL Server di Amazon RDS. Pengguna, kata sandi, host, dan nama database itu ditulis **langsung di berkas sumber**. Pesan commit terakhirnya "update db".
- Kartu profil LinkedIn atas nama **Abhi Fabhian** menyebutnya **Solutions Architect di ByteDance**, penuh waktu, hibrida, Asia Tenggara, sejak Oktober 2026.
- Saya telah memverifikasi, dengan cara yang tidak saya terbitkan di sini, bahwa repositori itu miliknya. Ini penilaian saya, bukan sesuatu yang dapat diperiksa pembaca dari tulisan ini, dan di bawah saya jelaskan bagaimana penilaian itu bisa keliru.
- Menanam rahasia di proyek pribadi adalah praktik yang buruk. Hal itu **bukan** tindak pidana dengan sendirinya, dan bukan bukti apa pun tentang pemberi kerjanya.

## Yang ditunjukkan dua tangkapan layar

1. **Kartu profil.** Nama "Abhi Fabhian", jabatan "Solutions Architect", dan entri pengalaman "Solutions Architect, ByteDance, Penuh waktu, Okt 2026 sampai sekarang, Asia Tenggara, Hibrida".
2. **Berkas sumber.** `app.js` sepanjang 107 baris (2,82 KB) di repositori publik yang namanya memuat "awsome3", pesan commit "update db". Metadata publik GitHub menunjukkan repositori dibuat pada 9 Februari 2024 di bawah akun bernama `rfa435`, dan commit dibuat dengan nama penulis `rfabhian`, yang oleh GitHub dikaitkan dengan akun bernama `fabhian`. Baris awal memuat Express dan paket `mssql`. Objek `config` lalu berisi `user`, `password`, `server`, `database`, dan `port`, dengan `encrypt: false` pada opsinya. Nilai server adalah nama host Amazon RDS di wilayah ap-southeast-1. Kata sandinya berupa string pendek dan sederhana.

**Yang sengaja tidak saya muat:** kata sandi, nama host, nama database, URL repositori, dan foto profil akun. Mengulang kredensial yang tampak aktif berarti menerbitkan kesalahan yang justru saya uraikan, dan saya tidak ingin siapa pun dapat memakainya. Saya juga **tidak** mencoba terhubung ke database itu atau menguji kredensialnya. Itu akan menjadi akses tanpa izin, apa pun isi berkasnya.

## Yang tidak ditunjukkan catatan ini

- **Apakah kredensial itu pernah atau masih berfungsi.** Database mungkin sudah dihapus, kata sandi diganti, atau instansnya tidak dapat dijangkau dari internet. Saya tidak tahu.
- **Apakah datanya nyata.** Bisa jadi itu database latihan yang kosong.
- **Kapan commit dibuat.** Tangkapan layar tidak menampilkan tanggal, tetapi catatan publik GitHub menampilkannya: commit dibuat pada **11 Februari 2024**, sekitar dua tahun delapan bulan **sebelum** jabatan Oktober 2026 pada kartu profilnya. Itu perubahan satu baris, dan *push* terakhir repositori terjadi pada hari yang sama. Karena itu commit ini tidak mengatakan apa pun tentang pekerjaannya di ByteDance, dan saya tidak mengklaim demikian.
- **Apakah repositori itu masih publik hari ini.**
- **Dasar identifikasi saya.** Metadata publik saja tidak menyebut namanya: akun pemilik repositori dan nama penulis commit memakai ejaan berbeda, dan keduanya tidak tertulis "Abhi Fabhian". Saya mengidentifikasinya melalui verifikasi yang tidak saya terbitkan. Hanya ia yang dapat membenarkan atau menyangkalnya, dan undangan untuk itu ada di bawah.
- **Apa pun tentang ByteDance.** Tidak ada yang menunjukkan bahwa repositori itu terkait pemberi kerjanya, memakai data pemberi kerja, atau diketahui ByteDance. Tulisan ini tidak menuduh ByteDance apa pun. Ia disebut bersama pemberi kerjanya hanya karena profil publiknya sendiri mencantumkannya.
- **Hubungan apa pun dengan AWS sebagai pemberi kerja.** Nama repositori dan host RDS hanya menunjukkan ia memakai layanan AWS. Itu tidak menunjukkan bahwa ia bekerja di AWS, dan saya tidak mengklaimnya.

## Mengapa ini relevan bagi seorang Solutions Architect

Seorang Solutions Architect dibayar untuk memberi tahu pelanggan cara membangun dengan aman. Penanganan rahasia adalah salah satu hal pertama yang diharapkan diajarkan orang seperti itu, sehingga contoh publik yang sebaliknya relevan bagi pembaca profesional, walaupun kodenya proyek pribadi. Tiga poin, tidak ada yang merupakan klaim tentang niatnya:

1. **Kredensial di kode berarti kredensial di riwayat.** Menghapus barisnya pada commit berikutnya tidak menghapusnya dari commit lama, fork, atau klon. Tanggapan yang aman hanya satu: **rotasi rahasianya**, baru kemudian, bila perlu, bersihkan riwayatnya.
2. **`encrypt: false`** mengirim sesi, termasuk login, tanpa enkripsi transportasi menurut pengaturan driver sendiri. Untuk database yang dapat dijangkau dari internet, itu kelemahan kedua di atas yang pertama.
3. **Biaya perbaikannya kecil.** AWS sendiri menyediakan Secrets Manager dan Systems Manager Parameter Store untuk ini, dan variabel lingkungan adalah syarat minimum. GitHub juga menyediakan secret scanning dan push protection. Tidak memakai satu pun pada berkas publik adalah pilihan atau kelalaian, dan keduanya patut dicatat.

Sanggahan yang adil: banyak insinyur pernah meng-commit rahasia di awal kariernya, sebagian pada kode sekali pakai. Satu berkas lama tidak menentukan kompetensi seseorang saat ini. Saya mencatatnya karena ia publik, spesifik, dan bisa diperiksa, dan karena ia dapat menjawabnya.

## Cara menghindari kesalahan yang sama

1. Jangan menulis kata sandi, kunci, atau token di kode sumber. Bacalah dari lingkungan atau layanan rahasia saat dijalankan.
2. Masukkan `.env` ke `.gitignore` **sebelum** commit pertama, dan commit `.env.example` berisi nilai palsu.
3. Aktifkan push protection dan secret scanning di pengaturan repositori.
4. Bila rahasia pernah ter-commit, **rotasi dulu**. Setelah itu tulis ulang riwayat bila mau.
5. Jangan membuka port database ke seluruh internet. Batasi security group dan gunakan TLS.
6. Pakai pengguna database dengan hak minimum, bukan `admin`.

## Letak kemungkinan saya keliru

- Verifikasi saya mungkin keliru, dan repositori itu mungkin milik orang lain. Metadata publik saja tidak memastikannya.
- Repositori itu dari 2024 dan mungkin latihan kuliah dengan database yang sudah mati.
- Saya mungkin membaca terlalu banyak dari satu berkas. Tangkapan layar hanyalah irisan.
- Sengketa saya dengannya mungkin memengaruhi apa yang saya pilih untuk dilihat. Saya berusaha hanya menyatakan apa yang ditunjukkan gambar.

## Hak jawab dan kebijakan koreksi

Abhi Fabhian dipersilakan mengirim tanggapan, koreksi, atau konteks tambahan, misalnya bahwa repositorinya sudah lama, kredensialnya sudah mati, akunnya bukan miliknya, atau sudah diperbaiki. Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, atau bahwa identifikasinya salah, saya akan mengoreksinya segera dan mencatat perubahannya. Bila ia menghapus atau merotasi kredensial itu, saya akan menyebutkannya di sini. Permintaan penghapusan data pribadi akan dipertimbangkan dengan itikad baik.

Tulisan ini adalah catatan dan pendapat saya. Ini bukan temuan pengadilan, regulator, atau pemberi kerja mana pun.
 #AbhiFabhian #ByteDance #GitHub #ManajemenRahasia #HakJawab
