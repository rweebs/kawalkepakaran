---
title: "Fishymeter.ai: Konten dengan Akurasi 0 Tetap Bisa Bernilai 75 dan Dapat \"Fresh Catch\", Penjelasan Rumusnya"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["purnaresa-yuliartanto","fishymeter-ai"]
trimmed: false
draft: false
---
![Ilustrasi header: diagram batang skor di mana akurasi 0 tetap mencapai 75 dan label Fresh Catch](/img/arsip-fishymeter-ai-rumus-fresh-catch-fakta-salah-tetap-bisa-bernilai-75-purnaresa-yuliartanto-header.webp)

*Uraian rumus penilaian Fishymeter.ai yang dipublikasikan, dibuat oleh Purnaresa Yuliartanto, hanya dengan aritmetika atas angka publik. Tulisan ini menunjukkan bagaimana karya yang dinilai salah total tetap bisa mendapat label bagus, dan apa perbaikannya.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Pengungkapan

Saya sedang bersengketa dengan pihak-pihak yang terkait AWS Indonesia, terdokumentasi di tempat lain di situs ini, dan saya bukan penulis yang netral. Timbang tulisan ini dengan memperhitungkan hal itu. Semua yang disebut di sini dianggap bertindak dengan iktikad baik, dan membangun produk seorang diri lalu membuka metodologinya ke publik pantas dihargai.

## Rumus yang dipublikasikan

Dokumen Methodology v1.1 di Fishymeter.ai menyatakan skor keseluruhan sebagai jumlah berbobot, dibulatkan ke kelipatan 5 terdekat:

**overall = 0,25 akurasi + 0,20 atribusi + 0,15 konsistensi + 0,15 bias + 0,15 transparansi + 0,10 orisinalitas**

Label: 90-100 adalah A "Rare Catch", 75-89 adalah B "Fresh Catch", 60-74 adalah C "Yesterday's Catch", 40-59 adalah D "Dead Fish", 0-39 adalah F "Rotten Fish".

Methodology juga menyatakan bahwa bila fakta salah, dimensi lain tidak menyelamatkan karya itu, dan bahwa nilai A butuh akurasi dan atribusi yang kuat.

## Hasil aritmetikanya

Ambil karya yang kelima dimensi lainnya bernilai 100.

| Akurasi | Skor akhir | Label |
|---|---|---|
| 100 | 100 | A, Rare Catch |
| 60 ("Mixed") | 90 | A, Rare Catch |
| 40 | 85 | B, Fresh Catch |
| **0** | **75** | **B, Fresh Catch** |
| 0, dan atribusi juga 0 | 55 | D, Dead Fish |

![Diagram batang rumus: akurasi 0 tetap menghasilkan 75, yaitu Fresh Catch](/img/arsip-fishymeter-ai-03-formula-gaming-id.webp)

Bobotnya berjumlah sedemikian rupa sehingga lima dimensi lain bernilai 75 poin. Akurasi bernilai paling banyak 25. Jadi karya yang dinilai salah seluruhnya sudah mulai dari 75, yang sudah berupa B.

Saya juga menghitung ulang satu catch publik nyata dari dimensi yang ditampilkan (75, 75, 90, 60, 90, 70). Hasilnya 76,75, dibulatkan ke 75, sama dengan skor yang tampil. Rumus diterapkan persis seperti yang dipublikasikan, itulah sebabnya hasil di atas dapat diandalkan.

## Mengapa ini penting

Rumus ini bertentangan dengan dua klaim yang dibuat Methodology tentang dirinya sendiri. Tidak ada aturan veto dan tidak ada batas atas label ketika akurasi rendah. Pembaca melihat "Fresh Catch" dan nilai huruf, bukan dimensi yang bernilai nol.

## Apakah ini realistis?

Ia membutuhkan dimensi lain yang tinggi untuk konten yang salah. Itu bisa terjadi: tulisan yang rapi, bersumber, bertanda tangan, dan terdengar jujur tetap bisa keliru secara fakta, dan Methodology menyebut transparansi dan atribusi dikreditkan sendiri-sendiri. Saya tidak menemukan atau menguji kasus seperti itu. Ini sifat rumus, bukan tuduhan terhadap karya nyata mana pun.

## Apa yang memperbaikinya

1. **Gating.** Bila akurasi di bawah 60, batasi label maksimum di D.
2. **Agregasi minimum atau geometrik.** Biarkan dimensi terlemah menarik skor turun, bukan dirata-ratakan.
3. **Tampilkan dimensi terlemah di samping label,** agar pembaca tidak melewatkannya.

Perbaikan seperti ini murah, dan pemiliknya bisa menerapkannya tanpa mengubah gagasan produk.

## Yang tidak bisa saya tunjukkan

- **Bahwa karya nyata mana pun salah dinilai** karena hal ini. Saya menunjukkan rumusnya, bukan korban.
- **Bahwa pemiliknya tidak tahu.** Methodology bersifat publik dan jujur soal batas lainnya.
- **Bahwa AWS Indonesia terkait dengan rumus ini.** Saya tidak punya bukti itu.

## Hak jawab

Purnaresa Yuliartanto dan AWS Indonesia dipersilakan mengirim tanggapan, koreksi, atau konteks. Saya akan menerbitkannya utuh di samping tulisan ini dan mengoreksi apa pun yang terbukti keliru. Hubungi saya lewat .

*Ini penilaian pribadi saya, bukan nasihat hukum atau audit keamanan.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #PenilaianAI #HakJawab
