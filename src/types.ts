export type PredefinedJenisUsaha = 
  | 'Kuliner'
  | 'Fashion'
  | 'Kerajinan'
  | 'Jasa'
  | 'Perdagangan'
  | 'Pertanian & Peternakan'
  | 'Teknologi & Digital'
  | 'Otomotif'
  | 'Lainnya';

export type JenisUsaha = PredefinedJenisUsaha | string;

export type StatusUMKM = 'Aktif' | 'UMKM Binaan' | 'Perlu Pendampingan' | 'Non-Aktif';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  googleMapsUrl?: string;
  alamatLengkap?: string;
}

export interface UMKMData {
  id: string;
  namaPemilik: string;
  namaUMKM: string;
  nik?: string;
  alamat: string;
  kecamatan: string;
  nomorHP: string;
  jenisUsaha: JenisUsaha;
  produk: string;
  tahunBerdiri: number;
  omzetBulanan?: number; // dalam IDR / Rupiah
  kisaranHarga?: string; // e.g., "Rp 10.000 - Rp 25.000" or "Mulai Rp 15.000"
  fotoUsaha: string;
  lokasi?: LocationCoordinates;
  status: StatusUMKM;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  namaLengkap: string;
  role: 'Administrator' | 'Petugas Pendata';
  lastLogin?: string;
}

export interface FilterOptions {
  searchQuery: string;
  jenisUsaha: string;
  kecamatan: string;
  status: string;
  tahunMin: string;
  tahunMax: string;
  omzetMin: string;
  omzetMax: string;
  sortBy: 'terbaru' | 'nama' | 'omzet_tertinggi' | 'tahun_lama';
}
