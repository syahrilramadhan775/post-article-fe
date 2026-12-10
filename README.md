# Post Article Frontend

Frontend untuk microservice `ArticleService` yang diberikan. Implementasi mengikuti kebutuhan pada PDF dan kontrak HTTP dari source microservice tanpa mengubah source ZIP backend.

## Fitur yang diimplementasikan

- **All Posts**: tab Published, Drafts, dan Trashed; tabel judul, kategori, tanggal perubahan, dan aksi edit/trash.
- **Edit Article**: mengambil detail artikel, mengubah title/content/category, lalu menyimpan melalui tombol Publish atau Draft.
- **Add New**: form title, content, dan category dengan aksi Publish atau Draft.
- **Preview**: menampilkan artikel berstatus `publish` sebagai halaman jurnal/blog dengan pagination.
- Pencarian judul/kategori, indikator jumlah artikel, state loading/error/empty, konfirmasi sebelum memindahkan atau menghapus artikel.
- Dashboard responsif dengan sidebar putih, kartu ringkasan, dan aksen biru navy mengikuti screenshot referensi; detail editor dan Preview memakai palet navy yang sama.

## Backend API yang digunakan

Frontend memakai kontrak berikut dari `ArticleService`:

| Method | Path | Penggunaan |
|---|---|---|
| GET | `/api/articles?limit=100&offset=0` | Mengambil daftar artikel dan pagination |
| GET | `/api/articles/{id}` | Detail untuk halaman edit |
| POST | `/api/articles` | Membuat artikel |
| PUT | `/api/articles/{id}` | Mengubah seluruh field artikel |
| PATCH | `/api/articles/{id}/status` | Mengubah status saja |
| DELETE | `/api/articles/{id}` | Menghapus artikel secara permanen |

Payload create/update:

```json
{
  "title": "A Meaningful Article Title With Enough Characters",
  "content": "Article content with at least two hundred characters...",
  "category": "Engineering",
  "status": "publish"
}
```

Status yang dikirim ke backend harus persis `publish`, `draft`, atau `thrash`. Label UI untuk status terakhir ditampilkan sebagai **Trashed**, tetapi nilai API tetap `thrash` sesuai domain backend.

### Catatan filter dan pagination

Endpoint list backend belum menyediakan filter status. Agar tiga tab dan Preview menampilkan data yang tepat, application service mengambil seluruh halaman secara bertahap (maksimal 100 record per request), kemudian frontend memfilter status. Pagination Preview diterapkan pada koleksi artikel yang sudah difilter ke status `publish`.

### Catatan trash

- Di tab Published/Drafts, ikon trash memanggil `PATCH /api/articles/{id}/status` dengan `{ "status": "thrash" }`.
- Di tab Trashed, ikon trash berarti **hapus permanen** dan memanggil `DELETE`. Aksi ini memakai konfirmasi karena backend melakukan hard delete dan tidak menyediakan restore dari record yang sudah dihapus.
- Artikel di tab Trashed masih bisa dibuka lewat Edit, lalu dipulihkan dengan memilih Publish atau Save draft.

## Jalankan lokal (tanpa Docker)

Persyaratan: Node.js 20+ dan npm.

1. Masuk ke direktori frontend.
2. Salin file environment:

   ```bash
   cp .env.example .env
   ```

3. Ubah `API_PROXY_TARGET` sesuai alamat backend. Contoh:

   ```env
   API_PROXY_TARGET=http://localhost:8080
   ```

4. Install dependency dan jalankan:

   ```bash
   npm install
   npm run dev
   ```

5. Buka `http://localhost:5173`.

Vite mem-proxy request `/api` dan `/health` ke `API_PROXY_TARGET`. Browser mengakses origin frontend yang sama, sehingga konfigurasi development tidak membutuhkan CORS pada backend.

Untuk production build lokal:

```bash
npm run build
npm run preview
```

## Jalankan dengan Docker

Build image:

```bash
docker build -t article-frontend .
```

Jalankan dengan backend yang berjalan di host machine:

```bash
docker run --rm -p 3000:8080 \
  -e API_UPSTREAM=http://host.docker.internal:8080 \
  --add-host=host.docker.internal:host-gateway \
  --name article-frontend \
  article-frontend
```

Buka `http://localhost:3000`.

### Menggunakan Docker Compose

Buat `.env` di root frontend (jangan commit file ini), lalu isi konfigurasi runtime:

```env
FRONTEND_PORT=3000
API_UPSTREAM=http://host.docker.internal:8080
```

Jalankan:

```bash
docker compose up --build -d
```

Untuk melihat log:

```bash
docker compose logs -f article-frontend
```

Untuk menghentikan container:

```bash
docker compose down
```

Jika backend juga berada di Docker network yang sama, ganti `API_UPSTREAM` dengan hostname service backend, misalnya `http://article-service:8080`, dan pastikan kedua container terhubung ke network tersebut.

## Environment variables

| Variable | Digunakan saat | Default | Keterangan |
|---|---|---|---|
| `API_PROXY_TARGET` | Local Vite dev server | `http://localhost:8080` | Root URL backend untuk proxy development |
| `API_UPSTREAM` | Container runtime | `http://host.docker.internal:8080` | Root URL backend yang diproxy oleh Nginx |
| `FRONTEND_PORT` | Docker Compose | `3000` | Port host untuk membuka frontend |

Environment backend **tidak dimasukkan ke Dockerfile**. `API_UPSTREAM` dibaca saat container dijalankan dan konfigurasi Nginx dihasilkan oleh entrypoint. Ganti alamat backend tanpa rebuild image.

## Struktur proyek

```text
article-frontend/
├── docker/
│   ├── default.conf.template
│   └── entrypoint.sh
├── public/
├── src/
│   ├── app/
│   │   ├── app.tsx
│   │   ├── dependencies.ts
│   │   └── services-context.tsx
│   ├── core/
│   │   └── http/
│   │       └── http-client.ts
│   └── features/
│       └── articles/
│           ├── domain/
│           ├── data/
│           ├── application/
│           └── presentation/
├── Dockerfile
├── docker-compose.yml
├── index.html
├── package.json
└── vite.config.ts
```

## Layered architecture & dependency injection

- `domain`: model/DTO dan status article.
- `data`: adapter HTTP yang menerjemahkan operasi domain menjadi endpoint backend.
- `application`: use case orchestration seperti mengambil seluruh halaman artikel.
- `presentation`: halaman, form, tabel, dan komponen UI.
- `app/dependencies.ts`: composition root yang membangun `FetchHttpClient` → `ArticleHttpApi` → `ArticleService`.
- `services-context.tsx`: menyediakan service melalui React Context sehingga halaman tidak membuat dependency API sendiri.

Nama file memakai `kebab-case`, tipe/DTO memakai `CamelCase`, fungsi memakai `camelCase`, dan nama variable menggunakan awalan huruf besar sesuai konvensi yang diminta.
