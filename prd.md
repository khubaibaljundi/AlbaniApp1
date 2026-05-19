# PRD — Project Requirements Document (AlbaniApp)

## 1. Overview
**AlbaniApp** adalah aplikasi berbasis peranti bergerak (mobile) yang dirancang khusus untuk memenuhi kebutuhan administrasi dan pemantauan progres pendidikan di lingkungan pesantren. Masalah utama yang ingin diselesaikan adalah kurangnya transparansi dan lambatnya alur informasi antara pihak pesantren (guru/pengurus) dengan wali santri terkait perkembangan hafalan, absensi kelas, kedisiplinan (poin pelanggaran/penghargaan), serta perizinan santri. 

Melalui aplikasi ini, ketiga entitas utama (Admin, Guru, dan Wali Santri) disatukan dalam satu platform terpusat. Guru dapat menginput data secara *real-time* atau *semi-offline*, sementara wali santri dapat memantau perkembangan anak mereka dengan mudah melalui *dashboard* interaktif langsung dari perangkat genggam mereka. Sistem dibangun dengan arsitektur yang mengutamakan keandalan data (*data integrity*) agar pengguna non-IT dapat mempercayai alur informasi yang tersaji.

## 2. Requirements
- **Platform:** Aplikasi Mobile (Android dan iOS).
- **Akses & Login:** Menggunakan Nama, Email, dan ID Pengguna (berupa kombinasi huruf, angka, dan simbol) yang digenerate oleh Admin.
- **Kondisi Jaringan (Semi Offline):** Aplikasi harus bisa membuka data yang sudah pernah dimuat ulang saat tidak ada internet, serta dapat menyimpan *draft* input data (oleh Guru) secara lokal yang otomatis akan terkirim saat internet kembali terhubung. Mekanisme ini harus menjamin tidak ada data yang hilang (*data loss*).
- **Impor & Ekspor Data:** Sistem harus mendukung pemasukan data massal (Impor) melalui format Excel/CSV sesuai template, serta pengambilan (Ekspor) data menjadi format PDF, Excel, CSV, dan Gambar.
- **Navigasi Utama:** Terdiri dari 3 menu utama (Beranda, Informasi, Pengaturan).
- **Desain & UI:** Mengadopsi *Modern Cards Design*. Tampilan berbasis kartu (card) dengan sistem grid yang rapi, bersih, dan mudah dibaca. Setiap kategori data (khususnya perizinan dan poin) memiliki identitas warna yang konsisten untuk memudahkan pengenalan visual secara cepat.

## 3. Core Features
Fitur akan terbagi berdasarkan hak akses (*Role-Based Access*) saat pengguna berada di halaman navigasi **Beranda**:

**A. Fitur Admin (Super-User)**
- **Dashboard Statistik:** Tampilan grafis berbasis kartu (*Card-based*) untuk memantau statistik pengguna (jumlah santri, guru, wali) dan data master (kehadiran global, tren pelanggaran) secara real-time.
- **Manajemen Data Massal (Bulk Management):** Unggah data master (Santri, Guru, Akun) menggunakan template Excel/CSV. Sistem melakukan validasi otomatis sebelum penyimpanan untuk mempercepat input awal.
- **Manajemen Relasi & Penempatan:** Atur anggota kelas dan asrama secara kolektif melalui fitur *multi-select* atau *drag-and-drop*. Tautkan Guru Wali Kelas/Musyrif ke kelompok tertentu secara efisien.
- **Master Jadwal:** Buat jadwal pelajaran/halaqah mingguan terpusat. Jadwal ini terintegrasi otomatis sebagai referensi saat Guru mengisi absensi/progress sehingga tidak perlu input ulang setiap hari.
- **Duplikasi Tahun Ajaran:** Salin struktur kelas, asrama, dan jadwal dari tahun ajaran sebelumnya untuk mempercepat setup tahun baru tanpa perlu konfigurasi dari nol.
- **Manajemen Kategori Perizinan:** Admin dapat menambah, mengedit, atau menghapus kategori izin (contoh: Paket, Sakit, Kunjungan, Keluar, Menginap) serta menentukan kode warna spesifik untuk setiap kategori agar konsisten di seluruh aplikasi.
- **Manajemen Konfigurasi Poin & Bobot:** 
    - Admin dapat mendefinisikan jenis-jenis poin (Penghargaan [+] dan Pelanggaran [-]).
    - Admin menetapkan bobot nilai untuk setiap jenis tindakan (contoh: Terlambat = -5, Prestasi = +10).
    - Admin menetapkan ambang batas (*threshold*) untuk "Pelanggaran Berat" (default: bobot < -49, misalnya -50 atau -100) yang tidak dapat dihapus oleh poin penghargaan.
- **Akses Cepat (FAB):** Tersedia tombol melayang (*Floating Action Button*) dengan ikon "+" untuk akses cepat input data master (Tambah User, Tambah Informasi, Konfigurasi Poin, dll) tanpa perlu navigating menu mendalam.
- **Manajemen Akses Aplikasi:** Menentukan menu apa yang bisa diinput oleh masing-masing Guru.
- **Pembuatan dan Manajemen ID/Akun:** Bagi seluruh pengguna (Manual & Bulk).
- **Manajemen Kolom Informasi:** Mengunggah artikel, jadwal, pengumuman dan mengatur visibilitasnya (siapa saja yang bisa melihat: semua wali, wali kelas tertentu, dll).
- **Akses Penuh:** Hak memodifikasi ke semua data/fungsi aplikasi.

**B. Fitur Guru (Data Inputter)**
- **Dashboard Aktivitas:** Tampilan grafis berbasis kartu (*Card-based*) ringkasan aktivitas kelas/halaqah (grafik kehadiran kelas, progres hafalan rata-rata santri binaan) untuk memantau kinerja mengajar.
- **Akses Cepat (FAB):** Tersedia tombol melayang (*Floating Action Button*) dengan ikon "+" sebagai gerbang utama untuk memilih opsi input (Presensi, Halaqah, Poin, atau Izin) secara cepat dari halaman Beranda.
- **Halaqah:** Menginput perkembangan hafalan per pekan. (Mendukung pembuatan/pengeditan kategori selain *Al-Qur'an, Hadis, Mutun, Mufradat*).
- **Kelas:** Mengisi presensi harian berisi tanggal, jam pelajaran, mata pelajaran, materi, catatan, dan mencentang status absensi santri (Hadir, Izin, Sakit, Alpa). Data jadwal menarik dari *Master Jadwal*.
- **Poin Kedisiplinan:** 
    - Menginput penghargaan atau pelanggaran santri berdasarkan jenis yang sudah dikonfigurasi Admin.
    - Sistem otomatis mengisi bobot poin sesuai jenis tindakan yang dipilih.
    - **Validasi Pelanggaran Berat:** Jika Guru menginput pelanggaran dengan bobot di bawah threshold (misal < -49), sistem akan memberikan tanda khusus bahwa poin ini bersifat permanen (tidak bisa di-offset).
    - Detail input: waktu, jenis, besaran poin, tindak lanjut, dan catatan.
- **Perizinan Pribadi:** Menginput catatan izin tambahan khusus santri. 
    - **UI Kategori Warna:** Saat input izin, Guru memilih kategori melalui tombol berwarna yang berbeda (misal: Sakit = Merah, Izin Keluar = Kuning, Menginap = Biru, dll).
    - **Kategori Dinamis:** Pilihan kategori ini mengikuti konfigurasi yang diatur Admin, sehingga bisa bertambah atau berubah sesuai kebutuhan pesantren.

**C. Fitur Wali Santri (Data Viewer)**
- **Identitas:** Melihat profil lengkap santri (nama, kelas, TTL, alamat) dalam tampilan kartu profil yang rapi.
- **Dashboard Poin:** 
    - **Poin Akumulatif:** Menampilkan total poin bersih saat ini (Total Penghargaan - Total Pelanggaran Ringan).
    - **Pelanggaran Berat (Non-Offsettable):** Menampilkan daftar khusus pelanggaran yang memiliki bobot di bawah threshold (misal < -49) yang tidak dapat dihapus oleh poin penghargaan._status ini tetap tercatat permanen meski total poin naik.
    - Histori pelanggaran/penghargaan dalam bentuk grafik atau kartu riwayat.
- **Dashboard Halaqah:** Melihat nama guru pengampu, rincian hafalan secara berkala tiap pekannya, dan total capaian hafalan.
- **Catatan Absensi & Perizinan:** Memantau riwayat ketidakhadiran kelas, dan histori izin spesifik. 
    - **Indikator Visual:** Status izin ditampilkan dengan label berwarna sesuai kategorinya (sama seperti yang dilihat Guru) agar wali santri mudah mengenali jenis izin sekilas.

## 4. User Flow
1. **Buka Aplikasi & Login:** Pengguna memasukkan Nama, Email, dan ID Pengguna unik.
2. **Pengecekan Peran (Otomatis):** Sistem mendeteksi `Role` dari ID tersebut.
3. **Mendarat di Beranda:**
   - *Jika Wali Santri:* Disajikan tampilan grafis berbasis kartu (Halaqah, Poin, Absensi) yang informatif dan bersih. Poin ditampilkan dengan pemisah antara poin bersih dan catatan pelanggaran berat.
   - *Jika Guru:* Disajikan **dashboard grafis ringkasan aktivitas** serta antarmuka form/tabel. Tersedia **tombol "+" (Floating Action Button)** untuk memulai proses penginputan data (Presensi, Halaqah, Poin, Izin).
   - *Jika Admin:* Disajikan **dashboard statistik pengguna dan data master** serta panel kendali penuh. Tersedia **tombol "+" (Floating Action Button)** untuk memulai proses penginputan data master (User, Informasi, Kategori Izin, Konfigurasi Poin, dll).
4. **Input Poin Kedisiplinan (Guru):**
   - Guru menekan tombol "+" -> Pilih "Poin".
   - Pilih Santri -> Pilih Jenis Poin (dari Master Konfigurasi) -> Sistem mengisi bobot otomatis.
   - Jika pelanggaran berat (bobots < -49), sistem memberi label "Pelanggaran Berat".
   - Simpan. Jika offline, data disimpan lokal dengan antrian_sync.
5. **Input Perizinan (Guru):**
   - Guru menekan tombol "+" -> Pilih "Izin".
   - Pilih Santri -> Pilih Kategori Izin (Tombol berwarna) -> Isi Keterangan -> Simpan.
   - Jika offline, data disimpan lokal dengan antrian_sync.
6. **Membaca Informasi:** Pengguna menekan tab "Informasi" pada *NavBar* untuk membaca pengumuman dari Admin.
7. **Impor/Ekspor Data:** Saat butuh laporan atau input massal, Admin dapat melakukan Impor (Excel/CSV) atau Ekspor (PDF/Excel) pada tabel yang sedang dibuka.
8. **Pengaturan:** Akses ganti kata sandi, preferensi notifikasi opsional, atau melakukan `Log out`.

## 5. Architecture
Untuk memastikan keandalan data (*data reliability*) terutama bagi pengguna non-IT, aplikasi menggunakan arsitektur **Offline-First** yang diperkuat dengan manajemen state modern. Data selalu disimpan secara lokal terlebih dahulu sebelum dikirim ke server, sehingga tidak ada data yang hilang meskipun koneksi internet terputus tiba-tiba.

**Mekanisme Sinkronisasi Handal:**
1.  **Local-First Storage:** Setiap input data (oleh Guru) langsung disimpan ke database lokal di HP. Pengguna langsung melihat konfirmasi "Tersimpan".
2.  **Background Sync Queue:** Aplikasi memiliki antrean otomatis. Jika internet tersedia, antrean data lokal akan dikirim ke server satu per satu secara diam-diam (*background*).
3.  **Conflict Resolution:** Jika ada perbedaan data, sistem akan memprioritaskan data terbaru dengan waktu input paling akhir untuk mencegah overwrite yang salah.
4.  **State Management:** Menggunakan teknologi caching pintar yang memastikan tampilan aplikasi selalu responsif tanpa menunggu loading berulang dari server.

```mermaid
sequenceDiagram
    participant User as Pengguna (Aplikasi Mobile)
    participant LocalCache as Local Cache & DB (SQLite)
    participant SyncManager as Sync Engine (TanStack Query)
    participant API as Backend Server
    participant DB as Cloud Database

    User->>LocalCache: Buka aplikasi, minta data dashboard
    LocalCache-->>User: Tampilkan data terakhir tersimpan (Instant)
    
    SyncManager->>API: Cek koneksi & minta pembaruan (Background)
    API->>DB: Query Data
    DB-->>API: Kembalikan Data
    API-->>SyncManager: Terima Data Baru
    SyncManager->>LocalCache: Update Cache Lokal
    LocalCache-->>User: Refresh tampilan halus (Data terkini)
    
    User->>LocalCache: Guru Input Izin/Poin (Offline/Online)
    LocalCache-->>User: Konfirmasi "Tersimpan Lokal"
    
    SyncManager->>API: Detect Internet: Kirim Antrean Lokal
    API->>DB: Tulis/Update Data
    DB-->>API: Status Sukses
    API-->>SyncManager: Konfirmasi Sync
    SyncManager->>LocalCache: Hapus Antrean Terkirim
    LocalCache-->>User: Indikator "Tersinkronisasi"
```

## 6. Database Schema
Untuk memfasilitasi kebutuhan aplikasi di atas, berikut adalah rancangan tingkat tinggi pangkalan data (Database Schema) yang saling berelasi. Kolom Halaqah dibuat dinamis (*kategori dan nilai*). Ditambahkan tabel untuk mendukung **Master Jadwal**, **Tahun Ajaran**, **Kategori Perizinan Dinamis**, dan **Konfigurasi Poin**.

*   **Users** (Menyimpan data otentikasi semua aktor)
*   **Santri** (Data anak didik pusat)
*   **HalaqahProgress** (Histori hafalan)
*   **KehadiranKelas** (Data absen absensi pendidikan formal)
*   **MasterJenisPoin** (Konfigurasi jenis poin dan bobot yang diatur Admin)
*   **PoinDisiplin** (Data pelanggaran/penghargaan dengan flag pelanggaran berat)
*   **Perizinan** (Data izin harian/asrama)
*   **KategoriPerizinan** (Master data untuk jenis izin & warna)
*   **Informasi** (Papan pengumuman)
*   **TahunAjaran** (Manajemen periode akademik)
*   **JadwalMaster** (Referensi jadwal terpusat)

```mermaid
erDiagram
    USERS ||--o{ SANTRI : "wali dari"
    USERS ||--o{ KEHADIRAN_KELAS : "dicatat oleh (Guru)"
    USERS ||--o{ POIN_DISIPLIN : "input oleh (Guru)"
    USERS {
        string id PK "Generated by Admin"
        string nama
        string email
        string role "Admin, Guru, Wali"
        boolean active
    }
    
    SANTRI ||--o{ HALAQAH_PROGRESS : "memiliki histori"
    SANTRI ||--o{ KEHADIRAN_KELAS : "diabsen pada"
    SANTRI ||--o{ POIN_DISIPLIN : "menerima"
    SANTRI ||--o{ PERIZINAN : "mengajukan"
    SANTRI {
        int id PK
        string nama
        string kelas
        string tempat_lahir
        date tanggal_lahir
        string alamat
        string id_wali_santri FK
        int id_tahun_ajaran FK
    }

    HALAQAH_PROGRESS {
        int id PK
        int id_santri FK
        string id_guru_fk "Guru Pengampu"
        int pekan_ke
        string kategori "Al-Qur'an/Hadis/Mutun/Lainnya"
        string nilai_capaian "Contoh: Juz 30 / Hadis Arbain 1-10"
        date tanggal_input
    }

    KEHADIRAN_KELAS {
        int id PK
        int id_santri FK
        string id_guru_fk
        date tanggal
        int jam_pelajaran "1,2,3,4"
        string nama_mapel
        string materi
        string status_kehadiran "Hadir/Izin/Sakit/Alpa"
        string catatan_opsional
        int id_jadwal_master_fk "Referensi Jadwal"
    }

    MASTER_JENIS_POIN {
        int id PK
        string nama "Terlambat, Prestasi, dll"
        string jenis "Penghargaan/Pelanggaran"
        int bobot_default "+10, -5, -50, dll"
        boolean is_active
        string keterangan
    }

    POIN_DISIPLIN {
        int id PK
        int id_santri FK
        string id_guru_fk
        int id_master_jenis_poin_fk "Relasi ke Konfigurasi"
        timestamp waktu
        string jenis "Pelanggaran/Penghargaan"
        int besar_poin "Nilai aktual saat input"
        boolean is_critical_violation "True jika bobot < -49 (Non-offsettable)"
        string tindakan
        string keterangan
    }

    KATEGORI_PERIZINAN {
        int id PK
        string nama "Paket, Sakit, Keluar, dll"
        string kode_warna "#FF0000, dll"
        boolean aktif
    }

    PERIZINAN {
        int id PK
        int id_santri FK
        int id_kategori_fk FK "Relasi ke Kategori Dinamis"
        string id_guru_fk
        timestamp waktu_mulai
        timestamp waktu_selesai
        string catatan
    }

    INFORMASI {
        int id PK
        string id_admin_fk
        string judul
        text konten_artikel
        string tipe "Artikel/Pengumuman/Jadwal"
        string target_audiens "Semua, Guru, Wali"
        timestamp tanggal_upload
    }

    TAHUN_AJARAN {
        int id PK
        string nama "2023/2024"
        date tanggal_mulai
        date tanggal_selesai
        boolean aktif
    }

    JADWAL_MASTER {
        int id PK
        int id_tahun_ajaran_fk
        string hari "Senin/Selasa/dst"
        int jam_ke
        string nama_mapel
        string id_guru_fk
        string kelas_target
    }
```

## 7. Tech Stack
Untuk memenuhi kebutuhan **Aplikasi Mobile (Android & iOS)** sekaligus mematuhi *style* pengembangan modern serta menjamin keandalan data (*reliability*), berikut rekomendasi *tech stack*-nya:

*   **Frontend (Mobile App):** React Native dengan *framework* **Expo**. (Mengizinkan satu basis kode untuk Android & iOS dengan ekosistem JavaScript/React yang sejalan dengan ekosistem Next.js).
*   **State Management & Sync:** **TanStack Query (React Query)**. Digunakan khusus untuk mengelola caching data, sinkronisasi latar belakang (*background sync*), dan status loading. Ini memastikan aplikasi terasa cepat dan data tetap aman meskipun koneksi tidak stabil.
*   **Styling (Frontend):** NativeWind (mengimplementasikan konsep **Tailwind CSS** untuk React Native demi antarmuka pengguna yang cepat, rapi, dan mendukung *Modern Cards Design*).
*   **Penyimpanan Lokal (Offline Support):** **SQLite** (menggunakan library `expo-sqlite` untuk menyimpan data secara lokal saat *handphone* tidak ada jaringan internet).
*   **Backend & API Framework:** **Next.js API Routes** atau Express.js Node (Digunakan murni sebagai jembatan *backend* penyedia REST API).
*   **Database ORM:** **Drizzle ORM** (Bekerja sangat baik dan cepat dengan TypeScript/Javascript).
*   **Database Cloud (Utama):** **PostgreSQL** (Dikelola dengan Drizzle ORM; jauh lebih tangguh untuk banyak pengguna simultan dibanding SQLite pada *server-side*).
*   **Impor & Ekspor Data:** *Library* NodeJS/React Native seperti `xlsx` (SheetJS) untuk memproses berkas Excel/CSV (Impor & Ekspor), dan `react-native-html-to-pdf` untuk PDF.