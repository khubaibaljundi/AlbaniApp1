// =============================================
// AlbaniApp — Mock Data & Types
// Data demo untuk semua halaman admin
// =============================================

// ====== TYPES ======

export type Role = "admin" | "guru" | "wali";

export interface UserAccount {
  id: string;
  nama: string;
  email: string;
  role: Role;
}

export interface Santri {
  id: string;
  nik: string;
  nama: string;
  kelas: string;
  asrama: string;
  jenisKelamin: "L" | "P";
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  halaqah: string;
  namaWali: string;
  teleponWali: string;
  status: "Aktif" | "Tidak Aktif";
  password?: string;
}

export interface Staf {
  id: string;
  nama: string;
  jabatan: string;
  kategori: string;  // Satu atau lebih kategori, dipisahkan koma. Contoh: "Pengajar", "Pengajar, Keasramaan"
  email: string;
  telepon: string;
  status: "Aktif" | "Tidak Aktif";
  mengajar: string[];
  password?: string;
}

export interface JenisPoin {
  id: number;
  nama: string;
  jenis: "Penghargaan" | "Pelanggaran";
  bobot: number;
  aktif: boolean;
  keterangan: string;
}

export interface KategoriPerizinan {
  id: number;
  nama: string;
  kodeWarna: string;
  aktif: boolean;
}

export interface RiwayatPoin {
  id: number;
  santriId: string;
  santriNama: string;
  santriKelas: string;
  jenis: "Penghargaan" | "Pelanggaran";
  tindakan: string;
  poin: number;
  isCritical: boolean;
  tanggal: string;
  guruId: string;
  guru: string;
  keterangan: string;
}

export interface Perizinan {
  id: number;
  santriId: string;
  santriNama: string;
  santriKelas: string;
  kategori: string;
  kodeWarna: string;
  mulai: string;
  selesai: string;
  catatan: string;
  guruId: string;
  guru: string;
  status: "Aktif" | "Selesai";
}

export interface Informasi {
  id: number;
  judul: string;
  ringkasan: string;
  tipe: "Pengumuman" | "Artikel" | "Jadwal";
  targetAudiens: "Semua" | "Guru" | "Wali";
  tanggal: string;
  penulis: string;
}

export interface JadwalItem {
  id: number;
  hari: string;
  jamKe: number;
  namaMapel: string;
  guruId: string;
  guru: string;
  kelas: string;
}

export interface HalaqahGroup {
  id: number;
  nama: string;
  guruId: string;
  guru: string;
  jenisKelamin: "L" | "P";
  jumlahSantri: number;
}

export interface Asrama {
  id: number;
  nama: string;
  musyrifId: string;
  musyrif: string;
  kapasitas: number;
  jenisKelamin: "L" | "P";
}

export interface Kelas {
  id: number;
  nama: string;          // e.g., "1A", "1B", "2A", "1A-Pi"
  jenjang: string;       // e.g., "SMP", "SMA"
  jenisKelamin: "L" | "P" | "Campuran";
  tingkat: number;       // 1, 2, or 3
}

export interface TargetHafalan {
  id: number;
  jenjang: string;       // e.g., "SMP", "SMA"
  kelas: string;         // e.g., "1A", "2B", "1A-Pi"
  semester: number;      // 1 or 2
  juz: number;           // target juz number (1-30)
  surahIds: number[];    // surah IDs in this target
}

export interface HalaqahTransaction {
  id: number;
  santriId: string;
  tanggal: string;
  jenisSetoran: "Quran" | "Hadis" | "Mutun";
  awalSurah: number;
  awalAyat: number;
  akhirSurah: number;
  akhirAyat: number;
  halaman: number;       // calculated page count
  catatan: string;
}

export interface TahunAjaran {
  id: number;
  nama: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  aktif: boolean;
}

export interface DashboardStats {
  totalSantri: number;
  totalStaf: number;
  totalWali: number;
  santriAktif: number;
  stafAktif: number;
  santriSakit: number;
  prestasiPekan: number;
  pelanggaranPekan: number;
  izinAktif: number;
  antreanSync: number;
  kehadiranHariIni: number;
}

export interface AktivitasTerbaru {
  id: number;
  aksi: string;
  pelaku: string;
  waktu: string;
  tipe: "poin" | "izin" | "absensi" | "halaqah" | "info";
}

// ====== DEMO ACCOUNTS ======

export const demoAccounts: Record<Role, UserAccount> = {
  admin: {
    id: "ADM-001",
    nama: "Ahmad Fadhil",
    email: "admin@albaniapp.id",
    role: "admin",
  },
  guru: {
    id: "GRU-015",
    nama: "Muhammad Khubaib Al Jundi",
    email: "hanif@albaniapp.id",
    role: "guru",
  },
  wali: {
    id: "WLI-042",
    nama: "Budi Santoso",
    email: "budi.s@email.com",
    role: "wali",
  },
};

// Use this to trigger re-renders on the dashboard when mock data is updated
export let stafTrigger = 0;
export const emitStafUpdate = () => { stafTrigger = Date.now(); };

export let santriTrigger = 0;
export const emitSantriUpdate = () => { santriTrigger = Date.now(); };

export let kelasTrigger = 0;
export const emitKelasUpdate = () => { kelasTrigger = Date.now(); };

// ====== DASHBOARD STATS ======

export const dashboardStats: DashboardStats = {
  get totalSantri() { return santriData.length; },
  get totalStaf() { return stafData.length; },
  get totalWali() { return new Set(santriData.map(s => s.namaWali)).size; },
  get santriAktif() { return santriData.filter(h => h.status === "Aktif").length; },
  get stafAktif() { return stafData.filter(h => h.status === "Aktif").length; },
  santriSakit: 18,
  prestasiPekan: 47,
  pelanggaranPekan: 23,
  izinAktif: 12,
  antreanSync: 42,
  kehadiranHariIni: 97.2,
};

// ====== SANTRI ======

// Utility to generate default password: first name + ID + 3 random alphanumeric characters
function generatePassword(name: string, id: string): string {
  const firstName = name.split(' ')[0];
  const rand = Math.random().toString(36).substring(2, 5); // 3 chars
  return `${firstName}${id}${rand}`;
}



// Raw santri data without passwords
const rawSantriData: Santri[] = [
  { id: "SN-001", nik: "3201014704966540", nama: "Alip Patriadi", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Budi Santoso", teleponWali: "081303048692", status: "Aktif" },
  { id: "SN-002", nik: "3201015827472485", nama: "Amilia Shabirina", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Haris Munandar", teleponWali: "081715143012", status: "Aktif" },
  { id: "SN-003", nik: "3201019076977872", nama: "Ashy Shifa Nabila Putri", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Dian Permata", teleponWali: "081217602586", status: "Aktif" },
  { id: "SN-004", nik: "3201017707794712", nama: "Aulia Zahira", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Rini Lestari", teleponWali: "081959232742", status: "Aktif" },
  { id: "SN-005", nik: "3201012965666987", nama: "Fatimah Azzahra", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Ahmad Kurniawan", teleponWali: "081132832989", status: "Aktif" },
  { id: "SN-006", nik: "3201011303896969", nama: "Hafizzah", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Fadlan Hakim", teleponWali: "081627277429", status: "Aktif" },
  { id: "SN-007", nik: "3201013421040695", nama: "Meysah Nafiza Ayu", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Budi Santoso", teleponWali: "081931105306", status: "Aktif" },
  { id: "SN-008", nik: "3201011084203451", nama: "Salsabila Azka Annisa", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Haris Munandar", teleponWali: "081026409897", status: "Aktif" },
  { id: "SN-009", nik: "3201016814105273", nama: "Andista Haykal Fernando", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Dian Permata", teleponWali: "081466193631", status: "Aktif" },
  { id: "SN-010", nik: "3201013409648180", nama: "Dani", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Rini Lestari", teleponWali: "081236079609", status: "Aktif" },
  { id: "SN-011", nik: "3201016726738614", nama: "Fikri Ardinata", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Ahmad Kurniawan", teleponWali: "081269753343", status: "Aktif" },
  { id: "SN-012", nik: "3201018831603168", nama: "Zuhair Ramadhan", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Fadlan Hakim", teleponWali: "081643161996", status: "Aktif" },
  { id: "SN-013", nik: "3201017593464972", nama: "Dhafa Hidayatullah", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Budi Santoso", teleponWali: "081994816675", status: "Aktif" },
  { id: "SN-014", nik: "3201018754990164", nama: "Khairiy Iqbal", kelas: "1B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Haris Munandar", teleponWali: "081489665168", status: "Aktif" },
  { id: "SN-015", nik: "3201014646138074", nama: "Mahezza Arya Taraja", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Dian Permata", teleponWali: "081202509842", status: "Aktif" },
  { id: "SN-016", nik: "3201019090063128", nama: "Muhammad Dzaki Darmawan", kelas: "2B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Rini Lestari", teleponWali: "081097779672", status: "Aktif" },
  { id: "SN-017", nik: "3201014060002272", nama: "Muhammad Hasbi Yallah", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Ahmad Kurniawan", teleponWali: "081841643928", status: "Aktif" },
  { id: "SN-018", nik: "3201017066577558", nama: "Rafa Shufi Al Fitroh", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Fadlan Hakim", teleponWali: "081365659305", status: "Aktif" },
  { id: "SN-019", nik: "3201016542608331", nama: "Yusuf Abdurrahman", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Budi Santoso", teleponWali: "081304465625", status: "Aktif" },
  { id: "SN-020", nik: "3201013614797035", nama: "Aira Salsabila Sahara", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Haris Munandar", teleponWali: "081319468051", status: "Aktif" },
  { id: "SN-021", nik: "3201014081114115", nama: "Fadhilah Azzahra", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Dian Permata", teleponWali: "081710847576", status: "Aktif" },
  { id: "SN-022", nik: "3201013138439555", nama: "Inayya Feby Alysha", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Rini Lestari", teleponWali: "081084545128", status: "Aktif" },
  { id: "SN-023", nik: "3201012596578772", nama: "Naila Andarra", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Ahmad Kurniawan", teleponWali: "081425696587", status: "Aktif" },
  { id: "SN-024", nik: "3201014533436432", nama: "Putri Seira Amelia", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Fadlan Hakim", teleponWali: "081381758939", status: "Aktif" },
  { id: "SN-025", nik: "3201011424912626", nama: "Syifa Azzahra", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Budi Santoso", teleponWali: "081179212108", status: "Aktif" },
  { id: "SN-026", nik: "3201017943775306", nama: "Tiara Wulandari", kelas: "1B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Haris Munandar", teleponWali: "081916051465", status: "Aktif" },
  { id: "SN-027", nik: "3201018369791013", nama: "Vaeneza Azura Sanjaya", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Dian Permata", teleponWali: "081817447791", status: "Aktif" },
  { id: "SN-028", nik: "3201015612383045", nama: "Zhafira Sanlovki", kelas: "2B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Rini Lestari", teleponWali: "081311345154", status: "Aktif" },
  { id: "SN-029", nik: "3201016735774099", nama: "Adam Khoirul Bahir", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Ahmad Kurniawan", teleponWali: "081812943137", status: "Aktif" },
  { id: "SN-030", nik: "3201013731168372", nama: "Ahmad Arthur Al Fauzan", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Fadlan Hakim", teleponWali: "081986844108", status: "Aktif" },
  { id: "SN-031", nik: "3201018705485687", nama: "Fauzan Allamah Ahmad", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Budi Santoso", teleponWali: "081366205864", status: "Aktif" },
  { id: "SN-032", nik: "3201017465858718", nama: "Fadhiil Anugerah Darmawan", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Haris Munandar", teleponWali: "081098237242", status: "Aktif" },
  { id: "SN-033", nik: "3201013317333291", nama: "Ihsan Haditia Akbar", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Dian Permata", teleponWali: "081046664274", status: "Aktif" },
  { id: "SN-034", nik: "3201014161760829", nama: "Muhammad Ibra Ramadhan", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Rini Lestari", teleponWali: "081831533405", status: "Aktif" },
  { id: "SN-035", nik: "3201014094719082", nama: "Rendi Parero", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Ahmad Kurniawan", teleponWali: "081467526991", status: "Aktif" },
  { id: "SN-036", nik: "3201012560688567", nama: "Reza Syahputra", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Fadlan Hakim", teleponWali: "081927225030", status: "Aktif" },
  { id: "SN-037", nik: "3201012135006065", nama: "Riko Erlendes", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Budi Santoso", teleponWali: "081903673826", status: "Aktif" },
  { id: "SN-038", nik: "3201015808539351", nama: "Karin Triyona", kelas: "1B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Haris Munandar", teleponWali: "081513689701", status: "Aktif" },
  { id: "SN-039", nik: "3201015270916626", nama: "Meisa Nur Zafirah", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Dian Permata", teleponWali: "081432815794", status: "Aktif" },
  { id: "SN-040", nik: "3201015578712589", nama: "Muslimah Rahma", kelas: "2B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Rini Lestari", teleponWali: "081847728395", status: "Aktif" },
  { id: "SN-041", nik: "3201016897772461", nama: "Nailah Miftahul Jannah", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Ahmad Kurniawan", teleponWali: "081211380780", status: "Aktif" },
  { id: "SN-042", nik: "3201014209604794", nama: "Nawa Ramdani", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Fadlan Hakim", teleponWali: "081742714919", status: "Aktif" },
  { id: "SN-043", nik: "3201012761585624", nama: "Syakirah", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Budi Santoso", teleponWali: "081060250702", status: "Aktif" },
  { id: "SN-044", nik: "3201015304243883", nama: "Uswatun Hasanah", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Haris Munandar", teleponWali: "081166989399", status: "Aktif" },
  { id: "SN-045", nik: "3201016204140871", nama: "Wahida", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Dian Permata", teleponWali: "081265187787", status: "Aktif" },
  { id: "SN-046", nik: "3201019795244540", nama: "Washifa Althaf", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Rini Lestari", teleponWali: "081966152503", status: "Aktif" },
  { id: "SN-047", nik: "3201013558229967", nama: "Adhitiya Sambangjalu Danan Jaya", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Ahmad Kurniawan", teleponWali: "081762030538", status: "Aktif" },
  { id: "SN-048", nik: "3201011038194337", nama: "Arga Frandisto", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Fadlan Hakim", teleponWali: "081820321905", status: "Aktif" },
  { id: "SN-049", nik: "3201015470771662", nama: "Arshad Arsalan", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Budi Santoso", teleponWali: "081121967918", status: "Aktif" },
  { id: "SN-050", nik: "3201013827982977", nama: "Bilal Al Mukaromah", kelas: "1B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Haris Munandar", teleponWali: "081467629877", status: "Aktif" },
  { id: "SN-051", nik: "3201019049187798", nama: "Daud", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Dian Permata", teleponWali: "081195959133", status: "Aktif" },
  { id: "SN-052", nik: "3201011231907756", nama: "Fahmi Al Mubarokfury", kelas: "2B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Rini Lestari", teleponWali: "081270896315", status: "Aktif" },
  { id: "SN-053", nik: "3201017807071121", nama: "Ivan Salim", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Ahmad Kurniawan", teleponWali: "081359125992", status: "Aktif" },
  { id: "SN-054", nik: "3201014515017366", nama: "Jastin Al Fajri", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Fadlan Hakim", teleponWali: "081964653480", status: "Aktif" },
  { id: "SN-055", nik: "3201012707554956", nama: "Muhammad Hafizhul Huda", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Budi Santoso", teleponWali: "081794423270", status: "Aktif" },
  { id: "SN-056", nik: "3201018670387724", nama: "Raihan Achmad Zaky", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Haris Munandar", teleponWali: "081388406916", status: "Aktif" },
  { id: "SN-057", nik: "3201017113036812", nama: "Risqi Ahmad", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Dian Permata", teleponWali: "081764788201", status: "Aktif" },
  { id: "SN-058", nik: "3201016987733220", nama: "Syafiq Misyari Rosyid", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Rini Lestari", teleponWali: "081960404912", status: "Aktif" },
  { id: "SN-059", nik: "3201019217409654", nama: "Yahya Azka Faiz", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Ahmad Kurniawan", teleponWali: "081343583390", status: "Aktif" },
  { id: "SN-060", nik: "3201011849930194", nama: "Adifa Aulia", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Fadlan Hakim", teleponWali: "081828042560", status: "Aktif" },
  { id: "SN-061", nik: "3201016472846237", nama: "Aila Ismy Al Mukminin", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Budi Santoso", teleponWali: "081426561583", status: "Aktif" },
  { id: "SN-062", nik: "3201011438173778", nama: "Amirah Shakila A.", kelas: "1B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Haris Munandar", teleponWali: "081303405517", status: "Aktif" },
  { id: "SN-063", nik: "3201013208112113", nama: "Andini Putri Sanera", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Dian Permata", teleponWali: "081912481282", status: "Aktif" },
  { id: "SN-064", nik: "3201012834564475", nama: "Aqila Filza Fazura", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Rini Lestari", teleponWali: "081707765587", status: "Aktif" },
  { id: "SN-065", nik: "3201016998899233", nama: "Fanny Afnan Jannati", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Ahmad Kurniawan", teleponWali: "081887422810", status: "Aktif" },
  { id: "SN-066", nik: "3201013279328974", nama: "Hanifah Azzahra", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Fadlan Hakim", teleponWali: "081689900954", status: "Aktif" },
  { id: "SN-067", nik: "3201017252530005", nama: "Hauraa Ghitsaa", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Budi Santoso", teleponWali: "081686180112", status: "Aktif" },
  { id: "SN-068", nik: "3201015713822983", nama: "Khansa Azh Zhafira", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Haris Munandar", teleponWali: "081907907839", status: "Aktif" },
  { id: "SN-069", nik: "3201019365299066", nama: "Sinta Zakiyya Janna", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Dian Permata", teleponWali: "081944511021", status: "Aktif" },
  { id: "SN-070", nik: "3201015149487978", nama: "Abdurrahman Hafidz Al Ghazali", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Rini Lestari", teleponWali: "081218180201", status: "Aktif" },
  { id: "SN-071", nik: "3201016310444528", nama: "Arli Dwi Putra", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Ahmad Kurniawan", teleponWali: "081663754634", status: "Aktif" },
  { id: "SN-072", nik: "3201013014431071", nama: "Muhammad Aidan Zein", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Fadlan Hakim", teleponWali: "081230510430", status: "Aktif" },
  { id: "SN-073", nik: "3201015855833802", nama: "Muhammad Azka Altaf", kelas: "1A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Budi Santoso", teleponWali: "081629221105", status: "Aktif" },
  { id: "SN-074", nik: "3201017472700404", nama: "Abu Abdillah Sahel", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Haris Munandar", teleponWali: "081362030956", status: "Aktif" },
  { id: "SN-075", nik: "3201016842900062", nama: "Adli Fauzi", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Dian Permata", teleponWali: "081038585895", status: "Aktif" },
  { id: "SN-076", nik: "3201013080981290", nama: "Dino Adhi Tio P.", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Rini Lestari", teleponWali: "081717369423", status: "Aktif" },
  { id: "SN-077", nik: "3201012433808850", nama: "Faiz Ibrahim Zanis", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Ahmad Kurniawan", teleponWali: "081833180596", status: "Aktif" },
  { id: "SN-078", nik: "3201012204592078", nama: "Fariz Abdurrahman Zanis", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Fadlan Hakim", teleponWali: "081134982139", status: "Aktif" },
  { id: "SN-079", nik: "3201017004130915", nama: "Hafidz Nuzul Ziqri", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Budi Santoso", teleponWali: "081177336556", status: "Aktif" },
  { id: "SN-080", nik: "3201016517076577", nama: "Ishaq", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Haris Munandar", teleponWali: "081733924353", status: "Aktif" },
  { id: "SN-081", nik: "3201017068347268", nama: "Kania Az Zahra Putri", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Dian Permata", teleponWali: "081895312005", status: "Aktif" },
  { id: "SN-082", nik: "3201019700243591", nama: "Muhammad Faiz Hamidan Darusalam", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Rini Lestari", teleponWali: "081203238894", status: "Aktif" },
  { id: "SN-083", nik: "3201013756735892", nama: "Muhammad Nizar Almair", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Ahmad Kurniawan", teleponWali: "081981625338", status: "Aktif" },
  { id: "SN-084", nik: "3201011569884293", nama: "Perwira Arvhi Dirgantara", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Fadlan Hakim", teleponWali: "081773519401", status: "Aktif" },
  { id: "SN-085", nik: "3201018362295274", nama: "Putriana Salamah", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Bogor", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Budi Santoso", teleponWali: "081360930011", status: "Aktif" },
  { id: "SN-086", nik: "3201014091628467", nama: "Raisa Shidqin Al Hesa", kelas: "1A-Pi", asrama: "Aisyah", jenisKelamin: "P", tempatLahir: "Depok", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Haris Munandar", teleponWali: "081583925015", status: "Aktif" },
  { id: "SN-087", nik: "3201017987638623", nama: "Rayyan Jinan Al Tauhid", kelas: "2A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Bekasi", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Dian Permata", teleponWali: "081440239754", status: "Aktif" },
  { id: "SN-088", nik: "3201013884108288", nama: "Azzah Alnahua Zahra", kelas: "2B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Tangerang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Rini Lestari", teleponWali: "081344284861", status: "Aktif" },
  { id: "SN-089", nik: "3201016600181031", nama: "Daud Alfarizi", kelas: "3A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Malang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Ahmad Kurniawan", teleponWali: "081969876505", status: "Aktif" },
  { id: "SN-090", nik: "3201012349796923", nama: "Farzan", kelas: "3B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Cirebon", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Fadlan Hakim", teleponWali: "081344439145", status: "Aktif" },
  { id: "SN-091", nik: "3201016583570767", nama: "Khalid Abizar Sanjaya", kelas: "1A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Solo", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Budi Santoso", teleponWali: "081760955022", status: "Aktif" },
  { id: "SN-092", nik: "3201012421674381", nama: "Kholid Al Amiry", kelas: "1B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Bandung", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Haris Munandar", teleponWali: "081876225171", status: "Aktif" },
  { id: "SN-093", nik: "3201019886948420", nama: "Muhammad Rafan Yazid Al Hesa", kelas: "2A", asrama: "Umar", jenisKelamin: "L", tempatLahir: "Jakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Habib Abdullah", namaWali: "Dian Permata", teleponWali: "081910155628", status: "Aktif" },
  { id: "SN-094", nik: "3201013468831318", nama: "Maher Yuda Kusuma", kelas: "2B", asrama: "Ali", jenisKelamin: "L", tempatLahir: "Surabaya", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Abdurrahman", namaWali: "Rini Lestari", teleponWali: "081461281239", status: "Aktif" },
  { id: "SN-095", nik: "3201014105826254", nama: "Muhammad", kelas: "3A", asrama: "Utsman", jenisKelamin: "L", tempatLahir: "Semarang", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Annisa Azzahra Mirizon", namaWali: "Ahmad Kurniawan", teleponWali: "081458096375", status: "Aktif" },
  { id: "SN-096", nik: "3201018564241179", nama: "Sumayyah Zalfa", kelas: "3B", asrama: "Abdurrahman", jenisKelamin: "L", tempatLahir: "Yogyakarta", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Rian Hidayat", namaWali: "Fadlan Hakim", teleponWali: "081351033729", status: "Aktif" },
  { id: "SN-097", nik: "3201016259004109", nama: "Ummu Hafidz Haniya", kelas: "1A-Pi", asrama: "Khadijah", jenisKelamin: "P", tempatLahir: "Medan", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Muhammad Khubaib Al Jundi", namaWali: "Budi Santoso", teleponWali: "081795086253", status: "Aktif" }
];

export const santriData: Santri[] = rawSantriData.map(s => ({
  ...s,
  password: generatePassword(s.nama, s.id)
}));

// ====== STAF ======

const rawStafData: Staf[] = [
  { id: "GR-001", nama: "Muhammad Abdurrahman", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "muhammad@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-002", nama: "Muhammad Ammar Al Afghani", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "muhammad@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-003", nama: "Habib Abdullah", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "habib@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-004", nama: "Fauzan Zaidan Ulwan", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "fauzan@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-005", nama: "Muhammad Khubaib Al Jundi", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "muhammad@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-006", nama: "Muslihan", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "muslihan@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-007", nama: "Fikri Alfarabi", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "fikri@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-008", nama: "Akbar Ali Munghayatsyah", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "akbar@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-009", nama: "Aulia Dwi Safitri", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "aulia@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-010", nama: "Annisa Azzahra Mirizon", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "annisa@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-011", nama: "Alma Dewi Athmadinna", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "alma@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-012", nama: "Aprilli Sekar Arum", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "aprilli@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-013", nama: "Ummu Daud", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "ummu@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-014", nama: "Uswatun Hasanah", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "uswatun@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-015", nama: "Anggil Engelic", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "anggil@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-016", nama: "Mayan Sari", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "mayan@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-017", nama: "Marcheela Fairuz Syakiila", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "marcheela@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-018", nama: "Aqilah Utami Dianto", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "aqilah@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-019", nama: "Ummu Yusuf", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "ummu@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-020", nama: "Selfiati", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "selfiati@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-021", nama: "Nurhasanah", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "nurhasanah@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-022", nama: "Novanza Azhari", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "novanza@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-023", nama: "Ahmad Zhofran Putra Setiawan", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "ahmad@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "GR-024", nama: "Rian Hidayat", jabatan: "Guru Tahfizh", kategori: "Pengajar", email: "rian@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-001", nama: "Loven Intresno", jabatan: "Staff Administrasi", kategori: "Keasramaan", email: "loven@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-002", nama: "Romzi Anggara", jabatan: "Staff Administrasi", kategori: "Administrasi", email: "romzi@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-003", nama: "Rudi Antoni", jabatan: "Staff Administrasi", kategori: "Keasramaan", email: "rudi@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-004", nama: "Staff Kosong", jabatan: "Staff Administrasi", kategori: "Administrasi", email: "staff@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-005", nama: "Staff Kosong", jabatan: "Staff Administrasi", kategori: "Keasramaan", email: "staff@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-006", nama: "Staff Kosong", jabatan: "Staff Administrasi", kategori: "Administrasi", email: "staff@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] },
  { id: "STF-007", nama: "Staff Kosong", jabatan: "Staff Administrasi", kategori: "Keasramaan", email: "staff@albani.sch.id", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] }
];

export const stafData: Staf[] = rawStafData.map(s => ({
  ...s,
  password: generatePassword(s.nama, s.id)
}));

// ====== KONFIGURASI POIN ======

export const jenisPoinData: JenisPoin[] = [
  { id: 1, nama: "Hafalan Sempurna", jenis: "Penghargaan", bobot: 15, aktif: true, keterangan: "Hafalan tanpa kesalahan dalam satu sesi" },
  { id: 2, nama: "Prestasi Akademik", jenis: "Penghargaan", bobot: 10, aktif: true, keterangan: "Nilai ujian di atas 90" },
  { id: 3, nama: "Kedisiplinan Terpuji", jenis: "Penghargaan", bobot: 5, aktif: true, keterangan: "Tidak ada catatan negatif selama sebulan" },
  { id: 4, nama: "Terlambat", jenis: "Pelanggaran", bobot: -5, aktif: true, keterangan: "Terlambat masuk kelas atau kegiatan" },
  { id: 5, nama: "Tidak Mengikuti Sholat Berjamaah", jenis: "Pelanggaran", bobot: -10, aktif: true, keterangan: "Absen sholat wajib berjamaah tanpa alasan" },
  { id: 6, nama: "Membawa Barang Terlarang", jenis: "Pelanggaran", bobot: -50, aktif: true, keterangan: "Membawa HP, alat elektronik, atau barang terlarang lainnya" },
  { id: 7, nama: "Keluar Tanpa Izin", jenis: "Pelanggaran", bobot: -75, aktif: true, keterangan: "Meninggalkan komplek pesantren tanpa izin" },
  { id: 8, nama: "Membantu Kegiatan", jenis: "Penghargaan", bobot: 8, aktif: true, keterangan: "Aktif membantu acara atau kegiatan pesantren" },
];

// ====== KATEGORI PERIZINAN ======

export const kategoriPerizinanData: KategoriPerizinan[] = [
  { id: 1, nama: "Sakit", kodeWarna: "#EF4444", aktif: true },
  { id: 2, nama: "Izin Keluar", kodeWarna: "#F59E0B", aktif: true },
  { id: 3, nama: "Menginap", kodeWarna: "#3B82F6", aktif: true },
  { id: 4, nama: "Paket", kodeWarna: "#10B981", aktif: true },
  { id: 5, nama: "Kunjungan Wali", kodeWarna: "#8B5CF6", aktif: true },
];

// ====== RIWAYAT POIN ======

export const riwayatPoinData: RiwayatPoin[] = [
  { id: 1, santriId: "SN-001", santriNama: "Ahmad Kamil", santriKelas: "1A", jenis: "Penghargaan", tindakan: "Hafalan Sempurna", poin: 15, isCritical: false, tanggal: "2026-04-17", guruId: "GR-024", guru: "Rian Hidayat", keterangan: "Hafal Juz 30 tanpa kesalahan" },
  { id: 2, santriId: "SN-002", santriNama: "Muhammad Faris", santriKelas: "1A", jenis: "Pelanggaran", tindakan: "Terlambat", poin: -5, isCritical: false, tanggal: "2026-04-17", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", keterangan: "Terlambat masuk kelas pagi 15 menit" },
  { id: 3, santriId: "SN-004", santriNama: "Umar Faruq", santriKelas: "2A", jenis: "Penghargaan", tindakan: "Prestasi Akademik", poin: 10, isCritical: false, tanggal: "2026-04-16", guruId: "GR-003", guru: "Habib Abdullah", keterangan: "Nilai ujian Tafsir: 95" },
  { id: 4, santriId: "SN-006", santriNama: "Bilal Ramadhan", santriKelas: "2B", jenis: "Pelanggaran", tindakan: "Membawa Barang Terlarang", poin: -50, isCritical: true, tanggal: "2026-04-16", guruId: "STF-001", guru: "Loven Intresno", keterangan: "Kedapatan membawa HP di asrama" },
  { id: 5, santriId: "SN-005", santriNama: "Khalid Ibrahim", santriKelas: "2A", jenis: "Penghargaan", tindakan: "Membantu Kegiatan", poin: 8, isCritical: false, tanggal: "2026-04-15", guruId: "GR-001", guru: "Muhammad Abdurrahman", keterangan: "Membantu persiapan acara Maulid" },
  { id: 6, santriId: "SN-009", santriNama: "Hamzah Luthfi", santriKelas: "3B", jenis: "Pelanggaran", tindakan: "Tidak Mengikuti Sholat Berjamaah", poin: -10, isCritical: false, tanggal: "2026-04-15", guruId: "STF-001", guru: "Loven Intresno", keterangan: "Absen sholat Dzuhur berjamaah" },
  { id: 7, santriId: "SN-013", santriNama: "Aisyah Zahra", santriKelas: "1A-Pi", jenis: "Penghargaan", tindakan: "Hafalan Sempurna", poin: 15, isCritical: false, tanggal: "2026-04-14", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", keterangan: "Hafal Surah Al-Mulk sempurna" },
  { id: 8, santriId: "SN-007", santriNama: "Yusuf Hakim", santriKelas: "3A", jenis: "Pelanggaran", tindakan: "Keluar Tanpa Izin", poin: -75, isCritical: true, tanggal: "2026-04-14", guruId: "STF-001", guru: "Loven Intresno", keterangan: "Keluar komplek pesantren tanpa izin malam hari" },
  { id: 9, santriId: "SN-008", santriNama: "Zaid Al-Fatih", santriKelas: "3A", jenis: "Penghargaan", tindakan: "Kedisiplinan Terpuji", poin: 5, isCritical: false, tanggal: "2026-04-13", guruId: "GR-001", guru: "Muhammad Abdurrahman", keterangan: "Tanpa catatan pelanggaran selama Maret 2026" },
  { id: 10, santriId: "SN-010", santriNama: "Ismail Fahri", santriKelas: "1B", jenis: "Pelanggaran", tindakan: "Terlambat", poin: -5, isCritical: false, tanggal: "2026-04-13", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", keterangan: "Terlambat hadir di halaqah pagi" },
];

// ====== RIWAYAT PERIZINAN ======

export const perizinanData: Perizinan[] = [
  { id: 1, santriId: "SN-001", santriNama: "Ahmad Kamil", santriKelas: "1A", kategori: "Sakit", kodeWarna: "#EF4444", mulai: "2026-04-16", selesai: "2026-04-18", catatan: "Demam tinggi, istirahat di UKS", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", status: "Aktif" },
  { id: 2, santriId: "SN-003", santriNama: "Abdullah Azzam", santriKelas: "1B", kategori: "Kunjungan Wali", kodeWarna: "#8B5CF6", mulai: "2026-04-17", selesai: "2026-04-17", catatan: "Wali datang berkunjung dari Surabaya", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", status: "Selesai" },
  { id: 3, santriId: "SN-004", santriNama: "Umar Faruq", santriKelas: "2A", kategori: "Izin Keluar", kodeWarna: "#F59E0B", mulai: "2026-04-15", selesai: "2026-04-15", catatan: "Kontrol ke dokter gigi", guruId: "GR-003", guru: "Habib Abdullah", status: "Selesai" },
  { id: 4, santriId: "SN-014", santriNama: "Fatimah Azzahra", santriKelas: "2A-Pi", kategori: "Menginap", kodeWarna: "#3B82F6", mulai: "2026-04-14", selesai: "2026-04-16", catatan: "Acara keluarga di rumah", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", status: "Selesai" },
  { id: 5, santriId: "SN-006", santriNama: "Bilal Ramadhan", santriKelas: "2B", kategori: "Sakit", kodeWarna: "#EF4444", mulai: "2026-04-17", selesai: "2026-04-19", catatan: "Sakit perut, sudah diberi obat", guruId: "STF-001", guru: "Loven Intresno", status: "Aktif" },
  { id: 6, santriId: "SN-015", santriNama: "Khadijah Amira", santriKelas: "3A-Pi", kategori: "Paket", kodeWarna: "#10B981", mulai: "2026-04-17", selesai: "2026-04-17", catatan: "Menerima paket kiriman dari wali", guruId: "STF-002", guru: "Romzi Anggara", status: "Selesai" },
];

// ====== INFORMASI ======

export const informasiData: Informasi[] = [
  { id: 1, judul: "Jadwal Ujian Akhir Semester Genap 2025/2026", ringkasan: "Ujian akan dilaksanakan tanggal 15-22 Mei 2026. Seluruh santri wajib mempersiapkan diri.", tipe: "Pengumuman", targetAudiens: "Semua", tanggal: "2026-04-17", penulis: "Admin" },
  { id: 2, judul: "Rekap Kesehatan Pagi — 18 Santri Tercatat Sakit", ringkasan: "Mayoritas dari Asrama Umar. Mohon guru dan musyrif memantau kondisi santri.", tipe: "Pengumuman", targetAudiens: "Guru", tanggal: "2026-04-18", penulis: "UKS" },
  { id: 3, judul: "Prestasi Pekan Ini — 47 Santri Berprestasi", ringkasan: "Ahmad Kamil dan 11 santri lain masuk daftar apresiasi hafalan dan akademik.", tipe: "Artikel", targetAudiens: "Semua", tanggal: "2026-04-17", penulis: "Admin" },
  { id: 4, judul: "Perubahan Jadwal Halaqah Sore", ringkasan: "Efektif mulai 20 April 2026, halaqah sore dimulai pukul 15.30 WIB.", tipe: "Jadwal", targetAudiens: "Guru", tanggal: "2026-04-16", penulis: "Mudir Pendidikan" },
  { id: 5, judul: "Panduan Persiapan Ramadhan 1448H", ringkasan: "Informasi lengkap mengenai kegiatan Ramadhan dan jadwal khusus pesantren.", tipe: "Artikel", targetAudiens: "Semua", tanggal: "2026-04-15", penulis: "Admin" },
  { id: 6, judul: "Kunjungan Wali Santri — Hari Sabtu", ringkasan: "Kunjungan wali santri dijadwalkan setiap Sabtu pukul 09.00-12.00 WIB.", tipe: "Pengumuman", targetAudiens: "Wali", tanggal: "2026-04-14", penulis: "Admin" },
];

// ====== JADWAL MASTER ======

export const jadwalData: JadwalItem[] = [
  { id: 1, hari: "Senin", jamKe: 1, namaMapel: "Tahfizh", guruId: "GR-024", guru: "Rian Hidayat", kelas: "1A" },
  { id: 2, hari: "Senin", jamKe: 2, namaMapel: "Nahwu", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", kelas: "1A" },
  { id: 3, hari: "Senin", jamKe: 3, namaMapel: "Fiqih", guruId: "GR-001", guru: "Muhammad Abdurrahman", kelas: "1A" },
  { id: 4, hari: "Senin", jamKe: 1, namaMapel: "Tafsir", guruId: "GR-003", guru: "Habib Abdullah", kelas: "2A" },
  { id: 5, hari: "Senin", jamKe: 2, namaMapel: "Aqidah", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", kelas: "1A-Pi" },
  { id: 6, hari: "Selasa", jamKe: 1, namaMapel: "Sharaf", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", kelas: "1A" },
  { id: 7, hari: "Selasa", jamKe: 2, namaMapel: "Tahfizh", guruId: "GR-024", guru: "Rian Hidayat", kelas: "2A" },
  { id: 8, hari: "Selasa", jamKe: 3, namaMapel: "Sirah", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", kelas: "2A-Pi" },
  { id: 9, hari: "Rabu", jamKe: 1, namaMapel: "Tajwid", guruId: "GR-024", guru: "Rian Hidayat", kelas: "1B" },
  { id: 10, hari: "Rabu", jamKe: 2, namaMapel: "Ulumul Quran", guruId: "GR-003", guru: "Habib Abdullah", kelas: "3A" },
  { id: 11, hari: "Kamis", jamKe: 1, namaMapel: "Fiqih", guruId: "GR-001", guru: "Muhammad Abdurrahman", kelas: "2A" },
  { id: 12, hari: "Kamis", jamKe: 2, namaMapel: "Nahwu", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", kelas: "2B" },
];

// ====== HALAQAH GROUPS ======

export const halaqahData: HalaqahGroup[] = [
  { id: 1, nama: "Halaqah Rian Hidayat", guruId: "GR-024", guru: "Rian Hidayat", jenisKelamin: "L", jumlahSantri: 20 },
  { id: 4, nama: "Halaqah Muhammad Khubaib Al Jundi", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", jenisKelamin: "L", jumlahSantri: 20 },
  { id: 5, nama: "Halaqah Habib Abdullah", guruId: "GR-003", guru: "Habib Abdullah", jenisKelamin: "L", jumlahSantri: 19 },
  { id: 6, nama: "Halaqah Muhammad Abdurrahman", guruId: "GR-001", guru: "Muhammad Abdurrahman", jenisKelamin: "L", jumlahSantri: 19 },
  { id: 8, nama: "Halaqah Annisa Azzahra Mirizon", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", jenisKelamin: "P", jumlahSantri: 19 }
];

// ====== ASRAMA ======

export const asramaData: Asrama[] = [
  { id: 1, nama: "Umar", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30, jenisKelamin: "L" },
  { id: 2, nama: "Aisyah", musyrifId: "STF-003", musyrif: "Rudi Antoni", kapasitas: 30, jenisKelamin: "P" },
  { id: 3, nama: "Utsman", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30, jenisKelamin: "L" },
  { id: 4, nama: "Ali", musyrifId: "STF-003", musyrif: "Rudi Antoni", kapasitas: 30, jenisKelamin: "L" },
  { id: 5, nama: "Abdurrahman", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30, jenisKelamin: "L" },
  { id: 6, nama: "Khadijah", musyrifId: "STF-003", musyrif: "Rudi Antoni", kapasitas: 30, jenisKelamin: "P" },
];

// ====== DATA KELAS (Single Source of Truth) ======
// Semua referensi kelas di santriData, targetHafalanData, dan halaqah
// HARUS menggunakan nilai `nama` dari array ini.

export const kelasData: Kelas[] = [
  { id: 1,  nama: "1A",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 1 },
  { id: 2,  nama: "1B",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 1 },
  { id: 3,  nama: "1A-Pi", jenjang: "SMP", jenisKelamin: "P",       tingkat: 1 },
  { id: 4,  nama: "2A",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 2 },
  { id: 5,  nama: "2B",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 2 },
  { id: 6,  nama: "3A",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 3 },
  { id: 7,  nama: "3B",    jenjang: "SMP", jenisKelamin: "L",       tingkat: 3 },
];

// ====== TARGET HAFALAN ======
// Target per jenjang/kelas/semester — mapped to real Quran juz & surah IDs
// Juz 30: Surah 78-114, Juz 29: Surah 67-77, Juz 28: Surah 58-66

export const targetHafalanData: TargetHafalan[] = [
  // Kelas 1A — Semester 1: Juz 30 (An-Naba s/d An-Naas)
  { id: 1, jenjang: "SMP", kelas: "1A", semester: 1, juz: 30, surahIds: [78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114] },
  // Kelas 1A — Semester 2: Juz 29 (Al-Mulk s/d Al-Mursalaat)
  { id: 2, jenjang: "SMP", kelas: "1A", semester: 2, juz: 29, surahIds: [67,68,69,70,71,72,73,74,75,76,77] },
  // Kelas 1A-Pi — Semester 1: Juz 30
  { id: 3, jenjang: "SMP", kelas: "1A-Pi", semester: 1, juz: 30, surahIds: [78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114] },
  // Kelas 1A-Pi — Semester 2: Juz 29
  { id: 4, jenjang: "SMP", kelas: "1A-Pi", semester: 2, juz: 29, surahIds: [67,68,69,70,71,72,73,74,75,76,77] },
  // Kelas 1B — Semester 1: Juz 30
  { id: 5, jenjang: "SMP", kelas: "1B", semester: 1, juz: 30, surahIds: [78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114] },
  // Kelas 1B — Semester 2: Juz 29
  { id: 6, jenjang: "SMP", kelas: "1B", semester: 2, juz: 29, surahIds: [67,68,69,70,71,72,73,74,75,76,77] },
  // Kelas 2A — Semester 1: Juz 28 (Al-Mujaadila s/d At-Tahrim)
  { id: 7, jenjang: "SMP", kelas: "2A", semester: 1, juz: 28, surahIds: [58,59,60,61,62,63,64,65,66] },
  // Kelas 2A — Semester 2: Juz 27
  { id: 8, jenjang: "SMP", kelas: "2A", semester: 2, juz: 27, surahIds: [51,52,53,54,55,56,57] },
  // Kelas 2B — Semester 1: Juz 28
  { id: 9, jenjang: "SMP", kelas: "2B", semester: 1, juz: 28, surahIds: [58,59,60,61,62,63,64,65,66] },
  // Kelas 2B — Semester 2: Juz 27
  { id: 10, jenjang: "SMP", kelas: "2B", semester: 2, juz: 27, surahIds: [51,52,53,54,55,56,57] },
  // Kelas 3A — Semester 1: Juz 26 (Al-Ahqaf s/d Qaaf)
  { id: 11, jenjang: "SMP", kelas: "3A", semester: 1, juz: 26, surahIds: [46,47,48,49,50] },
  // Kelas 3A — Semester 2: Juz 25
  { id: 12, jenjang: "SMP", kelas: "3A", semester: 2, juz: 25, surahIds: [41,42,43,44,45] },
  // Kelas 3B — Semester 1: Juz 26
  { id: 13, jenjang: "SMP", kelas: "3B", semester: 1, juz: 26, surahIds: [46,47,48,49,50] },
  // Kelas 3B — Semester 2: Juz 25
  { id: 14, jenjang: "SMP", kelas: "3B", semester: 2, juz: 25, surahIds: [41,42,43,44,45] },
];

// ====== HALAQAH TRANSACTIONS (Mock) ======
// Each transaction = one setoran event by a santri on a given date

export const halaqahTransactionData: HalaqahTransaction[] = [
  // === Kelas 1A santri (target: Juz 30, surah 78-114) ===
  { id: 1, santriId: "SN-001", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 112, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 2, santriId: "SN-001", tanggal: "2026-02-05", jenisSetoran: "Quran", awalSurah: 111, awalAyat: 1, akhirSurah: 108, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 3, santriId: "SN-001", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 107, awalAyat: 1, akhirSurah: 103, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 4, santriId: "SN-001", tanggal: "2026-02-15", jenisSetoran: "Quran", awalSurah: 102, awalAyat: 1, akhirSurah: 99, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 5, santriId: "SN-001", tanggal: "2026-02-20", jenisSetoran: "Quran", awalSurah: 98, awalAyat: 1, akhirSurah: 96, akhirAyat: 1, halaman: 3, catatan: "Baik" },
  { id: 6, santriId: "SN-001", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 95, awalAyat: 1, akhirSurah: 91, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 7, santriId: "SN-001", tanggal: "2026-03-10", jenisSetoran: "Quran", awalSurah: 90, awalAyat: 1, akhirSurah: 87, akhirAyat: 1, halaman: 2, catatan: "Sangat baik" },

  { id: 8, santriId: "SN-007", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 110, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 9, santriId: "SN-007", tanggal: "2026-02-08", jenisSetoran: "Quran", awalSurah: 109, awalAyat: 1, akhirSurah: 105, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 10, santriId: "SN-007", tanggal: "2026-02-15", jenisSetoran: "Quran", awalSurah: 104, awalAyat: 1, akhirSurah: 100, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 11, santriId: "SN-007", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 99, awalAyat: 1, akhirSurah: 94, akhirAyat: 1, halaman: 3, catatan: "Baik" },

  { id: 12, santriId: "SN-013", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 111, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 13, santriId: "SN-013", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 110, awalAyat: 1, akhirSurah: 107, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 14, santriId: "SN-013", tanggal: "2026-02-20", jenisSetoran: "Quran", awalSurah: 106, awalAyat: 1, akhirSurah: 103, akhirAyat: 1, halaman: 2, catatan: "Baik" },

  // === Kelas 1B santri ===
  { id: 15, santriId: "SN-014", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 109, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 16, santriId: "SN-014", tanggal: "2026-02-12", jenisSetoran: "Quran", awalSurah: 108, awalAyat: 1, akhirSurah: 104, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 17, santriId: "SN-014", tanggal: "2026-02-25", jenisSetoran: "Quran", awalSurah: 103, awalAyat: 1, akhirSurah: 98, akhirAyat: 1, halaman: 3, catatan: "Lancar" },
  { id: 18, santriId: "SN-014", tanggal: "2026-03-08", jenisSetoran: "Quran", awalSurah: 97, awalAyat: 1, akhirSurah: 93, akhirAyat: 1, halaman: 2, catatan: "Sangat baik" },
  { id: 19, santriId: "SN-014", tanggal: "2026-03-20", jenisSetoran: "Quran", awalSurah: 92, awalAyat: 1, akhirSurah: 88, akhirAyat: 1, halaman: 3, catatan: "Baik" },
  { id: 20, santriId: "SN-014", tanggal: "2026-04-01", jenisSetoran: "Quran", awalSurah: 87, awalAyat: 1, akhirSurah: 83, akhirAyat: 1, halaman: 3, catatan: "Lancar" },

  { id: 21, santriId: "SN-020", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 112, akhirAyat: 1, halaman: 1, catatan: "Baik" },
  { id: 22, santriId: "SN-020", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 111, awalAyat: 1, akhirSurah: 109, akhirAyat: 1, halaman: 1, catatan: "Lancar" },

  // === Kelas 2A santri (target: Juz 28) ===
  { id: 23, santriId: "SN-003", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 58, awalAyat: 1, akhirSurah: 58, akhirAyat: 22, halaman: 3, catatan: "Lancar" },
  { id: 24, santriId: "SN-003", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 59, awalAyat: 1, akhirSurah: 60, akhirAyat: 13, halaman: 4, catatan: "Baik" },
  { id: 25, santriId: "SN-003", tanggal: "2026-02-20", jenisSetoran: "Quran", awalSurah: 61, awalAyat: 1, akhirSurah: 62, akhirAyat: 11, halaman: 3, catatan: "Sangat baik" },
  { id: 26, santriId: "SN-003", tanggal: "2026-03-05", jenisSetoran: "Quran", awalSurah: 63, awalAyat: 1, akhirSurah: 65, akhirAyat: 12, halaman: 4, catatan: "Lancar" },
  { id: 27, santriId: "SN-003", tanggal: "2026-03-15", jenisSetoran: "Quran", awalSurah: 66, awalAyat: 1, akhirSurah: 66, akhirAyat: 12, halaman: 2, catatan: "Baik" },

  { id: 28, santriId: "SN-009", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 58, awalAyat: 1, akhirSurah: 59, akhirAyat: 10, halaman: 4, catatan: "Lancar" },
  { id: 29, santriId: "SN-009", tanggal: "2026-02-12", jenisSetoran: "Quran", awalSurah: 59, awalAyat: 11, akhirSurah: 61, akhirAyat: 14, halaman: 4, catatan: "Baik" },
  { id: 30, santriId: "SN-009", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 62, awalAyat: 1, akhirSurah: 63, akhirAyat: 11, halaman: 3, catatan: "Lancar" },

  { id: 31, santriId: "SN-015", tanggal: "2026-02-05", jenisSetoran: "Quran", awalSurah: 58, awalAyat: 1, akhirSurah: 58, akhirAyat: 13, halaman: 2, catatan: "Baik" },
  { id: 32, santriId: "SN-015", tanggal: "2026-02-15", jenisSetoran: "Quran", awalSurah: 58, awalAyat: 14, akhirSurah: 59, akhirAyat: 10, halaman: 3, catatan: "Lancar" },

  // === Kelas 2B santri ===
  { id: 33, santriId: "SN-010", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 58, awalAyat: 1, akhirSurah: 60, akhirAyat: 13, halaman: 5, catatan: "Sangat baik" },
  { id: 34, santriId: "SN-010", tanggal: "2026-02-15", jenisSetoran: "Quran", awalSurah: 61, awalAyat: 1, akhirSurah: 63, akhirAyat: 11, halaman: 4, catatan: "Lancar" },
  { id: 35, santriId: "SN-010", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 64, awalAyat: 1, akhirSurah: 66, akhirAyat: 12, halaman: 5, catatan: "Baik" },

  // === Kelas 3A santri (target: Juz 26) ===
  { id: 36, santriId: "SN-005", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 46, awalAyat: 1, akhirSurah: 47, akhirAyat: 38, halaman: 5, catatan: "Lancar" },
  { id: 37, santriId: "SN-005", tanggal: "2026-02-12", jenisSetoran: "Quran", awalSurah: 48, awalAyat: 1, akhirSurah: 49, akhirAyat: 18, halaman: 5, catatan: "Baik" },
  { id: 38, santriId: "SN-005", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 50, awalAyat: 1, akhirSurah: 50, akhirAyat: 45, halaman: 3, catatan: "Sangat baik" },

  { id: 39, santriId: "SN-011", tanggal: "2026-02-05", jenisSetoran: "Quran", awalSurah: 46, awalAyat: 1, akhirSurah: 46, akhirAyat: 35, halaman: 4, catatan: "Lancar" },
  { id: 40, santriId: "SN-011", tanggal: "2026-02-20", jenisSetoran: "Quran", awalSurah: 47, awalAyat: 1, akhirSurah: 48, akhirAyat: 17, halaman: 4, catatan: "Baik" },

  // === Kelas 3B santri ===
  { id: 41, santriId: "SN-006", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 46, awalAyat: 1, akhirSurah: 47, akhirAyat: 20, halaman: 4, catatan: "Lancar" },
  { id: 42, santriId: "SN-006", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 47, awalAyat: 21, akhirSurah: 49, akhirAyat: 18, halaman: 5, catatan: "Baik" },

  { id: 43, santriId: "SN-012", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 46, awalAyat: 1, akhirSurah: 48, akhirAyat: 29, halaman: 6, catatan: "Sangat lancar" },
  { id: 44, santriId: "SN-012", tanggal: "2026-02-15", jenisSetoran: "Quran", awalSurah: 49, awalAyat: 1, akhirSurah: 50, akhirAyat: 45, halaman: 4, catatan: "Lancar" },

  // === Kelas 1A-Pi santri ===
  { id: 45, santriId: "SN-002", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 110, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 46, santriId: "SN-002", tanggal: "2026-02-10", jenisSetoran: "Quran", awalSurah: 109, awalAyat: 1, akhirSurah: 105, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 47, santriId: "SN-002", tanggal: "2026-02-20", jenisSetoran: "Quran", awalSurah: 104, awalAyat: 1, akhirSurah: 99, akhirAyat: 1, halaman: 3, catatan: "Sangat baik" },
  { id: 48, santriId: "SN-002", tanggal: "2026-03-05", jenisSetoran: "Quran", awalSurah: 98, awalAyat: 1, akhirSurah: 93, akhirAyat: 1, halaman: 3, catatan: "Lancar" },
  { id: 49, santriId: "SN-002", tanggal: "2026-03-15", jenisSetoran: "Quran", awalSurah: 92, awalAyat: 1, akhirSurah: 87, akhirAyat: 1, halaman: 3, catatan: "Baik" },
  { id: 50, santriId: "SN-002", tanggal: "2026-04-01", jenisSetoran: "Quran", awalSurah: 86, awalAyat: 1, akhirSurah: 80, akhirAyat: 1, halaman: 4, catatan: "Lancar" },
  { id: 51, santriId: "SN-002", tanggal: "2026-04-10", jenisSetoran: "Quran", awalSurah: 79, awalAyat: 1, akhirSurah: 78, akhirAyat: 1, halaman: 3, catatan: "Sempurna" },

  { id: 52, santriId: "SN-004", tanggal: "2026-02-01", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 110, akhirAyat: 1, halaman: 2, catatan: "Lancar" },
  { id: 53, santriId: "SN-004", tanggal: "2026-02-12", jenisSetoran: "Quran", awalSurah: 109, awalAyat: 1, akhirSurah: 104, akhirAyat: 1, halaman: 2, catatan: "Baik" },
  { id: 54, santriId: "SN-004", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 103, awalAyat: 1, akhirSurah: 97, akhirAyat: 1, halaman: 3, catatan: "Lancar" },

  { id: 55, santriId: "SN-008", tanggal: "2026-02-05", jenisSetoran: "Quran", awalSurah: 114, awalAyat: 1, akhirSurah: 108, akhirAyat: 1, halaman: 3, catatan: "Lancar" },
  { id: 56, santriId: "SN-008", tanggal: "2026-02-18", jenisSetoran: "Quran", awalSurah: 107, awalAyat: 1, akhirSurah: 100, akhirAyat: 1, halaman: 3, catatan: "Baik" },
  { id: 57, santriId: "SN-008", tanggal: "2026-03-01", jenisSetoran: "Quran", awalSurah: 99, awalAyat: 1, akhirSurah: 91, akhirAyat: 1, halaman: 4, catatan: "Lancar" },
  { id: 58, santriId: "SN-008", tanggal: "2026-03-15", jenisSetoran: "Quran", awalSurah: 90, awalAyat: 1, akhirSurah: 84, akhirAyat: 1, halaman: 3, catatan: "Baik" },
];

// ====== TAHUN AJARAN ======

export const tahunAjaranData: TahunAjaran[] = [
  { id: 1, nama: "2024/2025", tanggalMulai: "2024-07-15", tanggalSelesai: "2025-06-30", aktif: false },
  { id: 2, nama: "2025/2026", tanggalMulai: "2025-07-14", tanggalSelesai: "2026-06-30", aktif: true },
  { id: 3, nama: "2026/2027", tanggalMulai: "2026-07-13", tanggalSelesai: "2027-06-30", aktif: false },
];

// ====== AKTIVITAS TERBARU ======

export const aktivitasTerbaru: AktivitasTerbaru[] = [
  { id: 1, aksi: "Mencatat poin penghargaan untuk Ahmad Kamil (+15)", pelaku: "Rian Hidayat", waktu: "10 menit lalu", tipe: "poin" },
  { id: 2, aksi: "Input presensi kelas 1A — 2 santri izin", pelaku: "Muhammad Khubaib Al Jundi", waktu: "25 menit lalu", tipe: "absensi" },
  { id: 3, aksi: "Membuat izin sakit untuk Bilal Ramadhan", pelaku: "Loven Intresno", waktu: "1 jam lalu", tipe: "izin" },
  { id: 4, aksi: "Update progress halaqah Tahfizh Intensif 1", pelaku: "Rian Hidayat", waktu: "2 jam lalu", tipe: "halaqah" },
  { id: 5, aksi: "Mengirim pengumuman ujian semester", pelaku: "Admin", waktu: "3 jam lalu", tipe: "info" },
  { id: 6, aksi: "Mencatat pelanggaran berat Bilal Ramadhan (-50)", pelaku: "Loven Intresno", waktu: "Kemarin", tipe: "poin" },
  { id: 7, aksi: "Input presensi kelas 2A — semua hadir", pelaku: "Habib Abdullah", waktu: "Kemarin", tipe: "absensi" },
  { id: 8, aksi: "Membuat izin keluar untuk Umar Faruq", pelaku: "Habib Abdullah", waktu: "Kemarin", tipe: "izin" },
];

export const academicEventsData = [
  { id: 1, title: "Awal Semester Genap", date: "2026-01-12", description: "Santri kembali ke asrama dan pelajaran dimulai.", type: "academic" },
  { id: 2, title: "Ujian Tengah Semester (UTS)", date: "2026-03-09", endDate: "2026-03-14", description: "Pelaksanaan UTS Genap untuk semua jenjang.", type: "exam" },
  { id: 3, title: "Libur Awal Ramadhan", date: "2026-03-20", endDate: "2026-03-22", description: "Libur menyambut bulan suci Ramadhan 1447 H.", type: "holiday" },
  { id: 4, title: "Ujian Akhir Semester (UAS)", date: "2026-06-01", endDate: "2026-06-06", description: "Pelaksanaan UAS Genap.", type: "exam" },
  { id: 5, title: "Pembagian Rapor & Perpulangan", date: "2026-06-20", description: "Pembagian hasil evaluasi belajar dan libur semester.", type: "academic" },
];

export const academicEventTypesData = [
  { id: 'academic', label: 'Akademik', color: '#3b82f6' },
  { id: 'exam', label: 'Ujian', color: '#f43f5e' },
  { id: 'holiday', label: 'Libur', color: '#10b981' },
  { id: 'event', label: 'Acara', color: '#f59e0b' },
];
