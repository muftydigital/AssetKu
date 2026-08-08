# AssetKu

Aplikasi inventaris barang berbasis **Next.js**, **Redux Toolkit**, **Prisma**, dan **SQLite**.

## Fitur

- Dashboard ringkasan (total aset, nilai, kategori, aset rusak & stok menipis)
- CRUD data aset (kode otomatis `AST-0001`, pencarian, filter kategori/kondisi)
- CRUD kategori (kategori yang masih punya aset tidak bisa dihapus)
- Notifikasi toast & dialog konfirmasi hapus
- Halaman Tentang + video demonstrasi

## Cara menjalankan (lokal)

Prasyarat: **Node.js ≥ 18.18**

```bash
npm install
npm run setup-db
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

> `npm run setup-db` (alias: `npm run setup`) membuat tabel SQLite + mengisi data contoh.  
> `npm run dev` juga otomatis menjalankan `prisma db push` supaya tabel selalu tersedia.

### Build production

```bash
npm run build
npm start
```

Aplikasi production berjalan di port **3002**.

## CodeSandbox

1. Import zip / clone dari GitHub ke [CodeSandbox](https://codesandbox.io).
2. Di terminal sandbox, jalankan:

```bash
npm install
npm run setup-db
npm run dev
```

3. Atau pakai satu perintah: `npm run dev:sandbox` (setup DB + seed + dev di port 3000).

## Struktur penting

| Path | Keterangan |
|------|------------|
| `pages/` | Halaman & API routes |
| `components/` | Komponen UI |
| `store/` | Redux Toolkit |
| `prisma/` | Schema & seed SQLite |
| `styles/` | Tailwind / global CSS |

## Scripts

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | `prisma db push` + development server |
| `npm run setup-db` | Buat tabel + isi data contoh (alias: `setup`) |
| `npm run dev:sandbox` | Setup DB + seed + dev (untuk CodeSandbox) |
| `npm run build` | Build production |
| `npm start` | Jalankan hasil build (port 3002) |

## Keamanan (ringkas)

- Database **SQLite lokal** saja (`DATABASE_URL=file:./dev.db`); file `*.db` di-ignore dari Git.
- Query lewat **Prisma** (terparameter) — tidak ada string SQL mentah dari input user.
- API memvalidasi input (panjang teks, angka, enum kondisi, kategori ada).
- Ukuran body API dibatasi; error internal tidak dibocorkan ke client.
- Header keamanan dasar aktif (`nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- Aplikasi ini **tanpa login** (demo inventaris). Jangan deploy ke publik untuk data sensitif tanpa menambah autentikasi.
