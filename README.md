# GeoGIS Indonesia - Analisis Spasial Wilayah Bertingkat

Aplikasi WebGIS yang dirancang untuk melakukan visualisasi data spasial wilayah administratif Indonesia secara bertingkat dari level Provinsi hingga tingkat Kelurahan/Desa. Aplikasi ini memanfaatkan basis data spasial untuk menghitung luas area dan menentukan titik tengah (*centroid*) wilayah secara dinamis.

## Tampilan Aplikasi
![Dashboard GeoGIS Indonesia](./public/WEBGIS.png)

## Dataset yang Digunakan
Proyek ini mengandalkan dataset batas wilayah administratif resmi Indonesia yang telah dikonversi ke dalam format spasial PostgreSQL.
*   **Struktur Tabel (`wilayah_indonesia`):**
    *   `id` (varchar/text): Kode BPS unik sebagai *Primary Key* wilayah (Provinsi: 2 digit, Kabupaten: 4 digit, Kecamatan: 6 digit, Kelurahan: 10 digit).
    *   `nama` (varchar/text): Nama resmi wilayah administratif.
    *   `tingkat` (varchar/text): Tingkatan wilayah (`provinsi`, `kabupaten`, `kecamatan`, `kelurahan`).
    *   `parent_id` (varchar/text): ID relasi *self-referencing* ke tingkat di atasnya untuk mendukung *cascading drop-down*.
    *   `longitude` (double precision): Titik koordinat bujur pusat wilayah.
    *   `latitude` (double precision): Titik koordinat lintang pusat wilayah.
    *   `geom` (geometry/geography): Data spasial poligon batas wilayah resmi (berbasis PostGIS).

## Tech Stack
Aplikasi ini dibangun menggunakan kombinasi teknologi modern berskala performa tinggi:
*   **Frontend:** React.js (dijalankan di atas Next.js App Router Client Component) & Tailwind CSS untuk antarmuka yang responsif.
*   **Peta Interaktif:** React Leaflet & Leaflet.js untuk rendering GeoJSON poligon pada peta dasar OpenStreetMap.
*   **Backend:** Next.js Serverless Route Handlers (Node.js environment).
*   **Database Spasial:** PostgreSQL dengan ekstensi **PostGIS** untuk pemrosesan query dan kalkulasi koordinat geografis.
*   **Database Driver:** `pg` (node-postgres) sebagai penghubung koneksi *connection pool* ke database.

## Fitur Utama
*   **Pencarian wilayah yang fleksibel:** Pengguna dapat memilih untuk melihat data cukup sampai tingkat Provinsi saja, Kabupaten saja, Kecamatan saja, hingga mendetail sampai tingkat Kelurahan/Desa.
*   **Perhitungan luas wilayah:** Backend secara dinamis menghitung luas wilayah dalam satuan Kilometer Persegi ($km^2$) menggunakan fungsi matematika bumi `ST_Area(geom::geography)` langsung dari data geometri asli.
*   **Pewarnaan pada area wilayah:** Poligon area wilayah yang muncul di peta akan otomatis berubah warna secara dinamis berdasarkan tingkatannya (misal: Biru untuk Provinsi, Merah untuk Kabupaten, Hijau untuk Kecamatan, dan Jingga untuk Kelurahan).
*   **Auto Fly-to Viewport:** Peta Leaflet secara otomatis akan menggeser kamera dan melakukan *zoom in/out* sesuai dengan batas wilayah (*bounds*) geometri GeoJSON yang sedang dicari.
*   **Pencarian titik tengah area wilayah** PostGIS mencari titik koordinat paling tengah dari wilayah menggunakan `ST_Centroid(geom)` untuk meletakkan *CircleMarker* kustom dan menampilkan teks informasi luas wilayah tepat di tengah poligon secara presisi.

## Cara Menjalankan Proyek di Lokal

### Prasyarat:
*   Node.js (versi 18 ke atas) terinstal.
*   PostgreSQL terinstal dan ekstensi PostGIS sudah diaktifkan (`CREATE EXTENSION postgis;`).
*   Dataset wilayah sudah di-import ke dalam tabel database PostgreSQL Anda.

### Langkah-langkah:

1.  **Clone Repositori:**
    ```bash
    git clone [https://github.com/](https://github.com/)[USERNAME_GITHUB]/[NAMA_REPO].git
    cd [NAMA_REPO]
    ```

2.  **Instalasi Dependencies:**
    ```bash
    npm install
    ```

3.  **Konfigurasi Database:**
    Buka file backend Anda di `app/api/wilayah/route.js` dan `app/api/wilayah/profile/[id]/route.js`. Pastikan konfigurasi `Pool` PostgreSQL sudah sesuai dengan kredensial database lokal Anda:
    ```javascript
    const pool = new Pool({
      user: 'postgres',
      host: 'localhost',
      database: 'nama_database',
      password: 'password_database',
      port: 5432,
    });
    ```

4.  **Jalankan Server Development:**
    ```bash
    npm run dev
    ```

5.  **Akses Aplikasi:**
    Buka browser Anda dan akses tautan **`http://localhost:3000`**.
