---
title: "graciellavl.me milik Graciella Valeska Liander: Review Kritis dari Luar, yang Terlihat di Web Publik"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Ilustrasi header: jendela browser bertuliskan graciellavl.me dengan skor gabungan 5,6 dari 10 di bawah kaca pembesar](/img/arsip-graciellavl-me-graciella-valeska-liander-google-singapore-review-kritis-dari-luar-yang-terlihat-di-web-publik-header.webp)

*Review satu situs pribadi, ditulis hanya dari halaman publik. Tulisan ini mengakui yang dibangun baik, menyebut celah utamanya, memisahkan yang saya lihat dari yang hanya saya duga, dan memberi hak jawab kepada Graciella Valeska Liander serta Google Singapore, yang disebut sebagai pemberi kerja pada profil publik.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sudah menerbitkan tulisan lain yang menyebut Graciella Valeska Liander di situs ini: [penilaian rekayasa perangkat lunak atas proyek publik](/kasus/artikel/study-case-of-graciella-valeska-liander-a-principal-engineer-grade-software-engineering-assessment-of-her-smart-waste-management-system) dan [esai tentang kasus pelecehan anonim](/kasus/artikel/when-your-friend-turns-out-to-be-the-dumb-anonymous-harasser-graciella-valeska-liander-galuh-mawarni-matahariputri-theodore-maximillan-jonathan). Karena itu saya bukan pembaca yang netral, dan review ini perlu ditimbang dengan catatan tersebut. Tulisan ini tidak bersandar pada keduanya. Dasarnya hanya halaman web publik situs pribadinya, dan yang dinilai adalah situsnya, bukan orangnya. Situs pribadi adalah taman bermain, dan sebagian besar isinya memang eksperimen.

## Apa itu graciellavl.me

graciellavl.me memperkenalkan Graciella Valeska Liander sebagai "Product & Tech Enthusiast, Sports & Music Lover" yang berbasis di Singapura. Selain beranda, ada kalkulator pensiun Coast FIRE, kalkulator waktu triatlon, laboratorium musik interaktif, jurnal perjalanan, dan perencana keuangan pribadi.

Menurut tangkapan layar profil publik yang diberikan kepada saya, pemilik situs bekerja sebagai Customer Engineer di Google, Singapura, sejak Juli 2023. Saya tidak memverifikasinya secara independen, dan saya tidak menyatakan Google punya peran apa pun pada situs ini. Saya menyebutnya karena kritik atas pilihan teknologi di tulisan keempat hanya bermakna bila konteks itu benar.

## Cara saya memeriksa

Pada 29 November 2026 saya membuka situs seperti pengunjung biasa. Saya membaca halaman, header respons, `robots.txt`, `sitemap.xml` dan catatan DNS, merekam panel jaringan browser, membaca JavaScript publik yang memang dikirim ke setiap pengunjung, dan membaca daftar repositori GitHub publik. Saya tidak login, tidak mengirim formulir, tidak memanggil endpoint dengan parameter, dan tidak menguji kerentanan apa pun. Hal yang memerlukan uji aktif adalah hipotesis, bukan temuan.

## Yang dikerjakan dengan baik

- Tidak ada kunci API atau token di JavaScript publik: pemindaian pola kunci umum menghasilkan nol temuan.
- Tidak ada source map publik.
- HTTPS dipaksakan dengan kebijakan HSTS dua tahun, HTTP/3, dan edge CDN di Singapura.
- PageSpeed Insights memberi *Best Practices* dan *SEO* skor 100 di seluler dan desktop.
- Aritmetika kalkulator konsisten: saya menghitung ulang angka bawaannya dan cocok.
- Footer menyatakan terang-terangan bahwa kalkulator ditulis dengan model bahasa. Itu jujur dan layak dipuji.

## Di mana celahnya

Tiga hal, masing-masing dibahas di tulisannya sendiri dalam seri ini:

1. **Fondasi tipis di bawah permukaan yang rapi.** Satu berkas JavaScript 3,0 MB dan lima belas permintaan Google Sheets setiap kali beranda dimuat. Lihat [tulisan kinerja](/kasus/artikel/graciella-valeska-liander-graciellavl-me-bundel-3-mb-dan-15-permintaan-google-sheets-per-kunjungan).
2. **Aritmetika benar, asumsi yang perlu lebih lantang, dan sebuah label.** Lihat [tulisan Coast FIRE](/kasus/artikel/graciella-valeska-liander-kalkulator-coast-fire-aritmetika-benar-asumsi-dan-label-ai).
3. **Situs seorang insinyur cloud tanpa layanan inti Google Cloud.** Lihat [tulisan Google Cloud](/kasus/artikel/graciella-valeska-liander-google-singapore-mengapa-bukan-google-cloud-pengungkapan-dan-hak-jawab).

## Penilaian keseluruhan saya

Ini pertimbangan, bukan pengukuran. Saya menilai situs ini dari dua sudut pandang, CTO dan peninjau keamanan, hanya dengan apa yang tampak di halaman publik.

![Kartu skor: CTO 5,0 dari 10, peninjau keamanan 6,2, gabungan 5,6 pada pita at-risk](/img/arsip-graciellavl-01-scorecard-id.webp)

Sudut pandang keamanan terbantu oleh kebersihan pengelolaan rahasia dan terbebani oleh tidak adanya header keamanan browser dan catatan autentikasi email. Sudut pandang CTO terbebani paling besar oleh operabilitas dan fondasi yang belum setara dengan permukaannya. Tidak ada temuan kritis yang terkonfirmasi. Untuk portofolio pribadi hasilnya dapat diterima. Untuk etalase teknis seorang Customer Engineer cloud, saya ingin melihatnya lebih tinggi.

## Yang sengaja tidak saya terbitkan

Saya mencatat beberapa hipotesis keamanan tentang cara situs menangani rahasia dan layanan backend kecilnya. Situs masih aktif dan saya tidak punya bukti hal itu sudah diperbaiki, jadi saya tidak menerbitkan endpoint, nama parameter, atau rantai serangan. Saya akan membagikannya secara privat kepada pemiliknya.

## Yang tidak bisa saya tunjukkan

- **Bahwa situs ini tidak aman.** Saya tidak menguji apa pun.
- **Bahwa hipotesis mana pun benar.** Semuanya diserahkan kepada pemilik untuk diperiksa.
- **Bahwa Google atau Google Singapore punya peran pada situs ini.** Saya tidak punya bukti.
- **Peran profesional pemilik.** Itu berasal dari tangkapan layar dan belum diverifikasi.

## Hak jawab

Graciella Valeska Liander dan Google Singapore dipersilakan mengirim tanggapan, koreksi, atau konteks. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian saya sendiri, bukan nasihat hukum atau audit keamanan.*
 #GraciellaValeskaLiander #GoogleSingapore #TinjauanTeknologi #HakJawab
