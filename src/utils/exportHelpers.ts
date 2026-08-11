import { UMKMData } from '../types';
import { formatRupiah, formatDate } from './formatters';

/**
 * Exports UMKM dataset to CSV format compatible with Excel (BOM UTF-8 included)
 */
export const exportToCSV = (data: UMKMData[], filename = 'laporan-pendataan-umkm.csv') => {
  if (!data || data.length === 0) return;

  const headers = [
    'ID UMKM',
    'Nama UMKM',
    'Nama Pemilik',
    'NIK',
    'Kategori Jenis Usaha',
    'Produk yang Dijual',
    'Kisaran Harga Produk',
    'Tahun Berdiri',
    'Omzet Bulanan (Rp)',
    'Nomor HP / WhatsApp',
    'Kecamatan',
    'Desa',
    'RW',
    'RT',
    'RT / RW',
    'Alamat Lengkap',
    'Status Usaha',
    'Koordinat Lokasi',
    'Tanggal Pendataan'
  ];

  const rows = data.map(item => [
    `"${item.id}"`,
    `"${item.namaUMKM.replace(/"/g, '""')}"`,
    `"${item.namaPemilik.replace(/"/g, '""')}"`,
    `"${item.nik || '-'}"`,
    `"${item.jenisUsaha}"`,
    `"${item.produk.replace(/"/g, '""')}"`,
    `"${(item.kisaranHarga || '-').replace(/"/g, '""')}"`,
    `"${item.tahunBerdiri}"`,
    `"${item.omzetBulanan || 0}"`,
    `"${item.nomorHP}"`,
    `"${item.kecamatan}"`,
    `"${(item.desa || '-').replace(/"/g, '""')}"`,
    `"${(item.rw || '-').replace(/"/g, '""')}"`,
    `"${(item.rt || '-').replace(/"/g, '""')}"`,
    `"${(item.rtRw || '-').replace(/"/g, '""')}"`,
    `"${item.alamat.replace(/"/g, '""')}"`,
    `"${item.status}"`,
    `"${item.lokasi ? `${item.lokasi.lat}, ${item.lokasi.lng}` : '-'}"`,
    `"${formatDate(item.createdAt)}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Triggers native print window for printable report view
 */
export const triggerPrintReport = () => {
  window.print();
};
