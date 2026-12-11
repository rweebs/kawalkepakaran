---
title: "Abhi Fabhian, AWS: Cara Memperbaiki Kredensial Database yang Tertanam di Kode Node.js, mssql, dan Amazon RDS"
archivedAt: 2026-12-11
lang: "id"
kind: "catatan"
status: "tidak-diketahui"
parties: ["amazon-web-services","abhi-fabhian"]
trimmed: false
draft: false
---
![Ilustrasi header: berkas kode yang membaca rahasianya dari vault, bukan dari kode sumber](/img/arsip-abhi-fabhian-aws-secrets-manager-cara-memperbaiki-kredensial-database-tertanam-nodejs-mssql-rds-header.webp)

*Bagian dari rangkaian saya tentang rahasia yang tertanam di repositori publik. [Catatan utama](/kasus/artikel/abhi-fabhian-bytedance-kredensial-database-tertanam-di-kode-github-publik-yang-terlihat-dan-tidak) menyebut masalahnya. Tulisan ini jawabannya: bagaimana seorang Solutions Architect memperbaikinya dalam sekitar dua puluh baris, memakai layanan AWS sendiri. Semua nilai di bawah ini rekaan.*

**RAHMAT WIBOWO | 28 NOVEMBER 2026**

---

## Polanya

Catatan itu menggambarkan berkas Node.js yang terhubung ke Microsoft SQL Server di Amazon RDS dengan login yang ditulis di kode sumber, dan enkripsi driver dimatikan. Garis besarnya:

```js
// pola dalam catatan, dengan nilai rekaan
const config = {
  user: 'app_user',
  password: 'example-only',      // tertulis di berkas
  server: 'db.example.internal',
  options: { encrypt: false },   // tanpa enkripsi transportasi
};
```

Siapa pun yang dapat membaca berkas itu dapat memakai loginnya. Itu berarti semua orang, bila repositorinya publik.

## Langkah 1: rotasi dulu

Sebelum mengubah kode, ganti kata sandi database. Rahasia yang pernah ter-commit harus dianggap sudah diketahui, karena riwayat, fork, dan klon menyimpannya. Menulis ulang riwayat itu opsional. Rotasi tidak.

## Langkah 2: simpan rahasia di AWS Secrets Manager

Simpan rahasia berformat JSON berisi `username`, `password`, `host`, `dbname`, dan `port`. Untuk Amazon RDS, Secrets Manager juga dapat **merotasi kata sandi secara otomatis** sesuai jadwal, sehingga tak seorang pun perlu mengetahuinya.

## Langkah 3: baca saat dijalankan

```bash
# kode hanya perlu nama rahasia, yang bukan rahasia
export DB_SECRET_ID=prod/app/db
export AWS_REGION=ap-southeast-1
```

```js
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import sql from 'mssql';

const client = new SecretsManagerClient({ region: process.env.AWS_REGION });

async function getConfig() {
  const out = await client.send(new GetSecretValueCommand({ SecretId: process.env.DB_SECRET_ID }));
  const s = JSON.parse(out.SecretString);      // { username, password, host, dbname, port }
  return {
    user: s.username,
    password: s.password,
    server: s.host,
    database: s.dbname,
    port: Number(s.port),
    options: { encrypt: true, trustServerCertificate: false },
  };
}

const pool = await sql.connect(await getConfig());
```

Kode kini menyimpan sebuah nama, bukan kata sandi. Akses diberikan oleh **IAM role** pada mesin atau fungsinya, sehingga tidak ada access key di berkas juga.

## Langkah 4: perbaiki jaringan dan transportasi

- Nyalakan `encrypt`, dan biarkan pemeriksaan sertifikat aktif.
- Jadikan instans RDS **tidak dapat diakses publik** kecuali ada alasan yang dinyatakan, dan batasi security group pada rentang alamat aplikasinya sendiri.
- Pakai pengguna database dengan hak yang diperlukan aplikasi saja, bukan `admin`.

## Langkah 5: cegah terulang

1. Masukkan `.env` ke `.gitignore` sebelum commit pertama.
2. Aktifkan **push protection** dan **secret scanning** di GitHub.
3. Tambahkan pemindaian pre-commit, misalnya dengan `gitleaks`, agar kesalahan berhenti di mesin pengembang.
4. Bila anggaran kecil, AWS Systems Manager Parameter Store dengan `SecureString` juga bisa dipakai.

## Mengapa ini bagian dari rangkaian

Intinya bukan bahwa perbaikannya cerdas. Intinya bahwa ia kecil dan baku, dan bahwa orang yang pekerjaannya menasihati hal ini diharapkan memakainya, di depan umum maupun pribadi. Itu pandangan tentang praktik profesional. Itu bukan klaim tentang niat siapa pun atau tentang pemberi kerja mana pun.

## Hak jawab dan kebijakan koreksi

Abhi Fabhian dipersilakan mengirim tanggapan, koreksi, atau konteks tambahan. Tanggapan substantif dapat dimuat berdampingan dengan tulisan ini, dengan penyuntingan seperlunya demi privasi, keselamatan, dan relevansi. Bila bukti yang dapat diandalkan menunjukkan bahwa suatu pernyataan faktual di sini keliru, atau bahwa identifikasinya salah, saya akan mengoreksinya segera dan mencatat perubahannya. Permintaan penghapusan data pribadi akan dipertimbangkan dengan itikad baik.

Tulisan ini adalah catatan dan pendapat saya. Ini bukan temuan pengadilan, regulator, atau pemberi kerja mana pun.
 #AbhiFabhian #AWS #SecretsManager #AmazonRDS #NodeJS
