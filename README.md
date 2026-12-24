# TempMail

Email sementara yang cepat dan privat. Alamat langsung siap saat halaman dibuka, tanpa daftar akun. Tampilannya bergaya neo brutalism dan mendukung mode terang serta gelap.

## Fitur

- Alamat email sekali pakai, bisa memakai username sendiri
- Kotak masuk otomatis lewat Server-Sent Events
- Isi email HTML ditampilkan dalam bingkai terisolasi
- Bahasa Indonesia dan English
- REST API dengan API key
- Dasbor pengelola: statistik, daftar API key, dan pencabutan key
- Captcha Cloudflare Turnstile, verifikasi cadangan (proof-of-work), rate limit, serta filter bot dan VPN

## Teknologi

- HTML, CSS, dan JavaScript tanpa framework dan tanpa proses build
- Vercel Serverless Functions (Node.js)
- [Guerrilla Mail](https://www.guerrillamail.com/) sebagai penyedia email
- Upstash Redis / Vercel KV (opsional) untuk penyimpanan permanen

## Struktur proyek

```
api/
  gm.js        perantara ke Guerrilla Mail untuk aplikasi web
  stream.js    live stream email masuk
  v1.js        API publik berkunci
  verify.js    verifikasi captcha
  admin.js     login dan data dasbor
  proxy.js     perantara gambar di dalam email
  _auth.js     token sesi dan proof-of-work
  _shield.js   anti-bot, anti-VPN, rate limit
  _kv.js       penyimpanan Redis
  _stats.js    statistik
index.html     halaman utama
docs.html      dokumentasi API
login.html     halaman pengelola
site.css       seluruh gaya tampilan
theme.js       mode terang/gelap
micro.js       mikrointeraksi dan menu
motion.js      animasi saat digulir
vercel.json    header keamanan dan pengalihan
```

## Deploy ke Vercel

1. Fork atau clone repositori ini.
2. Di [Vercel](https://vercel.com/new), impor repositorinya. Tidak perlu build command.
3. Isi environment variables di bawah.
4. Deploy. Setiap kali env diubah, lakukan **Redeploy**.

## Environment variables

### Wajib untuk produksi

| Nama | Kegunaan |
|---|---|
| `TURNSTILE_SITE_KEY` | Site key Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | Secret key Cloudflare Turnstile |
| `SESSION_SECRET` | String acak panjang untuk menandatangani token sesi |
| `API_SECRET` | String acak panjang untuk menandatangani API key |
| `ADMIN_PASSWORD` | Password halaman `/login` |

> **Penting:** tanpa kunci Turnstile, aplikasi memakai kunci uji Cloudflare yang selalu lolos. Tanpa `SESSION_SECRET` dan `TURNSTILE_SECRET_KEY`, token sesi ditandatangani dengan nilai yang diketahui umum sehingga bisa dipalsukan.

String acak bisa dibuat dengan:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Opsional

| Nama | Kegunaan | Default |
|---|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Simpan statistik dan API key secara permanen (`KV_REST_API_*` juga didukung) | memori sementara |
| `CAPTCHA_FALLBACK` | `0` mematikan verifikasi cadangan | aktif |
| `SHIELD_ENABLED` | `0` mematikan seluruh shield | aktif |
| `BLOCK_VPN` | `0` mematikan blokir VPN/proxy | aktif |
| `PROXYCHECK_KEY` | API key proxycheck.io | kosong |
| `GETIPINTEL_EMAIL` | Alternatif pengecekan IP, dipakai jika `PROXYCHECK_KEY` kosong | kosong |
| `SHIELD_MAX_RISK` | Batas skor risiko proxycheck | `85` |
| `SHIELD_MAX_SCORE` | Batas skor GetIPIntel | `0.99` |
| `SHIELD_FAIL_CLOSED` | `1` memblokir jika cek IP gagal | izinkan |
| `SHIELD_ALLOW_IPS` | IP yang selalu lolos, pisahkan dengan koma | kosong |
| `SHIELD_ALLOW_COUNTRIES` | Negara yang diizinkan, misalnya `ID,MY` | semua |

Tanpa Redis, pencabutan API key tidak bertahan setelah server dimulai ulang. Isi Redis jika API dipakai orang lain.

## Menjalankan di komputer

```bash
npm i -g vercel
vercel dev
```

Simpan env lokal di `.env.local` dan **jangan** commit file tersebut.

## API

Buat API key di halaman `/docs`, lalu kirim lewat header `x-api-key`. Batasnya 60 permintaan per menit per key.

| Permintaan | Parameter | Fungsi |
|---|---|---|
| `GET /api/v1?a=new` | | Alamat baru dan `sid_token` |
| `GET /api/v1?a=set` | `sid`, `user` | Ganti username |
| `GET /api/v1?a=inbox` | `sid`, `seq` | Daftar email |
| `GET /api/v1?a=read` | `sid`, `id` | Isi email |
| `GET /api/v1?a=del` | `sid`, `id` | Hapus email |

```bash
curl -H "x-api-key: tm_..." "https://domain-kamu.vercel.app/api/v1?a=new"
```

## Catatan privasi

Email diproses oleh Guerrilla Mail dan hanya tersimpan sementara. Jangan gunakan untuk akun penting, perbankan, atau data sensitif.
