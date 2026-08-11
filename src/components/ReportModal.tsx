import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  X, 
  Building2, 
  FileSpreadsheet, 
  Calendar, 
  CheckCircle2, 
  Filter
} from 'lucide-react';
import { UMKMData, JenisUsaha } from '../types';
import { exportToCSV, triggerPrintReport } from '../utils/exportHelpers';
import { formatRupiah, formatDate, formatShortRupiah } from '../utils/formatters';
import { KECAMATAN_LIST, RT_LIST, RW_LIST } from '../data/initialUMKM';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: UMKMData[];
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedDesa, setSelectedDesa] = useState<string>('Semua');
  const [selectedRw, setSelectedRw] = useState<string>('Semua');
  const [selectedRt, setSelectedRt] = useState<string>('Semua');

  if (!isOpen) return null;

  const filteredData = data.filter((item) => {
    if (selectedKecamatan !== 'Semua' && item.kecamatan !== selectedKecamatan) return false;
    if (selectedCategory !== 'Semua' && item.jenisUsaha !== selectedCategory) return false;
    if (selectedDesa !== 'Semua' && item.desa !== selectedDesa) return false;
    if (selectedRw !== 'Semua' && item.rw !== selectedRw) return false;
    if (selectedRt !== 'Semua' && item.rt !== selectedRt) return false;
    return true;
  });

  const desaOptions = [...new Set(data.map((item) => item.desa).filter(Boolean))] as string[];
  const rwOptions = RW_LIST;
  const rtOptions = RT_LIST;
  const wilayahSummary = Object.values(filteredData.reduce((acc, item) => {
    const label = `${item.desa || 'Desa belum diisi'} · RW ${item.rw || '-'} · RT ${item.rt || '-'}`;
    if (!acc[label]) acc[label] = { label, count: 0, omzet: 0 };
    acc[label].count += 1;
    acc[label].omzet += item.omzetBulanan || 0;
    return acc;
  }, {} as Record<string, { label: string; count: number; omzet: number }>));

  const totalOmzet = filteredData.reduce((acc, curr) => acc + (curr.omzetBulanan || 0), 0);

  // Group by category for summary box
  const categorySummary = filteredData.reduce((acc, item) => {
    acc[item.jenisUsaha] = (acc[item.jenisUsaha] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleExportCSV = () => {
    exportToCSV(filteredData, `Laporan-Pendataan-UMKM-${selectedKecamatan}-${selectedCategory}.csv`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header Control Bar (Hidden when printing) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-shrink-0 print:hidden">
          
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Laporan Rekapitulasi Data UMKM</h2>
              <p className="text-xs text-slate-400">Pratinjau laporan cetak & unduhan data spreadsheet</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV / Excel</span>
            </button>

            <button
              onClick={triggerPrintReport}
              className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Laporan</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Filter Controls Bar (Hidden when printing) */}
        <div className="bg-slate-100 border-b border-slate-200 p-3 px-6 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
              <Filter className="w-3.5 h-3.5 text-emerald-600" />
              <span>Filter Laporan:</span>
            </div>

            <select
              value={selectedKecamatan}
              onChange={(e) => setSelectedKecamatan(e.target.value)}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium"
            >
              <option value="Semua">Semua Kecamatan</option>
              {KECAMATAN_LIST.map((kec) => (
                <option key={kec} value={kec}>
                  Kec. {kec}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium"
            >
              <option value="Semua">Semua Kategori Usaha</option>
              <option value="Kuliner">Kuliner</option>
              <option value="Fashion">Fashion</option>
              <option value="Kerajinan">Kerajinan</option>
              <option value="Jasa">Jasa</option>
              <option value="Perdagangan">Perdagangan</option>
              <option value="Pertanian & Peternakan">Pertanian & Peternakan</option>
              <option value="Teknologi & Digital">Teknologi & Digital</option>
              <option value="Otomotif">Otomotif</option>
            </select>
            <select value={selectedDesa} onChange={(e) => setSelectedDesa(e.target.value)} className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium">
              <option value="Semua">Semua Desa</option>
              {desaOptions.map((desa) => <option key={desa} value={desa}>{desa}</option>)}
            </select>
            <select value={selectedRw} onChange={(e) => setSelectedRw(e.target.value)} className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium">
              <option value="Semua">Semua RW</option>
              {rwOptions.map((rw) => <option key={rw} value={rw}>RW {rw}</option>)}
            </select>
            <select value={selectedRt} onChange={(e) => setSelectedRt(e.target.value)} className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium">
              <option value="Semua">Semua RT</option>
              {rtOptions.map((rt) => <option key={rt} value={rt}>RT {rt}</option>)}
            </select>
          </div>

          <div className="text-slate-500">
            Total Ditemukan: <strong className="text-slate-900 font-bold">{filteredData.length} UMKM</strong>
          </div>
        </div>

        {/* Printable Official Document Body */}
        <div id="printable-report" className="p-8 space-y-6 overflow-y-auto flex-1 bg-white text-slate-900 font-sans">
          
          {/* Official Letterhead Kop */}
          <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
            <div className="flex items-center justify-center space-x-3 mb-1">
              <Building2 className="w-8 h-8 text-slate-800" />
              <h1 className="text-xl font-bold tracking-tight uppercase">
                SISTEM INFORMASI PENDATAAN UMKM DESA SUKABARES KKM 60
              </h1>
            </div>
            <p className="text-xs font-semibold text-slate-700 uppercase">
              REKAPITULASI DATA USAHA MIKRO, KECIL, DAN MENENGAH TERDAFTAR • KKM 60 UNIBA 2026
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tanggal Cetak: {formatDate(new Date().toISOString())} • Wilayah: {selectedKecamatan === 'Semua' ? 'Keseluruhan Wilayah Desa Sukabares / Kecamatan' : `Kecamatan ${selectedKecamatan}`}
            </p>
          </div>

          {/* Summary Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block">Total Unit UMKM:</span>
              <strong className="text-base font-bold text-slate-900">{filteredData.length} Usaha</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Estimasi Omzet Total:</span>
              <strong className="text-base font-bold text-emerald-700 font-mono">{formatShortRupiah(totalOmzet)}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Jumlah Kategori:</span>
              <strong className="text-base font-bold text-slate-900">{Object.keys(categorySummary).length} Jenis Usaha</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Status Laporan:</span>
              <strong className="text-base font-bold text-blue-700">Resmi / Terverifikasi</strong>
            </div>
          </div>

          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="bg-slate-100 px-3 py-2 text-xs font-bold uppercase">Ringkasan Sebaran Wilayah</div>
            <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              {wilayahSummary.length ? wilayahSummary.map((wilayah) => (
                <div key={wilayah.label} className="p-3 text-xs flex justify-between gap-2"><span className="font-semibold">{wilayah.label}</span><span>{wilayah.count} UMKM · {formatShortRupiah(wilayah.omzet)}</span></div>
              )) : <div className="p-3 text-xs text-slate-500">Belum ada data wilayah yang sesuai filter.</div>}
            </div>
          </div>

          {/* Recapitulation Table */}
          <div className="overflow-x-auto border border-slate-300 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 border-b border-slate-300 font-bold uppercase text-slate-800">
                <tr>
                  <th className="p-2.5 border-r border-slate-300 text-center w-10">No.</th>
                  <th className="p-2.5 border-r border-slate-300">Nama UMKM & Pemilik</th>
                  <th className="p-2.5 border-r border-slate-300">Kategori</th>
                  <th className="p-2.5 border-r border-slate-300">Produk Utama</th>
                  <th className="p-2.5 border-r border-slate-300">Kecamatan</th>
                  <th className="p-2.5 border-r border-slate-300">Desa / RW / RT</th>
                  <th className="p-2.5 border-r border-slate-300 text-right">Omzet / Bln</th>
                  <th className="p-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-2 border-r border-slate-200 text-center font-mono">{idx + 1}</td>
                    <td className="p-2 border-r border-slate-200">
                      <div className="font-bold">{item.namaUMKM}</div>
                      <div className="text-[10px] text-slate-500">{item.namaPemilik} {item.nik ? `(${item.nik})` : ''}</div>
                    </td>
                    <td className="p-2 border-r border-slate-200 font-medium">{item.jenisUsaha}</td>
                    <td className="p-2 border-r border-slate-200 text-[11px]">
                      <div>{item.produk}</div>
                      {item.kisaranHarga && (
                        <div className="text-[10px] font-semibold text-emerald-800 font-mono mt-0.5">
                          Harga: {item.kisaranHarga}
                        </div>
                      )}
                    </td>
                    <td className="p-2 border-r border-slate-200">{item.kecamatan}</td>
                    <td className="p-2 border-r border-slate-200">{item.desa || '-'} / RW {item.rw || '-'} / RT {item.rt || '-'}</td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono font-semibold">
                      {formatRupiah(item.omzetBulanan)}
                    </td>
                    <td className="p-2 text-center text-[10px] font-semibold">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Official Signature Block */}
          <div className="mt-8 pt-4 flex justify-end text-xs text-slate-800 print:mt-12">
            <div className="text-center w-64 space-y-12">
              <div>
                <p>Dicetak Oleh & Disetujui,</p>
                <p className="font-semibold text-slate-900 mt-1">Petugas Operator Pendataan UMKM</p>
              </div>
              <div>
                <p className="font-bold underline text-slate-900">Administrator Pendataan</p>
                <p className="text-[10px] text-slate-500 font-mono">PORTAL PENDATAAN UMKM RESMI</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
