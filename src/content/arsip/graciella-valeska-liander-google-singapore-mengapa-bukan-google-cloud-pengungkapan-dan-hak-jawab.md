---
title: "Graciella Valeska Liander dan Google Singapore: Mengapa Bukan Google Cloud? Pengungkapan dan Hak Jawab"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Ilustrasi header: tumpukan browser, Cloudflare dan Vercel, serta Sheets dengan Apps Script, di atas kotak putus-putus bertuliskan Google Cloud dengan tanda tanya](/img/arsip-graciella-valeska-liander-google-singapore-mengapa-bukan-google-cloud-pengungkapan-dan-hak-jawab-header.webp)

*Sebuah profil publik menyebut Google, Singapura, sebagai pemberi kerja pemilik situs. Situs pribadinya tidak berjalan di layanan cloud inti Google mana pun. Mengapa itu pertanyaan yang adil, pembelaan terbaiknya, dan apa yang tidak ditunjukkan catatan.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sudah menerbitkan tulisan lain yang menyebut Graciella Valeska Liander di situs ini ([penilaian atas proyek publik](/kasus/artikel/study-case-of-graciella-valeska-liander-a-principal-engineer-grade-software-engineering-assessment-of-her-smart-waste-management-system) dan [esai tentang kasus pelecehan anonim](/kasus/artikel/when-your-friend-turns-out-to-be-the-dumb-anonymous-harasser-graciella-valeska-liander-galuh-mawarni-matahariputri-theodore-maximillan-jonathan)), jadi saya bukan pembaca yang netral. Saya tidak punya sengketa dengan Google. Siapa pun yang disebut di sini dianggap bertindak dengan itikad baik, dan memilih perangkat untuk proyek pribadi adalah hal yang wajar.

## Yang ditunjukkan catatan

Tangkapan layar profil yang diberikan kepada saya mencantumkan pemilik sebagai Customer Engineer di Google, Singapura, sejak Juli 2023, dengan keahlian Google Cloud dan Workspace. Saya tidak memverifikasinya. Google tidak punya peran pada situs ini sejauh yang saya lihat, dan saya tidak mengklaim sebaliknya.

## Situs ini berjalan di atas apa

![Arsitektur teramati: aplikasi React di browser, Cloudflare, Vercel, Google Sheets sebagai CMS, web app Apps Script, CDN dan font; tidak teramati: Cloud Run, Firebase Hosting, Secret Manager, Firestore](/img/arsip-graciellavl-04-architecture-id.webp)

- **Hosting dan CDN:** Vercel di belakang Cloudflare, bukan Firebase Hosting atau Cloud CDN.
- **Backend:** web app Google Apps Script kecil, bukan Cloud Run atau Cloud Functions.
- **Konten dan data:** Google Sheet publik, bukan Firestore atau Cloud SQL.
- **Pencegahan penyalahgunaan dan telemetri:** tidak terlihat, dibanding reCAPTCHA Enterprise, Cloud Armor, dan Cloud Logging.

Satu-satunya layanan Google yang saya amati adalah Sheets, Apps Script, dan Fonts: lini Workspace dan web, bukan Google Cloud inti. GitHub publik pemilik menunjukkan keterampilannya ada, termasuk repositori playground Google Cloud dan fork contoh agen Google. Jadi ini pilihan, bukan ketiadaan kemampuan.

## Mengapa ini pertanyaan yang adil

Situs pribadi seorang insinyur cloud sering terbaca sebagai portofolio. Calon klien dan rekan melihat apa yang dipilih ketika tidak ada yang mengatur. Orang yang membantu pelanggan mengadopsi sebuah platform akan ditanya mengapa tidak memakan masakannya sendiri. Celah di tulisan lain (bundel monolit, tanpa observabilitas, backend sheet dan skrip) adalah jenis masalah yang layanan cloud terkelola dibuat untuk menyelesaikannya.

## Pembelaan terbaik

Vercel adalah pilihan rasional untuk situs React statis: deploy instan, tanpa biaya, pengalaman pengembang yang baik. Menjalankan situs pribadi di akun cloud berarti tagihan pribadi, dan karyawan perusahaan teknologi besar sering terikat aturan soal memakai akun atau kredit perusahaan untuk proyek pribadi. Menjadi Customer Engineer tidak mewajibkan siapa pun memakai satu penyedia di akhir pekan, dan mengenal beberapa platform bisa membuat nasihat lebih jujur. Apps Script dan Sheets adalah cara cepat membuat alat pribadi tanpa perawatan.

## Putusan saya

Pembelaan itu tepat untuk prototipe dan lemah untuk etalase. Saya tidak menyarankan memindahkan semuanya. Saya menyarankan studi kasus yang jujur: catatan arsitektur singkat tentang apa yang dipilih dan mengapa, serta bagian terpenting dipindah ke layanan terkelola. "Saya memilih dengan sadar" adalah cerita yang lebih kuat daripada "saya tidak memikirkannya".

## Yang tidak bisa saya tunjukkan

- **Bahwa pemberi kerja pemilik punya pandangan tentang situs ini.** Saya tidak punya bukti.
- **Bahwa profil itu akurat atau mutakhir.** Itu belum diverifikasi.
- **Niat apa pun.** Saya menilai tumpukan teknologinya, bukan motifnya.
- **Apa pun tentang pengaturan privat.** Saya hanya menguji halaman publik.

## Hak jawab

Graciella Valeska Liander dan Google Singapore dipersilakan mengirim tanggapan, koreksi, atau konteks, termasuk koreksi atas peran profesional yang dijelaskan di sini. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian saya sendiri, bukan nasihat hukum atau audit keamanan.*
 #GraciellaValeskaLiander #GoogleSingapore #GoogleCloud #HakJawab
